import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

import { calculateMunicipalVehicleTax } from "./municipalVehicleTax.mjs";

const DEFAULT_DATA_URLS = {
  municipalities: new URL("../data/ivtm/municipalities-2026.json", import.meta.url),
  rates: new URL("../data/ivtm/municipal-rates-2025.json", import.meta.url),
  metadata: new URL("../data/ivtm/metadata.json", import.meta.url),
};
const PUBLISHED_RATES_URL = new URL("../../public/ivtm/rates.json.gz", import.meta.url);

let defaultCachePromise = null;
let publishedRatesPromise = null;

function cloneJson(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function canonicalMunicipalityCode(value) {
  if (typeof value !== "string") return null;
  const code = value.trim();
  return /^\d{5}$/.test(code) ? code : null;
}

async function readJson(url) {
  const text = await readFile(fileURLToPath(url), "utf8");
  return JSON.parse(text);
}

async function loadPublishedRates() {
  const compressed = await readFile(fileURLToPath(PUBLISHED_RATES_URL));
  const { rates, sourceYear } = JSON.parse(gunzipSync(compressed).toString("utf8"));
  if (!Number.isInteger(sourceYear) || !rates || Array.isArray(rates) || typeof rates !== "object") {
    throw new Error("Invalid published IVTM dataset");
  }
  return {
    rates,
    sourceYear,
    metadata: {
      ratesYear: sourceYear,
      datasetSha256: { "rates.json.gz": createHash("sha256").update(compressed).digest("hex") },
    },
  };
}

function assertUniqueCodes(items, label) {
  const seen = new Set();
  for (const item of items) {
    if (!item?.ineCode || seen.has(item.ineCode)) {
      throw new Error(`Duplicated or empty ${label} code: ${item?.ineCode ?? ""}`);
    }
    seen.add(item.ineCode);
  }
}

function buildLookup({ municipalities, rates, metadata }) {
  if (!Array.isArray(municipalities) || !Array.isArray(rates)) {
    throw new Error("Invalid IVTM dataset shape");
  }
  assertUniqueCodes(municipalities, "municipality");
  assertUniqueCodes(rates, "rate");
  const municipalitiesByCode = new Map(municipalities.map((municipality) => [municipality.ineCode, cloneJson(municipality)]));
  const ratesByCode = new Map(rates.map((rate) => [rate.ineCode, cloneJson(rate)]));
  for (const code of ratesByCode.keys()) {
    if (!municipalitiesByCode.has(code)) throw new Error(`Rate without municipality: ${code}`);
  }

  return Object.freeze({
    counts: Object.freeze({ municipalities: municipalitiesByCode.size, rates: ratesByCode.size }),
    metadata: cloneJson(metadata),
    resolveMunicipalityCode(code) {
      const municipalityCode = canonicalMunicipalityCode(code);
      if (!municipalityCode) return { ok: false, reason: "invalid_code", municipalityCode: null, municipality: null, rate: null, metadata: cloneJson(metadata) };
      const municipality = municipalitiesByCode.get(municipalityCode) ?? null;
      if (!municipality) return { ok: false, reason: "not_found", municipalityCode, municipality: null, rate: null, metadata: cloneJson(metadata) };
      return {
        ok: true,
        reason: ratesByCode.has(municipalityCode) ? "rate_found" : "rate_missing",
        municipalityCode,
        municipality: cloneJson(municipality),
        rate: cloneJson(ratesByCode.get(municipalityCode) ?? null),
        metadata: cloneJson(metadata),
      };
    },
  });
}

export async function loadIvtmData(options = {}) {
  const urls = {
    municipalities: options.municipalitiesUrl ?? DEFAULT_DATA_URLS.municipalities,
    rates: options.ratesUrl ?? DEFAULT_DATA_URLS.rates,
    metadata: options.metadataUrl ?? DEFAULT_DATA_URLS.metadata,
  };
  const usesDefaultUrls = !options.municipalitiesUrl && !options.ratesUrl && !options.metadataUrl;
  if (usesDefaultUrls && defaultCachePromise) return defaultCachePromise;
  const promise = Promise.all([readJson(urls.municipalities), readJson(urls.rates), readJson(urls.metadata)]).then(
    ([municipalities, rates, metadata]) => buildLookup({ municipalities, rates, metadata })
  );
  if (usesDefaultUrls) defaultCachePromise = promise;
  return promise;
}

export async function resolveIvtmMunicipalityData(municipalityCode, options = {}) {
  const lookup = await loadIvtmData(options);
  const resolved = lookup.resolveMunicipalityCode(municipalityCode);
  const taxYear = options.taxYear;
  if (!resolved.ok || options.ratesUrl || !Number.isInteger(taxYear) || taxYear <= resolved.metadata?.ratesYear) {
    return resolved;
  }

  publishedRatesPromise ??= loadPublishedRates();
  const published = await publishedRatesPromise;
  const row = published.rates[resolved.municipalityCode];
  if (!row || row[0] !== published.sourceYear || row[0] > taxYear) return resolved;

  const [ratesYear, needsReview, lt8, from8To11_99, from12To15_99, from16To19_99, gte20] = row;
  return {
    ...resolved,
    reason: "rate_found",
    rate: {
      ineCode: resolved.municipalityCode,
      ratesYear,
      sourceId: `hacienda-ivtm-${ratesYear}-all-municipalities`,
      dataStatus: needsReview ? "requires_review" : "verified_municipal",
      annualQuotaCents: { lt8, from8To11_99, from12To15_99, from16To19_99, gte20 },
    },
    metadata: cloneJson(published.metadata),
  };
}

export async function calculateMunicipalVehicleTaxWithLookup(input, options = {}) {
  const resolved = await resolveIvtmMunicipalityData(input?.municipalityCode, { ...options, taxYear: input?.taxYear });
  return calculateMunicipalVehicleTax(input, resolved);
}

export function clearIvtmDataCacheForTests() {
  defaultCachePromise = null;
  publishedRatesPromise = null;
}
