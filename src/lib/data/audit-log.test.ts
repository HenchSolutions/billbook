import { expect, test } from "bun:test";
import {
  buildAuditHighlightParams,
  getAuditActivityTitle,
  getAuditChangeHighlights,
  getAuditRecordHref,
} from "./audit-log";

const describeLog = (
  action: string,
  resourceType: string,
  changes: Record<string, unknown>,
  resourceName?: string,
) => {
  const log = { action, resourceType, changes, resourceName, actorName: "Ravi" };
  return [
    getAuditActivityTitle(log),
    getAuditChangeHighlights(changes, buildAuditHighlightParams(log, undefined)),
  ];
};

test("log entries read as plain sentences without internal IDs", () => {
  expect(
    describeLog("CREATE", "OUTBOUND_PAYMENT", {
      category: "PARTY_PAYMENT",
      amount: "75.00",
      paymentNumber: "PAY-000036",
      partyId: 13,
      invoiceId: null,
      partyName: "Asha Stores",
    }),
  ).toEqual([
    "Ravi recorded payment PAY-000036 to Asha Stores (₹75.00)",
    "Category: Party payment",
  ]);
  expect(
    describeLog("CANCEL", "RECEIPT", {
      receiptNumber: "REC-000097",
      partyId: 10,
      totalAmount: "250.00",
      openingBalanceSettlement: "0.00",
      allocations: {},
    }),
  ).toEqual(["Ravi cancelled receipt REC-000097", "Total amount: ₹250.00"]);
});

test("deleted records have no link", () => {
  expect(getAuditRecordHref({ action: "UPDATE", resourceType: "INVOICE", resourceId: 7 })).toBe(
    "/invoices/7",
  );
  expect(getAuditRecordHref({ action: "DELETE", resourceType: "ITEM", resourceId: 7 })).toBeNull();
});
