"use client";
import { useEffect } from "react";
import rawSiteConfig from "../lib/site-config.json";

// The owner's analytics tags (lib/site-config.json, key analyticsTags —
// Shipsite keeps it current). Loaded once per page load, on the production
// build only: previews and dev builds stay clean so QA never measures test
// traffic. This component renders nothing; the effect appends each vendor's
// tag to <head> and writes each vendor's bootstrap as ordinary code, never
// as script text. Every URL below is one of the five vendor bootstraps.

type AnalyticsTags = {
  ga4?: string;
  gtm?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };

declare global {
  interface Window {
    __shipsiteAnalyticsLoaded?: boolean;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ClarityFn;
  }
}

export function SiteAnalytics(): null {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    if (typeof window === "undefined") return;
    if (window.__shipsiteAnalyticsLoaded) return;
    window.__shipsiteAnalyticsLoaded = true;

    const tags = (rawSiteConfig as { analyticsTags?: AnalyticsTags }).analyticsTags;
    if (!tags) return;

    const append = (src: string, attrs: Record<string, string> = {}) => {
      const el = document.createElement("script");
      el.src = src;
      el.async = true;
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      document.head.appendChild(el);
    };

    // Google Analytics 4.
    if (typeof tags.ga4 === "string" && tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(this: unknown) {
        // The arguments object, exactly as the vendor bootstrap expects.
        (window.dataLayer as unknown[] | undefined)?.push(arguments as unknown);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      append(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    // Google Tag Manager.
    if (typeof tags.gtm === "string" && tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      append(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    // Microsoft Clarity.
    if (typeof tags.clarity === "string" && tags.clarity) {
      const clarityFn: ClarityFn =
        window.clarity ||
        function clarity(this: unknown) {
          const fn = window.clarity as ClarityFn;
          fn.q = fn.q || [];
          fn.q.push(arguments as unknown);
        };
      window.clarity = clarityFn;
      append(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    // Cloudflare Web Analytics.
    if (typeof tags.cloudflare === "string" && tags.cloudflare) {
      append("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible: the src comes from the config, never written here.
    if (tags.plausible?.src) {
      try {
        if (new URL(tags.plausible.src).protocol === "https:") {
          const attrs: Record<string, string> = {};
          if (tags.plausible.domain) attrs["data-domain"] = tags.plausible.domain;
          append(tags.plausible.src, attrs);
        }
      } catch {
        // Invalid URL in the config: skip rather than break the page.
      }
    }
  }, []);
  return null;
}
