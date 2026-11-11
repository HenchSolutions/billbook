"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SkipLink } from "@/components/SkipLink";
import AuthModal from "@/components/AuthModal";
import {
  LandingPromoBar,
  LandingHeader,
  LandingHeroSection,
  LandingFeatureTabs,
  LandingValueGrid,
  LandingFaq,
  LandingCtaBanner,
  LandingFooter,
} from "@/components/landing/LandingSections";
import { useAuth } from "@/contexts/AuthContext";

const SECTION_HASH_IDS = new Set(["features", "faq"]);

/** Reads `?loggedOut` on the client so the page itself can stay statically rendered. */
function LandingSessionRedirect() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();
  const isLoggingOut = useSearchParams()?.get("loggedOut") === "1";

  // Send business users to the app; platform admins can stay on the marketing home (`/`).
  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) return;
    if (isLoggingOut) return;
    if (user?.role === "ADMIN") return;
    router.replace("/dashboard");
  }, [isAuthenticated, isLoading, isLoggingOut, user?.role, router]);

  return null;
}

export default function LandingClient() {
  const pathname = usePathname();

  // Next.js client navigation to `/#features` or `/#faq` does not always scroll; align with the hash.
  useEffect(() => {
    if (pathname !== "/") return;

    const scrollToHash = () => {
      const id = window.location.hash.replace(/^#/, "");
      if (!SECTION_HASH_IDS.has(id)) return;
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const run = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(scrollToHash);
      });
    };

    run();
    window.addEventListener("hashchange", scrollToHash);
    return () => window.removeEventListener("hashchange", scrollToHash);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background">
      <SkipLink />
      <Suspense fallback={null}>
        <LandingSessionRedirect />
        <AuthModal />
      </Suspense>
      <LandingPromoBar />
      <LandingHeader />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <LandingHeroSection />
        <LandingFeatureTabs />
        <LandingValueGrid />
        <LandingFaq />
        <LandingCtaBanner />
        <LandingFooter />
      </main>
    </div>
  );
}
