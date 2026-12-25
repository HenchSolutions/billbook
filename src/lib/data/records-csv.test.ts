import { expect, test } from "bun:test";
import { csvSafeText } from "./records-csv";

test("formulas in names export as text, numbers stay numbers", () => {
  expect(csvSafeText('=HYPERLINK("http://x")')).toBe(`'=HYPERLINK("http://x")`);
  expect(csvSafeText("@cmd")).toBe("'@cmd");
  expect(csvSafeText("-1,200.50")).toBe("-1,200.50");
  expect(csvSafeText("Asha & Sons")).toBe("Asha & Sons");
});
