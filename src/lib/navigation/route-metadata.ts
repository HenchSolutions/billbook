import type { Metadata } from "next";
import { APP_NAV_ENTRIES } from "@/lib/navigation/app-nav-catalog";

/**
 * Tab title for an app route, from the same label the sidebar shows. `absolute` because nested route
 * layouts (e.g. /invoices and /invoices/sales) otherwise lose the root layout's " | BillBook" template.
 */
export function routeMetadata(path: string): Metadata {
  const entry = APP_NAV_ENTRIES.find((e) => e.path === path);
  return { title: { absolute: entry ? `${entry.label} | BillBook` : "BillBook" } };
}
