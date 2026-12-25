import { describe, expect, test } from "bun:test";
import {
  gstinString,
  optionalPhone10,
  requiredPriceString,
  strongPasswordSchema,
  unsignedPriceString,
} from "@/lib/core/validation-schemas";

const ok = (schema: { safeParse: (v: unknown) => { success: boolean } }, v: unknown) =>
  schema.safeParse(v).success;

describe("validation schemas", () => {
  test("requiredPriceString needs a positive amount with at most 2 decimals", () => {
    expect(ok(requiredPriceString, "10.5")).toBeTruthy();
    expect(ok(requiredPriceString, "0")).toBeFalsy();
    expect(ok(requiredPriceString, "10.555")).toBeFalsy();
    expect(ok(requiredPriceString, "-5")).toBeFalsy();
    expect(ok(requiredPriceString, "")).toBeFalsy();
  });
  test("unsignedPriceString allows empty but not negatives", () => {
    expect(ok(unsignedPriceString, "")).toBeTruthy();
    expect(ok(unsignedPriceString, "100")).toBeTruthy();
    expect(ok(unsignedPriceString, "-1")).toBeFalsy();
  });
  test("gstinString is empty or a well-formed uppercase GSTIN", () => {
    expect(ok(gstinString, "")).toBeTruthy();
    expect(ok(gstinString, "27AAPFU0939F1ZV")).toBeTruthy();
    expect(ok(gstinString, "27aapfu0939f1zv")).toBeFalsy();
    expect(ok(gstinString, "27AAPFU0939F1Z")).toBeFalsy();
    expect(ok(gstinString, "NOTAGSTIN12345Z")).toBeFalsy();
  });
  test("phone is empty or exactly 10 digits", () => {
    expect(ok(optionalPhone10, "")).toBeTruthy();
    expect(ok(optionalPhone10, "9876543210")).toBeTruthy();
    expect(ok(optionalPhone10, "98765")).toBeFalsy();
  });
  test("strong password", () => {
    expect(ok(strongPasswordSchema, "Abcdefg1")).toBeTruthy();
    expect(ok(strongPasswordSchema, "abcdefg1")).toBeFalsy();
    expect(ok(strongPasswordSchema, "Abcdefgh")).toBeFalsy();
    expect(ok(strongPasswordSchema, "Ab1")).toBeFalsy();
  });
});
