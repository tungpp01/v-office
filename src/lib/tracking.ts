/// <reference types="vite/client" />

export interface AdsAttribution {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
  gclid: string;
  landingPage: string;
  sourceReferrer: string;
}

export interface TrackingConfig {
  gaMeasurementId?: string;
  googleAdsId?: string;
  googleAdsLeadLabel?: string;
  gtmId?: string;
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

const ATTRIBUTION_STORAGE_KEY = "v-office-ads-attribution-v1";

function cleanParam(val: string | null, maxLen: number): string {
  if (!val) return "";
  return val.trim().slice(0, maxLen);
}

export function extractAttributionFromUrl(
  search: string,
  pathname: string,
  referrer: string
): AdsAttribution {
  const params = new URLSearchParams(search);
  return {
    utmSource: cleanParam(params.get("utm_source"), 100),
    utmMedium: cleanParam(params.get("utm_medium"), 100),
    utmCampaign: cleanParam(params.get("utm_campaign"), 150),
    utmTerm: cleanParam(params.get("utm_term"), 150),
    utmContent: cleanParam(params.get("utm_content"), 150),
    gclid: cleanParam(params.get("gclid"), 150),
    landingPage: (pathname || "/").slice(0, 200),
    sourceReferrer: (referrer || "direct").slice(0, 200),
  };
}

export function captureAttribution(): AdsAttribution {
  if (typeof window === "undefined") {
    return {
      utmSource: "",
      utmMedium: "",
      utmCampaign: "",
      utmTerm: "",
      utmContent: "",
      gclid: "",
      landingPage: "/",
      sourceReferrer: "direct",
    };
  }

  const current = extractAttributionFromUrl(
    window.location.search,
    window.location.pathname,
    document.referrer || "direct"
  );

  const hasNewCampaignParams = Boolean(current.utmSource || current.gclid);

  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (raw && !hasNewCampaignParams) {
      return JSON.parse(raw) as AdsAttribution;
    }
    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore storage errors in restricted browsers
  }

  return current;
}

export function getStoredAttribution(): AdsAttribution {
  if (typeof window === "undefined") {
    return captureAttribution();
  }
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AdsAttribution;
    }
  } catch {
    // fall through
  }
  return captureAttribution();
}

export function getEnvTrackingConfig(): TrackingConfig {
  const env = import.meta.env ?? {};
  return {
    gaMeasurementId: (env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() || undefined,
    googleAdsId: (env.VITE_GOOGLE_ADS_ID as string | undefined)?.trim() || undefined,
    googleAdsLeadLabel: (env.VITE_GOOGLE_ADS_LEAD_LABEL as string | undefined)?.trim() || undefined,
    gtmId: (env.VITE_GTM_ID as string | undefined)?.trim() || undefined,
  };
}

let tagsInitialized = false;

export function initGoogleTags(config: TrackingConfig = getEnvTrackingConfig()): void {
  if (typeof window === "undefined" || typeof document === "undefined" || tagsInitialized) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args as unknown as Record<string, unknown>);
    };
  }

  const primaryTagId = config.gaMeasurementId || config.googleAdsId;
  if (primaryTagId && !document.getElementById("v-office-gtag-js")) {
    const script = document.createElement("script");
    script.id = "v-office-gtag-js";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryTagId)}`;
    document.head.appendChild(script);

    window.gtag("js", new Date());
    if (config.gaMeasurementId) {
      window.gtag("config", config.gaMeasurementId);
    }
    if (config.googleAdsId) {
      window.gtag("config", config.googleAdsId);
    }
  }

  if (config.gtmId && !document.getElementById("v-office-gtm-js")) {
    window.dataLayer.push({
      "gtm.start": new Date().getTime(),
      event: "gtm.js",
    });
    const script = document.createElement("script");
    script.id = "v-office-gtm-js";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(config.gtmId)}`;
    document.head.appendChild(script);
  }

  tagsInitialized = true;
}

export function trackEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, ...params });
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  }
}

export function trackLeadConversion(
  details: {
    referenceCode: string;
    officeId: string;
    officeName: string;
    formLocation: "modal" | "inline_home";
  },
  config: TrackingConfig = getEnvTrackingConfig()
): void {
  trackEvent("generate_lead", {
    transaction_id: details.referenceCode,
    office_id: details.officeId,
    office_name: details.officeName,
    form_location: details.formLocation,
    currency: "VND",
    value: 1,
  });

  if (
    typeof window !== "undefined" &&
    typeof window.gtag === "function" &&
    config.googleAdsId &&
    config.googleAdsLeadLabel
  ) {
    window.gtag("event", "conversion", {
      send_to: `${config.googleAdsId}/${config.googleAdsLeadLabel}`,
      transaction_id: details.referenceCode,
      value: 1,
      currency: "VND",
    });
  }
}

export function trackCallClick(location: string): void {
  trackEvent("click_call", {
    contact_method: "phone",
    phone_number: "0896928111",
    location,
  });
}

export function trackZaloClick(location: string): void {
  trackEvent("click_zalo", {
    contact_method: "zalo",
    location,
  });
}
