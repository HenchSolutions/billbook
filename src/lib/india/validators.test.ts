import { describe, expect, test } from "bun:test";
import {
  isValidGstin,
  isValidHsnCode,
  isValidIndianPincode,
  isValidPan,
} from "@/lib/india/validators";

describe("India validators", () => {
  test("GSTIN", () => {
    expect(isValidGstin("27AAPFU0939F1ZV")).toBeTruthy();
    expect(isValidGstin(" 27aapfu0939f1zv ")).toBeTruthy();
    expect(isValidGstin("27AAPFU0939F1ZVX")).toBeFalsy();
    expect(isValidGstin("27AAPFU0939F0ZV")).toBeFalsy();
    expect(isValidGstin("")).toBeFalsy();
    expect(isValidGstin(null)).toBeFalsy();
  });
  test("PAN", () => {
    expect(isValidPan("ABCDE1234F")).toBeTruthy();
    expect(isValidPan("ABCD12345F")).toBeFalsy();
  });
  test("HSN accepts 4, 6 or 8 digits only", () => {
    expect(isValidHsnCode("1234")).toBeTruthy();
    expect(isValidHsnCode("123456")).toBeTruthy();
    expect(isValidHsnCode("12345678")).toBeTruthy();
    expect(isValidHsnCode("12345")).toBeFalsy();
    expect(isValidHsnCode("12AB")).toBeFalsy();
  });
  test("pincode", () => {
    expect(isValidIndianPincode("110001")).toBeTruthy();
    expect(isValidIndianPincode("011001")).toBeFalsy();
    expect(isValidIndianPincode("11000")).toBeFalsy();
  });
});
