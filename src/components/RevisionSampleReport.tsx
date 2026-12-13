import { REVISION_PRICE_LABEL } from "../data/servicePricing.mjs";
import type { ReactNode } from "react";

export const revisionSampleId = "informe-de-muestra";

const costs = [
  { label: "Precio final anunciado en Alemania", low: 16000, high: 16000 },
  { label: "Transporte a Teruel", low: 1350, high: 1500 },
  { label: "ITV de importación y placas", low: 200, high: 260 },
  { label: "Impuesto de matriculación", low: 211.27, high: 211.27 },
  { label: "Impuesto de circulación del primer año", low: 31.81, high: 31.81 },
  { label: "Tasa DGT", low: 99.77, high: 99.77 },
  { label: "Gestoría", low: 150, high: 250 },
];

const lowerTotal = costs.reduce((total, cost) => total + cost.low, 0);
const upperTotal = costs.reduce((total, cost) => total + cost.high, 0);
const currency = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});
const euro = (value: number) => currency.format(value);
const range = (low: number, high: number) =>
  low === high ? euro(low) : `${euro(low)} – ${euro(high)}`;

const checks = [
  {
    topic: "Vendedor y factura",
    finding: "El anuncio identifica a un vendedor profesional y muestra 16.000 €. Falta confirmar por escrito que es el precio al contado y qué incluye la factura.",
  },
  {
    topic: "COC e impuestos",
    finding: "El anuncio indica 138 g/km. Pide una copia del certificado de conformidad (COC) para confirmar la versión, las emisiones y la documentación necesaria para matricular.",
  },
  {
    topic: "Historial y garantía",
    finding: "El vendedor declara 142.000 km y ausencia de accidentes. Pide facturas de mantenimiento, información sobre daños reparados y las condiciones escritas de la garantía en España.",
  },
];

export function RevisionSampleReport({ action }: { action: ReactNode }) {
  return (
    <section id={revisionSampleId} aria-labelledby="titulo-informe-muestra" className="scroll-mt-28 border-y border-white/10 bg-metallic-950 py-16 sm:py-20">
      <div className="container mx-auto max-w-5xl px-4 sm:px-6">
        <h2 id="titulo-informe-muestra" className="font-serif text-3xl font-bold text-white sm:text-4xl">
          Informe de muestra de la revisión
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-gray-300">
          Caso ficticio de un BMW 320d para mostrar qué recibirías al solicitar la revisión de {REVISION_PRICE_LABEL}.
        </p>

        <article className="mt-8 space-y-8 border border-white/15 bg-black/50 p-5 sm:p-8">
          <header className="grid gap-5 md:grid-cols-2 md:items-start">
            <div>
              <h3 className="font-serif text-2xl font-bold text-white">BMW 320d berlina · 190 CV</h3>
              <p className="mt-2 leading-relaxed text-gray-300">
                Primera matriculación el 15 de junio de 2016, 142.000 km declarados y destino Teruel.
                Precio anunciado de {euro(16000)} por un vendedor profesional.
              </p>
            </div>
            <div className="border border-gold-400/40 bg-gold-400/10 p-4">
              <h4 className="font-semibold text-gold-200">Recomendación · confirmar antes de reservar</h4>
              <p className="mt-2 text-sm leading-relaxed text-gray-200">
                Pide el borrador de factura, el COC y el historial antes de pagar una señal.
                Con esos datos podremos comprobar si el coste y la garantía justifican seguir adelante.
              </p>
            </div>
          </header>

          <div>
            <h4 className="text-xl font-bold text-white">Qué sabemos y qué falta verificar</h4>
            <dl className="mt-3 divide-y divide-white/10">
              {checks.map(({ topic, finding }) => (
                <div key={topic} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                  <dt className="font-semibold text-white">{topic}</dt>
                  <dd className="text-sm leading-relaxed text-gray-300">{finding}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h4 className="text-xl font-bold text-white">Coste estimado puesto en España</h4>
            <dl className="mt-3 divide-y divide-white/10">
              {costs.map(({ label, low, high }) => (
                <div key={label} className="grid grid-cols-[1fr_auto] items-start gap-3 py-3 text-sm">
                  <dt className="text-gray-300">{label}</dt>
                  <dd className="text-right font-semibold tabular-nums text-white">{range(low, high)}</dd>
                </div>
              ))}
              <div className="flex flex-wrap justify-between gap-2 py-4 font-bold text-gold-300">
                <dt>Total orientativo, con gestoría</dt>
                <dd className="tabular-nums">{range(lowerTotal, upperTotal)}</dd>
              </div>
            </dl>
            <p className="text-sm leading-relaxed text-gray-300">
              Escenario intermedio de {euro((lowerTotal + upperTotal) / 2)}. El ejemplo fiscal
              usa 138 g/km NEDC y un alta en Teruel el 13 de diciembre de 2026. Transporte, ITV, placas
              y gestoría son estimaciones. La revisión de {REVISION_PRICE_LABEL} IVA incluido y una posible inspección física
              quedan fuera de este total.
            </p>
          </div>

          <div>
            <h4 className="text-xl font-bold text-white">Comparación y siguiente paso</h4>
            <p className="mt-3 leading-relaxed text-gray-300">
              Frente a una unidad equivalente a 19.000 € en España en este escenario ficticio,
              el margen sería de unos 650–950 € antes de cualquier gasto adicional. Con un margen
              así, conviene avanzar solo si la factura, el historial y la garantía quedan claros.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-white/10 pt-5">
            {action}
            <p className="text-sm text-gray-400">Revisamos el enlace antes de confirmar el encargo y el pago.</p>
          </div>
        </article>
      </div>
    </section>
  );
}
