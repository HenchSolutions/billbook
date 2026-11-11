"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Segment-level error page: keeps the app shell (navigation) visible so the user can retry or leave. */
export default function AdminSegmentError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="page-container flex flex-col items-start gap-4 py-12">
      <div className="rounded-full bg-destructive/10 p-2 text-destructive">
        <AlertTriangle className="h-6 w-6" aria-hidden />
      </div>
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          This page hit an unexpected error. Your data is safe. Try again, or go back to a page that
          works.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={reset}>
          Try again
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin/businesses">Go to businesses</Link>
        </Button>
      </div>
    </div>
  );
}
