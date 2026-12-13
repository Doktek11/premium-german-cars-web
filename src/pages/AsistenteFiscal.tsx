import { REVISION_PRICE_LABEL } from "../data/servicePricing.mjs";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { FormEvent } from "react";
import { BoeCarLookup, BOE_CAR_CATALOG_YEAR } from "../components/BoeCarLookup";
import type { BoeCar } from "../components/BoeCarLookup";
import { CustomSearchLink } from "../components/CustomSearchLink";
import { Footer } from "../components/Footer";
import { MunicipalityLookup } from "../components/MunicipalityLookup";
import { Navbar } from "../components/Navbar";
import { SEO } from "../components/SEO";
import { readFiscalDescription } from "../lib/fiscalAssistantDescription";
import { calculateFiscalAssistantQuote } from "../lib/fiscalAssistantQuote";
import type { ImportIvtmRates, Municipality, MunicipalityCatalogue } from "../lib/importIvtm";
import { loadCompressedJson } from "../lib/loadCompressedJson";
import type { EmissionsStandard } from "../lib/registrationTax.mjs";

type Quote = ReturnType<typeof calculateFiscalAssistantQuote>;
const fieldClass = "mt-1 w-full rounded-xl border border-white/15 bg-black px-3 py-2.5 text-base text-white outline-none focus:border-gold-400";
const buttonClass = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold-400 px-5 py-3 text-sm font-bold text-black hover:bg-white disabled:opacity-50";
const panelClass = "space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7";
const currency = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const euro = (value: number | null) => value === null ? "Pendiente" : currency.format(value);
const moneyRange = (range: Quote["summary"]) => range === null ? "Pendiente"
  : range.minimum === range.maximum ? euro(range.minimum) : `${euro(range.minimum)} – ${euro(range.maximum)}`;
const boeIndex = `/boe-cars/${BOE_CAR_CATALOG_YEAR}/index.json`;
const revisionPath = "/revision-unidad-alemania?cta=asistente-pgc";

function QuoteResult({ quote }: { quote: Quote }) {
  const rows = [
    { title: "Impuesto de matriculación", amount: moneyRange(quote.registration), year: quote.registrationReferenceYear },
    { title: "Impuesto de circulación del primer año", amount: euro(quote.circulation), year: quote.circulationReferenceYear },
    { title: "Tasa DGT", amount: euro(quote.dgt), year: null },
  ];
  return (
    <section className={panelClass} aria-live="polite" aria-labelledby="resultado-fiscal">
      <h2 id="resultado-fiscal" className="font-serif text-2xl font-bold">Tu estimación</h2>
      <dl className="divide-y divide-white/10">
        {rows.map(({ title, amount, year }) => (
          <div className="flex items-start justify-between gap-4 py-3" key={title}>
            <dt>{title}{year && <span className="block text-xs text-gray-400">Referencia de {year}</span>}</dt>
            <dd className="text-right font-semibold tabular-nums">{amount}</dd>
          </div>
        ))}
        <div className="flex items-start justify-between gap-4 py-3 font-bold text-gold-300">
          <dt>{quote.status === "total" ? "Total estimado para matricular" : quote.status === "subtotal" ? "Subtotal de partidas disponibles" : "Estimación pendiente"}</dt>
          <dd className="text-right tabular-nums">{moneyRange(quote.summary)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <dt>Gestoría</dt>
          <dd className="text-right">{quote.managementFee === null ? "Pendiente de presupuesto" : euro(quote.managementFee)}</dd>
        </div>
        {quote.budget && <div className="flex items-start justify-between gap-4 py-3 font-semibold">
          <dt>Presupuesto con gestoría</dt><dd className="text-right tabular-nums">{moneyRange(quote.budget)}</dd>
        </div>}
      </dl>
      {quote.circulationQuarters !== null && quote.circulation !== null &&
        <p className="text-sm text-gray-300">La circulación incluye {quote.circulationQuarters} {quote.circulationQuarters === 1 ? "trimestre" : "trimestres"} del primer año.</p>}
      <p className="text-sm text-gray-300">El precio de compra, los impuestos de la compra, el transporte y la ITV se presupuestan por separado.</p>
      <div className="grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
        <div className="space-y-2">
          <CustomSearchLink cta="asistente-resultado" />
          <p className="text-xs text-gray-300">Dinos qué buscas y cuánto quieres gastar con el coche en España.</p>
        </div>
        <div className="space-y-2">
          <Link to={revisionPath} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-center text-sm font-bold hover:bg-white hover:text-black">
            Ya tengo un anuncio <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p className="text-xs text-gray-300">Revisión de una unidad por {REVISION_PRICE_LABEL} IVA incluido. Solicitarla no implica ningún cargo.</p>
        </div>
      </div>
    </section>
  );
}

export function AsistenteFiscal() {
  const [today] = useState(() => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date()));
  const [step, setStep] = useState(1);
  const [first, setFirst] = useState("");
  const [vehicle, setVehicle] = useState<BoeCar | null>(null);
  const [municipality, setMunicipality] = useState<Municipality | null>(null);
  const [planned, setPlanned] = useState(today);
  const [emissions, setEmissions] = useState("");
  const [standard, setStandard] = useState<EmissionsStandard>("unknown");
  const [fee, setFee] = useState("");
  const [rates, setRates] = useState<ImportIvtmRates | null>(null);
  const [ratesFailed, setRatesFailed] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [description, setDescription] = useState("");
  const [interpreting, setInterpreting] = useState(false);
  const [message, setMessage] = useState("");
  const [prefill, setPrefill] = useState({ marca: "", modelo: "", municipio: "", version: 0 });
  const resultRef = useRef<HTMLDivElement>(null);

  const needsRates = Boolean(municipality) && rates === null && !ratesFailed;
  useEffect(() => {
    if (!needsRates) return;
    const controller = new AbortController();
    loadCompressedJson<ImportIvtmRates>("/ivtm/rates.json.gz", controller.signal)
      .then(setRates)
      .catch(() => { if (!controller.signal.aborted) setRatesFailed(true); });
    return () => controller.abort();
  }, [needsRates]);

  useEffect(() => {
    if (quote) resultRef.current?.scrollIntoView({ block: "start" });
  }, [quote]);

  async function interpret(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInterpreting(true);
    setMessage("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    try {
      const [brands, towns] = await Promise.allSettled([
        fetch(boeIndex, { signal: controller.signal }).then(async (response) => {
          if (!response.ok) throw new Error("No se pudo cargar el catálogo de marcas.");
          return Object.keys(await response.json());
        }),
        loadCompressedJson<MunicipalityCatalogue>("/ivtm/municipalities.json.gz", controller.signal)
          .then((catalogue) => Object.values(catalogue.names)),
      ]);
      const data = readFiscalDescription(description, brands.status === "fulfilled" ? brands.value : [],
        towns.status === "fulfilled" ? towns.value : []);
      if (!data.brand && !data.firstRegistration && !data.municipality) {
        setMessage("Escribe la marca, el modelo, el mes y año y el municipio, o completa los campos de abajo.");
        return;
      }
      setPrefill((current) => ({
        marca: data.brand, modelo: data.model, municipio: data.municipality,
        version: current.version + 1,
      }));
      setVehicle(null);
      setMunicipality(null);
      setQuote(null);
      setFirst(data.firstRegistration <= today.slice(0, 7) ? data.firstRegistration : "");
      setPlanned(today);
      setEmissions("");
      setStandard("unknown");
      setFee("");
      setMessage("Revisa los datos detectados y completa lo que falte.");
    } catch {
      setMessage("Puedes continuar con los campos de abajo.");
    } finally {
      window.clearTimeout(timeout);
      setInterpreting(false);
    }
  }

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!municipality || !vehicle || !first || !planned || needsRates) return;
    if (planned.slice(0, 7) < first) {
      setMessage("La fecha de alta en España debe ser igual o posterior a la primera matriculación.");
      return;
    }
    setMessage("");
    setQuote(calculateFiscalAssistantQuote({
      today, firstRegistration: first, plannedRegistration: planned, municipality, vehicle,
      catalogYear: BOE_CAR_CATALOG_YEAR, emissions: emissions.trim() ? Number(emissions) : null,
      standard, rates, managementFee: fee.trim() ? Number(fee) : null,
    }));
  }

  return (
    <>
      <SEO title="Asistente Fiscal PGC | Matricular un coche importado" description="Estima el coste de matricular un coche importado en España." noIndex />
      <Navbar />
      <main className="min-h-screen bg-black px-4 pb-16 pt-28 text-white sm:pt-36">
        <div className="mx-auto max-w-2xl space-y-6">
          <header className="space-y-3">
            <h1 className="font-serif text-3xl font-bold sm:text-5xl">Asistente Fiscal PGC</h1>
            <p className="text-gray-300">Estima cuánto cuesta matricular en España un turismo usado de Alemania.</p>
          </header>
          {step === 1 && <form className={panelClass} onSubmit={interpret}>
            <label htmlFor="fiscal-description" className="font-semibold">Cuéntanos qué coche has encontrado</label>
            <textarea id="fiscal-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500}
              placeholder="Ej. BMW 320d de junio de 2016, en Teruel" className={fieldClass} rows={2} required />
            <button type="submit" className={buttonClass} disabled={interpreting}>{interpreting ? "Buscando los datos…" : "Rellenar datos"}</button>
          </form>}
          <p role="status" className={message ? "text-sm text-gold-300" : "sr-only"}>{message}</p>
          <form className={panelClass} hidden={step !== 1} onSubmit={(event) => {
            event.preventDefault();
            if (!vehicle) return;
            setMessage("");
            setStep(2);
            setQuote(null);
          }}>
            <h2 className="font-serif text-2xl font-bold">¿Qué coche quieres traer?</h2>
            <label className="block text-sm" htmlFor="fiscal-first">
              Primera matriculación en Alemania
              <input id="fiscal-first" type="month" value={first} min="1900-01" max={today.slice(0, 7)} required
                onChange={(event) => setFirst(event.target.value)} className={fieldClass} />
              <span className="mt-1 block text-xs text-gray-400">Mes y año. Si el día cambia la cuota, verás un rango.</span>
            </label>
            <BoeCarLookup key={prefill.version} year={first ? Number(first.slice(0, 4)) : undefined}
              initialBrand={prefill.marca} initialModel={prefill.modelo} onSelect={setVehicle} />
            <button className={buttonClass} disabled={!vehicle || interpreting}>Continuar <ArrowRight size={16} aria-hidden="true" /></button>
          </form>
          <form className={panelClass} hidden={step !== 2} onSubmit={calculate} onChange={() => setQuote(null)}>
            <h2 className="font-serif text-2xl font-bold">¿Dónde y cuándo vas a matricularlo?</h2>
            {vehicle && <p className="text-sm text-gray-300">{vehicle.label}</p>}
            {prefill.municipio && !municipality && <p className="text-sm text-gray-300">Confirma el municipio sugerido para calcular.</p>}
            <MunicipalityLookup key={prefill.version} selected={municipality} initialQuery={prefill.municipio}
              onSelect={(value) => { setMunicipality(value); setQuote(null); }} />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm" htmlFor="fiscal-planned">Fecha prevista en España
                <input id="fiscal-planned" type="date" value={planned} min={first ? `${first}-01` : undefined} required
                  onChange={(event) => setPlanned(event.target.value)} className={fieldClass} />
              </label>
              <label className="block text-sm" htmlFor="fiscal-co2">Emisiones de CO₂ (g/km)
                <input id="fiscal-co2" type="number" value={emissions} min="0" max="600" step="0.1" placeholder="Si las conoces"
                  onChange={(event) => setEmissions(event.target.value)} className={fieldClass} />
              </label>
              {emissions !== "" && <label className="block text-sm" htmlFor="fiscal-standard">Norma de emisiones
                <select id="fiscal-standard" value={standard} onChange={(event) => setStandard(event.target.value as EmissionsStandard)} className={fieldClass}>
                  <option value="unknown">No lo sé</option><option value="nedc">NEDC</option><option value="wltp">WLTP</option>
                </select>
              </label>}
              <label className="block text-sm" htmlFor="fiscal-fee">Gestoría (€)
                <input id="fiscal-fee" type="number" value={fee} min="0" max="100000" step="0.01" placeholder="Si tienes presupuesto"
                  onChange={(event) => setFee(event.target.value)} className={fieldClass} />
              </label>
            </div>
            {needsRates && <p role="status" className="text-sm text-gray-300">Consultando la tarifa municipal…</p>}
            {ratesFailed && <p className="text-sm text-gray-300">La tarifa municipal no se ha podido cargar. Puedes ver las partidas disponibles.</p>}
            <div className="flex flex-wrap gap-4">
              <button type="button" className="min-h-12 px-2 text-sm text-gray-300 underline" onClick={() => { setStep(1); setQuote(null); }}>Volver al coche</button>
              <button className={buttonClass} disabled={!municipality || needsRates}>Ver la estimación <ArrowRight size={16} aria-hidden="true" /></button>
            </div>
          </form>
          {quote && <div ref={resultRef} className="scroll-mt-24"><QuoteResult quote={quote} /></div>}
          <Link className="inline-block text-sm text-gray-300 underline" to="/calculadora-impuesto-matriculacion">Ver la calculadora manual</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
