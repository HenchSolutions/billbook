import { useEffect, useRef, useState } from "react";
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
import { DateField } from "@/components/invoices/invoice-create/DateField";
import { usePartyBalance } from "@/hooks/use-parties";
import { useCreateOutboundPayment } from "@/hooks/use-outbound-payments";
import { PAYMENT_METHOD_OPTIONS } from "@/constants";
import type { PaymentMethod } from "@/types/invoice";
import { formatCurrency } from "@/lib/core/utils";
import { pickedDayToApi, toISODateString } from "@/lib/core/date";
import { requiredPriceString, optionalString } from "@/lib/core/validation-schemas";
import { showErrorToast, showSuccessToast } from "@/lib/ui/toast-helpers";
import { maybeShowTrialExpiredToast } from "@/lib/business/trial";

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
  partyId: number;
  /** Outstanding refund amount (same field as balance due on the return). */
  refundDue?: string;
}

export default function SaleReturnRefundDialog({
  open,
  onOpenChange,
  invoiceId,
  partyId,
  refundDue,
}: Props) {
  const mutation = useCreateOutboundPayment();
  const [paidOn, setPaidOn] = useState(() => toISODateString(new Date()));
  const wasOpenRef = useRef(false);
  // A customer who had not paid the whole bill is only owed what they paid beyond their dues.
  const advance = usePartyBalance(open ? partyId : undefined).data?.advance;
  const owedToCustomer = Math.min(Number(refundDue ?? 0), Number(advance ?? refundDue ?? 0));
  const owedLessThanReturn = owedToCustomer < Number(refundDue ?? 0);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: "",
      paymentMethod: "BANK_TRANSFER",
      referenceNumber: "",
      notes: "",
    },
  });

  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    wasOpenRef.current = open;
    if (justOpened) {
      setPaidOn(toISODateString(new Date()));
      reset({
        amount: refundDue ?? "",
        paymentMethod: "BANK_TRANSFER",
        referenceNumber: "",
        notes: "",
      });
    }
  }, [open, refundDue, reset]);

  useEffect(() => {
    if (open && owedLessThanReturn && !dirtyFields.amount) {
      setValue("amount", owedToCustomer > 0 ? owedToCustomer.toFixed(2) : "");
    }
  }, [open, owedLessThanReturn, owedToCustomer, dirtyFields.amount, setValue]);

  const onSubmit = async (data: FormData) => {
    try {
      await mutation.mutateAsync({
        category: "SALE_RETURN_REFUND",
        partyId,
        invoiceId,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        referenceNumber: data.referenceNumber || undefined,
        notes: data.notes || undefined,
        paidAt: pickedDayToApi(paidOn),
      });
      showSuccessToast("Refund paid");
      onOpenChange(false);
    } catch (err) {
      if (maybeShowTrialExpiredToast(err)) return;
      showErrorToast(err, "Couldn't pay refund");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" preventClose={isSubmitting || mutation.isPending}>
        <DialogHeader>
          <DialogTitle>Pay refund</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label required>Amount</Label>
            <Input placeholder="0.00" {...register("amount")} aria-invalid={!!errors.amount} />
            {errors.amount && <FieldError>{errors.amount.message}</FieldError>}
            {owedLessThanReturn ? (
              <p className="text-xs leading-snug text-muted-foreground">
                {owedToCustomer > 0
                  ? `You owe this customer ${formatCurrency(owedToCustomer)}, because they had not paid for everything. `
                  : "You owe this customer nothing, because they had not paid for these goods. "}
                For the rest of the {formatCurrency(refundDue ?? "0")}, create a credit note and use
                it on the unpaid bill.
              </p>
            ) : null}
          </div>

          <DateField
            label="Paid on"
            value={paidOn}
            onChange={setPaidOn}
            maxDate={toISODateString(new Date())}
            required
          />

          <div className="space-y-2">
            <Label>Payment method</Label>
            <Select
              value={watch("paymentMethod")}
              onValueChange={(v) => setValue("paymentMethod", v as PaymentMethod)}
            >
              <SelectTrigger>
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
            <Label>Reference number</Label>
            <Input placeholder="e.g. UPI / bank ref" {...register("referenceNumber")} />
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea rows={2} {...register("notes")} />
          </div>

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
              loadingLabel="Paying..."
              disabled={isSubmitting}
            >
              Pay refund
            </LoadingButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
