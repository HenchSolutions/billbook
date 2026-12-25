import { afterEach, expect, test } from "bun:test";
import { api } from "./client";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const keyOf = (init?: RequestInit) => (init?.headers as Record<string, string>)["Idempotency-Key"];
const answer = () => Response.json({ success: true, data: { id: 1 } });

test("clicking save twice sends one request", async () => {
  let sent = 0;
  globalThis.fetch = (async () => {
    sent++;
    await new Promise((resolve) => setTimeout(resolve, 5));
    return answer();
  }) as unknown as typeof fetch;

  const body = { partyId: 1, totalAmount: "15" };
  await Promise.all([api.post("/receipts", body, "a"), api.post("/receipts", body, "b")]);
  expect(sent).toBe(1);

  await api.post("/receipts", body, "c");
  expect(sent).toBe(2);
});

test("trying again after a lost connection reuses the first key, then forgets it", async () => {
  const keys: string[] = [];
  let online = false;
  globalThis.fetch = (async (_url: string, init?: RequestInit) => {
    keys.push(keyOf(init));
    if (!online) throw new TypeError("Failed to fetch");
    return answer();
  }) as unknown as typeof fetch;

  const body = { partyId: 2, totalAmount: "20" };
  await api.post("/receipts", body, "first").catch(() => {});
  online = true;
  await api.post("/receipts", body, "second");
  await api.post("/receipts", body, "third");
  expect(keys).toEqual(["first", "first", "third"]);
});

test("losing the connection while renewing the sign-in doesn't sign you out", async () => {
  const store = new Map<string, string>([["billbook_refresh_token", "r1"]]);
  const localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
  Object.assign(globalThis, { window: new EventTarget(), localStorage });
  try {
    let refused = false;
    globalThis.fetch = (async (url: string) => {
      if (url.includes("refresh-token") && !refused) throw new TypeError("Failed to fetch");
      return Response.json({ success: false, error: "no" }, { status: 401 });
    }) as unknown as typeof fetch;

    const failure = () => api.get("/parties").catch((e: Error) => e.message);
    expect(await failure()).toBe("Failed to fetch");
    expect(store.get("billbook_refresh_token")).toBe("r1");

    refused = true;
    expect(await failure()).toContain("Session expired");
    expect(store.has("billbook_refresh_token")).toBe(false);
  } finally {
    Reflect.deleteProperty(globalThis, "window");
    Reflect.deleteProperty(globalThis, "localStorage");
  }
});
