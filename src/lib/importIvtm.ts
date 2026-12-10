import {
  calculateMunicipalVehicleTax, getIvtmProrationFromRegistrationDate, prorateIvtmAnnualQuota,
} from "./municipalVehicleTax.mjs";

export type Municipality = {
  ineCode: string;
  name: string;
  provinceCode: string;
  provinceName: string;
  autonomousCommunityCode: string;
  autonomousCommunityName: string;
  catalogYear: number;
};

export type MunicipalityCatalogue = {
  catalogYear: number;
  provinces: Record<string, [province: string, region: string, regionCode: string]>;
  names: Record<string, string>;
};

export type ImportIvtmRates = {
  sourceYear: number;
  rates: Record<string, [year: number, review: number, under8: number, under12: number, under16: number, under20: number, from20: number]>;
};

const officialCommonSource = "https://serviciostelematicosext.hacienda.gob.es/SGFAL/ConsultaTipos/aspx/listado_municipiosm.aspx";
const navarraRules = {
  year: 2026,
  source: "https://www.boe.es/eli/es-nc/lf/2025/12/22/17",
};

const localTariffs: Record<string, { year: number; source: string; thresholds: number[]; cents: number[] }> = {
  "01059": {
    year: 2026,
    source: "https://www.vitoria-gasteiz.org/wb021/was/contenidoAction.do?idioma=es&uid=1882a5a_1200df68919__7ffb",
    thresholds: [8, 12, 16, 20], cents: [2843, 7617, 16927, 22585, 36492],
  },
  "20069": {
    year: 2026,
    source: "https://www.donostia.eus/Ordenanzas.NSF/vListadoIdAnexos/AB13B0BD611DBD82C1258CAF002BCC30?OpenDocument=&id=&idioma=cas",
    thresholds: [9, 12, 14, 16, 20], cents: [4353.25, 8925.26, 15656.23, 22631.18, 30344.59, 38470.52],
  },
  "48020": {
    year: 2026,
    source: "https://www.bilbao.eus/cs/BlobServer?blobcol=urldata&blobheader=application%2Fpdf&blobheadername1=Content-disposition&blobheadername2=pragma&blobheadervalue1=attachment%3B+filename%3D02Vehiculos+2026.pdf&blobheadervalue2=public&blobkey=id&blobtable=MungoBlobs&blobwhere=1274420683420",
    thresholds: [8, 12, 14, 16, 20], cents: [2605, 7145, 15325, 21695, 28270, 36170],
  },
  "48044": {
    year: 2026,
    source: "https://www.getxo.eus/DocsPublic/udala/castellano/ordenanzas/fiscales/2026/IVTM_2026.pdf",
    thresholds: [8, 12, 14, 16, 20], cents: [2520, 6300, 12705, 13215, 26130, 36975],
  },
};

type IvtmEstimate = {
  annual: number | null;
  firstYear: number | null;
  referenceYear: number | null;
  confirmedForYear: boolean;
  manual: boolean;
  review: boolean;
  proration: { unit: "quarter" | "month" | "day"; remaining: number } | null;
  source: string | null;
};

export function estimateImportIvtm({
  municipality, rates, fiscalHorsepower, registrationDate, today, annualAmount,
}: {
  municipality: Municipality | null;
  rates: ImportIvtmRates | null;
  fiscalHorsepower: number | null;
  registrationDate: string;
  today: string;
  annualAmount: number | null;
}): IvtmEstimate | null {
  if (!municipality) return null;

  const day = registrationDate || `${today.slice(0, 4)}-01-01`;
  const proration = getIvtmProrationFromRegistrationDate(day);
  if (!proration) return null;
  const taxYear = Number(day.slice(0, 4));
  if (taxYear < 1900 || taxYear > 2100) return null;
  const unit = municipality.provinceCode === "01" ? "day"
    : ["20", "48"].includes(municipality.provinceCode) ? "month" : "quarter";
  const localTariff = localTariffs[municipality.ineCode];

  if (annualAmount !== null || municipality.provinceCode === "31" || localTariff) {
    const band = fiscalHorsepower === null || !localTariff ? -1
      : localTariff.thresholds.findIndex((limit) => fiscalHorsepower < limit);
    // Navarra uses four tariff bands. Exactly 12 and 16 CVF stay in the lower band.
    const cents = annualAmount !== null ? Math.round(annualAmount * 100)
      : fiscalHorsepower === null ? null
      : localTariff ? (localTariff.cents[band === -1 ? localTariff.cents.length - 1 : band] ?? null)
      : fiscalHorsepower < 8 ? 2357 : fiscalHorsepower <= 12 ? 6628 : fiscalHorsepower <= 16 ? 14138 : 17680;
    const prorated = prorateIvtmAnnualQuota(cents ?? 0, day, unit);
    const referenceYear = annualAmount !== null ? taxYear : localTariff?.year ?? navarraRules.year;
    return {
      annual: cents === null ? null : Math.round(cents) / 100,
      firstYear: registrationDate && cents !== null ? prorated?.taxAmount ?? null : null,
      referenceYear, confirmedForYear: cents !== null && taxYear === referenceYear,
      manual: annualAmount !== null,
      review: false, proration: registrationDate ? prorated : null,
      source: annualAmount !== null ? null : localTariff?.source ?? navarraRules.source,
    };
  }

  const row = rates?.rates[municipality.ineCode];
  const rate = row ? {
    ineCode: municipality.ineCode, ratesYear: row[0],
    sourceId: `hacienda-ivtm-${row[0]}-all-municipalities`,
    dataStatus: row[1] ? "requires_review" : "verified_municipal",
    annualQuotaCents: {
      lt8: row[2], from8To11_99: row[3], from12To15_99: row[4], from16To19_99: row[5], gte20: row[6],
    },
  } : null;
  const result = calculateMunicipalVehicleTax({
    municipalityCode: municipality.ineCode, fiscalHorsepower, taxYear, spanishRegistrationDate: day,
    vehicleType: "passenger_car", bonusStatus: "not_applicable",
  }, { municipality, rate });

  return {
    annual: result.referenceAnnualTax,
    firstYear: registrationDate ? result.referenceProratedTax : null,
    referenceYear: row?.[0] ?? null,
    confirmedForYear: result.supportedCalculation,
    manual: false,
    review: row?.[1] === 1,
    proration: registrationDate ? prorateIvtmAnnualQuota(0, day, unit) : null,
    source: row || municipality.autonomousCommunityCode !== "16" ? officialCommonSource : null,
  };
}
