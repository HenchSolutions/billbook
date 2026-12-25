import { useEffect, useState } from "react";

/**
 * Warns before unsaved work is lost: the browser's own prompt on reload / tab close, and
 * `pendingHref` (for a ConfirmDialog) when an in-app link is clicked.
 * shortcut: the browser back button is not intercepted, revisit if Next.js adds a navigation blocker.
 */
export function useUnsavedGuard(dirty: boolean) {
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank" || link.origin !== window.location.origin) return;
      if (link.pathname === window.location.pathname && link.hash) return;
      e.preventDefault();
      e.stopPropagation();
      setPendingHref(link.pathname + link.search + link.hash);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  return { pendingHref, clearPendingHref: () => setPendingHref(null) };
}
