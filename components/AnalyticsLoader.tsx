// Public tag IDs are static build inputs, independent of the event API and D1.
// Keep the existing tag bootstrap and mount each script at most once.
"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";
import { automated, mayReport } from "@/lib/shipsite-events";
import { firstPartyOnly } from "@/lib/shipsite-measure-mode";

// This site's authorized public ID, also available when the static tag map is absent.
const analyticsTags = { ga4: "G-X15XX0Q8S7" } as const;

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
  script.referrerPolicy = "no-referrer";
  for (const [name, value] of Object.entries(attributes)) {
    script.setAttribute(name, value);
  }
  document.head.appendChild(script);
}

export function AnalyticsLoader() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production" || firstPartyOnly || automated()) return;
    const configured = siteConfig.analyticsTags;
    const tags = { ...configured, ga4: configured?.ga4 || analyticsTags.ga4 };
    const disableKey = `ga-disable-${tags.ga4}`;
    const sync = () => {
      const allowed = mayReport();
      if (alreadyMounted("ss-analytics-ga4")) Object.assign(window, { [disableKey]: !allowed });
      if (!allowed) return;
      mountTags();
    };
    sync();
    window.addEventListener("shipsite:measurement-change", sync);
    return () => window.removeEventListener("shipsite:measurement-change", sync);

    function mountTags() {
    // A remount must not queue a second page view or container start.
    const gaSrc = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`;
    const matchingGa = Array.from(document.scripts ?? []).some(script => script.src === gaSrc);
    if (!matchingGa && !alreadyMounted("ss-analytics-ga4")) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () {
        window.dataLayer!.push(arguments);
      };
      // Aggregate measurement must not opt visitors into cookies or advertising.
      window.gtag("consent", "default", {
        analytics_storage: "denied", ad_storage: "denied",
        ad_user_data: "denied", ad_personalization: "denied",
      });
      window.gtag("js", new Date());
      const publicPath = siteConfig.routes.find(route => route.path === location.pathname)?.path ?? "/";
      // GA owns its single automatic view. Do not give it the landing query or referrer URL.
      window.gtag("config", tags.ga4, {
        page_location: location.origin + publicPath,
        page_referrer: "",
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      appendScript("ss-analytics-ga4", gaSrc);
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
    }
  }, []);
  return null;
}
