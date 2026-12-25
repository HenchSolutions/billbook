"use client";

import { History, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTableRoot } from "@/components/ui/data-table";
import { LedgerBalanceText } from "@/components/party-ledger/LedgerBalanceText";
import { usePartyBalances } from "@/hooks/use-parties";
import type { Party } from "@/types/party";

interface PartiesTableProps {
  parties: Party[];
  onEdit: (party: Party) => void;
  onLedger: (partyId: number) => void;
  /** When false, the account history (ledger) action is hidden. */
  showLedger?: boolean;
}

export function PartiesTable({ parties, onEdit, onLedger, showLedger = true }: PartiesTableProps) {
  const { data: balances, isPending } = usePartyBalances(parties.map((p) => p.id));

  return (
    <DataTableRoot density="default" className="-mx-1 px-1 sm:mx-0 sm:px-0">
      <table className="data-table min-w-[320px]" role="table" aria-label="Parties list">
        <thead className="data-table-head-sticky">
          <tr>
            <th scope="col" className="data-table-th px-4 sm:px-6">
              Name
            </th>
            <th scope="col" className="data-table-th hidden sm:table-cell">
              Phone
            </th>
            <th scope="col" className="data-table-th hidden md:table-cell">
              GSTIN
            </th>
            <th scope="col" className="data-table-th hidden md:table-cell">
              State
            </th>
            <th scope="col" className="data-table-th data-table-col-numeric">
              Current balance
            </th>
            <th scope="col" className="data-table-th text-center">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {parties.map((party) => {
            // A party without ledger entries has nothing owed either way.
            const value = balances && (balances.get(party.id) ?? "0.00");

            return (
              <tr key={party.id} className="data-table-row last:border-0">
                <td
                  title={party.name}
                  className="data-table-td max-w-[9rem] truncate px-4 font-medium sm:max-w-[18rem] sm:px-6"
                >
                  {party.name}
                  {!party.isActive && (
                    <Badge variant="outline" className="ml-2 text-xs font-medium">
                      Inactive
                    </Badge>
                  )}
                  {party.phone ? (
                    <span className="block text-xs font-normal text-muted-foreground sm:hidden">
                      {party.phone}
                    </span>
                  ) : null}
                </td>
                <td className="data-table-td hidden text-muted-foreground sm:table-cell">
                  {party.phone || "-"}
                </td>
                <td className="data-table-td hidden font-mono text-xs text-muted-foreground md:table-cell">
                  {party.gstin || "-"}
                </td>
                <td className="data-table-td hidden text-muted-foreground md:table-cell">
                  {party.state || "-"}
                </td>
                <td className="data-table-td data-table-col-numeric">
                  {isPending ? (
                    <span className="text-muted-foreground">…</span>
                  ) : value ? (
                    <LedgerBalanceText value={value} size="sm" align="end" tagStyle="abbrev" />
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>
                <td className="data-table-td">
                  <div className="flex items-center justify-center sm:gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="px-2 sm:px-3"
                      onClick={() => onEdit(party)}
                      title="Edit"
                      aria-label={`Edit ${party.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {showLedger ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="px-2 sm:px-3"
                        onClick={() => onLedger(party.id)}
                        title="Account history"
                        aria-label={`View account history for ${party.name}`}
                      >
                        <History className="h-4 w-4" />
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </DataTableRoot>
  );
}
