import { afterEach, describe, expect, test } from "bun:test";
import { lookupIfscCode } from "@/lib/india/ifsc";

const realFetch = globalThis.fetch;
const mockFetch = (res: Response) => {
  globalThis.fetch = (async () => res) as typeof fetch;
};
afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("lookupIfscCode", () => {
  test("rejects a malformed code without calling the network", async () => {
    let called = false;
    globalThis.fetch = (async () => {
      called = true;
      return new Response("{}");
    }) as typeof fetch;
    let message = "";
    try {
      await lookupIfscCode("ABC");
    } catch (e) {
      message = (e as Error).message;
    }
    expect(message).toContain("11-character");
    expect(called).toBeFalsy();
  });

  test("maps the bank details and normalises missing fields", async () => {
    mockFetch(
      Response.json({
        BANK: "HDFC Bank",
        BRANCH: "Mumbai",
        CITY: "MUMBAI",
        STATE: "MAHARASHTRA",
        NEFT: true,
      }),
    );
    const r = await lookupIfscCode(" hdfc0000001 ");
    expect(r.BANK).toBe("HDFC Bank");
    expect(r.STATE).toBe("MAHARASHTRA");
    expect(r.MICR).toBe("");
    expect(r.NEFT).toBeTruthy();
    expect(r.UPI).toBeFalsy();
  });

  test("404 means invalid code", async () => {
    mockFetch(new Response("Not Found", { status: 404 }));
    let message = "";
    try {
      await lookupIfscCode("ZZZZ0000000");
    } catch (e) {
      message = (e as Error).message;
    }
    expect(message).toContain("Invalid IFSC");
  });
});
