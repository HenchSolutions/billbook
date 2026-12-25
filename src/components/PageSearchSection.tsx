"use client";

import { useState } from "react";
import { ChevronDown, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/core/utils";

/** Dedicated search / filter card used on list pages (same pattern as report registers). */
export function PageSearchCard({
  children,
  className,
  title = "Search",
  collapseOnPhone = false,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  /** On phones, start with only the title bar so the list below is in view. */
  collapseOnPhone?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={cn(
        "mb-4 overflow-hidden rounded-lg border border-border bg-card shadow-sm",
        className,
      )}
    >
      {collapseOnPhone ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-h-11 w-full items-center gap-2 bg-muted/30 px-3 text-sm font-medium text-foreground sm:hidden"
        >
          <Search className="h-4 w-4 text-muted-foreground" aria-hidden />
          Search and filter
          <ChevronDown
            className={cn("ml-auto h-4 w-4 transition-transform", open && "rotate-180")}
            aria-hidden
          />
        </button>
      ) : null}
      <div
        className={cn(
          "flex items-center gap-2 border-b border-border/60 bg-muted/30 px-3 py-1.5 sm:px-4",
          collapseOnPhone && "hidden sm:flex",
        )}
      >
        <Search className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
        <span className="text-xs font-semibold text-foreground">{title}</span>
      </div>
      <div className={cn("px-3 py-2 sm:px-4", collapseOnPhone && !open && "hidden sm:block")}>
        {children}
      </div>
    </div>
  );
}

export function PageSearchActions({
  onSearch,
  onClear,
  clearDisabled,
  searchDisabled,
  className,
  embedded = false,
}: {
  onSearch: () => void;
  onClear: () => void;
  clearDisabled?: boolean;
  searchDisabled?: boolean;
  className?: string;
  embedded?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-end gap-2",
        embedded ? "w-full pb-0.5 sm:ml-auto sm:w-auto" : "mt-2.5 border-t border-border/60 pt-2.5",
        className,
      )}
    >
      <Button type="button" variant="ghost" size="sm" onClick={onClear} disabled={clearDisabled}>
        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
        Clear
      </Button>
      <Button
        type="button"
        size="sm"
        onClick={onSearch}
        disabled={searchDisabled}
        className="min-w-[90px]"
      >
        <Search className="mr-1.5 h-3.5 w-3.5" />
        Search
      </Button>
    </div>
  );
}
