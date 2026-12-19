import { REVISION_PRICE_LABEL } from "../../data/servicePricing.mjs";
import { Calculator } from "lucide-react";
import { Link } from "react-router-dom";
import { CustomSearchLink } from "../../components/CustomSearchLink";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";
import { SEO } from "../../components/SEO";
import { SeoIntentLinks, seoIntentLinks } from "../../components/SeoIntentLinks";
import { WhatsAppButton } from "../../components/WhatsAppButton";
import { getBlogArticleJsonLd, getBlogArticleMetadata } from "../../data/blogArticleSchemas.mjs";

const article = getBlogArticleMetadata("/blog/cuanto-cuesta-importar-coche-alemania-2026");
const articleJsonLd = getBlogArticleJsonLd(article.path);

const items = [
  ["Precio final de compra", "Pide el importe final al vendedor y confirma qué incluye la factura. Si el vendedor es particular, revisa por separado los impuestos de la compraventa."],
  ["Transporte", "Solicita un presupuesto puerta a puerta con origen, destino, seguro y gastos de recogida. Si vas a recogerlo tú, añade viaje, combustible, peajes y placas temporales cuando correspondan."],
  ["ITV y documentación", "Pregunta a la estación qué documentación necesita y cuánto cuesta la inspección. Confirma con el vendedor si entrega los documentos alemanes y el certificado de conformidad (COC)."],
  ["Impuestos y tasa DGT", "Anota la versión exacta, el mes y año de primera matriculación, el CO₂ oficial y el municipio de destino. El Asistente Fiscal PGC estima el impuesto de matriculación, la circulación del primer año y la tasa DGT."],
  ["Placas, gestoría y servicios", "Pide importes separados para las placas españolas, la gestoría y cualquier servicio de búsqueda, revisión o inspección que quieras contratar."],
];

const example = [
  ["Compra en Alemania", "16.000,00 €"],
  ["Transporte", "1.500,00 €"],
  ["ITV de importación", "200,00 €"],
  ["Impuesto de matriculación", "211,27–236,12 €"],
  ["Impuesto de circulación", "95,44 €"],
  ["Tasa DGT", "99,77 €"],
  ["Placas españolas", "25,00 €"],
  ["Gestoría", "150,00 €"],
];

export const CosteImportacionAlemania = () => (
  <>
    <SEO title={article.title} description={article.description} canonical={article.url}
      article image={article.image} jsonLd={articleJsonLd} />
    <Navbar />
    <main className="bg-black pb-16 pt-28 text-white sm:pt-36">
      <article className="container mx-auto max-w-4xl space-y-12 px-4 sm:px-6">
        <header className="space-y-5">
          <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">{article.headline}</h1>
          <p className="text-lg text-gray-300">
            Al precio del anuncio, suma el transporte, la ITV, los impuestos, la tasa DGT, las placas y la gestoría. En el ejemplo de esta guía, un BMW de 16.000 € en Alemania queda entre 18.281,48 € y 18.306,33 € matriculado en España.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/asistente-fiscal" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold hover:bg-white hover:text-black">
              Estimar impuestos y tasa DGT <Calculator size={16} aria-hidden="true" />
            </Link>
            <Link to="/blog/cuanto-cobra-empresa-importar-coche-alemania-2027" className="text-gold-300 underline">¿Cuánto cobra una empresa por gestionar la importación?</Link>
            <CustomSearchLink cta="guia-costes" />
          </div>
          <p className="text-sm text-gray-300">
            ¿Ya tienes un anuncio? Descubre qué incluye la revisión de {REVISION_PRICE_LABEL} en el{" "}
            <Link to="/revision-unidad-alemania?cta=guia-costes#informe-de-muestra" className="font-semibold text-gold-300 underline underline-offset-4 hover:text-white">
              informe de muestra
            </Link>.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-bold">Qué sumar al precio del coche</h2>
          <dl className="divide-y divide-white/10">
            {items.map(([label, detail]) => (
              <div key={label} className="space-y-1 py-4">
                <dt className="font-semibold">{label}</dt>
                <dd className="leading-relaxed text-gray-300">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="space-y-4 rounded-2xl border border-white/15 bg-white/5 p-5 sm:p-8">
          <h2 className="font-serif text-3xl font-bold">Ejemplo de presupuesto para un BMW 320d en Teruel</h2>
          <p className="text-gray-300">
            BMW 320d de 190 CV, primera matriculación en junio de 2016, 138 g/km de CO₂ NEDC y alta en Teruel el 15 de junio de 2026. La circulación incluye tres trimestres. La estimación fiscal procede del asistente y los demás importes son supuestos de presupuesto.
          </p>
          <dl className="divide-y divide-white/10">
            {example.map(([label, amount]) => (
              <div key={label} className="flex justify-between gap-4 py-2.5">
                <dt>{label}</dt><dd className="text-right font-semibold tabular-nums">{amount}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 py-3 font-bold text-gold-300">
              <dt>Total orientativo</dt><dd className="text-right tabular-nums">18.281,48–18.306,33 €</dd>
            </div>
          </dl>
          <p className="text-sm text-gray-300">
            El ejemplo parte de un precio final facturado por un profesional. Los honorarios de búsqueda se presupuestan aparte. Si el importe de una partida está pendiente, déjala abierta al comparar ofertas.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-bold">Qué comprobar antes de dar una señal</h2>
          <p className="leading-relaxed text-gray-300">
            Pide la documentación alemana, el CO₂ oficial y una factura proforma. Compara el importe final en España con una unidad de la misma versión, kilometraje, equipamiento y garantía. Si dependes de una zona de bajas emisiones, consulta las condiciones del municipio donde vas a usar el coche.
          </p>
          <p className="text-sm text-gray-300">
            Consulta la <a className="text-gold-300 underline" href="https://sede.dgt.gob.es/es/vehiculos/matriculaciones-de-vehiculos/matriculacion-ordinaria/">documentación de matriculación en la DGT</a> y las <a className="text-gold-300 underline" href="https://www.boe.es/eli/es/o/2025/12/17/hac1501/dof/spa/html">tablas de valoración BOE de 2026</a> para el ejercicio del ejemplo.
          </p>
        </section>

        <SeoIntentLinks title="Sigue preparando la importación" intro="Consulta el proceso completo y qué revisar antes de comprar." links={seoIntentLinks.cost} />
      </article>
    </main>
    <Footer />
    <WhatsAppButton />
  </>
);

export default CosteImportacionAlemania;
