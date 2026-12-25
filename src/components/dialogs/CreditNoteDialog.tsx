import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FieldError, Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/ui/loading-button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateCreditNote, useCreditNotes } from "@/hooks/use-credit-notes";
import { useInvoices, useInvoice } from "@/hooks/use-invoices";
import type { CreditNoteSummary } from "@/types/credit-note";
import type { Invoice } from "@/types/invoice";
import { requiredPriceString, optionalString } from "@/lib/core/validation-schemas";
import { withInvoiceQuantityErrorDetails } from "@/lib/invoice/invoice-quantity-error-details";
import { formatCurrency, formatDate } from "@/lib/core/utils";
import { showErrorToast, showSuccessToast } from "@/lib/ui/toast-helpers";
import { maybeShowTrialExpiredToast } from "@/lib/business/trial";

const schema = z.object({
  invoiceId: z.coerce.number<number>().min(1, "Select a document"),
  amount: requiredPriceString,
  reason: optionalString,
});

type FormData = z.infer<typeof schema>;

function sourceInvoiceParty(invoice: Invoice): string {
  return invoice.partyName?.trim() || "Unknown party";
}

function sourceInvoiceMeta(invoice: Invoice): string {
  return `${sourceInvoiceParty(invoice)} · ${formatDate(invoice.invoiceDate)}`;
}

function sourceInvoiceSubtitle(invoice: Invoice): string {
  return `${sourceInvoiceMeta(invoice)} · ${formatCurrency(invoice.totalAmount)}`;
}

function sumFinalCreditOnInvoice(creditNotes: CreditNoteSummary[], invoiceId: number): number {
  let s = 0;
  for (const cn of creditNotes) {
    if (cn.invoiceId == null || cn.invoiceId !== invoiceId || cn.deletedAt != null) continue;
    if (cn.status !== "FINAL") continue;
    s += parseFloat(cn.amount) || 0;
  }
  return s;
}

function remainingCreditCapacity(invoice: Invoice, creditNotes: CreditNoteSummary[]): number {
  const invoiceTotal = parseFloat(invoice.totalAmount ?? "0") || 0;
  const existing = sumFinalCreditOnInvoice(creditNotes, invoice.id);
  return Math.max(0, invoiceTotal - existing);
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultInvoiceId?: number;
  /** When set (e.g. refund generation from a sales return), source document is fixed to this invoice only. */
  lockedInvoiceId?: number;
}

export default function CreditNoteDialog({
  open,
  onOpenChange,
  defaultInvoiceId,
  lockedInvoiceId,
}: Props) {
  const router = useRouter();
  const mutation = useCreateCreditNote();
  const lastPrefilledInvoiceId = useRef<number | null>(null);

  const isLocked = lockedInvoiceId != null && lockedInvoiceId > 0;

  const { data: returnInvoicesData, isPending: returnInvoicesPending } = useInvoices({
    status: "FINAL",
    invoiceType: "SALE_RETURN",
    page: 1,
    pageSize: 200,
    enabled: open && !isLocked,
  });

  const { data: existingCreditNotesData, isPending: creditNotesListPending } = useCreditNotes(
    isLocked
      ? { invoiceId: lockedInvoiceId, page: 1, pageSize: 200, enabled: open }
      : { page: 1, pageSize: 500, enabled: open },
  );

  const invoices = useMemo(() => {
    const creditNotes = existingCreditNotesData?.creditNotes ?? [];
    return [...(returnInvoicesData?.invoices ?? [])]
      .filter((invoice) => remainingCreditCapacity(invoice, creditNotes) > 0.01)
      .sort((a, b) => new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime());
  }, [existingCreditNotesData?.creditNotes, returnInvoicesData?.invoices]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    watch,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      invoiceId: lockedInvoiceId ?? defaultInvoiceId ?? 0,
      amount: "",
      reason: "",
    },
  });

  const watchedInvoiceId = watch("invoiceId");
  const { data: invoiceDetail, isPending: invoiceDetailPending } = useInvoice(
    watchedInvoiceId > 0 ? watchedInvoiceId : undefined,
  );

  useEffect(() => {
    if (!open) return;
    if (isLocked) {
      reset({
        invoiceId: lockedInvoiceId,
        amount: "",
        reason: "",
      });
      lastPrefilledInvoiceId.current = null;
      return;
    }
    const defaultId = defaultInvoiceId ?? 0;
    const pick =
      defaultId > 0 && invoices.some((i) => i.id === defaultId)
        ? defaultId
        : (invoices[0]?.id ?? 0);
    reset({
      invoiceId: pick,
      amount: "",
      reason: "",
    });
    lastPrefilledInvoiceId.current = null;
  }, [open, defaultInvoiceId, lockedInvoiceId, isLocked, reset, invoices]);

  const selectedInvoice =
    isLocked && invoiceDetail && invoiceDetail.id === lockedInvoiceId
      ? invoiceDetail
      : invoices.find((inv) => inv.id === watchedInvoiceId);
  const invoiceTotal = parseFloat(selectedInvoice?.totalAmount ?? "0") || 0;
  const invoicePaid = parseFloat(selectedInvoice?.paidAmount ?? "0") || 0;
  const invoiceDue = Math.max(0, invoiceTotal - invoicePaid);

  const existingOnSource = useMemo(
    () => sumFinalCreditOnInvoice(existingCreditNotesData?.creditNotes ?? [], watchedInvoiceId),
    [existingCreditNotesData?.creditNotes, watchedInvoiceId],
  );

  const maxNewAmount = Math.max(0, invoiceTotal - existingOnSource);

  useEffect(() => {
    if (dirtyFields.amount) return;
    lastPrefilledInvoiceId.current = null;
  }, [existingOnSource, watchedInvoiceId, dirtyFields.amount]);

  useEffect(() => {
    if (!open || watchedInvoiceId <= 0) return;
    if (creditNotesListPending) return;
    if (!invoiceDetail || invoiceDetail.id !== watchedInvoiceId) return;
    if (lastPrefilledInvoiceId.current === watchedInvoiceId) return;

    const t = invoiceDetail.totalAmount?.trim();
    if (!t) return;

    if (invoiceDetail.invoiceType === "SALE_RETURN") {
      const capped = Math.min(parseFloat(t) || 0, maxNewAmount).toFixed(2);
      setValue("amount", capped, { shouldDirty: false });
      lastPrefilledInvoiceId.current = watchedInvoiceId;
    } else if (invoiceDetail.invoiceType === "SALE_INVOICE") {
      setValue("amount", maxNewAmount > 0 ? maxNewAmount.toFixed(2) : "", {
        shouldDirty: false,
      });
      lastPrefilledInvoiceId.current = watchedInvoiceId;
    }
  }, [open, watchedInvoiceId, invoiceDetail, setValue, maxNewAmount, creditNotesListPending]);

  const onSubmit = async (data: FormData) => {
    const amt = parseFloat(data.amount) || 0;
    if (selectedInvoice && amt > maxNewAmount + 0.01) {
      setError("amount", {
        message: `Maximum amount is ${formatCurrency(String(maxNewAmount))}`,
      });
      return;
    }

    try {
      const created = await mutation.mutateAsync({
        invoiceId: data.invoiceId,
        amount: data.amount,
        reason: data.reason || undefined,
      });
      onOpenChange(false);
      showSuccessToast("Credit note created");
      router.push(`/credit-notes/${created.id}#credit-note-allocate`);
    } catch (err) {
      if (maybeShowTrialExpiredToast(err)) return;
      showErrorToast(withInvoiceQuantityErrorDetails(err), "Couldn't create credit note");
    }
  };

  const listPending = isLocked
    ? creditNotesListPending
    : returnInvoicesPending || creditNotesListPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" preventClose={isSubmitting || mutation.isPending}>
        <DialogHeader>
          <DialogTitle>{isLocked ? "Credit note" : "New credit note"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            {isLocked ? <Label>Return</Label> : <Label required>Source document</Label>}
            {isLocked ? (
              <div className="rounded-md border border-border bg-muted/30 px-3 py-2.5 text-sm">
                {invoiceDetailPending ? (
                  <p className="text-muted-foreground">Loading…</p>
                ) : invoiceDetail && invoiceDetail.id === lockedInvoiceId ? (
                  <p>
                    <span className="financial-id font-medium text-foreground">
                      {invoiceDetail.invoiceNumber}
                    </span>
                    <span className="text-muted-foreground"> · </span>
                    <span>{invoiceDetail.partyName?.trim() || "Customer"}</span>
                  </p>
                ) : (
                  <p className="text-muted-foreground">Couldn’t load this return.</p>
                )}
              </div>
            ) : (
              <Select
                value={watch("invoiceId") > 0 ? String(watch("invoiceId")) : ""}
                onValueChange={(v) => {
                  lastPrefilledInvoiceId.current = null;
                  setValue("invoiceId", Number(v));
                }}
              >
                <SelectTrigger
                  disabled={invoices.length === 0 || listPending}
                  className="min-h-[3.5rem] items-start py-2.5 [&>span]:line-clamp-none"
                >
                  {selectedInvoice ? (
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5 pr-6 text-left">
                      <span className="truncate text-sm font-medium text-foreground">
                        {selectedInvoice.invoiceNumber}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {sourceInvoiceSubtitle(selectedInvoice)}
                      </span>
                    </div>
                  ) : (
                    <SelectValue
                      placeholder={
                        listPending
                          ? "Loading…"
                          : invoices.length === 0
                            ? "No eligible sales returns"
                            : "Select sales return"
                      }
                    />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {invoices.length === 0 ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      No eligible sales returns found. Fully credited returns are hidden.
                    </div>
                  ) : (
                    invoices.map((inv) => (
                      <SelectItem key={inv.id} value={String(inv.id)} className="py-2.5">
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate font-medium">{inv.invoiceNumber}</span>
                          <span className="truncate text-xs text-muted-foreground">
                            {sourceInvoiceSubtitle(inv)}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            )}
            {errors.invoiceId && <FieldError>{errors.invoiceId.message}</FieldError>}
          </div>

          <div className="space-y-2">
            <Label required>Amount</Label>
            <Input
              placeholder="0.00"
              inputMode="decimal"
              {...register("amount")}
              aria-invalid={!!errors.amount}
            />
            {errors.amount && <FieldError>{errors.amount.message}</FieldError>}
            {selectedInvoice && (
              <p className="text-xs text-muted-foreground">
                Max {formatCurrency(String(maxNewAmount))}
                {existingOnSource > 0.001 ? (
                  <> ({formatCurrency(String(existingOnSource))} on other notes)</>
                ) : null}
                {selectedInvoice.invoiceType === "SALE_INVOICE" && !isLocked ? (
                  <> · Unpaid on this bill ~{formatCurrency(String(invoiceDue))}</>
                ) : null}
                .
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Reason (optional)</Label>
            <Textarea rows={2} placeholder="Optional" {...register("reason")} />
          </div>

          {!isLocked && watchedInvoiceId > 0 && invoiceDetailPending ? (
            <p className="text-xs text-muted-foreground">Loading document details…</p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting || mutation.isPending}
            >
              Cancel
            </Button>
            <LoadingButton
              type="submit"
              loading={mutation.isPending}
              loadingLabel="Creating..."
              disabled={
                isSubmitting ||
                watch("invoiceId") <= 0 ||
                (!isLocked && invoices.length === 0) ||
                (isLocked && (!invoiceDetail || invoiceDetail.id !== lockedInvoiceId))
              }
            >
              Create credit note
            </LoadingButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
