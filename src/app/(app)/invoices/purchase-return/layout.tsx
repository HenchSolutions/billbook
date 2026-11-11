import type { ReactNode } from "react";
import { routeMetadata } from "@/lib/navigation/route-metadata";

export const metadata = routeMetadata("/invoices/purchase-return");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
