// The site's own analytics loader. Shipsite keeps the owner's tags current in
// lib/site-config.json (analyticsTags); the tag ids are public identifiers
// (owner-accounts.md), nothing secret is hardcoded here. The component renders
// nothing: in a production build it appends each configured tag's script to
// <head> once, after writing the vendor bootstrap as ordinary code (never
// script text, so the CSP manifest needs no hash for it). On a preview build
// the effect exits before anything is appended.
"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

/** True once per tag key: a mounted script is never appended twice. */
function alreadyMounted(id: string): boolean {
  return document.getElementById(id) !== null;
}

function appendScript(id: string, src: string, attributes: Record<string, string> = {}): void {
  if (alreadyMounted(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.src = src;
  script.async = true;
  for (const [name, value] of Object.entries(attributes)) {
    script.setAttribute(name, value);
  }
  document.head.appendChild(script);
}

export function AnalyticsLoader() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    // A remount must not queue a second page view or container start.
    if (tags.ga4 && !alreadyMounted("ss-analytics-ga4")) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () {
        window.dataLayer!.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      appendScript("ss-analytics-ga4", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    if (tags.clarity) {
      window.clarity = window.clarity || function () {
        (window.clarity!.q = window.clarity!.q || []).push(arguments);
      };
      appendScript("ss-analytics-clarity", `https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    if (tags.gtm && !alreadyMounted("ss-analytics-gtm")) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript("ss-analytics-gtm", `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    if (tags.cloudflare) {
      appendScript("ss-analytics-cloudflare", "https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    if (tags.plausible?.src) {
      try {
        if (new URL(tags.plausible.src).protocol === "https:") {
          appendScript("ss-analytics-plausible", tags.plausible.src, {
            "data-domain": tags.plausible.domain ?? "",
          });
        }
      } catch {
        // An invalid Plausible address contributes no tag.
      }
    }
  }, []);
  return null;
}
