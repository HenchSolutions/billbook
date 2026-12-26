import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const BACK = "back";

const isGuardEntry = () => Boolean(window.history.state?.unsavedGuard);
const currentPath = () => window.location.pathname + window.location.search;

/**
 * Warns before unsaved work is lost: the browser's own prompt on reload / tab close, and `leaving`
 * (for a ConfirmDialog) when an in-app link is clicked or the browser goes back.
 * While dirty, the page has a second history entry, so going back lands on the same page and can be
 * asked about. Leave the page with `router.replace`, which drops that entry again.
 */
export function useUnsavedGuard(dirty: boolean) {
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    const page = currentPath();
    const addGuardEntry = () => {
      if (isGuardEntry()) return;
      // Next.js reads its own keys from history.state, so they have to be carried over.
      window.history.pushState({ ...window.history.state, unsavedGuard: true }, "");
    };
    if (dirty) addGuardEntry();
    const onPopState = () => {
      if (currentPath() !== page || isGuardEntry()) return;
      if (!dirty) return window.history.back();
      addGuardEntry();
      setPendingHref(BACK);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [dirty]);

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

  return {
    leaving: pendingHref != null,
    stay: () => setPendingHref(null),
    leave: () => {
      if (pendingHref === BACK) window.history.go(-2);
      else if (pendingHref) router.replace(pendingHref);
      setPendingHref(null);
    },
  };
}
