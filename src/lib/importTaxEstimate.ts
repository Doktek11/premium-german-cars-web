import { calculateRegistrationTax } from "./registrationTax.mjs";
import { calculateTransferTax } from "./transferTax.mjs";
import type { RegistrationTaxResult } from "./registrationTax.mjs";
import type { TransferTaxInput } from "./transferTax.mjs";

type RegistrationInput = Parameters<typeof calculateRegistrationTax>[0];
type MoneyRange = { minimum: number; maximum: number };

const dayMs = 86_400_000;

function parseIsoDate(value: string) {
  const millis = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(millis) || new Date(millis).toISOString().slice(0, 10) !== value) return null;
  return millis;
}

export function firstRegistrationCandidates(value: string, today: string): string[] {
  const deadline = parseIsoDate(today);
  if (deadline === null || !/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(value) || Number(value.slice(0, 4)) < 1900) return [];

  if (value.length === 10) {
    const date = parseIsoDate(value);
    return date !== null && date <= deadline ? [value] : [];
  }

  const first = parseIsoDate(value.length === 4 ? `${value}-01-01` : `${value}-01`);
  if (first === null || first > deadline) return [];
  const next = new Date(first);
  next.setUTCMonth(next.getUTCMonth() + (value.length === 4 ? 12 : 1));
  const last = Math.min(next.getTime() - dayMs, deadline);
  return Array.from({ length: (last - first) / dayMs + 1 }, (_, index) =>
    new Date(first + index * dayMs).toISOString().slice(0, 10));
}

function range(values: (number | null)[]): MoneyRange | null {
  if (!values.length || values.some((value) => value === null)) return null;
  const cents = (values as number[]).map((value) => Math.round(value * 100));
  return { minimum: Math.min(...cents) / 100, maximum: Math.max(...cents) / 100 };
}

export function estimateImportTaxes({
  registrationInput, date, today, purchase,
}: {
  registrationInput: RegistrationInput;
  date: string;
  today: string;
  purchase: TransferTaxInput | null;
}) {
  const registrationDate = typeof registrationInput.calculationDate === "string" ? registrationInput.calculationDate : today;
  const dates = firstRegistrationCandidates(date, registrationDate < today ? registrationDate : today);
  const assumptions = { ...registrationInput, calculationDate: registrationDate };
  const preliminary = calculateRegistrationTax({ ...assumptions, firstRegistrationDate: undefined });
  const samples = dates.map((firstRegistrationDate) =>
    calculateRegistrationTax({ ...assumptions, firstRegistrationDate }));

  const registration = samples[0] ?? preliminary;
  const registrationRange = range(samples.map((sample) => sample.tax));
  const identicalRegistrationBase = Boolean(registrationRange) && samples.every((sample) =>
    sample.taxableBase === registration.taxableBase && sample.indirectTaxRate === registration.indirectTaxRate
    && sample.residualRegistrationTaxRate === registration.residualRegistrationTaxRate);

  const transfers = purchase?.sellerType === "professional"
    ? [calculateTransferTax(purchase)]
    : purchase?.sellerType === "private" && purchase.buyerRegion ? dates.map((firstRegistrationDate, index) =>
      calculateTransferTax({
        ...purchase, firstRegistrationDate,
        officialMarketValue: registrationDate === today ? samples[index].marketValue
          : calculateRegistrationTax({ ...assumptions, firstRegistrationDate, calculationDate: today }).marketValue,
      })) : [];

  const transferRange = range(transfers.map((sample) => sample.supportedCalculation ? sample.taxAmount : null));
  const transferMissing = new Set(transfers.flatMap((sample) => sample.missingFields));
  const transferFixed = Boolean(transferRange && transfers.every((sample) => sample.fixedFee !== null));
  const showsReview = samples.some((sample: RegistrationTaxResult) => !sample.supportedCalculation && !sample.warningCodes.includes("INVALID_INPUT"));
  const jointRange = registrationRange && transferRange
    ? range(samples.map((sample, index) => {
        const transfer = transfers[index] ?? transfers[0];
        return sample.tax !== null && transfer?.taxAmount !== null && transfer?.taxAmount !== undefined
          ? sample.tax + transfer.taxAmount : null;
      })) : null;

  return {
    registration, registrationRange, identicalRegistrationBase, transferRange, transferMissing, transferFixed,
    jointRange, dateValid: dates.length > 0, showsReview,
  };
}
