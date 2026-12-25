"use client";

import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SkipLink } from "@/components/SkipLink";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingHeroSection } from "@/components/landing/LandingHeroSection";
import { LandingStory } from "@/components/landing/LandingStory";
import { LandingTicker } from "@/components/landing/LandingTicker";
import { LandingBento } from "@/components/landing/LandingBento";
import { LandingTrySection } from "@/components/landing/LandingTrySection";
import { LandingRoles } from "@/components/landing/LandingRoles";
import { LandingDetails } from "@/components/landing/LandingDetails";
import { LandingFaq } from "@/components/landing/LandingFaq";
import { LandingCtaBanner } from "@/components/landing/LandingCtaBanner";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { useAuth } from "@/contexts/AuthContext";
import { safeRedirectPath } from "@/lib/core/utils";

// Form code most visitors never use: loaded after the page itself.
const AuthModal = dynamic(() => import("@/components/AuthModal"), { ssr: false });

const SECTION_HASH_IDS = new Set(["how", "try", "features", "faq"]);

/** Reads `?auth` on the client so the page itself can stay statically rendered. */
function LandingSessionRedirect() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const authView = searchParams?.get("auth");
  const from = searchParams?.get("from");

  // Signed-in users may read the landing page; only the sign-in / sign-up modal sends them to the app.
  useEffect(() => {
    if (isLoading || !isAuthenticated || !authView) return;
    if (user?.role === "ADMIN") return;
    router.replace(safeRedirectPath(from) ?? "/dashboard");
  }, [isAuthenticated, isLoading, authView, from, user?.role, router]);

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
      <LandingHeader />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <LandingHeroSection />
        <LandingTicker />
        <LandingStory />
        <LandingBento />
        <LandingTrySection />
        <LandingRoles />
        <LandingDetails />
        <LandingFaq />
        <LandingCtaBanner />
      </main>
      <LandingFooter />
    </div>
  );
}
