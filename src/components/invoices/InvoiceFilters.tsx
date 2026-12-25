import { Label } from "@/components/ui/label";
import { PartyAutocomplete } from "@/components/invoices/PartyAutocomplete";
import SearchInput from "@/components/SearchInput";
import DateRangePicker from "@/components/DateRangePicker";
import { PageSearchActions, PageSearchCard } from "@/components/PageSearchSection";
import { cn } from "@/lib/core/utils";
import { useParty } from "@/hooks/use-parties";
import type { PartyType } from "@/types/party";

interface InvoiceFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  /** Defaults to "Search invoices..." */
  searchPlaceholder?: string;
  partiesQueryType?: PartyType;
  partyId?: number;
  onPartyChange?: (partyId?: number) => void;
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onApply: () => void;
  onClear: () => void;
  clearDisabled?: boolean;
}

function FilterField({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label className="flex h-5 items-end text-sm font-medium text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

export function InvoiceFilters({
  search,
  onSearchChange,
  searchPlaceholder = "Search invoices...",
  partiesQueryType,
  partyId,
  onPartyChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onApply,
  onClear,
  clearDisabled,
}: InvoiceFiltersProps) {
  const { data: party } = useParty(partyId);
  return (
    <PageSearchCard collapseOnPhone>
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,11rem)_minmax(0,1.85fr)]">
        <FilterField label="Invoice search" className="sm:col-span-2 lg:col-span-1">
          <SearchInput
            value={search}
            onChange={onSearchChange}
            placeholder={searchPlaceholder}
            className="w-full max-w-none [&_input]:h-9"
          />
        </FilterField>

        <FilterField label="Party">
          <PartyAutocomplete
            value={party ?? null}
            onValueChange={(p) => onPartyChange?.(p?.id)}
            serverSearch
            partiesQueryType={partiesQueryType}
            placeholder="All parties"
            disabled={!onPartyChange}
            className="h-9"
          />
        </FilterField>

        <FilterField label="Date range" className="sm:col-span-2 lg:col-span-1">
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={onStartDateChange}
            onEndDateChange={onEndDateChange}
            layout="inline"
            className="w-full"
          />
        </FilterField>
      </div>

      <PageSearchActions onSearch={onApply} onClear={onClear} clearDisabled={clearDisabled} />
    </PageSearchCard>
  );
}
