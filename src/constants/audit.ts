/** Audit log action filter options, worded as on the badges. */
export const ACTION_FILTER_OPTIONS = [
  { value: "ALL", label: "All actions" },
  { value: "CREATE", label: "Created" },
  { value: "UPDATE", label: "Updated" },
  { value: "FINALIZE", label: "Finalised" },
  { value: "CANCEL", label: "Cancelled" },
  { value: "DELETE", label: "Deleted" },
  { value: "DEACTIVATE", label: "Deactivated" },
] as const;

/** Record filter options. The value lists the logged record types that belong together. */
export const RECORD_FILTER_OPTIONS = [
  { value: "ALL", label: "All records" },
  { value: "INVOICE,INVOICE_COMMUNICATION", label: "Invoices" },
  { value: "RECEIPT", label: "Receipts" },
  { value: "OUTBOUND_PAYMENT,PAYMENT", label: "Payments" },
  { value: "CREDIT_NOTE", label: "Credit notes" },
  { value: "PARTY", label: "Customers and vendors" },
  { value: "ITEM,CATEGORY,UNIT", label: "Items, categories and units" },
  { value: "STOCK_ENTRY,STOCK_ADJUSTMENT,LOW_STOCK_THRESHOLD", label: "Stock" },
] as const;

/** Resource / action strings used when resolving invoice update diffs in audit UI. */
export const AUDIT_RESOURCE_INVOICE = "INVOICE" as const;
export const AUDIT_ACTION_UPDATE = "UPDATE" as const;

export const ACTION_VERBS: Record<string, string> = {
  CREATE: "created",
  UPDATE: "updated",
  DELETE: "deleted",
  FINALIZE: "finalised",
  CANCEL: "cancelled",
  ACTIVATE: "activated",
  DEACTIVATE: "deactivated",
};

/** Icon tile and badge colours. */
export const ACTION_TONES: Record<string, string> = {
  CREATE: "bg-status-paid-bg text-status-paid",
  FINALIZE: "bg-accent/10 text-primary",
  UPDATE: "bg-status-pending-bg text-status-pending-fg",
  CANCEL: "bg-destructive/10 text-destructive",
  DELETE: "bg-destructive/10 text-destructive",
};

export const RESOURCE_TYPE_LABELS: Record<string, string> = {
  ITEM: "Item",
  LOW_STOCK_THRESHOLD: "Low stock threshold",
  PARTY: "Party",
  CATEGORY: "Category",
  STOCK_ENTRY: "Stock entry",
  STOCK_ADJUSTMENT: "Stock adjustment",
  INVOICE: "Invoice",
  PAYMENT: "Payment",
  CREDIT_NOTE: "Credit note",
  UNIT: "Unit",
  INVOICE_COMMUNICATION: "Invoice message",
  RECEIPT: "Receipt",
  OUTBOUND_PAYMENT: "Payment",
};

export const IRRELEVANT_UPDATE_KEYS = new Set([
  "actorUserId",
  "actorName",
  "businessId",
  "resourceId",
]);

export const HIDDEN_HIGHLIGHT_KEYS = new Set([
  "actorUserId",
  "actorName",
  "businessId",
  "resourceId",
  "itemId",
  "isActive",
  "partyId",
  "invoiceId",
  "stockEntryId",
  "supplierId",
  "categoryId",
  "creditNoteId",
  "consigneeId",
  "unitId",
]);
