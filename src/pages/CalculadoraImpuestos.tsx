import { useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { ArrowRight, Car, CheckCircle2, HelpCircle, RotateCcw } from "lucide-react";
import { getLeadContext } from "../lib/leadAttribution";
import { trackLeadEvent } from "../lib/analytics";
import { getInitialEmissionsStandard, getInitialIntegerParam, getInitialRawParamValue, getInitialRateParam, getInitialSpecialCase, getInitialStringValue, getInitialVehicleCondition, normalizeCalculatorRegistrationDate, parseCalculatorBoeValue, parseCalculatorNumberInput } from "../lib/calculatorUrlPrefill";
import { calculateRegistrationTax, getTerritoryFromParam, TERRITORIES, VEHICLE_CONDITIONS } from "../lib/registrationTax.mjs";
import type { EmissionsStandard, VehicleCondition } from "../lib/registrationTax.mjs";
import { calculatorFaqs, calculatorJsonLd } from "../data/corePageSchemas.mjs";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { SEO } from "../components/SEO";
import { WhatsAppButton } from "../components/WhatsAppButton";
import { CalculatorLeadCapture } from "../components/CalculatorLeadCapture";
import { SeoIntentLinks, seoIntentLinks } from "../components/SeoIntentLinks";

import { BoeCarLookup } from "../components/BoeCarLookup";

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
const euroExact = (value: number | null | undefined) => typeof value === "number" && Number.isFinite(value) ? `${value.toLocaleString("es-ES", { maximumFractionDigits: 2 })} €` : "No disponible";
const percent = (value: number | null | undefined) => typeof value === "number" && Number.isFinite(value) ? `${(value * 100).toLocaleString("es-ES", { maximumFractionDigits: 2 })} %` : "No disponible";
const fieldClass = "w-full rounded-xl border border-white/15 bg-black px-3 py-2.5 text-base text-white outline-none focus:border-gold-400";
const labelClass = "mb-1.5 block text-sm font-bold text-gold-300";
const hintClass = "mt-1.5 text-xs leading-relaxed text-gray-400";
const territoryLabels: Record<string, string> = {
  peninsula_general: "Resto de la Península",
  cataluna: "Cataluña / Catalunya",
};
const localToday = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });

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
  const [territoryId, setTerritoryId] = useState(initialTerritory?.id ?? "");
  const [vehicleCondition, setVehicleCondition] = useState(() => getInitialVehicleCondition(searchParams) as VehicleCondition);
  const [emissionsStandard, setEmissionsStandard] = useState(() => getInitialEmissionsStandard(searchParams) as EmissionsStandard);
  const [noAccreditedEmissions, setNoAccreditedEmissions] = useState(() => getInitialSpecialCase(searchParams));
  const [lookupVersion, setLookupVersion] = useState(0);

  const parsedBoeValue = parseCalculatorBoeValue(boeValueInput);
  const boeValue = parsedBoeValue !== null && parsedBoeValue > 0 ? parsedBoeValue : null;
  const parsedEmissions = parseCalculatorNumberInput(emissionsInput);
  const emissions = !noAccreditedEmissions && parsedEmissions !== null && parsedEmissions >= 0 && parsedEmissions <= 600
    ? parsedEmissions : null;
  const normalizedDate = normalizeCalculatorRegistrationDate(firstRegistrationDate);
  const result = calculateRegistrationTax({
    boeValue: boeValue ?? Number.NaN,
    emissions: emissions ?? Number.NaN,
    firstRegistrationDate: normalizedDate || null,
    calculationDate,
    territoryId: territoryId || null,
    noAccreditedEmissions,
    vehicleCondition,
    emissionsStandard,
    urlRate: initialRate.value,
  });

  const dateIsValid = result.firstRegistrationDate !== null && result.months !== null && result.months >= 0
    && (result.firstRegistrationDate.length === 7 || result.firstRegistrationDate <= calculationDate);
  const eligibleForEstimate = vehicleCondition === VEHICLE_CONDITIONS.USED_IMPORTED && Boolean(territoryId)
    && result.territoryForRate.supportedAutomaticCalculation && !noAccreditedEmissions;
  const showEstimate = eligibleForEstimate && result.supportedCalculation;
  const showZero = eligibleForEstimate && result.currentRegistrationTaxRate === 0;
  const quote = showEstimate ? result.tax : showZero ? 0 : null;
  const missingSteps = [
    !territoryId && "lugar de matriculación",
    emissions === null && !noAccreditedEmissions && "CO₂",
    !dateIsValid && "primera matriculación",
    boeValue === null && "valor BOE",
  ].filter((step): step is string => Boolean(step));
  const missingFields = missingSteps.length > 1
    ? `${missingSteps.slice(0, -1).join(", ")} y ${missingSteps[missingSteps.length - 1]}`
    : missingSteps[0];
  const needsReview = vehicleCondition !== VEHICLE_CONDITIONS.USED_IMPORTED || noAccreditedEmissions
    || (Boolean(territoryId) && !result.territoryForRate.supportedAutomaticCalculation)
    || (missingSteps.length === 0 && !showEstimate);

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
    setTerritoryId("");
    setVehicleCondition(VEHICLE_CONDITIONS.USED_IMPORTED);
    setEmissionsStandard("unknown");
    setNoAccreditedEmissions(false);
    setLookupVersion((version) => version + 1);
    const params = new URLSearchParams(searchParams);
    for (const name of [...CALCULATOR_PREFILL_PARAM_NAMES, "origen", "origin"]) params.delete(name);
    setSearchParams(params, { replace: true });
  };

  const abrirAsistenteIA = () => {
    trackLeadEvent("lead_followup_click", { leadType: "calculadora-impuestos", channel: "assistant", pagePath: location.pathname, cta: "calculator_ai_assistant", ...commonAnalytics, context: leadContext });
    window.open("https://chatgpt.com/g/g-6a1be090eecc8191861cf1da04ae2a44-pgc-asistente-de-valoracion-oficial", "_blank");
  };

  const handleWhatsAppVerification = () => {
    trackLeadEvent("lead_followup_click", { leadType: "calculadora-impuestos", channel: "whatsapp", pagePath: location.pathname, cta: "calculator_verify_whatsapp", ...commonAnalytics, ...(quote !== null ? { calculatorTax: Math.round(quote) } : {}), context: leadContext });
    const data = [
      territoryId && `Matriculación en ${result.territoryForRate.displayName}`,
      dateIsValid && `primera matriculación ${normalizedDate}`,
      boeValue !== null && `valor BOE ${euro(boeValue)}`,
      noAccreditedEmissions ? "CO₂ pendiente de acreditar" : emissions !== null && `${emissions} g/km de CO₂`,
      quote !== null && `IEDMT estimado ${euroExact(quote)}`,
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
          <header className="mb-5 text-left">
            <h1 className="mb-3 text-2xl font-serif font-bold uppercase leading-tight tracking-tighter sm:text-3xl md:text-4xl">Calculadora de impuesto de matriculacion para coches importados</h1>
            <p className="max-w-2xl text-sm leading-relaxed text-gray-400 sm:text-base">Estima el impuesto de matriculación (IEDMT) de un turismo usado importado a España.</p>
          </header>

          <section aria-label="Calculadora de IEDMT" className="mb-8 text-left">
            {hasPrefilledData && <p className="mb-4 rounded-xl border border-gold-400/20 bg-gold-400/5 p-3 text-sm text-gold-100">Revisa los datos del enlace{isAssistantPrefill ? " del Asistente PGC" : ""} antes de usar la estimación.</p>}
            <div id="calculadora-inputs" className="grid gap-4 lg:grid-cols-[1.25fr_1fr] lg:items-start">
              <div className="min-w-0 space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label className={labelClass} htmlFor="iedmt-territory">Dónde lo matricularás</label>
                    <select id="iedmt-territory" className={fieldClass} value={territoryId} onChange={(event) => setTerritoryId(event.target.value)}>
                      <option value="">Elige el territorio</option>
                      {TERRITORIES.map(({ id, label }) => <option key={id} value={id}>{territoryLabels[id] ?? label}</option>)}
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label className={labelClass} htmlFor="iedmt-co2">CO₂ oficial (g/km)</label>
                    <input id="iedmt-co2" type="text" inputMode="decimal" placeholder="Ej. 155" className={fieldClass}
                      value={emissionsInput} disabled={noAccreditedEmissions} aria-describedby="iedmt-co2-hint"
                      aria-invalid={Boolean(emissionsInput.trim()) && !noAccreditedEmissions && emissions === null}
                      onChange={(event) => setEmissionsInput(event.target.value)} />
                    <p id="iedmt-co2-hint" className={hintClass}>{emissionsInput.trim() && !noAccreditedEmissions && emissions === null
                      ? "Introduce un número entre 0 y 600." : "Figura en la casilla V.7 de la documentación alemana o en el COC."}</p>
                  </div>
                </div>

                <div>
                  <label className={labelClass} htmlFor="iedmt-date">Primera matriculación</label>
                  <input id="iedmt-date" type="text" placeholder="Ej. 15/08/2021 o 08/2021" className={fieldClass}
                    value={firstRegistrationDate} aria-describedby="iedmt-date-hint"
                    aria-invalid={Boolean(firstRegistrationDate.trim()) && !dateIsValid}
                    onChange={(event) => {
                      setFirstRegistrationDate(event.target.value);
                      setIsDateDerived(false);
                    }} />
                  <p id="iedmt-date-hint" className={hintClass}>{firstRegistrationDate.trim() && !dateIsValid
                    ? "Introduce una fecha válida que no sea posterior a hoy." : "Casilla B de la documentación alemana. Si sabes el día, inclúyelo."}</p>
                </div>

                <div>
                  <label className={labelClass} htmlFor="iedmt-boe">Valor BOE del coche (€)</label>
                  <input id="iedmt-boe" type="text" inputMode="decimal" placeholder="Ej. 45.000" className={fieldClass}
                    value={boeValueInput} aria-describedby="iedmt-boe-hint"
                    aria-invalid={Boolean(boeValueInput.trim()) && boeValue === null}
                    onChange={(event) => setBoeValueInput(event.target.value)} />
                  <p id="iedmt-boe-hint" className={hintClass}>{boeValueInput.trim() && boeValue === null
                    ? "Introduce un importe mayor que cero." : "Es el importe de la tabla oficial para la versión exacta. La web aplica la depreciación por antigüedad."}</p>
                </div>
                <BoeCarLookup key={lookupVersion} onSelect={(value) => setBoeValueInput(String(value))} />

                <div className="flex flex-wrap items-start justify-between gap-3 border-t border-white/10 pt-3">
                  <details open={getInitialVehicleCondition(searchParams) !== VEHICLE_CONDITIONS.USED_IMPORTED || getInitialSpecialCase(searchParams) || undefined} className="min-w-0">
                    <summary className="cursor-pointer py-2 text-sm text-gray-300">Vehículo nuevo o datos especiales</summary>
                    <div className="space-y-3 pb-2 pt-1">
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
                <div aria-live="polite">
                  <h2 className="mb-2 text-sm font-bold text-gold-300">Impuesto de matriculación estimado</h2>
                  {quote !== null ? (
                    <>
                      <p className="text-4xl font-serif font-bold text-white" data-iedmt-quote>{euroExact(quote)}</p>
                      <p className={hintClass}>Tipo de IEDMT · {percent(result.currentRegistrationTaxRate)}</p>
                      {!showEstimate && <p className="mt-3 text-sm text-gray-300">Con las emisiones oficiales indicadas el tipo es del 0 %. Puedes estimar la cuota sin el valor BOE.</p>}
                    </>
                  ) : (
                    <>
                      {eligibleForEstimate && result.currentRegistrationTaxRate !== null && <p className="mb-2 text-lg font-bold text-white">Tipo de IEDMT · {percent(result.currentRegistrationTaxRate)}</p>}
                      <p className="text-sm leading-relaxed text-gray-300">
                        {needsReview
                          ? "Este caso requiere revisión. Podemos comprobarlo con el enlace del anuncio o la documentación del coche."
                          : `Para estimar la cuota, indica ${missingFields}.`}
                      </p>
                      {needsReview && result.exclusionReason && !result.warningCodes.includes("INVALID_INPUT")
                        && <p className={hintClass}>{result.exclusionReason}</p>}
                    </>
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
                {quote !== null && <p className="mt-4 text-xs leading-relaxed text-gray-400">Estimación del IEDMT. Para calcular el coste total hay que añadir transporte, trámites y los demás impuestos que correspondan.</p>}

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

          <section data-assistant-pgc-block="primary" className="mb-8 flex max-w-full flex-col items-start justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left sm:flex-row sm:items-center sm:p-5">
            <div>
              <h2 className="font-bold text-white">Asistente fiscal PGC</h2>
              <p className="mt-1 text-sm text-gray-400">Abre ChatGPT para consultar otros impuestos y tasas o revisar la documentación del coche.</p>
            </div>
            <button type="button" onClick={abrirAsistenteIA} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-gold-400/35 px-4 py-2.5 text-sm font-bold text-gold-200 hover:bg-gold-500 hover:text-black">
              Abrir Asistente PGC <ArrowRight size={14} aria-hidden="true" />
            </button>
          </section>

          <section className="mb-8 bg-white/[0.02] border border-white/10 p-4 sm:p-6 md:p-8 rounded-2xl text-left"><h2 className="text-sm sm:text-base font-bold text-white uppercase tracking-[0.15em] mb-4">Como calcula esta herramienta</h2><ol className="space-y-3 text-sm text-gray-300 mb-5"><li>1. Identifica el alcance fiscal.</li><li>2. Aplica el porcentaje de antiguedad.</li><li>3. Obtiene el valor de mercado.</li><li>4. Minora los impuestos indirectos residuales.</li><li>5. Obtiene la base imponible.</li><li>6. Aplica el tipo actual.</li><li>7. Muestra supuestos y advertencias.</li></ol><p className="text-xs text-gray-500">Con solo el mes y el año, el tramo por antigüedad es aproximado. En julio de 2021 y otros meses con cambios de tipo puede hacer falta el día exacto.</p></section>
          <section className="mb-8 bg-gold-500/5 border border-gold-500/20 p-4 sm:p-6 rounded-2xl text-left"><h3 className="text-xs uppercase tracking-[0.2em] font-bold text-gold-400 mb-2">Ultima actualizacion BOE</h3><p className="text-sm text-gray-300">Revisado el 27 julio 2026. Formula alineada con Ley 38/1992, articulo 69, Orden HAC/1501/2025 y ventana temporal CO2 de Ley 11/2021 para vehiculos usados previamente matriculados en el extranjero.</p></section>

          <section className="mt-24 pt-16 border-t border-white/10"><div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-6"><div className="text-left"><h2 className="text-3xl font-serif font-bold flex items-center gap-3"><CheckCircle2 className="text-gold-400" size={28} /> Ejemplos orientativos</h2><p className="text-gray-500 mt-2 text-sm">Ejemplos con datos ilustrativos y fecha de cálculo del 1 de julio de 2026.</p></div><Car className="hidden md:block text-white/10" size={80} /></div><div className="overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] mb-12"><div className="overflow-x-auto -mx-4 sm:mx-0"><table className="w-full text-left border-collapse min-w-[720px]"><thead><tr className="bg-white/5"><th className="p-5 text-[10px] uppercase tracking-[0.2em] text-gold-400 font-black">Modelo</th><th className="p-5 text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold text-center">Valor BOE nuevo</th><th className="p-5 text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold text-center">Primera matriculacion</th><th className="p-5 text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold text-center">CO2</th><th className="p-5 text-[10px] uppercase tracking-[0.2em] text-gold-400 font-black text-right">Cuota</th></tr></thead><tbody className="divide-y divide-white/5">{examples.map((item) => <tr key={item.model} className="hover:bg-white/[0.03] transition-colors"><td className="p-5 font-bold text-white text-left">{item.model}</td><td className="p-5 text-center text-gray-400 font-mono text-xs">{euro(item.boeValue)}</td><td className="p-5 text-center text-gray-400 font-mono text-xs">{item.firstRegistrationDate}</td><td className="p-5 text-center text-gray-500 font-mono text-xs italic">{item.emissions} g/km</td><td className="p-5 text-right font-mono font-bold text-white bg-white/[0.01]">{item.result.supportedCalculation ? euro(item.result.tax) : "Revision"}</td></tr>)}</tbody></table></div></div>
            <SeoIntentLinks title="Completa el coste de importacion" intro="El impuesto es una parte del presupuesto. Revisa tambien documentacion, transporte y tramites antes de comprar en Alemania." links={seoIntentLinks.calculator} />
            <section className="mt-20 pt-20 border-t border-white/10 text-left"><h2 className="text-3xl font-serif font-bold mb-10 flex items-center gap-3"><HelpCircle className="text-gold-400" size={28} /> Preguntas frecuentes sobre la calculadora</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-5">{calculatorFaqs.map((faq) => <article key={faq.question} className="bg-white/[0.02] border border-white/5 rounded-2xl p-6"><h3 className="font-bold text-white mb-3">{faq.question}</h3><p className="text-sm text-gray-400 leading-relaxed">{faq.answer}</p></article>)}</div></section>
            <section className="mt-20 pt-20 border-t border-white/10 text-left"><h2 className="text-3xl font-serif font-bold mb-6 italic text-gold-400">Calcula antes de reservar</h2><p className="max-w-4xl text-gray-400 leading-relaxed">Antes de reservar un coche en Alemania, revisa el impuesto, el CO2, el Valor BOE, la base imponible, la documentacion y el coste final puesto en Espana.</p><button type="button" onClick={handleWhatsAppVerification} className={`inline-flex items-center justify-center gap-2 mt-8 px-7 py-4 rounded-full bg-gold-500 hover:bg-white text-black font-black transition-all`}>Verificar coche antes de comprar <ArrowRight size={18} /></button></section>
          </section>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};
