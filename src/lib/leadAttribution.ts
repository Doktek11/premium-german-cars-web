import { readLegacyRevisionCta } from "./revisionCta.mjs";

const STORAGE_KEY = "pgc_lead_attribution";
const GOOGLE_SEARCH_HOST = /^google\.(?:com|[a-z]{2}|(?:co|com)\.[a-z]{2})$/;

export interface StoredLeadAttribution {
  sessionId: string;
  entryPath: string;
  entryQuery: string;
  firstReferrer: string;
  firstSeenAt: string;
  lastPath: string;
  lastQuery: string;
  lastSeenAt: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
}

export interface LeadContext extends StoredLeadAttribution {
  sourcePath: string;
  sourceQuery: string;
  sourceTitle: string;
}

function emptyStoredLeadAttribution(): StoredLeadAttribution {
  return {
    sessionId: "",
    entryPath: "",
    entryQuery: "",
    firstReferrer: "",
    firstSeenAt: "",
    lastPath: "",
    lastQuery: "",
    lastSeenAt: "",
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    utmTerm: "",
    utmContent: "",
  };
}

function readStoredLeadAttribution(): StoredLeadAttribution {
  if (typeof window === "undefined") {
    return emptyStoredLeadAttribution();
  }

  try {
    const rawValue = window.sessionStorage.getItem(STORAGE_KEY);

    if (!rawValue) {
      return emptyStoredLeadAttribution();
    }

    const parsedValue = JSON.parse(rawValue) as Partial<StoredLeadAttribution>;

    return {
      ...emptyStoredLeadAttribution(),
      ...parsedValue,
    };
  } catch {
    return emptyStoredLeadAttribution();
  }
}

function writeStoredLeadAttribution(value: StoredLeadAttribution) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Attribution is optional when storage is unavailable.
  }
}

function readEntryCampaign(params: URLSearchParams) {
  if (readLegacyRevisionCta(params)) {
    return { utmSource: "", utmMedium: "", utmCampaign: "", utmTerm: "", utmContent: "" };
  }

  return {
    utmSource: params.get("utm_source")?.trim() ?? "",
    utmMedium: params.get("utm_medium")?.trim() ?? "",
    utmCampaign: params.get("utm_campaign") ?? "",
    utmTerm: params.get("utm_term") ?? "",
    utmContent: params.get("utm_content") ?? "",
  };
}

function inferLeadOrigin(referrer: string, siteHostname: string, entryParams: URLSearchParams) {
  if (entryParams.get("gclid")) {
    return { source: "google", medium: "cpc" };
  }

  if (referrer) {
    try {
      const { protocol, hostname } = new URL(referrer);
      const host = hostname.replace(/^www\./, "");
      if ((protocol === "https:" || protocol === "http:") && host !== siteHostname.replace(/^www\./, "")) {
        return GOOGLE_SEARCH_HOST.test(host)
          ? { source: "google", medium: "organic" }
          : { source: host, medium: "referral" };
      }
    } catch {
      // An unusable referrer provides no source information.
    }
  }

  return { source: "direct", medium: "" };
}

function createSessionId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `pgc-${Date.now()}`;
}

export function persistLeadAttribution(
  pathname: string,
  search: string,
  referrer: string
) {
  const currentValue = readStoredLeadAttribution();
  const entryQuery = currentValue.entryPath ? currentValue.entryQuery : search;
  const now = new Date().toISOString();

  const nextValue: StoredLeadAttribution = {
    sessionId: currentValue.sessionId || createSessionId(),
    entryPath: currentValue.entryPath || pathname,
    entryQuery,
    firstReferrer: currentValue.entryPath ? currentValue.firstReferrer : referrer,
    firstSeenAt: currentValue.firstSeenAt || now,
    lastPath: pathname,
    lastQuery: search,
    lastSeenAt: now,
    ...readEntryCampaign(new URLSearchParams(entryQuery)),
  };

  writeStoredLeadAttribution(nextValue);
}

export function getLeadContext(
  pathname: string,
  search: string,
  title: string
): LeadContext {
  const storedValue = readStoredLeadAttribution();
  const context = {
    ...storedValue,
    sourcePath: pathname,
    sourceQuery: search,
    sourceTitle: title,
  };

  if (typeof window === "undefined") {
    return context;
  }

  const entryQuery = storedValue.entryPath ? storedValue.entryQuery : search;
  const firstReferrer = storedValue.entryPath ? storedValue.firstReferrer : document.referrer;
  const entryParams = new URLSearchParams(entryQuery);
  const campaign = readEntryCampaign(entryParams);
  const { utmSource, utmMedium } = campaign;
  const origin = inferLeadOrigin(firstReferrer, window.location.hostname, entryParams);

  return {
    ...context,
    entryPath: storedValue.entryPath || pathname,
    entryQuery,
    firstReferrer,
    ...campaign,
    utmSource: utmSource || (utmMedium && origin.source === "direct" ? "" : origin.source),
    utmMedium: utmMedium || (utmSource ? "" : origin.medium),
  };
}
