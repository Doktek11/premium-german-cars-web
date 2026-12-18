import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Copy, MessageSquare, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { BOE_CAR_CATALOG_YEAR } from "./BoeCarLookup";
import { MunicipalityLookup } from "./MunicipalityLookup";
import { CustomSearchLink } from "./CustomSearchLink";
import { findClues, type ListingExample } from "../data/listingExamples";
import { IMPORT_PRICE_LABEL, REVISION_PRICE_LABEL } from "../data/servicePricing.mjs";
import { calculateFiscalAssistantQuote } from "../lib/fiscalAssistantQuote";
import { loadCompressedJson } from "../lib/loadCompressedJson";
import type { ImportIvtmRates, Municipality } from "../lib/importIvtm";

const euro = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", useGrouping: true });
const teruel: Municipality = {
  ineCode: "44216", name: "Teruel", provinceCode: "44", provinceName: "Teruel",
  autonomousCommunityCode: "02", autonomousCommunityName: "Aragón", catalogYear: 2026,
};

function amount(value: number | null, year?: number | null) {
  if (value === null) return "Pendiente";
  return euro.format(value) + (year ? ` (ref. ${year})` : "");
}

function range(value: { minimum: number; maximum: number } | null) {
  if (!value) return "Pendiente";
  return value.minimum === value.maximum ? amount(value.minimum)
    : `${amount(value.minimum)} – ${amount(value.maximum)}`;
}

function FiscalBreakdown({ example }: { example: ListingExample }) {
  const [municipality, setMunicipality] = useState<Municipality | null>(teruel);
  const [date, setDate] = useState("2026-12-13");
  const [rates, setRates] = useState<ImportIvtmRates | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    loadCompressedJson<ImportIvtmRates>("/ivtm/rates.json.gz", controller.signal)
      .then(setRates)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  const validDate = date >= "2026-01-01" && date <= "2026-12-31";
  const quote = municipality && validDate && (rates || failed) ? calculateFiscalAssistantQuote({
    today: "2026-12-13", plannedRegistration: date, firstRegistration: example.firstRegistration,
    vehicle: example.vehicle, catalogYear: BOE_CAR_CATALOG_YEAR, municipality, rates,
    standard: example.standard, emissions: example.emissions, managementFee: null,
  }) : null;

  return (
    <section className="pgc-panel">
      <h2>Matriculación en España</h2>
      <p className="pgc-note mb-5">Cálculo con los motores de PGC para el ejemplo de 2026.</p>
      <MunicipalityLookup selected={municipality} onSelect={setMunicipality} />
      <label className="mt-4 block text-sm font-semibold text-gold-300" htmlFor="planned-date">Fecha de alta en España</label>
      <input id="planned-date" type="date" min="2026-01-01" max="2026-12-31" value={date}
        className="pgc-input mt-2" onChange={event => setDate(event.target.value)} />
      <div aria-live="polite" className="mt-5">
        {!municipality && <p>Selecciona un municipio de la lista.</p>}
        {!validDate && <p>Elige una fecha de 2026 para este ejemplo.</p>}
        {!rates && !failed && <p>Consultando tarifas…</p>}
        {failed && <p>No se ha podido cargar el fichero de tarifas municipales.</p>}
        {quote && <>
          <dl className="pgc-amounts">
            <div>
              <dt>Matriculación {quote.registrationReferenceYear && `(ref. ${quote.registrationReferenceYear})`}</dt>
              <dd>{range(quote.registration)}</dd>
            </div>
            <div>
              <dt>Circulación {quote.circulation !== null && quote.circulationQuarters &&
                <small className="block text-neutral-400">{quote.circulationQuarters} {quote.circulationQuarters === 1 ? "trimestre" : "trimestres"}</small>}</dt>
              <dd>{amount(quote.circulation, quote.circulationReferenceYear)}</dd>
            </div>
            <div><dt>Tasa DGT</dt><dd>{amount(quote.dgt)}</dd></div>
            <div className="font-semibold text-gold-300">
              <dt>{quote.status === "total" ? "Total fiscal estimado" : quote.status === "subtotal" ? "Subtotal disponible" : "Estimación"}</dt>
              <dd>{range(quote.summary)}</dd>
            </div>
          </dl>
          <p className="pgc-note mt-3">Gestoría aparte. Quedan fuera el precio del coche, los impuestos de compra, el transporte, la ITV, las placas y los honorarios.</p>
        </>}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-neutral-300">Datos utilizados</summary>
        <p className="pgc-note mt-2">Primera matrícula {example.firstRegistration.split("-").reverse().join("/")} · Valor de referencia {amount(example.vehicle.value)} · {example.vehicle.fiscalHorsepower.toLocaleString("es-ES")} CVF · {example.emissions === null ? "CO₂ pendiente" : `${example.emissions} g/km de CO₂ (${example.standard.toUpperCase()})`}.</p>
      </details>
    </section>
  );
}

export function SellerQuestions({ clues }: { clues: ReturnType<typeof findClues> }) {
  const [copyStatus, setCopyStatus] = useState("");
  const message = ["Guten Tag, ich interessiere mich für Ihr Fahrzeug.", ...clues.map(item => item.question), "Vielen Dank!"].join("\n");
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopyStatus("Copiado");
    } catch {
      setCopyStatus("Selecciona el mensaje en alemán y cópialo manualmente.");
    }
  }
  return (
    <div className="space-y-6">
      <div className="space-y-5">
        {clues.map(item => <div key={item.phrase}>
          <p className="flex items-start gap-2 font-semibold"><Search size={16} className="mt-1 shrink-0 text-gold-300" />{item.title}</p>
          <p lang="de" className="my-1 text-sm text-gold-300">«{item.phrase}»</p>
          <p className="text-sm leading-relaxed text-neutral-300">{item.advice}</p>
        </div>)}
      </div>
      <div className="border-t border-white/10 pt-5">
        <h3 className="flex items-center gap-2 font-semibold"><MessageSquare size={18} /> Pregunta al vendedor</h3>
        <p lang="de" className="my-3 select-all whitespace-pre-line rounded-lg bg-black/50 p-4 text-sm leading-relaxed">{message}</p>
        <details className="text-sm text-neutral-300">
          <summary className="cursor-pointer">Ver traducción</summary>
          <p className="my-3 whitespace-pre-line leading-relaxed">{["Buenos días, me interesa su vehículo.", ...clues.map(item => item.translation), "¡Muchas gracias!"].join("\n")}</p>
        </details>
        <button onClick={copy} className="pgc-text-link mt-4">
          {copyStatus === "Copiado" ? <Check size={16} /> : <Copy size={16} />} Copiar mensaje en alemán
        </button>
        <p role="status" className="pgc-note">{copyStatus}</p>
      </div>
    </div>
  );
}

export function ListingReport({ example }: { example: ListingExample }) {
  return (
    <div className="pgc-shell pb-16 pt-28 sm:pt-36">
      <Link to="/analizar-coche" className="pgc-text-link mb-6"><ArrowLeft size={16} /> Volver al analizador</Link>
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 space-y-5">
          <section className="pgc-panel">
            <p className="pgc-brand">PGC Intelligence <span>Ejemplo ficticio</span></p>
            <div className="my-5 flex items-center justify-between gap-3">
              <div>
                <h1 className="font-serif text-3xl font-bold sm:text-4xl">{example.name}</h1>
                <p className="my-2 text-sm text-neutral-300">{example.firstRegistration.slice(0, 4)} · {example.mileage} · {example.engine}</p>
                <p className="text-lg font-semibold">{example.price.toLocaleString("es-ES")} € <span className="text-xs font-normal text-neutral-400">en el anuncio</span></p>
              </div>
              <img src={example.image} alt="" className="hidden h-24 w-36 rounded-lg object-cover sm:block" />
            </div>
            <p className="border-l-2 border-gold-400 pl-4 leading-relaxed text-neutral-200">{example.verdict}</p>
            <details className="mt-5 text-sm text-neutral-300">
              <summary className="cursor-pointer">Leer anuncio original en alemán</summary>
              <p lang="de" className="mt-3 leading-relaxed">{example.description}</p>
            </details>
          </section>
          <section className="pgc-panel">
            <h2>Antes de reservar</h2>
            <SellerQuestions clues={findClues(example.description)} />
            <details className="group mt-5 border-t border-white/10 pt-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold">
                Simular respuesta del vendedor <ChevronDown size={18} className="shrink-0 group-open:rotate-180" />
              </summary>
              <p className="my-4 text-sm italic text-neutral-400" lang="de">«{example.reply}»</p>
              <p className="text-sm leading-relaxed">{example.followUp}</p>
            </details>
          </section>
        </div>
        <div className="min-w-0 space-y-5">
          <FiscalBreakdown example={example} />
          <section className="pgc-panel">
            <h2>¿Ya tienes un anuncio?</h2>
            <p className="pgc-note">Revisamos personalmente el vendedor, la documentación disponible y los costes de tu unidad. Recibes un informe con nuestra recomendación.</p>
            <Link to="/revision-unidad-alemania?cta=pgc-intelligence#solicitud-revision" className="pgc-action mt-5 w-full">
              Solicitar revisión · {REVISION_PRICE_LABEL} <ArrowRight size={17} />
            </Link>
            <Link className="pgc-text-link mt-4" to="/revision-unidad-alemania?cta=pgc-intelligence#informe-de-muestra">Ver informe de muestra</Link>
            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="pgc-note mb-3">Búsqueda e importación integral · {IMPORT_PRICE_LABEL} IVA incluido</p>
              <CustomSearchLink cta="pgc-intelligence">Pedir búsqueda a la carta</CustomSearchLink>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
