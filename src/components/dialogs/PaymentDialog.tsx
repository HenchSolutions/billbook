import { useEffect, useRef, useState } from "react";
import Link from "next/link";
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
import { useRecordPayment } from "@/hooks/use-invoices";
import { PAYMENT_METHOD_OPTIONS } from "@/constants";
import type { PaymentMethod } from "@/types/invoice";
import { requiredPriceString, optionalString } from "@/lib/core/validation-schemas";
import { showErrorToast, showSuccessToast } from "@/lib/ui/toast-helpers";
import { maybeShowTrialExpiredToast } from "@/lib/business/trial";
import { formatCurrency } from "@/lib/core/utils";
import { ApiClientError } from "@/api/error";
import { augmentApiClientErrorForPayment } from "@/lib/payments/payment-errors";
import type { RecordInvoicePaymentData } from "@/types/receipt";

const schema = z.object({
  amount: requiredPriceString,
  paymentMethod: z.enum(["CASH", "CHEQUE", "UPI", "BANK_TRANSFER", "CARD"]),
  referenceNumber: optionalString,
  notes: optionalString,
});

type FormData = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceId: number;
  balanceDue?: string;
}

export default function PaymentDialog({ open, onOpenChange, invoiceId, balanceDue }: Props) {
  const mutation = useRecordPayment(invoiceId);
  const [successReceipt, setSuccessReceipt] = useState<RecordInvoicePaymentData | null>(null);
  const wasOpenRef = useRef(false);
  /** Amount above the balance the user has already been warned about. */
  const [confirmedAmount, setConfirmedAmount] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: "",
      paymentMethod: "CASH",
      referenceNumber: "",
      notes: "",
    },
  });

  // Only reset when the dialog opens. not when balanceDue changes after submit (invalidation
  // refetches invoice and would otherwise clear the success screen and show the form again).
  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    wasOpenRef.current = open;
    if (justOpened) {
      setSuccessReceipt(null);
      setConfirmedAmount(null);
      reset({
        amount: balanceDue ?? "",
        paymentMethod: "CASH",
        referenceNumber: "",
        notes: "",
      });
    }
  }, [open, balanceDue, reset]);

  const handleClose = (next: boolean) => {
    if (!next) setSuccessReceipt(null);
    onOpenChange(next);
  };

  const amount = watch("amount");
  const extra = balanceDue != null ? (Number(amount) || 0) - Number(balanceDue) : 0;
  const isOverBalance = extra > 0.001;
  const needsConfirm = isOverBalance && confirmedAmount !== amount;

  const onSubmit = async (data: FormData) => {
    if (needsConfirm) {
      setConfirmedAmount(data.amount);
      return;
    }
    try {
      const result = await mutation.mutateAsync({
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        referenceNumber: data.referenceNumber || undefined,
        notes: data.notes || undefined,
      });
      if (result.mode === "receipt") {
        setSuccessReceipt(result.data);
      } else {
        showSuccessToast("Payment recorded");
        handleClose(false);
      }
    } catch (err) {
      if (maybeShowTrialExpiredToast(err)) return;
      if (err instanceof ApiClientError) {
        showErrorToast(augmentApiClientErrorForPayment(err), "Couldn't record payment");
      } else {
        showErrorToast(err, "Couldn't record payment");
      }
    }
  };

  const unallocated = successReceipt
    ? parseFloat(successReceipt.receipt.unallocatedAmount || "0") || 0
    : 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md" preventClose={isSubmitting || mutation.isPending}>
        {successReceipt ? (
          <>
            <DialogHeader>
              <DialogTitle>Payment recorded</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 text-sm">
              <p>
                <span className="font-medium">{successReceipt.receipt.receiptNumber}</span>, total{" "}
                {formatCurrency(successReceipt.receipt.totalAmount)}
              </p>
              <p className="text-muted-foreground">
                Allocated to this invoice:{" "}
                <span className="font-semibold text-foreground">
                  {formatCurrency(successReceipt.allocatedToThisInvoice)}
                </span>
              </p>
              {unallocated > 0.001 && (
                <div className="rounded-md border border-status-pending/30 bg-status-pending-bg p-3 text-foreground">
                  <p className="font-medium">Party advance on this receipt</p>
                  <p className="mt-1 tabular-nums">
                    {formatCurrency(successReceipt.receipt.unallocatedAmount)} unallocated. allocate
                    to other invoices from the receipt.
                  </p>
                  <Button className="mt-3" variant="secondary" size="sm" asChild>
                    <Link href={`/receipts/${successReceipt.receipt.id}`}>Open receipt</Link>
                  </Button>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => handleClose(false)}>
                Done
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Record payment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="payment-amount" required>
                  Amount
                </Label>
                <Input
                  id="payment-amount"
                  placeholder="0.00"
                  inputMode="decimal"
                  {...register("amount")}
                  aria-invalid={!!errors.amount}
                />
                {errors.amount && <FieldError>{errors.amount.message}</FieldError>}
                {isOverBalance && !errors.amount ? (
                  <p
                    role="alert"
                    className="rounded-md border border-status-pending/30 bg-status-pending-bg p-3 text-sm text-foreground"
                  >
                    This is {formatCurrency(extra)} more than the{" "}
                    {formatCurrency(balanceDue ?? "0")} due. The extra is kept as an advance from
                    this customer. A recorded payment cannot be undone, so check the amount.
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-method">Payment method</Label>
                <Select
                  value={watch("paymentMethod")}
                  onValueChange={(v) => setValue("paymentMethod", v as PaymentMethod)}
                >
                  <SelectTrigger id="payment-method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHOD_OPTIONS.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-reference">Reference number</Label>
                <Input
                  id="payment-reference"
                  placeholder="e.g. cheque / UPI ref"
                  {...register("referenceNumber")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-notes">Notes</Label>
                <Textarea id="payment-notes" rows={2} {...register("notes")} />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleClose(false)}
                  disabled={isSubmitting || mutation.isPending}
                >
                  Cancel
                </Button>
                <LoadingButton
                  type="submit"
                  loading={mutation.isPending}
                  loadingLabel="Recording..."
                  disabled={isSubmitting}
                >
                  {isOverBalance && !needsConfirm
                    ? `Yes, record ${formatCurrency(amount)}`
                    : "Record payment"}
                </LoadingButton>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
