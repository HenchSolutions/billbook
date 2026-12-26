import { useEffect, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Dialog, DialogContent, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import LoginCard from "@/components/auth/LoginCard";
import SignupCard from "@/components/auth/SignupCard";
import ForgotPasswordCard from "@/components/auth/ForgotPasswordCard";
import { safeRedirectPath } from "@/lib/core/utils";

type AuthMode = "login" | "signup" | "forgot";

const AUTH_PARAM = "auth";

export default function AuthModal() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams?.get("from"));
  const safePathname = pathname ?? "/";

  const mode = useMemo<AuthMode | null>(() => {
    const value = searchParams?.get(AUTH_PARAM);
    if (value === "login" || value === "signup" || value === "forgot") return value;
    return null;
  }, [searchParams]);

  const open = !!mode;

  // A modal dialog turns off clicks everywhere outside itself, including on the list a password
  // manager draws over the page. So this one is not modal, and only the page behind it is blocked.
  useEffect(() => {
    const page = document.getElementById("main-content")?.parentElement;
    if (!open || !page) return;
    page.inert = true;
    document.body.style.overflow = "hidden";
    return () => {
      page.inert = false;
      document.body.style.overflow = "";
    };
  }, [open]);

  const setMode = (next: AuthMode | null) => {
    const nextParams = new URLSearchParams(searchParams ?? undefined);
    if (!next) {
      nextParams.delete(AUTH_PARAM);
    } else {
      nextParams.set(AUTH_PARAM, next);
    }
    const qs = nextParams.toString();
    router.replace(qs ? `${safePathname}?${qs}` : safePathname);
  };

  return (
    <Dialog
      modal={false}
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setMode(null);
      }}
    >
      <DialogPortal>
        <div
          aria-hidden
          className="fixed inset-0 z-50 bg-black/60 animate-in fade-in-0"
          onClick={() => setMode(null)}
        />
      </DialogPortal>
      <DialogContent
        aria-modal
        onInteractOutside={(e) => e.preventDefault()}
        className="w-[calc(100%-2rem)] max-w-md gap-0 overflow-visible border-0 bg-transparent p-0 shadow-none ring-0 sm:rounded-none sm:p-0"
        onOpenAutoFocus={(e) => {
          const target = e.currentTarget;
          if (!target || !(target instanceof HTMLElement)) return;
          const email = target.querySelector<HTMLInputElement>(
            'input[type="email"]:not([disabled])',
          );
          if (email) {
            e.preventDefault();
            email.focus({ preventScroll: true });
          }
        }}
      >
        <DialogTitle className="sr-only">
          {mode === "signup" ? "Sign up" : mode === "forgot" ? "Reset password" : "Log in"}
        </DialogTitle>
        <div className="p-0">
          {mode === "signup" ? (
            <SignupCard redirectTo={redirectTo} onRequestLogin={() => setMode("login")} />
          ) : mode === "forgot" ? (
            <ForgotPasswordCard onBackToLogin={() => setMode("login")} />
          ) : (
            <LoginCard
              redirectTo={redirectTo}
              onRequestSignup={() => setMode("signup")}
              onRequestForgot={() => setMode("forgot")}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
