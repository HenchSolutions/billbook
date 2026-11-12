"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Landmark, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/ui/loading-button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ConfirmDialog from "@/components/dialogs/ConfirmDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useBusinessBankAccounts,
  useCreateBusinessBankAccount,
  useDeleteBusinessBankAccount,
  useUpdateBusinessBankAccount,
} from "@/hooks/use-bank-accounts";
import {
  isValidBankAccountNumberDigits,
  isValidIfsc,
  normalizeBankAccountDigits,
  normalizeIfsc,
} from "@/lib/business/bank-account-validation";
import { lookupIfscCode } from "@/lib/india/ifsc";
import { showErrorToast, showSuccessToast } from "@/lib/ui/toast-helpers";
import type { BusinessBankAccount } from "@/types/bank-account";
import { cn } from "@/lib/core/utils";

const bankAccountFormSchema = z.object({
  accountHolderName: z.string().trim().min(1, "Required"),
  bankAccountNumber: z
    .string()
    .min(1, "Required")
    .refine((s) => isValidBankAccountNumberDigits(normalizeBankAccountDigits(s)), {
      message: "6–34 digits only",
    }),
  bankName: z.string().trim().min(1, "Required"),
  branchName: z.string().trim().min(1, "Required"),
  ifscCode: z
    .string()
    .min(1, "Required")
    .refine((s) => isValidIfsc(normalizeIfsc(s)), {
      message: "11-character IFSC (e.g. SBIN0001234)",
    }),
  bankCity: z.string().trim().min(1, "Required"),
  bankState: z.string().trim().min(1, "Required"),
  isDefault: z.boolean().optional(),
});

type BankAccountFormValues = z.infer<typeof bankAccountFormSchema>;

const emptyForm: BankAccountFormValues = {
  accountHolderName: "",
  bankAccountNumber: "",
  bankName: "",
  branchName: "",
  ifscCode: "",
  bankCity: "",
  bankState: "",
  isDefault: false,
};

function sortAccounts(accounts: BusinessBankAccount[]): BusinessBankAccount[] {
  return [...accounts].sort((a, b) => {
    if (a.isDefault && !b.isDefault) return -1;
    if (!a.isDefault && b.isDefault) return 1;
    const oa = a.displayOrder ?? 0;
    const ob = b.displayOrder ?? 0;
    if (oa !== ob) return oa - ob;
    return a.id - b.id;
  });
}

export interface SavedBankAccountsSectionProps {
  canView: boolean;
  canEdit: boolean;
}

export function SavedBankAccountsSection({ canView, canEdit }: SavedBankAccountsSectionProps) {
  const { data, isPending, error } = useBusinessBankAccounts({
    enabled: canView,
  });
  const createMut = useCreateBusinessBankAccount();
  const updateMut = useUpdateBusinessBankAccount();
  const deleteMut = useDeleteBusinessBankAccount();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BusinessBankAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BusinessBankAccount | null>(null);
  const [ifscStatus, setIfscStatus] = useState<{ loading: boolean; error: string | null }>({
    loading: false,
    error: null,
  });
  const lastLookedUpIfsc = useRef("");
  const autoFilled = useRef(false);

  const form = useForm<BankAccountFormValues>({
    resolver: zodResolver(bankAccountFormSchema),
    defaultValues: emptyForm,
  });

  const accounts = useMemo(() => sortAccounts(data?.bankAccounts ?? []), [data?.bankAccounts]);
  const autoPrimaryAttemptedIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!canEdit || accounts.length !== 1 || updateMut.isPending) return;
    const onlyAccount = accounts[0];
    if (!onlyAccount || onlyAccount.isDefault) {
      autoPrimaryAttemptedIdRef.current = null;
      return;
    }
    if (autoPrimaryAttemptedIdRef.current === onlyAccount.id) return;
    autoPrimaryAttemptedIdRef.current = onlyAccount.id;
    void updateMut.mutateAsync({
      bankAccountId: onlyAccount.id,
      body: { isDefault: true },
    });
  }, [accounts, canEdit, updateMut]);

  const ifscValue = normalizeIfsc(form.watch("ifscCode") ?? "");

  useEffect(() => {
    if (!isValidIfsc(ifscValue) || ifscValue === lastLookedUpIfsc.current) return;
    const controller = new AbortController();
    setIfscStatus({ loading: true, error: null });
    lookupIfscCode(ifscValue, controller.signal)
      .then((bank) => {
        lastLookedUpIfsc.current = ifscValue;
        const fill = { shouldValidate: true, shouldDirty: true } as const;
        form.setValue("bankName", bank.BANK, fill);
        form.setValue("branchName", bank.BRANCH, fill);
        form.setValue("bankCity", bank.CITY, fill);
        form.setValue("bankState", bank.STATE, fill);
        autoFilled.current = true;
        setIfscStatus({ loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (autoFilled.current) {
          for (const name of ["bankName", "branchName", "bankCity", "bankState"] as const) {
            form.setValue(name, "", { shouldDirty: true });
          }
          autoFilled.current = false;
          lastLookedUpIfsc.current = "";
        }
        setIfscStatus({
          loading: false,
          error: err instanceof Error ? err.message : "Couldn't fetch bank details.",
        });
      });
    return () => controller.abort();
  }, [ifscValue, form]);

  const openCreate = useCallback(() => {
    lastLookedUpIfsc.current = "";
    autoFilled.current = false;
    setIfscStatus({ loading: false, error: null });
    form.reset(emptyForm);
    setEditing(null);
    setDialogOpen(true);
  }, [form]);

  const openEdit = useCallback(
    (acc: BusinessBankAccount) => {
      lastLookedUpIfsc.current = normalizeIfsc(acc.ifscCode);
      autoFilled.current = false;
      setIfscStatus({ loading: false, error: null });
      form.reset({
        accountHolderName: acc.accountHolderName,
        bankAccountNumber: acc.bankAccountNumber,
        bankName: acc.bankName,
        branchName: acc.branchName,
        ifscCode: acc.ifscCode,
        bankCity: acc.bankCity,
        bankState: acc.bankState,
        isDefault: Boolean(acc.isDefault),
      });
      setEditing(acc);
      setDialogOpen(true);
    },
    [form],
  );

  const handleDialogOpenChange = useCallback(
    (open: boolean) => {
      setDialogOpen(open);
      if (!open) {
        setEditing(null);
        form.reset(emptyForm);
      }
    },
    [form],
  );

  const onSubmit = form.handleSubmit(async (vals) => {
    try {
      const payload = {
        accountHolderName: vals.accountHolderName.trim(),
        bankAccountNumber: normalizeBankAccountDigits(vals.bankAccountNumber),
        bankName: vals.bankName.trim(),
        branchName: vals.branchName.trim(),
        ifscCode: normalizeIfsc(vals.ifscCode),
        bankCity: vals.bankCity.trim(),
        bankState: vals.bankState.trim(),
        isDefault: vals.isDefault === true,
      };

      if (editing) {
        await updateMut.mutateAsync({
          bankAccountId: editing.id,
          body: payload,
        });
        showSuccessToast("Bank account updated");
      } else {
        await createMut.mutateAsync(payload);
        showSuccessToast("Bank account added");
      }
      handleDialogOpenChange(false);
    } catch (e) {
      showErrorToast(e instanceof Error ? e.message : null, "Couldn't save bank account");
    }
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMut.mutateAsync(deleteTarget.id);
      showSuccessToast("Bank account removed");
      setDeleteTarget(null);
    } catch (e) {
      showErrorToast(e instanceof Error ? e.message : null, "Couldn't delete bank account");
    }
  };

  const setDefault = async (acc: BusinessBankAccount) => {
    if (acc.isDefault) return;
    try {
      await updateMut.mutateAsync({
        bankAccountId: acc.id,
        body: { isDefault: true },
      });
      showSuccessToast("Primary account updated");
    } catch (e) {
      showErrorToast(e instanceof Error ? e.message : null, "Couldn't set primary account");
    }
  };

  if (!canView) return null;

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">Saved accounts</p>
          {canEdit ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 shrink-0 gap-1.5 px-3 text-xs"
              onClick={openCreate}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Add account
            </Button>
          ) : null}
        </div>

        {error ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            Couldn't load bank accounts. Refresh or try again.
          </p>
        ) : isPending ? (
          <div className="max-w-3xl space-y-2" aria-busy="true" aria-label="Loading bank accounts">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-lg border border-border/70 bg-background p-4"
              >
                <Skeleton className="mt-0.5 h-4 w-4 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-1.5">
                      <Skeleton className="h-4 w-44 max-w-full" />
                      <Skeleton className="h-3 w-full max-w-md" />
                      <div className="flex flex-wrap gap-4 pt-1">
                        <Skeleton className="h-3 w-32" />
                        <Skeleton className="h-3 w-28" />
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <Skeleton className="h-8 w-[4.25rem] rounded-md" />
                      <Skeleton className="h-8 w-8 rounded-md" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : accounts.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 rounded-lg border border-dashed border-border/60 bg-muted/10 px-6 py-6 text-center">
            <Landmark className="h-6 w-6 text-muted-foreground/40" aria-hidden />
            <p className="text-sm text-muted-foreground">
              {canEdit ? "No saved accounts yet." : "No saved accounts."}
            </p>
          </div>
        ) : (
          /* ── Account list ──────────────────────────────────────── */
          <div className="space-y-2" role="radiogroup" aria-label="Primary bank account">
            {accounts.map((acc) => {
              const isPrimary = Boolean(acc.isDefault);
              const bankLine = [acc.bankName, acc.branchName].filter(Boolean).join(" · ");
              const locationLine = [acc.bankCity, acc.bankState].filter(Boolean).join(", ");

              return (
                <div
                  key={acc.id}
                  className={cn(
                    "flex items-start gap-3 rounded-lg border p-4 transition-colors",
                    isPrimary
                      ? "border-primary/40 bg-primary/[0.03]"
                      : "border-border/70 bg-background hover:border-border",
                    canEdit && !isPrimary && "cursor-pointer",
                  )}
                  role="radio"
                  aria-checked={isPrimary}
                  onClick={canEdit && !isPrimary ? () => void setDefault(acc) : undefined}
                >
                  <div className="mt-0.5 shrink-0" aria-hidden>
                    <div
                      className={cn(
                        "flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors",
                        isPrimary
                          ? "border-primary bg-primary"
                          : "border-muted-foreground/40 bg-background",
                      )}
                    >
                      {isPrimary ? <div className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">
                            {acc.accountHolderName}
                          </p>
                          {isPrimary ? (
                            <span className="inline-flex items-center rounded bg-primary/10 px-1.5 py-0.5 text-xs font-semibold text-primary">
                              Primary
                            </span>
                          ) : null}
                        </div>
                        {bankLine ? (
                          <p className="text-xs text-muted-foreground">
                            {bankLine}
                            {locationLine ? (
                              <span className="text-muted-foreground/70"> · {locationLine}</span>
                            ) : null}
                          </p>
                        ) : null}
                        <div className="flex flex-wrap gap-4 pt-1 font-mono text-xs tabular-nums">
                          <span className="text-foreground">
                            {normalizeBankAccountDigits(acc.bankAccountNumber)}
                          </span>
                          <span className="text-muted-foreground">
                            {normalizeIfsc(acc.ifscCode)}
                          </span>
                        </div>
                      </div>

                      {/* Actions. stop click propagating to the radio wrapper */}
                      {canEdit ? (
                        <div
                          className="flex shrink-0 items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                            onClick={() => openEdit(acc)}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            aria-label={`Remove ${acc.accountHolderName}`}
                            onClick={() => setDeleteTarget(acc)}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent
          className="flex max-h-[min(90dvh,680px)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg"
          preventClose={createMut.isPending || updateMut.isPending}
        >
          <DialogHeader className="shrink-0 border-b border-border/80 px-6 py-4 text-left">
            <DialogTitle>{editing ? "Edit bank account" : "Add bank account"}</DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto overscroll-contain">
            <form
              id="bank-account-form"
              key={editing?.id ?? "new"}
              onSubmit={onSubmit}
              className="space-y-4 px-6 py-5"
            >
              {/* Holder + account number */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="ba-holder" required>
                    Account holder name
                  </Label>
                  <Input
                    id="ba-holder"
                    {...form.register("accountHolderName")}
                    autoComplete="name"
                  />
                  {form.formState.errors.accountHolderName ? (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.accountHolderName.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ba-number" required>
                    Account number
                  </Label>
                  <Input
                    id="ba-number"
                    inputMode="numeric"
                    className="financial-id w-full max-w-md"
                    {...form.register("bankAccountNumber")}
                    autoComplete="off"
                  />
                  {form.formState.errors.bankAccountNumber ? (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.bankAccountNumber.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ba-ifsc" required>
                    IFSC code
                  </Label>
                  <Input
                    id="ba-ifsc"
                    {...form.register("ifscCode")}
                    className="financial-id w-full max-w-[13rem] font-mono uppercase"
                    maxLength={11}
                    autoComplete="off"
                  />
                  {form.formState.errors.ifscCode ? (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.ifscCode.message}
                    </p>
                  ) : ifscStatus.loading ? (
                    <p className="text-xs text-muted-foreground">Fetching bank details…</p>
                  ) : ifscStatus.error ? (
                    <p className="text-xs text-destructive">{ifscStatus.error}</p>
                  ) : null}
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ba-bank" required>
                    Bank name
                  </Label>
                  <Input id="ba-bank" {...form.register("bankName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ba-branch" required>
                    Branch
                  </Label>
                  <Input id="ba-branch" {...form.register("branchName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ba-city" required>
                    City
                  </Label>
                  <Input id="ba-city" {...form.register("bankCity")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ba-state" required>
                    State
                  </Label>
                  <Input id="ba-state" {...form.register("bankState")} />
                </div>
              </div>

              <Separator />

              <button
                type="button"
                role="switch"
                aria-checked={form.watch("isDefault") === true}
                onClick={() => form.setValue("isDefault", !form.watch("isDefault"))}
                className={cn(
                  "flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors",
                  form.watch("isDefault")
                    ? "border-primary/40 bg-primary/[0.04]"
                    : "border-border/70 bg-background hover:border-border",
                )}
              >
                <div className="mt-0.5 shrink-0" aria-hidden>
                  <div
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors",
                      form.watch("isDefault")
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/40",
                    )}
                  >
                    {form.watch("isDefault") ? (
                      <div className="h-1.5 w-1.5 rounded-full bg-white" />
                    ) : null}
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">Set as primary account</p>
                </div>
              </button>
            </form>
          </div>

          <DialogFooter className="shrink-0 gap-2 border-t border-border/80 bg-muted/20 px-6 py-4 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleDialogOpenChange(false)}
              disabled={createMut.isPending || updateMut.isPending}
            >
              Cancel
            </Button>
            <LoadingButton
              type="submit"
              form="bank-account-form"
              loading={createMut.isPending || updateMut.isPending}
              loadingLabel={editing ? "Saving..." : "Adding..."}
            >
              {editing ? "Save changes" : "Add account"}
            </LoadingButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        title="Remove this bank account?"
        description="Invoices that reference it may show outdated payment details until updated."
        confirmText="Remove"
        variant="destructive"
        confirming={deleteMut.isPending}
        confirmingText="Removing..."
      />
    </>
  );
}
