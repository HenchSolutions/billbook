import { describe, expect, test } from "bun:test";
import { getPageStarts } from "./html-invoice-print";

const rows = (n: number, h: number) =>
  Array.from({ length: n }, (_, i) => ({ top: i * h, bottom: (i + 1) * h }));

describe("getPageStarts", () => {
  test("keeps a bill that fits on one page", () => {
    expect(getPageStarts(rows(10, 100), 1000, 1000)).toEqual([0]);
  });

  test("moves a row that would be cut to the next page", () => {
    const starts = getPageStarts(rows(40, 70), 2800, 1000);
    expect(starts.length).toBe(3);
    for (const start of starts) expect(start % 70).toBe(0);
  });

  test("still ends when blocks overlap", () => {
    const starts = getPageStarts([{ top: 10, bottom: 5000 }], 3000, 1000);
    expect(starts.length).toBe(4);
  });
});
