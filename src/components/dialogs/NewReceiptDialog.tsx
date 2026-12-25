"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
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
import PartyDialog from "@/components/dialogs/PartyDialog";
import { DateField } from "@/components/invoices/invoice-create/DateField";
import { PartyAutocomplete } from "@/components/invoices/PartyAutocomplete";
import { useParty } from "@/hooks/use-parties";
import { useCreateReceipt } from "@/hooks/use-receipts";
import { PAYMENT_METHOD_OPTIONS } from "@/constants";
import type { PaymentMethod } from "@/types/invoice";
import type { Party } from "@/types/party";
import { toISODateString } from "@/lib/core/date";
import { requiredPriceString, optionalString } from "@/lib/core/validation-schemas";
import { showErrorToast, showSuccessToast } from "@/lib/ui/toast-helpers";
import { maybeShowTrialExpiredToast } from "@/lib/business/trial";
import { isEventFromNestedPortal } from "@/lib/ui/dialog-nested-portal";
import { ApiClientError } from "@/api/error";
import { augmentApiClientErrorForReceipt } from "@/lib/receipts/receipt-errors";

const schema = z
  .object({
    totalAmount: requiredPriceString,
    paymentMethod: z.enum(["CASH", "CHEQUE", "UPI", "BANK_TRANSFER", "CARD"]),
    referenceNumber: optionalString,
    notes: optionalString,
  })
  .strict();

type FormData = z.infer<typeof schema>;

interface NewReceiptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Customer to start with, e.g. when opened from their account. */
  initialPartyId?: number;
}

export function NewReceiptDialog({ open, onOpenChange, initialPartyId }: NewReceiptDialogProps) {
  const [party, setParty] = useState<Party | null>(null);
  const [receivedOn, setReceivedOn] = useState(() => toISODateString(new Date()));
  const [partyError, setPartyError] = useState(false);
  const [partyDialogOpen, setPartyDialogOpen] = useState(false);
  const [pendingPartyName, setPendingPartyName] = useState("");

  const createReceipt = useCreateReceipt();
  const initialParty = useParty(initialPartyId, { enabled: open }).data;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      totalAmount: "",
      paymentMethod: "CASH",
      referenceNumber: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (!open) {
      setPartyDialogOpen(false);
      setPendingPartyName("");
      return;
    }
    setParty(null);
    setReceivedOn(toISODateString(new Date()));
    setPartyError(false);
    setPartyDialogOpen(false);
    setPendingPartyName("");
    reset({
      totalAmount: "",
      paymentMethod: "CASH",
      referenceNumber: "",
      notes: "",
    });
  }, [open, reset]);

  useEffect(() => {
    if (open && initialParty) setParty(initialParty);
  }, [open, initialParty]);

  const handleClose = (next: boolean) => {
    if (!next) {
      setParty(null);
      setPartyError(false);
    }
    onOpenChange(next);
  };

  const onSubmit = async (data: FormData) => {
    if (!party) {
      setPartyError(true);
      return;
    }
    setPartyError(false);
    try {
      await createReceipt.mutateAsync({
        partyId: party.id,
        totalAmount: data.totalAmount,
        paymentMethod: data.paymentMethod as PaymentMethod,
        referenceNumber: data.referenceNumber || undefined,
        notes: data.notes || undefined,
        receivedAt:
          receivedOn === toISODateString(new Date())
            ? undefined
            : new Date(`${receivedOn}T12:00`).toISOString(),
      });
      showSuccessToast("Receipt created");
      handleClose(false);
    } catch (e) {
      if (maybeShowTrialExpiredToast(e)) return;
      if (e instanceof ApiClientError) {
        showErrorToast(augmentApiClientErrorForReceipt(e), "Couldn't create receipt");
      } else {
        showErrorToast(e, "Couldn't create receipt");
      }
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent
          className="sm:max-w-md"
          preventClose={createReceipt.isPending}
          onPointerDownOutside={(e) => {
            if (isEventFromNestedPortal(e.target)) e.preventDefault();
          }}
          onInteractOutside={(e) => {
            if (isEventFromNestedPortal(e.target)) e.preventDefault();
          }}
        >
          <DialogHeader>
            <DialogTitle>Create receipt</DialogTitle>
            <DialogDescription>
              Capture a payment received from a customer. You can allocate the amount to invoices
              after creating the receipt.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label required>Party</Label>
              <PartyAutocomplete
                value={party}
                onValueChange={(p) => {
                  setParty(p);
                  if (p) setPartyError(false);
                }}
                serverSearch
                partiesQueryType="CUSTOMER"
                placeholder="Search customer…"
                inDialog
                onAddParty={(_onCreated, draft) => {
                  setPendingPartyName((draft ?? "").trim());
                  setPartyDialogOpen(true);
                }}
                addLabel="Add customer"
              />
              {partyError && <FieldError>Select a party to continue.</FieldError>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label required>Amount</Label>
                <Input
                  placeholder="0.00"
                  {...register("totalAmount")}
                  aria-invalid={!!errors.totalAmount}
                />
                {errors.totalAmount && <FieldError>{errors.totalAmount.message}</FieldError>}
              </div>
              <div className="space-y-2">
                <Label required>Payment method</Label>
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
            </div>

            <DateField
              label="Received on"
              value={receivedOn}
              onChange={setReceivedOn}
              maxDate={toISODateString(new Date())}
              required
            />

            <div className="space-y-2">
              <Label>Reference number</Label>
              <Input placeholder="e.g. cheque / UPI ref" {...register("referenceNumber")} />
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea rows={2} placeholder="Optional" {...register("notes")} />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleClose(false)}
                disabled={createReceipt.isPending}
              >
                Cancel
              </Button>
              <LoadingButton
                type="submit"
                loading={createReceipt.isPending}
                loadingLabel="Creating..."
              >
                Create receipt
              </LoadingButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <PartyDialog
        open={open && partyDialogOpen}
        onOpenChange={(o) => {
          setPartyDialogOpen(o);
          if (!o) setPendingPartyName("");
        }}
        initialName={pendingPartyName}
        defaultType="CUSTOMER"
        typeLocked
        onSuccess={(p) => {
          setParty(p);
          setPartyError(false);
          setPartyDialogOpen(false);
          setPendingPartyName("");
        }}
      />
    </>
  );
}
