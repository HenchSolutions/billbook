import * as React from "react";
import { cn } from "@/lib/core/utils";

type DataTableDensity = "compact" | "default" | "comfortable";

interface DataTableRootProps extends React.HTMLAttributes<HTMLDivElement> {
  density?: DataTableDensity;
}

const densityClassMap: Record<DataTableDensity, string> = {
  compact: "table-density-compact",
  default: "table-density-default",
  comfortable: "table-density-comfortable",
};

export function DataTableRoot({
  className,
  density = "default",
  children,
  ...props
}: DataTableRootProps) {
  return (
    <div className={cn("data-table-container", densityClassMap[density], className)} {...props}>
      {children}
    </div>
  );
}
