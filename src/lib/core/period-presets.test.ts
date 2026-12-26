import { expect, test } from "bun:test";
import { getPeriodDates } from "./period-presets";

const dates = (id: Parameters<typeof getPeriodDates>[0], now: Date) =>
  Object.values(getPeriodDates(id, now)).join(" ");

test("past periods cover whole months, quarters and financial years", () => {
  const feb = new Date(2026, 1, 10);
  expect(dates("last_month", feb)).toBe("2026-01-01 2026-01-31");
  expect(dates("last_quarter", feb)).toBe("2025-10-01 2025-12-31");
  expect(dates("this_quarter", feb)).toBe("2026-01-01 2026-02-10");
  expect(dates("this_fy", feb)).toBe("2025-04-01 2026-02-10");
  expect(dates("last_fy", feb)).toBe("2024-04-01 2025-03-31");
  expect(dates("last_fy", new Date(2026, 3, 1))).toBe("2025-04-01 2026-03-31");
  expect(dates("last_7", new Date(2026, 2, 3))).toBe("2026-02-25 2026-03-03");
});
