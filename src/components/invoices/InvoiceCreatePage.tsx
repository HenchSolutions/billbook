"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ErrorBanner from "@/components/ErrorBanner";
import PageHeader from "@/components/PageHeader";
import ConfirmDialog from "@/components/dialogs/ConfirmDialog";
import ItemDialog from "@/components/dialogs/ItemDialog";
import PartyDialog from "@/components/dialogs/PartyDialog";
import { useInvoiceCreateState } from "@/hooks/invoices";
import { PartyAndDatesCards } from "@/components/invoices/invoice-create/PartyAndDatesCards";
import { LineEditorSection } from "@/components/invoices/invoice-create/LineEditorSection";
import { InvoiceTotalsSummary } from "@/components/invoices/invoice-create/InvoiceTotalsSummary";
import { ResizableNotesSummaryRow } from "@/components/invoices/invoice-create/ResizableNotesSummaryRow";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { usePermissions } from "@/hooks/use-permissions";
import { useUnsavedGuard } from "@/hooks/use-unsaved-guard";
import { P } from "@/constants/permissions";
import { isPurchaseVendorBillMetaType } from "@/lib/invoice/invoice";
import type { InvoiceType } from "@/types/invoice";

interface InvoiceCreatePageProps {
  initialType: InvoiceType;
  initialSourceInvoiceId?: number;
  /** When set, full create UI edits this draft (PUT) instead of creating. */
  editInvoiceId?: number;
}

export function InvoiceCreatePage({
  initialType,
  initialSourceInvoiceId,
  editInvoiceId,
}: InvoiceCreatePageProps) {
  const state = useInvoiceCreateState(initialType, {
    sourceInvoiceId: initialSourceInvoiceId,
    editInvoiceId,
  });
  const router = useRouter();
  const [touched, setTouched] = useState(false);
  const isNewBill = editInvoiceId == null && initialSourceInvoiceId == null;
  const { pendingHref, clearPendingHref } = useUnsavedGuard(
    touched || (isNewBill && (state.party != null || state.addedLines.length > 0)),
  );
  const copy = state.createCopy;
  const { can } = usePermissions();
  const showNumberRow =
    state.isEditMode || state.isNextInvoiceNumberPending || Boolean(state.nextInvoiceNumber);
  const displayNumber = state.isEditMode ? state.editingInvoiceNumber : state.nextInvoiceNumber;
  const numberPending = state.isEditMode
    ? state.isEditingInvoiceLoading
    : state.isNextInvoiceNumberPending;
  const backHref =
    state.isEditMode && editInvoiceId != null ? `/invoices/${editInvoiceId}` : state.pageMeta.path;
  const backLabel =
    state.isEditMode && editInvoiceId != null
      ? "Back to invoice"
      : `Back to ${state.pageMeta.label.toLowerCase()}s`;
  const documentNumberLabel =
    initialType === "SALE_RETURN" || initialType === "PURCHASE_RETURN"
      ? "Return no."
      : "Invoice no.";

  return (
    <div
      className="page-container max-w-[96rem] animate-fade-in space-y-4"
      onInput={() => setTouched(true)}
    >
      <PageHeader
        title={
          state.isEditMode
            ? `Edit ${state.pageMeta.label.toLowerCase()}`
            : `Create ${state.pageMeta.label.toLowerCase()}`
        }
        backHref={backHref}
        backLabel={backLabel}
      />

      <ErrorBanner error={state.stockEntriesError} fallbackMessage={copy.loadErrorMessage} />

      {state.returnLinkedSourceBlockedReason ? (
        <div
          className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
          role="alert"
        >
          {state.returnLinkedSourceBlockedReason}
        </div>
      ) : null}

      <PartyAndDatesCards
        invoiceType={initialType}
        party={state.party}
        onPartyChange={state.setParty}
        consignees={state.consignees}
        selectedConsigneeId={state.selectedConsigneeId}
        onConsigneeChange={state.setSelectedConsigneeId}
        isConsigneesLoading={state.isConsigneesLoading}
        addressRoleLabel={state.addressRoleLabel}
        partiesQueryType={state.partyType}
        onAddParty={state.handleOpenAddParty}
        invoiceDate={state.invoiceDate}
        onInvoiceDateChange={state.setInvoiceDate}
        dueDate={state.dueDate}
        onDueDateChange={state.setDueDate}
        sellingPriceMarginPercent={
          initialType === "PURCHASE_INVOICE" ? state.sellingPriceMarginPercent : undefined
        }
        onSellingPriceMarginChange={
          initialType === "PURCHASE_INVOICE" ? state.handleSellingPriceMarginChange : undefined
        }
        partyErrorText={state.submitFieldErrors.party}
        sellingMarginErrorText={state.submitFieldErrors.sellingMargin}
        originalBillNumber={
          isPurchaseVendorBillMetaType(initialType) ? state.originalBillNumber : undefined
        }
        onOriginalBillNumberChange={
          isPurchaseVendorBillMetaType(initialType) ? state.setOriginalBillNumber : undefined
        }
        originalBillDate={
          isPurchaseVendorBillMetaType(initialType) ? state.originalBillDate : undefined
        }
        onOriginalBillDateChange={
          isPurchaseVendorBillMetaType(initialType) ? state.setOriginalBillDate : undefined
        }
        paymentTermsDays={
          isPurchaseVendorBillMetaType(initialType) ? state.paymentTermsDays : undefined
        }
        onPaymentTermsDaysChange={
          isPurchaseVendorBillMetaType(initialType) ? state.setPaymentTermsDays : undefined
        }
        invoiceDocumentBanner={{
          visible: showNumberRow,
          loading: numberPending,
          documentNumber: displayNumber ?? undefined,
          numberLabel: documentNumberLabel,
        }}
        saleBankAccountSelect={
          initialType === "SALE_INVOICE"
            ? {
                value: state.saleBankSelectValue,
                onValueChange: state.setSaleBankSelectValue,
                accounts: state.bankAccounts,
                isLoading: state.isBankAccountsLoading,
              }
            : undefined
        }
      />

      <LineEditorSection
        returnValidationWarning={state.returnQtyBlockReason}
        invoiceType={initialType}
        interState={state.interState}
        draftLine={state.draftLine}
        addedLines={state.addedLines}
        stockSearchOpen={state.stockSearchOpen}
        setStockSearchOpen={state.setStockSearchOpen}
        stockSearchText={state.stockSearchText}
        setStockSearchText={state.setStockSearchText}
        stockEntries={state.stockEntries}
        filteredStockChoices={state.filteredStockChoices}
        itemsWithoutStockOptions={state.itemsWithoutStockOptions}
        onSelectChoice={state.handleStockChoiceSelect}
        onAddStockForItem={state.handleAddStockForItem}
        onAddNewItem={state.handleAddItemClick}
        onLineQuantityChange={state.handleLineQuantityChange}
        onLineDiscountChange={state.handleLineDiscountChange}
        onLineDiscountAmountChange={state.handleLineDiscountAmountChange}
        updateLine={state.updateLine}
        addCurrentLine={state.addCurrentLine}
        removeAddedLine={state.removeAddedLine}
        applySuggestedQtyForLine={state.applySuggestedQtyForLine}
        stockLineIssues={state.stockLineIssues}
        focusedIssueLineId={state.focusedIssueLineId}
        qtyAutoAdjusted={state.qtyAutoAdjusted}
        unitPriceFloorWarning={state.unitPriceFloorWarning}
        unitPriceFloorIsError={state.unitPriceFloorIsError}
        onPurchaseUnitPriceChange={
          initialType === "PURCHASE_INVOICE" || initialType === "PURCHASE_RETURN"
            ? state.handlePurchaseUnitPriceChange
            : undefined
        }
        onSalesUnitPriceChange={
          initialType === "SALE_INVOICE" ? state.handleSalesUnitPriceChange : undefined
        }
        onSalesUnitPriceBlur={
          initialType === "SALE_INVOICE" ? state.handleSalesUnitPriceBlur : undefined
        }
        stockPickerMode={initialType === "PURCHASE_INVOICE" ? "catalog" : "stockEntries"}
        filteredCatalogItems={
          initialType === "PURCHASE_INVOICE" ? state.filteredPurchaseCatalogItems : []
        }
        onSelectCatalogItem={
          initialType === "PURCHASE_INVOICE" ? state.handlePurchaseCatalogItemSelect : undefined
        }
        showAddItemOption={
          initialType === "PURCHASE_INVOICE"
            ? state.purchaseShowAddItemOption
            : state.showAddItemOption
        }
      />

      <ResizableNotesSummaryRow
        notes={
          <div className="w-full space-y-2 pt-1">
            <Label htmlFor="notes" className="text-sm font-medium text-foreground">
              Notes (optional)
            </Label>
            <Textarea
              id="notes"
              value={state.notes}
              onChange={(e) => state.setNotes(e.target.value)}
              rows={4}
              className="min-h-[100px] w-full resize-y bg-background"
              placeholder="Terms, bank details, or other remarks…"
            />
          </div>
        }
        summary={
          <InvoiceTotalsSummary
            variant={initialType === "SALE_RETURN" ? "returnTotal" : "default"}
            summaryTitle={copy.summaryTitle}
            summary={state.summary}
            autoRoundOff={state.autoRoundOff}
            onAutoRoundOffChange={(checked) => {
              state.setAutoRoundOff(checked);
              if (!checked && state.roundOffAmount.trim() === "0") {
                state.setRoundOffAmount("");
              }
            }}
            roundOffInputValue={state.roundOffInputValue}
            onRoundOffAmountChange={state.setRoundOffAmount}
            submitBlockedHint={
              state.returnLinkedSourceBlockedReason ?? state.returnQtySubmitShortHint
            }
            isPending={state.saveInvoice.isPending}
            onCreate={state.handleCreate}
            shortLabel={state.pageMeta.label.toLowerCase()}
            submitLabel={
              state.isEditMode ? `Save ${state.pageMeta.label.toLowerCase()}` : undefined
            }
          />
        }
      />

      <PartyDialog
        open={state.addPartyDialogOpen}
        onOpenChange={(open) => {
          state.setAddPartyDialogOpen(open);
          if (!open) state.setPendingPartyName("");
        }}
        defaultType={state.partyType}
        typeLocked
        initialName={state.pendingPartyName}
        onSuccess={state.handlePartyCreated}
      />

      <ItemDialog
        open={state.addItemDialogOpen}
        onOpenChange={(open) => {
          state.setAddItemDialogOpen(open);
          if (!open) state.setPendingItemName("");
        }}
        initialName={state.pendingItemName}
        canManageUnits={can(P.item.unit.manage)}
        onSuccess={state.handleItemCreated}
      />

      <ConfirmDialog
        open={pendingHref != null}
        onOpenChange={(open) => {
          if (!open) clearPendingHref();
        }}
        onConfirm={() => {
          if (pendingHref) router.push(pendingHref);
          clearPendingHref();
        }}
        title="Leave without saving?"
        description="What you entered here has not been saved and will be lost."
        confirmText="Leave"
        cancelText="Keep editing"
        variant="destructive"
      />
    </div>
  );
}
