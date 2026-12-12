"use client";

import { useRouter } from "next/navigation";
import { Lock, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { isValidityPeriodEnded } from "@/lib/business/trial";

type TrialExpiredOverlayProps = {
  validityEnd: string | null | undefined;
};

/**
 * Blocks the main app when the business validity end is in the past (client clock).
 * Mutations may still return TRIAL_EXPIRED. handle those with toasts as well.
 */
export function TrialExpiredOverlay({ validityEnd }: TrialExpiredOverlayProps) {
  const { logout } = useAuth();
  const router = useRouter();

  if (!isValidityPeriodEnded(validityEnd)) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-background/85 p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trial-expired-title"
      aria-describedby="trial-expired-desc"
    >
      <div className="max-w-md rounded-lg border border-border bg-card p-8 text-center shadow-lg">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Lock className="h-6 w-6 text-muted-foreground" aria-hidden />
        </div>
        <h2 id="trial-expired-title" className="text-lg font-semibold tracking-tight">
          Trial period ended
        </h2>
        <p id="trial-expired-desc" className="mt-2 text-sm text-muted-foreground">
          Creating invoices, receipts, payments, and credit notes is disabled until your
          organization’s access is extended. Please contact your administrator or BillBook support.
        </p>
        {validityEnd ? (
          <p className="mt-4 text-xs text-muted-foreground">
            Validity ended:{" "}
            {new Date(validityEnd).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        ) : null}
        {/* The overlay covers the top bar, so this is the only way out of the account. */}
        <Button
          type="button"
          variant="outline"
          className="mt-6"
          onClick={async () => {
            router.replace("/?loggedOut=1");
            await logout();
          }}
        >
          <LogOut className="mr-2 h-4 w-4" aria-hidden />
          Log out
        </Button>
      </div>
    </div>
  );
}
