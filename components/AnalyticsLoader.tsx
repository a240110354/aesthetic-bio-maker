// Public tag IDs are static build inputs, independent of the events API.
// Bootstrap vendors as ordinary code, without inline scripts or CSP changes.
"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";
import { mayReport } from "@/lib/shipsite-events";
import measurementMode, { firstPartyOnly } from "@/lib/shipsite-measure-mode";

const tags = {
  ...siteConfig.analyticsTags,
  ga4: siteConfig.analyticsTags?.ga4?.trim() || "G-X15XX0Q8S7",
};
const gaDisableKey = `ga-disable-${tags.ga4}` as const;
let declined = false;
let pausedByLoader = false;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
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

function ga4Mounted(): boolean {
  if (alreadyMounted("ss-analytics-ga4")) return true;
  return Array.from(document.scripts).some(({ src }) =>
    src.startsWith("https://www.googletagmanager.com/gtag/js?") &&
    new URL(src).searchParams.get("id") === tags.ga4,
  );
}

export function AnalyticsLoader() {
  function syncTags(event?: Event) {
    if (event) declined = (event as CustomEvent).detail !== true;
    // The kit owns measurement mode, session consent, DNT and GPC.
    if (declined || !mayReport()) {
      if (ga4Mounted() && !window[gaDisableKey]) {
        window[gaDisableKey] = true;
        pausedByLoader = true;
      }
      return;
    }
    if (pausedByLoader) {
      window[gaDisableKey] = false;
      pausedByLoader = false;
    }

    // A remount must not queue a second page view or container start.
    if (!window[gaDisableKey] && !ga4Mounted()) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () {
        if (arguments[0] === "event") {
          if (declined || !mayReport() || window[gaDisableKey]) return;
          // Never mutate the kit's first-party payload or queue build markers.
          const props = { ...arguments[2] };
          delete props.site_version_id;
          delete props.site_commit_sha;
          arguments[2] = props;
        }
        window.dataLayer!.push(arguments);
      };
      if (measurementMode === "aggregate") {
        // Anonymous counts must not enable analytics or advertising cookies.
        window.gtag("consent", "default", {
          analytics_storage: "denied",
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
        });
      }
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
  }

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production" || firstPartyOnly ||
        window.location.origin !== "https://aesthetic-bio-maker.a240110354.workers.dev") return;

    syncTags();
    window.addEventListener("shipsite:analytics-consent", syncTags);
    return () => window.removeEventListener("shipsite:analytics-consent", syncTags);
  }, []);
  return null;
}
