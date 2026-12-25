import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { parseISODateString } from "@/lib/core/date";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Capitalise the first letter of each word. Use for category, vendor, unit, and item names.
 */
export function capitaliseWords(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

const API_ENUM_ACRONYMS = new Set(["GST", "GSTIN", "IMPS", "NEFT", "PAN", "RTGS", "TDS", "UPI"]);

/**
 * API enums like `SALE_RETURN_REFUND` or `PARTY_PAYMENT` → readable labels ("Sale Return Refund").
 * Known payment/tax acronyms stay uppercase (e.g. `UPI`, `NEFT`).
 */
export function humanizeApiEnum(value: string | null | undefined): string {
  if (value == null || String(value).trim() === "") return "";
  return String(value)
    .trim()
    .split("_")
    .filter(Boolean)
    .map((segment) => {
      const upper = segment.toUpperCase();
      if (API_ENUM_ACRONYMS.has(upper)) return upper;
      return segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase();
    })
    .join(" ");
}

/**
 * Format a number or numeric string (en-IN locale, 2 decimal places). No currency symbol.
 * Handles comma-separated strings from the API. Use for currency/cost (with formatCurrency).
 */
export function formatNumber(value: string | number): string {
  const num = typeof value === "string" ? parseFloat(value.replace(/,/g, "")) : value;
  if (isNaN(num)) return "0.00";
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Format a number with decimals only when the value has a decimal part (e.g. 100 → "100", 99.5 → "99.5").
 * Use for invoice quantities and other counts that may be fractional. For inventory on-hand, use `formatStockQuantity`.
 */
export function formatQuantity(value: string | number): string {
  const num = typeof value === "string" ? parseFloat(value.replace(/,/g, "")) : value;
  if (isNaN(num)) return "0";
  if (Number.isInteger(num)) {
    return num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
  }
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

/**
 * Inventory / stock quantity: always a whole number (en-IN grouping, no decimal places).
 */
export function formatStockQuantity(value: string | number): string {
  const num = typeof value === "string" ? parseFloat(value.replace(/,/g, "")) : value;
  if (isNaN(num)) return "0";
  return Math.round(num).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

/**
 * Format a numeric string or number as Indian Rupee currency.
 * Handles comma-separated strings from the API.
 */
export function formatCurrency(value: string | number): string {
  const num = typeof value === "string" ? parseFloat(value.replace(/,/g, "")) : value;
  if (!isNaN(num) && num < 0) return `-₹${formatNumber(Math.abs(num))}`;
  return `₹${formatNumber(value)}`;
}

const MONEY_DISPLAY_EPS = 1e-6;

/** Prefix +/− for small adjustments (e.g. round-off) using Unicode minus for clarity. */
/** Chart axis amounts the way Indian shops say them: ₹500, ₹40K, ₹26L, ₹1.5Cr. */
export function formatCompactRupees(value: number): string {
  const abs = Math.abs(value);
  const [divisor, unit] =
    abs >= 1e7 ? [1e7, "Cr"] : abs >= 1e5 ? [1e5, "L"] : abs >= 1e3 ? [1e3, "K"] : [1, ""];
  return `₹${Number((value / divisor).toFixed(1))}${unit}`;
}

export function formatSignedCurrency(amount: number): string {
  if (Math.abs(amount) < MONEY_DISPLAY_EPS) return formatCurrency(0);
  if (amount < 0) return `−${formatCurrency(Math.abs(amount))}`;
  return `+${formatCurrency(amount)}`;
}

/**
 * Build a URL query string from a params object, filtering out undefined/null/empty values.
 */
export function buildQueryString(
  params: Record<string, string | number | boolean | undefined | null>,
): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== "",
  );
  if (entries.length === 0) return "";
  return new URLSearchParams(entries.map(([k, v]) => [k, String(v)])).toString();
}

/**
 * Format a date string (ISO date or datetime) to human-readable format (e.g., "16 Feb 2026").
 * Bare `YYYY-MM-DD` calendar dates are parsed as local dates (not UTC) so the displayed day never
 * shifts across timezones; full ISO timestamps are parsed normally.
 */
export function formatDate(dateString: string | undefined | null): string {
  if (!dateString) return "-";
  try {
    const isCalendarDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(dateString);
    const date = isCalendarDateOnly ? parseISODateString(dateString) : new Date(dateString);
    if (!date || isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "-";
  }
}

/**
 * Format a datetime string to human-readable time (e.g., "03:42 PM").
 */
export function formatTime(dateString: string | undefined | null): string {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "-";
  }
}

/**
 * Format a date string to month year format (e.g., "Feb 2026").
 */
export function formatMonthYear(dateString: string | undefined | null): string {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });
  } catch {
    return "-";
  }
}

/** Numeric calendar date for headers: DD/MM/YYYY (fixed separators, business-friendly). */
export function formatDateNumericINFromDate(d: Date): string {
  if (isNaN(d.getTime())) return "-";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

/** Compact numeric date for dense tables (e.g. DD/MM/YY). */
export function formatDateCompact(dateString: string | undefined | null): string {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  } catch {
    return "-";
  }
}

/** Same-site path for post-auth redirects; rejects `//host` and `/\host`, which browsers treat as other sites. */
export function safeRedirectPath(value: string | null | undefined): string | undefined {
  if (!value || !value.startsWith("/") || /^\/[/\\]/.test(value)) return undefined;
  return value;
}
