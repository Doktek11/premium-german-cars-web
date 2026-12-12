import { estimateImportIvtm } from "./importIvtm.ts";
import type { ImportIvtmRates, Municipality } from "./importIvtm.ts";
import { estimateImportTaxes } from "./importTaxEstimate.ts";
import { calculateRegistrationFee } from "./registrationFee.mjs";
import { DEFAULT_TERRITORY_ID, getTerritoryFromParam, VEHICLE_CONDITIONS } from "./registrationTax.mjs";
import type { EmissionsStandard } from "./registrationTax.mjs";

type FiscalInputs = {
  today: string;
  firstRegistration: string;
  plannedRegistration: string;
  municipality: Municipality;
  vehicle: { value: number; fuel: string; fiscalHorsepower: number | null };
  catalogYear: number;
  emissions: number | null;
  standard: EmissionsStandard;
  rates: ImportIvtmRates | null;
  managementFee: number | null;
};

const cents = (amount: number) => Math.round(amount * 100);

export function calculateFiscalAssistantQuote(input: FiscalInputs) {
  const { today, plannedRegistration, municipality, vehicle, catalogYear } = input;
  const year = Number(plannedRegistration.slice(0, 4));
  const territoryId = getTerritoryFromParam(municipality.autonomousCommunityName)?.id ?? DEFAULT_TERRITORY_ID;
  const registration = estimateImportTaxes({
    registrationInput: {
      boeValue: vehicle.value,
      emissions: input.emissions ?? (vehicle.fuel === "Elc" ? 0 : Number.NaN),
      territoryId,
      vehicleCondition: VEHICLE_CONDITIONS.USED_IMPORTED,
      emissionsStandard: input.standard,
      calculationDate: plannedRegistration,
    },
    date: input.firstRegistration,
    today,
    purchase: null,
  });
  const registrationAmount = registration.registration.territoryForRate.supportedAutomaticCalculation
    ? registration.registrationRange : null;
  const circulation = estimateImportIvtm({
    municipality, rates: input.rates, fiscalHorsepower: vehicle.fiscalHorsepower,
    registrationDate: plannedRegistration, today, annualAmount: null,
  });
  const circulationAmount = circulation?.review ? null : circulation?.firstYear ?? null;
  const fee = calculateRegistrationFee({
    procedure: "ordinary_vehicle_registration", vehicleType: "passenger_car", currency: "EUR",
    feeDate: plannedRegistration, calculationDate: today,
  });
  const dgtAmount = fee.feeYear === year ? fee.amount ?? fee.probableAmount : null;
  const otherCents = cents(circulationAmount ?? 0) + cents(dgtAmount ?? 0);
  const hasAmount = registrationAmount !== null || circulationAmount !== null || dgtAmount !== null;
  const complete = registrationAmount !== null && circulationAmount !== null && dgtAmount !== null;
  const summary = hasAmount ? {
    minimum: (cents(registrationAmount?.minimum ?? 0) + otherCents) / 100,
    maximum: (cents(registrationAmount?.maximum ?? 0) + otherCents) / 100,
  } : null;
  const feeCents = input.managementFee === null ? null : cents(input.managementFee);
  return {
    registration: registrationAmount,
    registrationReferenceYear: registrationAmount && catalogYear !== year ? catalogYear : null,
    circulation: circulationAmount,
    circulationReferenceYear: circulationAmount !== null && circulation?.referenceYear !== year ? circulation?.referenceYear : null,
    circulationQuarters: circulation?.proration?.unit === "quarter" ? circulation.proration.remaining : null,
    dgt: dgtAmount,
    status: complete ? "total" : hasAmount ? "subtotal" : "pending",
    summary,
    managementFee: input.managementFee,
    budget: complete && summary && feeCents !== null ? {
      minimum: (cents(summary.minimum) + feeCents) / 100,
      maximum: (cents(summary.maximum) + feeCents) / 100,
    } : null,
  };
}
