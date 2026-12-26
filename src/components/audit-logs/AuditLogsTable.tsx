import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Box, FileText, FolderTree, Layers, Receipt, Send, Users, Wallet } from "lucide-react";
import { cn, formatDate, formatTime } from "@/lib/core/utils";
import {
  buildAuditHighlightParams,
  getAuditActionLabel,
  getAuditActivityTitle,
  getAuditChangeHighlights,
  getAuditRecordHref,
  resolveInvoiceAuditDisplayContext,
} from "@/lib/data/audit-log";
import { ACTION_TONES } from "@/constants/audit";
import type { AuditLog } from "@/types/audit-log";

const RECORD_ICONS: Record<string, LucideIcon> = {
  INVOICE: FileText,
  CREDIT_NOTE: FileText,
  INVOICE_COMMUNICATION: Send,
  RECEIPT: Receipt,
  OUTBOUND_PAYMENT: Wallet,
  PAYMENT: Wallet,
  PARTY: Users,
  ITEM: Box,
  CATEGORY: FolderTree,
};

function dayLabel(date: string): string {
  const now = new Date();
  if (date === formatDate(now.toISOString())) return `Today, ${date}`;
  now.setDate(now.getDate() - 1);
  return date === formatDate(now.toISOString()) ? `Yesterday, ${date}` : date;
}

function groupByDay(logs: AuditLog[]): [string, AuditLog[]][] {
  const days = new Map<string, AuditLog[]>();
  for (const log of logs) {
    const day = formatDate(log.createdAt);
    days.set(day, [...(days.get(day) ?? []), log]);
  }
  return [...days];
}

export function AuditLogsTable({ logs }: { logs: AuditLog[] }) {
  return (
    <div className="space-y-5">
      {groupByDay(logs).map(([day, dayLogs]) => (
        <section key={day}>
          <h2 className="mb-2 text-sm font-semibold text-foreground">{dayLabel(day)}</h2>
          <ol className="divide-y divide-border/60 overflow-hidden rounded-lg border bg-card shadow-sm">
            {dayLogs.map((log) => {
              const invoiceCtx = resolveInvoiceAuditDisplayContext(logs, log);
              const title = getAuditActivityTitle(log, invoiceCtx);
              const highlights = getAuditChangeHighlights(
                log.changes,
                buildAuditHighlightParams(log, invoiceCtx),
              );
              const href = getAuditRecordHref(log);
              const Icon = RECORD_ICONS[log.resourceType] ?? Layers;
              const tone = ACTION_TONES[log.action] ?? "bg-muted text-muted-foreground";

              return (
                <li key={log.id} className="flex items-start gap-3 px-3 py-3 sm:px-4">
                  <span
                    className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      tone,
                    )}
                    aria-hidden
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-medium leading-5 text-foreground">
                      {href ? (
                        <Link href={href} className="underline-offset-4 hover:underline">
                          {title}
                        </Link>
                      ) : (
                        title
                      )}
                    </p>
                    {highlights ? (
                      <p className="mt-0.5 whitespace-pre-line break-words text-xs leading-5 text-muted-foreground">
                        {highlights}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <time
                      dateTime={log.createdAt}
                      className="whitespace-nowrap text-xs tabular-nums text-muted-foreground"
                    >
                      {formatTime(log.createdAt)}
                    </time>
                    <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", tone)}>
                      {getAuditActionLabel(log.action)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
