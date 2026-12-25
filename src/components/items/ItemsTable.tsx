import { Pencil, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTableRoot } from "@/components/ui/data-table";
import { cn } from "@/lib/core/utils";
import type { Item } from "@/types/item";
import { getItemCategoryDisplay, getItemTaxDisplay, isServiceType } from "@/types/item";

interface ItemsTableProps {
  items: Item[];
  onEdit: (item: Item) => void;
  /** When omitted, stock ledger navigation and the history action are hidden. */
  onViewLedger?: (id: number) => void;
}

export function ItemsTable({ items, onEdit, onViewLedger }: ItemsTableProps) {
  return (
    <DataTableRoot density="default">
      <table className="data-table" role="table" aria-label="Items list">
        <thead className="data-table-head-sticky">
          <tr>
            <th className="data-table-th min-w-[140px] px-4">Name</th>
            <th className="data-table-th min-w-[70px]">Type</th>
            <th className="data-table-th hidden min-w-[90px] md:table-cell">Category</th>
            <th className="data-table-th hidden min-w-[52px] sm:table-cell">Unit</th>
            <th className="data-table-th hidden min-w-[100px] md:table-cell">Tax</th>
            <th className="data-table-th hidden min-w-[80px] lg:table-cell">HSN / SAC</th>
            <th className="data-table-th min-w-[88px] text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.id}
              className={cn(
                "data-table-row group",
                isServiceType(item.type) || !onViewLedger ? "cursor-default" : "cursor-pointer",
              )}
              onClick={
                !isServiceType(item.type) && onViewLedger ? () => onViewLedger(item.id) : undefined
              }
            >
              <td className="data-table-td px-4">
                <span className="truncate font-medium text-foreground" title={item.name}>
                  {item.name}
                </span>
                {!item.isActive && (
                  <Badge variant="outline" className="ml-2 text-xs font-medium">
                    Inactive
                  </Badge>
                )}
                {item.description && (
                  <p
                    className="mt-0.5 truncate text-xs text-muted-foreground"
                    title={item.description}
                  >
                    {item.description}
                  </p>
                )}
              </td>
              <td className="data-table-td align-middle">
                <Badge variant="secondary" shape="tag" className="text-xs font-medium">
                  {item.type}
                </Badge>
              </td>
              <td className="data-table-td hidden align-middle text-muted-foreground md:table-cell">
                <span className="truncate" title={getItemCategoryDisplay(item)}>
                  {getItemCategoryDisplay(item)}
                </span>
              </td>
              <td className="data-table-td hidden align-middle text-muted-foreground sm:table-cell">
                {item.unit || "-"}
              </td>
              <td className="data-table-td hidden align-middle text-muted-foreground md:table-cell">
                <span className="text-xs">{getItemTaxDisplay(item)}</span>
              </td>
              <td className="data-table-td hidden align-middle text-xs text-muted-foreground lg:table-cell">
                <span className="financial-id">{item.hsnCode || item.sacCode || "-"}</span>
              </td>
              <td className="data-table-td text-right align-middle">
                <div
                  className={cn(
                    "grid items-center justify-end gap-1.5",
                    onViewLedger && !isServiceType(item.type)
                      ? "grid-cols-[2rem_2rem]"
                      : "grid-cols-[2rem]",
                  )}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onEdit(item)}
                    title="Edit"
                    aria-label={`Edit ${item.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  {!isServiceType(item.type) && onViewLedger ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onViewLedger(item.id)}
                      title="Stock movement history"
                      aria-label={`Stock movement history for ${item.name}`}
                    >
                      <History className="h-4 w-4" />
                    </Button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </DataTableRoot>
  );
}
