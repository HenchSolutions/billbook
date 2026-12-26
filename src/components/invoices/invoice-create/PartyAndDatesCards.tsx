"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateField } from "@/components/invoices/invoice-create/DateField";
import { Input } from "@/components/ui/input";
import { PartyAutocomplete } from "@/components/invoices/PartyAutocomplete";
import { getInvoiceTypeCreateCopy } from "@/lib/invoice/invoice";
import {
  formatConsigneeAddressInline,
  formatPartyAddressInline,
} from "@/lib/party/party-address-display";
import { toISODateString } from "@/lib/core/date";
import type { Party, PartyConsignee, PartyType } from "@/types/party";
import { isPurchaseVendorBillMetaType } from "@/lib/invoice/invoice";
import { cn } from "@/lib/core/utils";
import type { InvoiceType } from "@/types/invoice";
import type { BusinessBankAccount } from "@/types/bank-account";
import { maskBankAccountNumber } from "@/lib/business/bank-account-validation";

interface PartyAndDatesCardsProps {
  invoiceType: InvoiceType;
  party: Party | null;
  onPartyChange: (party: Party | null) => void;
  consignees: PartyConsignee[];
  selectedConsigneeId: number | null;
  onConsigneeChange: (id: number | null) => void;
  isConsigneesLoading?: boolean;
  addressRoleLabel?: string;
  partiesQueryType: PartyType;
  onAddParty: (onCreated: (party: Party) => void, draftName?: string) => void;
  invoiceDate: string;
  onInvoiceDateChange: (value: string) => void;
  dueDate: string;
  onDueDateChange: (value: string) => void;
  /** Purchase invoice / purchase return: margin % on cost (required). */
  sellingPriceMarginPercent?: string;
  onSellingPriceMarginChange?: (value: string) => void;
  /** Vendor bill metadata (purchase invoice only). */
  originalBillNumber?: string;
  onOriginalBillNumberChange?: (value: string) => void;
  originalBillDate?: string;
  onOriginalBillDateChange?: (value: string) => void;
  paymentTermsDays?: string;
  onPaymentTermsDaysChange?: (value: string) => void;
  /** Inline validation under party search. */
  partyErrorText?: string | null;
  /** Inline validation under selling margin (purchase types). */
  sellingMarginErrorText?: string | null;
  /** Document number only (business name is in the app shell; keeps this card compact). */
  invoiceDocumentBanner?: {
    visible: boolean;
    loading: boolean;
    documentNumber?: string;
    numberLabel?: string;
  };
  /** Sale invoice only. saved bank account for PDF payment block */
  saleBankAccountSelect?: {
    value: string;
    onValueChange: (value: string) => void;
    accounts: BusinessBankAccount[];
    isLoading: boolean;
  };
}

function getSaleBankAccountTitle(account: BusinessBankAccount): string {
  const label = account.label?.trim();
  const isPrimaryAlias = label ? /^primary(?:\s*\(from profile\))?$/i.test(label) : false;

  if (label && !isPrimaryAlias) {
    return `${label} · ${account.bankName}`;
  }

  return account.bankName;
}

export function PartyAndDatesCards({
  invoiceType,
  party,
  onPartyChange,
  consignees,
  selectedConsigneeId,
  onConsigneeChange,
  isConsigneesLoading = false,
  addressRoleLabel = "Delivery address",
  partiesQueryType,
  onAddParty,
  invoiceDate,
  onInvoiceDateChange,
  dueDate,
  onDueDateChange,
  sellingPriceMarginPercent,
  onSellingPriceMarginChange,
  originalBillNumber,
  onOriginalBillNumberChange,
  originalBillDate,
  onOriginalBillDateChange,
  paymentTermsDays,
  onPaymentTermsDaysChange,
  partyErrorText,
  sellingMarginErrorText,
  invoiceDocumentBanner,
  saleBankAccountSelect,
}: PartyAndDatesCardsProps) {
  const copy = getInvoiceTypeCreateCopy(invoiceType);
  const todayIso = toISODateString(new Date());
  const showVendorBillFields =
    isPurchaseVendorBillMetaType(invoiceType) &&
    originalBillNumber !== undefined &&
    onOriginalBillNumberChange &&
    originalBillDate !== undefined &&
    onOriginalBillDateChange &&
    paymentTermsDays !== undefined &&
    onPaymentTermsDaysChange;
  const isReturn = invoiceType === "SALE_RETURN" || invoiceType === "PURCHASE_RETURN";
  const invoiceDateLabel = isReturn ? "Return date" : "Invoice date";
  const showSellingPriceMargin =
    invoiceType === "PURCHASE_INVOICE" &&
    sellingPriceMarginPercent !== undefined &&
    onSellingPriceMarginChange;
  const primaryAddressOptionLabel = "Primary address";
  const primaryAddressLine = formatPartyAddressInline(party) || "No address";
  /** Keeps Radix Select controlled before party loads (`undefined` would flip uncontrolled → controlled). */
  const NO_PARTY_VALUE = "__NO_PARTY__";
  const consigneeSelectValue = !party
    ? NO_PARTY_VALUE
    : selectedConsigneeId == null
      ? "__PRIMARY__"
      : String(selectedConsigneeId);
  const selectedConsignee = consignees.find((c) => c.id === selectedConsigneeId) ?? null;
  const selectedTitle = selectedConsignee
    ? selectedConsignee.label?.trim() || selectedConsignee.consigneeName
    : primaryAddressOptionLabel;
  const selectedAddressLine = selectedConsignee
    ? formatConsigneeAddressInline(selectedConsignee)
    : primaryAddressLine;

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{copy.partyCardTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div id="invoice-create-party-field" className="space-y-2">
            <Label required>{copy.partyLabel}</Label>
            <PartyAutocomplete
              value={party}
              onValueChange={onPartyChange}
              serverSearch
              partiesQueryType={partiesQueryType}
              placeholder={`Search ${copy.partyPlaceholder}...`}
              addLabel={copy.addPartyLabel}
              onAddParty={onAddParty}
              inputId="invoice-create-party-input"
              errorText={partyErrorText}
            />
          </div>
          <div className="space-y-2">
            <Label>{addressRoleLabel}</Label>
            <Select
              value={consigneeSelectValue}
              onValueChange={(value) => {
                if (value === NO_PARTY_VALUE) return;
                onConsigneeChange(value === "__PRIMARY__" ? null : Number(value));
              }}
              disabled={!party || isConsigneesLoading}
            >
              <SelectTrigger
                aria-label={addressRoleLabel}
                className="min-h-[3.75rem] items-start rounded-lg border-border/70 px-3 py-2.5 text-left [&>span]:line-clamp-none"
              >
                <div className="flex min-w-0 flex-1 flex-col text-left">
                  <span className="truncate text-sm font-medium leading-5 text-foreground">
                    {party ? selectedTitle : `Select ${copy.partyLabel.toLowerCase()} first`}
                  </span>
                  {party ? (
                    <span className="mt-0.5 truncate text-xs leading-4 text-muted-foreground">
                      {selectedAddressLine || "No address saved"}
                    </span>
                  ) : null}
                </div>
              </SelectTrigger>
              <SelectContent>
                {!party ? (
                  <SelectItem value={NO_PARTY_VALUE} disabled>
                    {`Select ${copy.partyLabel.toLowerCase()} first`}
                  </SelectItem>
                ) : (
                  <>
                    <SelectItem value="__PRIMARY__" className="py-2">
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">{primaryAddressOptionLabel}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {primaryAddressLine}
                        </span>
                      </div>
                    </SelectItem>
                    {consignees.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)} className="py-2">
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-medium">
                            {c.label?.trim() || c.consigneeName}
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            {formatConsigneeAddressInline(c) || "No address"}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
          {showVendorBillFields ? (
            <div className="grid gap-3 border-t border-border/60 pt-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="original-bill-no" required>
                  Original bill no.
                </Label>
                <Input
                  id="original-bill-no"
                  type="text"
                  maxLength={100}
                  value={originalBillNumber}
                  onChange={(e) => onOriginalBillNumberChange(e.target.value)}
                  placeholder="Vendor’s bill number"
                  className="h-8"
                  autoComplete="off"
                />
              </div>
              <DateField
                label="Original bill date"
                value={originalBillDate}
                onChange={onOriginalBillDateChange}
                maxDate={todayIso}
                required
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{copy.detailsCardTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {invoiceDocumentBanner?.visible ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-border/60 bg-muted/20 px-3 py-2.5">
                <span className="text-xs font-medium text-muted-foreground">
                  {invoiceDocumentBanner.numberLabel ?? "Document no."}
                </span>
                <span className="text-muted-foreground/45" aria-hidden>
                  -
                </span>
                {invoiceDocumentBanner.loading ? (
                  <Skeleton className="h-6 w-36 rounded-md" />
                ) : (
                  <span className="text-base font-semibold tabular-nums tracking-tight text-foreground">
                    {invoiceDocumentBanner.documentNumber ?? "-"}
                  </span>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <DateField
                  label={invoiceDateLabel}
                  value={invoiceDate}
                  onChange={onInvoiceDateChange}
                  required
                />
                {isReturn ? null : (
                  <DateField
                    label="Due date"
                    value={dueDate}
                    onChange={onDueDateChange}
                    minDate={invoiceDate || todayIso}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <DateField
                label={invoiceDateLabel}
                value={invoiceDate}
                onChange={onInvoiceDateChange}
                required
              />
              {isReturn ? null : (
                <DateField
                  label="Due date"
                  value={dueDate}
                  onChange={onDueDateChange}
                  minDate={invoiceDate || todayIso}
                />
              )}
            </div>
          )}
          {showVendorBillFields && showSellingPriceMargin ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="payment-terms-days">Payment terms (days)</Label>
                <Input
                  id="payment-terms-days"
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 30"
                  value={paymentTermsDays}
                  onChange={(e) => onPaymentTermsDaysChange(e.target.value)}
                  className="h-8 w-full tabular-nums"
                  autoComplete="off"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="selling-price-margin" required>
                  Selling margin (%)
                </Label>
                <Input
                  id="selling-price-margin"
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g. 20"
                  value={sellingPriceMarginPercent}
                  onChange={(e) => onSellingPriceMarginChange(e.target.value)}
                  aria-invalid={Boolean(sellingMarginErrorText)}
                  aria-describedby={
                    sellingMarginErrorText ? "selling-price-margin-error" : undefined
                  }
                  className={cn(
                    "h-8 w-full tabular-nums",
                    sellingMarginErrorText &&
                      "border-destructive focus-visible:ring-destructive/40",
                  )}
                  autoComplete="off"
                />
                {sellingMarginErrorText ? (
                  <p
                    id="selling-price-margin-error"
                    role="alert"
                    className="text-sm text-destructive"
                  >
                    {sellingMarginErrorText}
                  </p>
                ) : null}
              </div>
            </div>
          ) : showVendorBillFields ? (
            <div className="space-y-2">
              <Label htmlFor="payment-terms-days">Payment terms (days)</Label>
              <Input
                id="payment-terms-days"
                type="text"
                inputMode="numeric"
                placeholder="e.g. 30"
                value={paymentTermsDays}
                onChange={(e) => onPaymentTermsDaysChange(e.target.value)}
                className="h-8 max-w-xs tabular-nums"
                autoComplete="off"
              />
            </div>
          ) : showSellingPriceMargin ? (
            <div className="space-y-2">
              <Label htmlFor="selling-price-margin" required>
                Selling margin (%)
              </Label>
              <Input
                id="selling-price-margin"
                type="text"
                inputMode="decimal"
                placeholder="e.g. 20"
                value={sellingPriceMarginPercent}
                onChange={(e) => onSellingPriceMarginChange(e.target.value)}
                aria-invalid={Boolean(sellingMarginErrorText)}
                aria-describedby={sellingMarginErrorText ? "selling-price-margin-error" : undefined}
                className={cn(
                  "h-8 max-w-xs tabular-nums",
                  sellingMarginErrorText && "border-destructive focus-visible:ring-destructive/40",
                )}
                autoComplete="off"
              />
              {sellingMarginErrorText ? (
                <p
                  id="selling-price-margin-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {sellingMarginErrorText}
                </p>
              ) : null}
            </div>
          ) : null}
          {saleBankAccountSelect ? (
            <div className="space-y-2 border-t border-border/60 pt-3">
              <Label htmlFor="sale-bank-account">Bank details on invoice</Label>
              <Select
                value={saleBankAccountSelect.value}
                onValueChange={saleBankAccountSelect.onValueChange}
                disabled={saleBankAccountSelect.isLoading}
              >
                <SelectTrigger id="sale-bank-account" className="h-auto min-h-10 w-full">
                  <SelectValue
                    placeholder={
                      saleBankAccountSelect.isLoading ? "Loading accounts…" : "Choose bank account"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">No bank account on invoice</SelectItem>
                  {saleBankAccountSelect.accounts.map((a) => {
                    const title = getSaleBankAccountTitle(a);
                    const tail = maskBankAccountNumber(a.bankAccountNumber);
                    return (
                      <SelectItem key={a.id} value={String(a.id)}>
                        <span className="flex flex-wrap items-center gap-x-1">
                          <span>{title}</span>
                          <span className="text-muted-foreground">{tail}</span>
                          {a.isDefault ? (
                            <span className="rounded bg-muted px-1 text-xs font-medium uppercase">
                              Primary
                            </span>
                          ) : null}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                The default bank account is selected automatically for sale invoices. Choose{" "}
                <strong className="font-medium text-foreground">No bank account on invoice</strong>{" "}
                to keep the PDF payment block empty. The owner manages accounts under My profile.
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
