import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { ArrowRight, Car, CheckCircle2, HelpCircle, RotateCcw } from "lucide-react";
import { getLeadContext } from "../lib/leadAttribution";
import { trackLeadEvent } from "../lib/analytics";
import { getInitialEmissionsStandard, getInitialIntegerParam, getInitialRawParamValue, getInitialRateParam, getInitialSpecialCase, getInitialStringValue, getInitialVehicleCondition, normalizeCalculatorRegistrationDate, parseCalculatorBoeValue, parseCalculatorNumberInput } from "../lib/calculatorUrlPrefill";
import { calculateRegistrationTax, DEFAULT_TERRITORY_ID, getTerritoryFromParam, VEHICLE_CONDITIONS } from "../lib/registrationTax.mjs";
import type { EmissionsStandard, VehicleCondition } from "../lib/registrationTax.mjs";
import { calculatorFaqs, calculatorJsonLd } from "../data/corePageSchemas.mjs";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { SEO } from "../components/SEO";
import { WhatsAppButton } from "../components/WhatsAppButton";
import { CalculatorLeadCapture } from "../components/CalculatorLeadCapture";
import { SeoIntentLinks, seoIntentLinks } from "../components/SeoIntentLinks";

import { BoeCarLookup, BOE_CAR_CATALOG_YEAR } from "../components/BoeCarLookup";
import type { BoeCar } from "../components/BoeCarLookup";
import { MunicipalityLookup } from "../components/MunicipalityLookup";
import { loadCompressedJson } from "../lib/loadCompressedJson";
import { estimateImportIvtm } from "../lib/importIvtm";
import type { ImportIvtmRates, Municipality } from "../lib/importIvtm";
import { getIvtmProrationFromRegistrationDate } from "../lib/municipalVehicleTax.mjs";
import { estimateImportTaxes } from "../lib/importTaxEstimate";
import { calculateRegistrationFee } from "../lib/registrationFee.mjs";

const BOE_PARAM_NAMES = ["valor", "valor_boe", "valorBoe", "precio", "valor_fiscal", "valorFiscal"];
const CO2_PARAM_NAMES = ["co2", "emisiones", "emisiones_co2", "emisionesCO2"];
const MONTH_PARAM_NAMES = ["antiguedad", "antiguedad_meses", "antiguedadMeses", "meses", "meses_antiguedad", "mesesAntiguedad"];
const DATE_PARAM_NAMES = ["fecha_primera_matriculacion", "firstRegistrationDate", "first_registration_date"];
const TERRITORY_PARAM_NAMES = ["territorio", "territory", "territoryId"];
const VEHICLE_CONDITION_PARAM_NAMES = ["condicion", "vehicleCondition"];
const EMISSIONS_STANDARD_PARAM_NAMES = ["norma_emisiones", "emissionsStandard"];
const SPECIAL_CASE_PARAM_NAMES = ["supuesto_especial", "emisiones_no_acreditadas", "sin_emisiones_acreditadas"];
const CALCULATOR_PREFILL_PARAM_NAMES = [...BOE_PARAM_NAMES, ...CO2_PARAM_NAMES, ...MONTH_PARAM_NAMES, ...DATE_PARAM_NAMES, ...TERRITORY_PARAM_NAMES, ...VEHICLE_CONDITION_PARAM_NAMES, ...EMISSIONS_STANDARD_PARAM_NAMES, ...SPECIAL_CASE_PARAM_NAMES, "tramo"];
const euro = (value: number | null | undefined) => typeof value === "number" && Number.isFinite(value) ? `${Math.round(value).toLocaleString("es-ES")} EUR` : "No disponible";
const euroExact = (value: number | null | undefined) => typeof value === "number" && Number.isFinite(value) ? `${value.toLocaleString("es-ES", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 })} €` : "No disponible";
const percent = (value: number | null | undefined) => typeof value === "number" && Number.isFinite(value) ? `${(value * 100).toLocaleString("es-ES", { maximumFractionDigits: 2 })} %` : "No disponible";
const fieldClass = "w-full rounded-xl border border-white/15 bg-black px-3 py-2.5 text-base text-white outline-none focus:border-gold-400";
const labelClass = "mb-1.5 block text-sm font-bold text-gold-300";
const hintClass = "mt-1.5 text-xs leading-relaxed text-gray-400";
const moneyRange = ({ minimum, maximum }: { minimum: number; maximum: number }) =>
  minimum === maximum ? euroExact(minimum) : `${euroExact(minimum)} – ${euroExact(maximum)}`;
const positiveNumber = (value: string) => {
  const number = parseCalculatorBoeValue(value);
  return number !== null && number > 0 ? number : null;
};
const ivtmPeriodLabels = {
  quarter: ["trimestre", "trimestres"],
  month: ["mes", "meses"],
  day: ["día", "días"],
};
const localToday = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
const purchaseQuestions = [
  ["zeroEmissionStatus", "¿Tiene derecho al distintivo 0 emisiones de la DGT?"],
  ["isHistoricVehicle", "¿Está clasificado oficialmente como vehículo histórico?"],
  ["isEndOfLifeVehicle", "¿Se ha declarado el vehículo para desguace?"],
  ["evidence.madridReducedValuationUse", "¿Se usó exclusivamente como taxi, en autoescuela o en alquiler sin conductor durante más de seis meses?"],
] as const;
type PurchaseAnswers = Partial<Record<(typeof purchaseQuestions)[number][0], "yes" | "no">>;
const answerValue = (answer: "yes" | "no" | undefined) => answer === undefined ? undefined : answer === "yes";
const nonZeroEmissionFuels = new Set(["G", "D", "M", "S", "GyE", "DyE", "SyE"]);

export const CalculadoraImpuestos = () => {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTerritory = getTerritoryFromParam(getInitialStringValue(searchParams, TERRITORY_PARAM_NAMES));
  const initialRate = getInitialRateParam(searchParams, ["tramo"]);
  const initialMonths = getInitialIntegerParam(searchParams, MONTH_PARAM_NAMES, 0);
  const initialDate = getInitialRawParamValue(searchParams, DATE_PARAM_NAMES);
  const hasPrefilledData = CALCULATOR_PREFILL_PARAM_NAMES.some((name) => searchParams.has(name));
  const isAssistantPrefill = getInitialStringValue(searchParams, ["origen", "origin"]).toLowerCase() === "asistente_pgc";
  const calculationDate = localToday();

  const [boeValueInput, setBoeValueInput] = useState(() => getInitialRawParamValue(searchParams, BOE_PARAM_NAMES) ?? "");
  const [emissionsInput, setEmissionsInput] = useState(() => getInitialRawParamValue(searchParams, CO2_PARAM_NAMES) ?? "");
  const [firstRegistrationDate, setFirstRegistrationDate] = useState(() => {
    if (initialDate !== null) return initialDate;
    if (initialMonths.status !== "valid") return "";

    return calculateRegistrationTax({
      emissions: Number.NaN, months: initialMonths.value, calculationDate,
    }).firstRegistrationDate ?? "";
  });
  const [isDateDerived, setIsDateDerived] = useState(initialDate === null && initialMonths.status === "valid");
  const [municipality, setMunicipality] = useState<Municipality | null>();
  const [spanishDate, setSpanishDate] = useState("");
  const [ivtmRates, setIvtmRates] = useState<ImportIvtmRates | null>(null);
  const [ivtmRatesFailed, setIvtmRatesFailed] = useState(false);
  const [annualIvtmInput, setAnnualIvtmInput] = useState("");
  const [selectedCar, setSelectedCar] = useState<BoeCar | null>(null);
  const [seller, setSeller] = useState("");
  const [purchasePriceInput, setPurchasePriceInput] = useState("");
  const [purchaseAnswers, setPurchaseAnswers] = useState<PurchaseAnswers>({});
  const [displacementInput, setDisplacementInput] = useState("");
  const [fiscalHorsepowerInput, setFiscalHorsepowerInput] = useState("");
  const [vehicleCondition, setVehicleCondition] = useState(() => getInitialVehicleCondition(searchParams) as VehicleCondition);
  const [emissionsStandard, setEmissionsStandard] = useState(() => getInitialEmissionsStandard(searchParams) as EmissionsStandard);
  const [noAccreditedEmissions, setNoAccreditedEmissions] = useState(() => getInitialSpecialCase(searchParams));
  const [lookupVersion, setLookupVersion] = useState(0);

  const hasMunicipality = Boolean(municipality);
  useEffect(() => {
    if (!hasMunicipality || ivtmRates || ivtmRatesFailed) return;

    const controller = new AbortController();
    loadCompressedJson<ImportIvtmRates>("/ivtm/rates.json.gz", controller.signal)
      .then(setIvtmRates)
      .catch(() => { if (!controller.signal.aborted) setIvtmRatesFailed(true); });
    return () => controller.abort();
  }, [hasMunicipality, ivtmRates, ivtmRatesFailed]);

  const region = municipality?.autonomousCommunityName;
  const territoryId = region ? getTerritoryFromParam(region)?.id ?? DEFAULT_TERRITORY_ID
    : municipality === undefined ? initialTerritory?.id ?? "" : "";
  const boeValue = selectedCar?.value ?? positiveNumber(boeValueInput);
  const purchasePrice = positiveNumber(purchasePriceInput);
  const electricCar = selectedCar?.fuel === "Elc";
  const confirmedZeroEmission = answerValue(purchaseAnswers.zeroEmissionStatus);
  const knownZeroEmission = electricCar || confirmedZeroEmission === true ? "confirmed"
    : confirmedZeroEmission === false || nonZeroEmissionFuels.has(selectedCar?.fuel ?? "") ? "not_zero_emission" : undefined;
  const madridReducedValuationUse = answerValue(purchaseAnswers["evidence.madridReducedValuationUse"]);
  const parsedEmissions = parseCalculatorNumberInput(emissionsInput) ?? (electricCar && !emissionsInput.trim() ? 0 : null);
  const emissions = !noAccreditedEmissions && parsedEmissions !== null && parsedEmissions >= 0 && parsedEmissions <= 600
    ? parsedEmissions : null;
  const normalizedDate = normalizeCalculatorRegistrationDate(firstRegistrationDate);
  const registrationYear = /^\d{4}(?:-|$)/.test(normalizedDate) ? Number(normalizedDate.slice(0, 4)) : undefined;
  const validSpanishDate = getIvtmProrationFromRegistrationDate(spanishDate) ? spanishDate : "";
  const spanishDateConflicts = Boolean(validSpanishDate && normalizedDate && (
    normalizedDate.length === 10 ? validSpanishDate < normalizedDate
      : normalizedDate.length === 7 ? validSpanishDate.slice(0, 7) < normalizedDate
      : registrationYear !== undefined && Number(validSpanishDate.slice(0, 4)) < registrationYear
  ));
  const plannedRegistrationDate = !spanishDateConflicts ? validSpanishDate : "";
  const purchaseTaxYear = Number(calculationDate.slice(0, 4));
  const registrationTaxYear = Number((plannedRegistrationDate || calculationDate).slice(0, 4));
  const boeValueYear = selectedCar ? BOE_CAR_CATALOG_YEAR : purchaseTaxYear;
  const usesRegistrationYearBoe = registrationTaxYear === boeValueYear;
  const usedVehicle = vehicleCondition === VEHICLE_CONDITIONS.USED_IMPORTED;
  const isHistoricVehicle = answerValue(purchaseAnswers.isHistoricVehicle);
  const needsAragonHistoricStatus = region === "Aragón" && registrationYear !== undefined
    && Number(calculationDate.slice(0, 4)) - registrationYear >= 30 && isHistoricVehicle === undefined;
  const engineDisplacement = positiveNumber(displacementInput) ?? selectedCar?.engineDisplacement ?? null;
  const fiscalHorsepower = positiveNumber(fiscalHorsepowerInput) ?? selectedCar?.fiscalHorsepower ?? null;
  const estimate = useMemo(() => estimateImportTaxes({
    registrationInput: {
      boeValue: boeValue ?? Number.NaN, emissions: emissions ?? Number.NaN, territoryId: territoryId || null,
      noAccreditedEmissions, vehicleCondition, emissionsStandard, urlRate: initialRate.value,
      calculationDate: plannedRegistrationDate || calculationDate,
    },
    date: normalizedDate,
    today: calculationDate,
    purchase: usedVehicle && (seller === "private" || seller === "professional") ? {
      sellerType: seller,
      buyerType: "private",
      buyerRegion: region,
      buyerProvince: municipality?.provinceName,
      transactionDate: calculationDate,
      buyerTaxResidenceCountry: "ES",
      sellerCountry: "DE",
      vehicleCategory: "passenger_car",
      documentType: seller === "professional" ? "invoice" : "private_sale_contract",
      vatRegime: seller === "professional" ? "unknown" : "not_applicable_private_sale",
      purchasePrice,
      originalBoeValue: boeValue,
      engineDisplacement,
      fiscalHorsepower,
      zeroEmissionStatus: knownZeroEmission,
      isHistoricVehicle,
      isEndOfLifeVehicle: answerValue(purchaseAnswers.isEndOfLifeVehicle),
      evidence: madridReducedValuationUse === undefined ? undefined : { madridReducedValuationUse },
    } : null,
  }), [boeValue, emissions, territoryId, noAccreditedEmissions, vehicleCondition, emissionsStandard, initialRate.value,
    normalizedDate, plannedRegistrationDate, calculationDate, usedVehicle, seller, municipality, region, purchasePrice, engineDisplacement, fiscalHorsepower,
    knownZeroEmission, isHistoricVehicle, purchaseAnswers.isEndOfLifeVehicle, madridReducedValuationUse]);
  const { registration: result, transferMissing, dateValid: dateIsValid } = estimate;
  const awaitingHistoricStatus = seller === "private" && needsAragonHistoricStatus;
  const transferRange = awaitingHistoricStatus ? null : estimate.transferRange;
  const transferFixed = !awaitingHistoricStatus && estimate.transferFixed;
  const activePurchaseQuestions = purchaseQuestions.filter(([key]) =>
    transferMissing.has(key) || purchaseAnswers[key] || (key === "isHistoricVehicle" && awaitingHistoricStatus));
  const eligibleForEstimate = usedVehicle && Boolean(territoryId)
    && result.territoryForRate.supportedAutomaticCalculation && !noAccreditedEmissions;
  const showEstimate = eligibleForEstimate && usesRegistrationYearBoe && estimate.identicalRegistrationBase;
  const showZero = eligibleForEstimate && result.currentRegistrationTaxRate === 0;
  const registrationRange = showZero ? { minimum: 0, maximum: 0 } : eligibleForEstimate ? estimate.registrationRange : null;
  const quote = registrationRange?.maximum ?? null;
  const transferUsesCurrentBoe = seller !== "private" || transferFixed || boeValueYear === purchaseTaxYear;
  const parsedAnnualIvtm = parseCalculatorBoeValue(annualIvtmInput);
  const annualIvtm = parsedAnnualIvtm !== null && parsedAnnualIvtm >= 0
    && Number.isSafeInteger(Math.round(parsedAnnualIvtm * 100)) ? parsedAnnualIvtm : null;
  const ivtm = estimateImportIvtm({
    municipality: municipality ?? null, rates: ivtmRates, fiscalHorsepower,
    registrationDate: plannedRegistrationDate, today: calculationDate, annualAmount: annualIvtm,
  });
  const circulationForTotal = !spanishDateConflicts && ivtm?.confirmedForYear ? ivtm.firstYear : null;
  const dgtFee = calculateRegistrationFee({
    procedure: "ordinary_vehicle_registration", vehicleType: "passenger_car", currency: "EUR",
    feeDate: plannedRegistrationDate || calculationDate, calculationDate,
  });
  const dgtFeeAmount = dgtFee.amount ?? dgtFee.referenceAmount;
  const registrationCost = registrationRange && (usesRegistrationYearBoe || showZero)
    && circulationForTotal !== null && dgtFeeAmount !== null && dgtFee.feeYear === registrationTaxYear
    ? {
      minimum: Math.round((registrationRange.minimum + circulationForTotal + dgtFeeAmount) * 100) / 100,
      maximum: Math.round((registrationRange.maximum + circulationForTotal + dgtFeeAmount) * 100) / 100,
    } : null;
  const ivtmProration = ivtm?.proration;
  const ivtmPeriod = ivtmProration ? ivtmPeriodLabels[ivtmProration.unit] : null;
  const ivtmLoading = hasMunicipality && ivtmRates === null && !ivtmRatesFailed && ivtm?.annual == null;
  const ivtmMessage = !municipality ? "Elige el municipio para consultar el impuesto de circulación."
    : spanishDateConflicts ? "La matriculación en España debe ser igual o posterior a la del país de origen."
    : ivtmLoading ? "Consultando la tarifa del municipio…"
    : fiscalHorsepower === null && annualIvtm === null ? "Elige la versión del coche o indica su potencia fiscal (CVF)."
    : ivtm?.review ? "La tarifa publicada requiere revisar la ordenanza municipal."
    : ivtm?.annual == null ? "La cuota anual de este municipio está pendiente de confirmar."
    : !plannedRegistrationDate ? "Indica cuándo matricularás el coche en España para calcular el primer año."
    : null;
  const registrationDateChangesAmount = registrationRange && registrationRange.minimum !== registrationRange.maximum;
  const needsReview = !usedVehicle || noAccreditedEmissions
    || (Boolean(territoryId) && !result.territoryForRate.supportedAutomaticCalculation)
    || estimate.showsReview;
  const missingRegistrationData = !territoryId ? "Elige tu municipio de matriculación."
    : emissions === null ? "Introduce el CO₂ del coche."
    : !dateIsValid ? "Indica el año de primera matriculación."
    : boeValue === null ? "Elige la versión del coche para obtener su valor oficial."
    : "Podemos comprobar este caso con la documentación del vehículo.";
  const transferMessage = !usedVehicle ? "Consulta este caso con la factura y la documentación."
    : !seller || seller === "unknown" ? "Confirma quién figura como vendedor."
    : !municipality ? "Elige tu municipio de residencia."
    : !dateIsValid ? "Indica el año de primera matriculación."
    : transferMissing.has("engineDisplacement") ? "Indica la cilindrada para calcular el ITP."
    : transferMissing.has("fiscalHorsepower") ? "Indica la potencia fiscal para calcular el ITP."
    : activePurchaseQuestions.some(([key]) => !purchaseAnswers[key]) ? "Responde a la pregunta adicional para aplicar la regla de tu provincia."
    : purchasePrice === null ? "Indica el precio acordado con el particular."
    : boeValue === null ? "Elige la versión para comprobar el valor oficial."
    : "Podemos comprobar el ITP de este caso con la documentación del vehículo.";
  const hasIncompatibleLegacyMonths = initialDate !== null && initialMonths.status === "valid"
    && result.months !== null && result.months !== initialMonths.value;
  const urlParameterWarnings = [
    initialRate.status === "invalid" && "El tramo del enlace no es válido. Se usa el tipo calculado.",
    hasIncompatibleLegacyMonths && "La fecha del enlace no coincide con la antigüedad indicada. Se ha usado la fecha.",
    initialRate.status === "valid" && territoryId && emissions !== null && !result.isUrlRateConsistent && "El tramo del enlace no coincide con los datos del vehículo. Se usa el tipo calculado.",
    initialDate === null && initialMonths.status === "invalid" && !normalizedDate && "La antigüedad del enlace no es válida. Introduce la primera matriculación.",
    isDateDerived && "Primera matriculación aproximada a partir de los meses del enlace. Puedes corregirla.",
  ].filter((message): message is string => Boolean(message));
  const urlParameterWarningCodes = [
    initialRate.status === "invalid" && "INVALID_URL_RATE_PARAM",
    hasIncompatibleLegacyMonths && "INCOMPATIBLE_LEGACY_MONTHS_PARAM",
    isDateDerived && "DERIVED_FIRST_REGISTRATION_DATE",
  ].filter((code): code is string => Boolean(code));

  const leadContext = useMemo(() => getLeadContext(location.pathname, location.search, typeof document !== "undefined" ? document.title : ""), [location.pathname, location.search]);
  const commonAnalytics = {
    calculationSupported: quote !== null,
    calculationScope: result.scope,
    territoryId: territoryId || undefined,
    provisionalTerritory: !territoryId,
    vehicleCondition,
    emissionsStandard,
    warningCodes: [...result.warningCodes, ...urlParameterWarningCodes].join("|"),
  };

  const resetCalculadora = () => {
    setBoeValueInput("");
    setEmissionsInput("");
    setFirstRegistrationDate("");
    setIsDateDerived(false);
    setMunicipality(undefined);
    setSpanishDate("");
    setAnnualIvtmInput("");
    setSelectedCar(null);
    setSeller("");
    setPurchasePriceInput("");
    setPurchaseAnswers({});
    setDisplacementInput("");
    setFiscalHorsepowerInput("");
    setVehicleCondition(VEHICLE_CONDITIONS.USED_IMPORTED);
    setEmissionsStandard("unknown");
    setNoAccreditedEmissions(false);
    setLookupVersion((version) => version + 1);
    const params = new URLSearchParams(searchParams);
    for (const name of [...CALCULATOR_PREFILL_PARAM_NAMES, "origen", "origin"]) params.delete(name);
    setSearchParams(params, { replace: true });
  };

  const trackAssistantClick = () => {
    trackLeadEvent("lead_followup_click", { leadType: "calculadora-impuestos", channel: "assistant", pagePath: location.pathname, cta: "calculator_ai_assistant", ...commonAnalytics, context: leadContext });
  };

  const handleWhatsAppVerification = () => {
    trackLeadEvent("lead_followup_click", { leadType: "calculadora-impuestos", channel: "whatsapp", pagePath: location.pathname, cta: "calculator_verify_whatsapp", ...commonAnalytics, ...(quote !== null ? { calculatorTax: Math.round(quote) } : {}), context: leadContext });
    const data = [
      municipality && `Destino: ${municipality.name} (${municipality.provinceName})`,
      !municipality && territoryId && `Matriculación en ${result.territoryForRate.displayName}`,
      selectedCar?.label,
      seller === "professional" && "Vendedor profesional con factura",
      seller === "private" && "Compra a particular",
      purchasePrice !== null && `Precio acordado: ${euroExact(purchasePrice)}`,
      dateIsValid && `primera matriculación ${normalizedDate}`,
      boeValue !== null && `valor BOE ${euro(boeValue)}`,
      noAccreditedEmissions ? "CO₂ pendiente de acreditar" : emissions !== null && `${emissions} g/km de CO₂`,
      registrationRange && `${usesRegistrationYearBoe || showZero ? "Matriculación estimada" : "Matriculación de referencia"}: ${moneyRange(registrationRange)}`,
      transferRange && `${transferUsesCurrentBoe ? "ITP estimado" : "ITP de referencia"}: ${moneyRange(transferRange)}`,
      plannedRegistrationDate && `Fecha prevista en España: ${plannedRegistrationDate}`,
      circulationForTotal !== null && `IVTM del primer año: ${euroExact(circulationForTotal)}`,
      registrationCost && `Tasa DGT: ${euroExact(dgtFeeAmount)}`,
      registrationCost && `Total estimado para matricular: ${moneyRange(registrationCost)}`,
    ].filter(Boolean).join(" · ");
    const message = ["Hola, vengo de la calculadora de PGC. ¿Me ayudáis a comprobar el impuesto y el coste de importación?", data, "Enlace del anuncio: "].filter(Boolean).join("\n");
    window.open(`https://wa.me/34603743608?text=${encodeURIComponent(message)}`, "_blank");
  };
  const examples = [
    { model: "BMW 320d (G20)", boeValue: 30820, firstRegistrationDate: "2023-07", emissions: 127 },
    { model: "VW Golf GTI (Mk8)", boeValue: 28140, firstRegistrationDate: "2022-07", emissions: 163 },
    { model: "Audi Q5 40 TDI Quattro", boeValue: 37520, firstRegistrationDate: "2021-08-15", emissions: 166 },
  ].map((item) => ({ ...item, result: calculateRegistrationTax({ ...item, calculationDate: "2026-07-01", territoryId: "peninsula_general", vehicleCondition: VEHICLE_CONDITIONS.USED_IMPORTED }) }));

  return (
    <div className="min-h-screen bg-black text-white">
      <SEO title="Calculadora Impuesto Matriculacion 2026 | Coche Importado Alemania" description="Calcula el impuesto de matriculacion de un coche usado importado segun Valor BOE, primera matriculacion, CO2, territorio y base imponible fiscal." canonical="https://www.premiumgermancars.com/calculadora-impuesto-matriculacion" jsonLd={calculatorJsonLd} />
      <Navbar />
      <main className="pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 md:pb-20 px-4 sm:px-6">
        <div className="container mx-auto max-w-5xl">
          <header data-assistant-pgc-block="primary" className="mb-10 rounded-2xl border border-gold-400/30 bg-gold-400/5 p-5 text-left sm:p-8 lg:p-10">
            <h1 className="max-w-3xl text-3xl font-serif font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              ¿Cuánto cuesta matricular en España tu coche de Alemania?
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
              Pásale al asistente el enlace del anuncio o dile qué coche es, el mes y año de su primera matriculación y dónde y cuándo quieres matricularlo en España.
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-300 sm:text-base">
              Te pedirá solo los datos que falten y calculará la matriculación, la circulación del primer año y la tasa DGT con los motores fiscales de PGC.
            </p>
            <a href="https://chatgpt.com/g/g-6a1be090eecc8191861cf1da04ae2a44-pgc-asistente-de-valoracion-oficial"
              target="_blank" rel="noopener noreferrer" onClick={trackAssistantClick}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-400 px-5 py-3 text-center text-sm font-bold text-black hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 sm:w-auto">
              Calcular con el asistente de IA <ArrowRight size={17} aria-hidden="true" />
            </a>
            <p className="mt-2 text-xs text-gray-400">Se abre en ChatGPT en una pestaña nueva.</p>
            {hasPrefilledData && <a href="#calculadora-inputs" className="mt-4 inline-block text-sm text-gold-300 underline underline-offset-4">Ver los datos del enlace en la calculadora manual</a>}
          </header>

          <section className="mt-10 pt-10 border-t border-white/10"><div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-6"><div className="text-left"><h2 className="text-3xl font-serif font-bold flex items-center gap-3"><CheckCircle2 className="text-gold-400" size={28} /> Ejemplos orientativos</h2><p className="text-gray-500 mt-2 text-sm">Ejemplos con datos ilustrativos y fecha de cálculo del 1 de julio de 2026.</p></div><Car className="hidden md:block text-white/10" size={80} /></div><div className="overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] mb-12"><div className="overflow-x-auto -mx-4 sm:mx-0"><table className="w-full text-left border-collapse min-w-[720px]"><thead><tr className="bg-white/5"><th className="p-5 text-[10px] uppercase tracking-[0.2em] text-gold-400 font-black">Modelo</th><th className="p-5 text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold text-center">Valor BOE nuevo</th><th className="p-5 text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold text-center">Primera matriculacion</th><th className="p-5 text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold text-center">CO2</th><th className="p-5 text-[10px] uppercase tracking-[0.2em] text-gold-400 font-black text-right">Cuota</th></tr></thead><tbody className="divide-y divide-white/5">{examples.map((item) => <tr key={item.model} className="hover:bg-white/[0.03] transition-colors"><td className="p-5 font-bold text-white text-left">{item.model}</td><td className="p-5 text-center text-gray-400 font-mono text-xs">{euro(item.boeValue)}</td><td className="p-5 text-center text-gray-400 font-mono text-xs">{item.firstRegistrationDate}</td><td className="p-5 text-center text-gray-500 font-mono text-xs italic">{item.emissions} g/km</td><td className="p-5 text-right font-mono font-bold text-white bg-white/[0.01]">{item.result.supportedCalculation ? euro(item.result.tax) : "Revision"}</td></tr>)}</tbody></table></div></div>
            <SeoIntentLinks title="Completa el coste de importacion" intro="El impuesto es una parte del presupuesto. Revisa tambien documentacion, transporte y tramites antes de comprar en Alemania." links={seoIntentLinks.calculator} />
            <section className="mt-20 pt-20 border-t border-white/10 text-left"><h2 className="text-3xl font-serif font-bold mb-10 flex items-center gap-3"><HelpCircle className="text-gold-400" size={28} /> Preguntas frecuentes sobre la calculadora</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-5">{calculatorFaqs.map((faq) => <article key={faq.question} className="bg-white/[0.02] border border-white/5 rounded-2xl p-6"><h3 className="font-bold text-white mb-3">{faq.question}</h3><p className="text-sm text-gray-400 leading-relaxed">{faq.answer}</p></article>)}</div></section>
            <section className="mt-20 pt-20 border-t border-white/10 text-left"><h2 className="text-3xl font-serif font-bold mb-6 italic text-gold-400">Calcula antes de reservar</h2><p className="max-w-4xl text-gray-400 leading-relaxed">Antes de reservar un coche en Alemania, revisa el impuesto, el CO2, el Valor BOE, la base imponible, la documentacion y el coste final puesto en Espana.</p><button type="button" onClick={handleWhatsAppVerification} className={`inline-flex items-center justify-center gap-2 mt-8 px-7 py-4 rounded-full bg-gold-500 hover:bg-white text-black font-black transition-all`}>Verificar coche antes de comprar <ArrowRight size={18} /></button></section>
          </section>

        </div>

        <details id="calculadora-manual" open={hasPrefilledData || undefined} className="group container mx-auto mt-10 max-w-5xl rounded-2xl border border-white/10 p-4 text-left sm:p-5">
          <summary className="cursor-pointer rounded-sm text-sm font-semibold text-gray-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-300 group-open:mb-5">
            Abrir calculadora manual
          </summary>
          <section aria-label="Calculadora de impuestos de importación" className="mb-8 text-left">
            {hasPrefilledData && <p className="mb-4 rounded-xl border border-gold-400/20 bg-gold-400/5 p-3 text-sm text-gold-100">Revisa los datos del enlace{isAssistantPrefill ? " del Asistente PGC" : ""} antes de usar la estimación.</p>}
            <div id="calculadora-inputs" className="grid scroll-mt-24 gap-4 lg:grid-cols-[1.25fr_1fr] lg:items-start">
              <div className="min-w-0 space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <MunicipalityLookup key={lookupVersion} selected={municipality} onSelect={(place) => {
                    setMunicipality(place);
                    setPurchaseAnswers({});
                    setAnnualIvtmInput("");
                  }} />
                  <div className="min-w-0">
                    <label className={labelClass} htmlFor="iedmt-date">Primera matriculación en origen</label>
                    <input id="iedmt-date" type="text" placeholder="Ej. 2016 o 15/06/2016" className={fieldClass}
                      value={firstRegistrationDate} aria-describedby="iedmt-date-hint"
                      aria-invalid={Boolean(firstRegistrationDate.trim()) && !dateIsValid}
                      onChange={(event) => {
                        setFirstRegistrationDate(event.target.value);
                        setIsDateDerived(false);
                      }} />
                    <p id="iedmt-date-hint" className={hintClass}>{firstRegistrationDate.trim() && !dateIsValid
                      ? "Introduce un año o una fecha válida que no sea posterior a hoy." : "Puedes empezar solo con el año que aparece en el anuncio."}</p>
                  </div>
                </div>

                <div>
                  <label className={labelClass} htmlFor="import-spanish-date">Fecha de matriculación en España</label>
                  <input id="import-spanish-date" type="date" min="1900-01-01" max="2100-12-31" className={fieldClass} value={spanishDate}
                    aria-describedby="import-spanish-date-hint" aria-invalid={spanishDateConflicts}
                    onChange={(event) => {
                      if (event.target.value.slice(0, 4) !== spanishDate.slice(0, 4)) setAnnualIvtmInput("");
                      setSpanishDate(event.target.value);
                    }} />
                  <p id="import-spanish-date-hint" className={hintClass}>{spanishDateConflicts
                    ? "Comprueba las fechas de matriculación en origen y en España."
                    : "Indica la fecha prevista para ver cuánto pagarías de circulación el primer año."}</p>
                </div>

                <div>
                  <h2 className={labelClass}>¿Qué coche quieres traer?</h2>
                  <BoeCarLookup key={lookupVersion} year={registrationYear} onSelect={(car) => {
                    if (selectedCar) {
                      setEmissionsInput("");
                      setPurchasePriceInput("");
                      setPurchaseAnswers({});
                    }
                    setSelectedCar(car);
                    setAnnualIvtmInput("");
                    setDisplacementInput("");
                    setFiscalHorsepowerInput("");
                    setBoeValueInput("");
                  }} />
                </div>

                <div>
                  <label className={labelClass} htmlFor="iedmt-co2">CO₂ del coche (g/km)</label>
                  <input id="iedmt-co2" type="text" inputMode="decimal" placeholder="Ej. 138" className={fieldClass}
                    value={emissionsInput || (electricCar ? "0" : "")} disabled={noAccreditedEmissions}
                    aria-describedby="iedmt-co2-hint" aria-invalid={Boolean(emissionsInput.trim()) && !noAccreditedEmissions && emissions === null}
                    onChange={(event) => setEmissionsInput(event.target.value)} />
                  <p id="iedmt-co2-hint" className={hintClass}>{emissionsInput.trim() && !noAccreditedEmissions && emissions === null
                    ? "Introduce un número entre 0 y 600." : electricCar ? "Valor rellenado para la versión eléctrica seleccionada." : "Búscalo en el anuncio o en la casilla V.7 de la documentación alemana."}</p>
                </div>

                {((seller === "private" && transferMissing.has("fiscalHorsepower"))
                  || (municipality && selectedCar?.fiscalHorsepower == null && annualIvtm === null) || fiscalHorsepowerInput) && (
                  <div>
                    <label className={labelClass} htmlFor="import-fiscal-horsepower">Potencia fiscal (CVF)</label>
                    <input id="import-fiscal-horsepower" type="text" inputMode="decimal" className={fieldClass}
                      value={fiscalHorsepowerInput} onChange={(event) => {
                        setFiscalHorsepowerInput(event.target.value);
                        setAnnualIvtmInput("");
                      }} />
                    <p className={hintClass}>Se rellena al elegir la versión si consta en la tabla. También figura en la ficha técnica española.</p>
                  </div>
                )}

                <div className="flex flex-wrap items-start justify-between gap-3 border-t border-white/10 pt-3">
                  <details open={getInitialVehicleCondition(searchParams) !== VEHICLE_CONDITIONS.USED_IMPORTED || getInitialSpecialCase(searchParams) || Boolean(getInitialRawParamValue(searchParams, BOE_PARAM_NAMES)) || undefined} className="min-w-0">
                    <summary className="cursor-pointer py-2 text-sm text-gray-300">Datos avanzados</summary>
                    <div className="space-y-3 pb-2 pt-1">
                      {!selectedCar && (
                        <div>
                          <label className={labelClass} htmlFor="iedmt-boe">Valor oficial BOE (€)</label>
                          <input id="iedmt-boe" type="text" inputMode="decimal" className={fieldClass}
                            value={boeValueInput} onChange={(event) => setBoeValueInput(event.target.value)}
                            aria-invalid={Boolean(boeValueInput.trim()) && boeValue === null} />
                          <p className={hintClass}>Úsalo si ya tienes el valor oficial de tu versión.</p>
                        </div>
                      )}
                      <label className="block text-sm text-gray-200">
                        Estado del vehículo
                        <select className={`mt-1 ${fieldClass}`} value={vehicleCondition} onChange={(event) => setVehicleCondition(event.target.value as VehicleCondition)}>
                          <option value={VEHICLE_CONDITIONS.USED_IMPORTED}>Usado y ya matriculado en el extranjero</option>
                          <option value={VEHICLE_CONDITIONS.NEW_OR_NOT_PREVIOUSLY_REGISTERED}>Nuevo o sin matricular</option>
                          <option value={VEHICLE_CONDITIONS.UNKNOWN}>No estoy seguro</option>
                        </select>
                      </label>
                      <label className="block text-sm text-gray-200">
                        Norma de emisiones
                        <select className={`mt-1 ${fieldClass}`} value={emissionsStandard} onChange={(event) => setEmissionsStandard(event.target.value as EmissionsStandard)}>
                          <option value="unknown">No consta</option><option value="wltp">WLTP</option><option value="nedc">NEDC</option>
                        </select>
                      </label>
                      <label className="flex gap-2 text-sm text-gray-200">
                        <input type="checkbox" checked={noAccreditedEmissions} onChange={(event) => setNoAccreditedEmissions(event.target.checked)} />
                        Las emisiones oficiales no están acreditadas
                      </label>
                    </div>
                  </details>
                  <button type="button" onClick={resetCalculadora} className="inline-flex min-h-9 items-center gap-1.5 text-sm text-gray-300 hover:text-white">
                    <RotateCcw size={14} aria-hidden="true" /> Limpiar
                  </button>
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-gold-400/35 bg-black p-4 sm:p-5">
                <div aria-live="polite" className="space-y-4">
                  <div>
                    <h2 className="mb-1 text-sm font-bold text-gold-300">Impuesto de matriculación</h2>
                    {registrationRange ? (
                      <p className="text-2xl font-serif font-bold text-white" data-iedmt-quote>{moneyRange(registrationRange)}</p>
                    ) : (
                      <p className="text-sm text-gray-300">{needsReview ? "Este caso requiere comprobar la documentación." : missingRegistrationData}</p>
                    )}
                    {registrationRange && !showZero && !usesRegistrationYearBoe && (
                      <p className={hintClass}>Referencia con la tabla BOE {boeValueYear}. Falta confirmar la valoración del ejercicio {registrationTaxYear}.</p>
                    )}
                    {eligibleForEstimate && result.currentRegistrationTaxRate !== null && (
                      <p className={hintClass}>Tipo aplicable · {percent(result.currentRegistrationTaxRate)}</p>
                    )}
                  </div>
                  <div className="border-t border-white/10 pt-3">
                    <h2 className="mb-1 text-sm font-bold text-gold-300">Impuesto de circulación (IVTM)</h2>
                    {ivtm?.annual != null && !ivtm.review && (
                      <dl className="mt-2 space-y-2 text-sm">
                        <div className="flex items-start justify-between gap-3">
                          <dt>{ivtm.confirmedForYear ? "Cuota anual" : `Cuota anual de referencia (${ivtm.referenceYear})`}</dt>
                          <dd className="shrink-0 font-semibold" data-ivtm-annual>{euroExact(ivtm.annual)}</dd>
                        </div>
                        {ivtm.firstYear !== null && !spanishDateConflicts && (
                          <div className="flex items-start justify-between gap-3">
                            <dt>{ivtm.confirmedForYear ? "A pagar el primer año" : "Primer año, importe orientativo"}</dt>
                            <dd className="shrink-0 text-lg font-bold" data-ivtm-first-year>{euroExact(ivtm.firstYear)}</dd>
                          </div>
                        )}
                      </dl>
                    )}
                    {ivtmProration && ivtmPeriod && !spanishDateConflicts && (
                      <p className={hintClass}>{ivtmProration.remaining} {ivtmPeriod[ivtmProration.remaining === 1 ? 0 : 1]} del año, incluido el de matriculación.</p>
                    )}
                    {ivtmMessage && <p className="mt-2 text-sm text-gray-300">{ivtmMessage}</p>}
                    {ivtm?.annual != null && !ivtm.review && <p className={hintClass}>
                      {ivtm.manual ? "Calculado con la cuota anual que has indicado." : "Cuota ordinaria, antes de bonificaciones municipales."}
                    </p>}
                    {ivtm?.annual != null && !ivtm.confirmedForYear && !ivtm.review && (
                      <p className={hintClass}>Confirma la cuota del ejercicio {registrationTaxYear} con el ayuntamiento.</p>
                    )}
                    {ivtm?.source && <a href={ivtm.source} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-gold-300 underline">Consultar la tarifa municipal</a>}
                    {municipality && !ivtmLoading && (!ivtm?.confirmedForYear || ivtm.manual) && (
                      <details className="mt-2 text-sm text-gray-300">
                        <summary className="cursor-pointer">Ya tengo la cuota anual del ayuntamiento</summary>
                        <label className={`mt-2 ${labelClass}`} htmlFor="import-annual-ivtm">Cuota anual confirmada para {registrationTaxYear} (€)</label>
                        <input id="import-annual-ivtm" type="text" inputMode="decimal" placeholder="Ej. 127,25" className={fieldClass}
                          value={annualIvtmInput} aria-invalid={Boolean(annualIvtmInput.trim()) && annualIvtm === null}
                          onChange={(event) => setAnnualIvtmInput(event.target.value)} />
                      </details>
                    )}
                  </div>
                  <div className="border-t border-white/10 pt-3">
                    <h2 className="mb-1 text-sm font-bold text-gold-300">Tasa de la DGT</h2>
                    {dgtFeeAmount !== null ? (
                      <p className="text-2xl font-serif font-bold text-white" data-dgt-registration-fee>{euroExact(dgtFeeAmount)}</p>
                    ) : <p className="text-sm text-gray-300">Tasa pendiente de confirmar para {registrationTaxYear}.</p>}
                    {dgtFeeAmount !== null && dgtFee.feeYear !== registrationTaxYear && (
                      <p className={hintClass}>Referencia de {dgtFee.feeYear}. Confirma la tasa del ejercicio {registrationTaxYear}.</p>
                    )}
                    <a href="https://sede.dgt.gob.es/es/vehiculos/matriculaciones-de-vehiculos/matriculacion-ordinaria/"
                      target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-gold-300 underline">Consultar la tasa 1.1 en la DGT</a>
                  </div>
                  <div className="rounded-xl border border-gold-400/35 bg-gold-400/10 p-4">
                    <h2 className="text-sm font-bold text-gold-300">Total estimado para matricular</h2>
                    {registrationCost ? (
                      <p className="mt-1 text-3xl font-serif font-bold text-white" data-import-tax-total>{moneyRange(registrationCost)}</p>
                    ) : (
                      <p className="mt-1 text-sm text-gray-300">Disponible cuando estén calculados los tres importes de arriba.</p>
                    )}
                    <p className={hintClass}>ITP de la compra, ITV, placas y gestoría se presupuestan aparte.</p>
                  </div>
                  {registrationDateChangesAmount && (
                    <p className="rounded-lg border border-gold-400/20 bg-gold-400/5 p-3 text-sm text-gold-100">
                      El importe cambia según la fecha de primera matriculación. Añade el mes o el día exacto de la casilla B para precisar la cifra.
                    </p>
                  )}
                </div>

                {showEstimate && (
                  <details className="mt-4 rounded-xl border border-white/10 px-3">
                    <summary className="cursor-pointer py-2.5 text-sm font-semibold text-gray-300">Ver desglose del cálculo</summary>
                    <dl className="space-y-2 pb-3 text-sm">
                      {[
                        ["Valor BOE inicial", euro(result.boeValue)],
                        ["Valor tras aplicar la antigüedad", euroExact(result.marketValue)],
                        ["Coeficiente por antigüedad", percent(result.depreciationCoefficient)],
                        ["IVA residual", percent(result.indirectTaxRate)],
                        ["IEDMT residual", percent(result.residualRegistrationTaxRate)],
                        ["Base imponible", euroExact(result.taxableBase)],
                      ].map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-4">
                          <dt className="text-gray-400">{label}</dt><dd className="shrink-0">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                )}
                {urlParameterWarnings.map((warning) => <p key={warning} className="mt-3 text-xs text-gold-200">{warning}</p>)}
                <details key={lookupVersion} className="mt-4 rounded-xl border border-white/10 px-3">
                  <summary className="cursor-pointer py-2.5 text-sm font-semibold text-gray-300">Consultar ITP de la compra</summary>
                  <div className="space-y-3 pb-3 pt-1">
                    <div>
                      <label className={labelClass} htmlFor="import-seller">¿A quién se lo compras?</label>
                      <select id="import-seller" className={fieldClass} value={seller} onChange={(event) => setSeller(event.target.value)}>
                        <option value="">Elige el vendedor</option>
                        <option value="professional">Profesional que te emite factura</option>
                        <option value="private">Particular con contrato de compraventa</option>
                        <option value="unknown">Aún no lo sé</option>
                      </select>
                    </div>
                    {seller === "private" && (!transferFixed || purchasePriceInput) && (
                      <div>
                        <label className={labelClass} htmlFor="import-purchase-price">Precio acordado con el vendedor (€)</label>
                        <input id="import-purchase-price" type="text" inputMode="decimal" placeholder="Ej. 12.000" className={fieldClass}
                          value={purchasePriceInput} onChange={(event) => setPurchasePriceInput(event.target.value)}
                          aria-invalid={Boolean(purchasePriceInput.trim()) && purchasePrice === null} />
                      </div>
                    )}
                    {seller === "private" && (transferMissing.has("engineDisplacement") || displacementInput) && (
                      <div>
                        <label className={labelClass} htmlFor="import-displacement">Cilindrada (cm³)</label>
                        <input id="import-displacement" type="text" inputMode="numeric" placeholder="Ej. 1.995" className={fieldClass}
                          value={displacementInput} onChange={(event) => setDisplacementInput(event.target.value)} />
                      </div>
                    )}
                    {seller === "private" && activePurchaseQuestions.map(([key, question]) => (
                      <div key={key}>
                        <label className={labelClass} htmlFor={`import-${key}`}>{question}</label>
                        <select id={`import-${key}`} className={fieldClass} value={purchaseAnswers[key] ?? ""}
                          onChange={(event) => {
                            const answer = event.target.value;
                            setPurchaseAnswers((previous) => ({
                              ...previous, [key]: answer === "yes" || answer === "no" ? answer : undefined,
                            }));
                          }}>
                          <option value="">Selecciona el dato si lo conoces</option>
                          <option value="yes">Sí</option>
                          <option value="no">No</option>
                        </select>
                      </div>
                    ))}
                    <div aria-live="polite" className="border-t border-white/10 pt-3">
                      <h2 className="mb-1 text-sm font-bold text-gold-300">ITP de la compra</h2>
                      {transferRange ? (
                        <>
                          <p className="text-2xl font-serif font-bold text-white" data-itp-quote>{moneyRange(transferRange)}</p>
                          {seller === "professional" && <p className={hintClass}>Compra a profesional que emite la factura.</p>}
                          {!transferUsesCurrentBoe && <p className={hintClass}>Referencia con la tabla BOE {boeValueYear}. Confirma la valoración del ejercicio {purchaseTaxYear}.</p>}
                          {transferFixed && <p className={hintClass}>Cuota fija según la antigüedad y la cilindrada.</p>}
                          {transferRange.minimum !== transferRange.maximum && <p className={hintClass}>Añade la fecha de primera matriculación para precisar el ITP.</p>}
                        </>
                      ) : <p className="text-sm text-gray-300">{transferMessage}</p>}
                    </div>
                  </div>
                </details>

                <button type="button" onClick={handleWhatsAppVerification} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-black hover:bg-white focus-visible:ring-2 focus-visible:ring-gold-300">
                  {quote === null ? "Enviar el anuncio por WhatsApp" : "Verificar mi coche por WhatsApp"} <ArrowRight size={15} aria-hidden="true" />
                </button>
                {showEstimate && boeValue !== null && emissions !== null && (
                  <CalculatorLeadCapture boeValue={boeValue} emissions={emissions} firstRegistrationDate={normalizedDate}
                    vehicleCondition={vehicleCondition} emissionsStandard={emissionsStandard} result={result}
                    externalWarnings={urlParameterWarnings} externalWarningCodes={urlParameterWarningCodes} />
                )}
              </div>
            </div>
          </section>

          <section className="mb-8 bg-white/[0.02] border border-white/10 p-4 sm:p-6 md:p-8 rounded-2xl text-left"><h2 className="text-sm sm:text-base font-bold text-white uppercase tracking-[0.15em] mb-4">Como calcula esta herramienta</h2><ol className="space-y-3 text-sm text-gray-300 mb-5"><li>1. Identifica el alcance fiscal.</li><li>2. Aplica el porcentaje de antiguedad.</li><li>3. Obtiene el valor de mercado.</li><li>4. Minora los impuestos indirectos residuales.</li><li>5. Obtiene la base imponible.</li><li>6. Aplica el tipo actual.</li><li>7. Muestra supuestos y advertencias.</li></ol><p className="text-xs text-gray-500">Con el año o el mes y año, se comprueba cómo cambiaría la cuota según la fecha exacta. Para el ITP se aplica la regla de la comunidad del comprador.</p></section>
          <section className="mb-8 bg-gold-500/5 border border-gold-500/20 p-4 sm:p-6 rounded-2xl text-left"><h3 className="text-xs uppercase tracking-[0.2em] font-bold text-gold-400 mb-2">Ultima actualizacion BOE</h3><p className="text-sm text-gray-300">Revisado el 27 julio 2026. Formula alineada con Ley 38/1992, articulo 69, Orden HAC/1501/2025 y ventana temporal CO2 de Ley 11/2021 para vehiculos usados previamente matriculados en el extranjero.</p></section>
        </details>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};
