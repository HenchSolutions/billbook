import type { ReactNode } from "react";
import { routeMetadata } from "@/lib/navigation/route-metadata";

export const metadata = routeMetadata("/audit-logs");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
