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

function getSearchParamValue(params: URLSearchParams, key: string) {
  return params.get(key) ?? "";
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
  const params = new URLSearchParams(search);
  const now = new Date().toISOString();

  const nextValue: StoredLeadAttribution = {
    sessionId: currentValue.sessionId || createSessionId(),
    entryPath: currentValue.entryPath || pathname,
    entryQuery: currentValue.entryQuery || search,
    firstReferrer: currentValue.entryPath ? currentValue.firstReferrer : referrer,
    firstSeenAt: currentValue.firstSeenAt || now,
    lastPath: pathname,
    lastQuery: search,
    lastSeenAt: now,
    utmSource: currentValue.utmSource || getSearchParamValue(params, "utm_source"),
    utmMedium: currentValue.utmMedium || getSearchParamValue(params, "utm_medium"),
    utmCampaign: currentValue.utmCampaign || getSearchParamValue(params, "utm_campaign"),
    utmTerm: currentValue.utmTerm || getSearchParamValue(params, "utm_term"),
    utmContent: currentValue.utmContent || getSearchParamValue(params, "utm_content"),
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
  const utmSource = storedValue.utmSource.trim() || getSearchParamValue(entryParams, "utm_source").trim();
  const utmMedium = storedValue.utmMedium.trim() || getSearchParamValue(entryParams, "utm_medium").trim();
  const origin = inferLeadOrigin(firstReferrer, window.location.hostname, entryParams);

  return {
    ...context,
    entryPath: storedValue.entryPath || pathname,
    entryQuery,
    firstReferrer,
    utmSource: utmSource || (utmMedium && origin.source === "direct" ? "" : origin.source),
    utmMedium: utmMedium || (utmSource ? "" : origin.medium),
    utmCampaign: storedValue.utmCampaign || getSearchParamValue(entryParams, "utm_campaign"),
    utmTerm: storedValue.utmTerm || getSearchParamValue(entryParams, "utm_term"),
    utmContent: storedValue.utmContent || getSearchParamValue(entryParams, "utm_content"),
  };
}
