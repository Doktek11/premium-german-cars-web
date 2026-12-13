import { REVISION_PRICE_LABEL } from "../../data/servicePricing.mjs";
import { Link } from "react-router-dom";
import { CustomSearchLink } from "../../components/CustomSearchLink";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";
import { SEO } from "../../components/SEO";
import { WhatsAppButton } from "../../components/WhatsAppButton";
import { getBlogArticleJsonLd, getBlogArticleMetadata } from "../../data/blogArticleSchemas.mjs";

const article = getBlogArticleMetadata("/blog/importar-porsche-macan-alemania");
const jsonLd = getBlogArticleJsonLd(article.path);

export default function CasoMacanAlemania() {
  return (
    <>
      <SEO title={article.title} description={article.description} canonical={article.url}
        article image={article.image} jsonLd={jsonLd} />
      <Navbar />
      <main className="bg-black pb-16 pt-28 text-white sm:pt-36">
        <article className="container mx-auto max-w-4xl space-y-12 px-4 sm:px-6">
          <header className="space-y-5">
            <p className="text-sm font-bold text-gold-300">Caso de búsqueda · diciembre de 2026</p>
            <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">{article.headline}</h1>
            <p className="text-lg leading-relaxed text-gray-300">
              La solicitud era para un Porsche Macan de 2018 o 2019 en Alemania,
              con menos de 90.000 km y techo panorámico. El presupuesto indicado
              era de 40.000 €, pendiente de confirmar si incluía el coste de
              poner el coche en España.
            </p>
            <CustomSearchLink cta="caso-macan" />
          </header>

          <section aria-labelledby="primera-criba" className="space-y-4">
            <h2 id="primera-criba" className="font-serif text-3xl font-bold">Qué salió en la primera criba</h2>
            <p className="leading-relaxed text-gray-300">
              La solicitud dejaba abierta la motorización. La primera búsqueda
              incluyó anuncios de Macan 2.0 y Macan S. Dos candidatos del S
              quedaron fuera por daños o antecedentes de accidente indicados
              en los anuncios.
            </p>
            <p className="leading-relaxed text-gray-300">
              Para las unidades que pasan el filtro, pedimos el historial de
              mantenimiento y comprobamos el equipamiento de la unidad.
              En este caso, el techo panorámico forma parte del encargo.
              La cámara, la suspensión y el equipo de sonido sirven para
              comparar candidatos una vez cumplidos los requisitos principales.
            </p>
            <p className="leading-relaxed text-gray-300">
              La búsqueda terminó en la primera criba, cuando el interesado nos
              comunicó que ya había comprado un coche.
            </p>
          </section>

          <section aria-labelledby="presupuesto-macan" className="space-y-4 rounded-2xl border border-white/15 bg-white/5 p-5 sm:p-8">
            <h2 id="presupuesto-macan" className="font-serif text-3xl font-bold">Cómo comprobamos si cabe en el presupuesto</h2>
            <ol className="list-decimal space-y-3 pl-5 text-gray-300">
              <li>Confirmar el precio final con el vendedor y qué incluye la factura.</li>
              <li>Pedir la primera matriculación exacta y el CO₂ oficial de la versión para calcular su matriculación en España.</li>
              <li>Sumar transporte, ITV, impuesto de matriculación, circulación, tasa DGT, placas y honorarios y comparar el total entre candidatos.</li>
            </ol>
            <p className="leading-relaxed text-gray-300">
              Para comparar dos unidades, además del precio necesitamos confirmar
              la versión, el CO₂ y el municipio donde se va a matricular.
              Con esos datos podemos valorar si un Macan S encaja en el mismo
              presupuesto que un 2.0.
            </p>
            <p className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-gold-300">
              <Link to="/asistente-fiscal" className="underline underline-offset-4">Estimar impuestos y tasa DGT</Link>
              <Link to="/blog/cuanto-cuesta-importar-coche-alemania-2026" className="underline underline-offset-4">Consultar la guía de costes</Link>
            </p>
          </section>

          <section aria-labelledby="revisar-anuncio" className="space-y-4">
            <h2 id="revisar-anuncio" className="font-serif text-3xl font-bold">¿Ya tienes un anuncio?</h2>
            <p className="max-w-2xl leading-relaxed text-gray-300">
              Si ya has encontrado una unidad, podemos revisar el anuncio, el
              vendedor y el coste estimado de traerla antes de que reserves.
            </p>
            <Link to="/revision-unidad-alemania?cta=caso-macan" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-gold-400 px-5 py-3 text-center text-sm font-bold text-black transition-colors hover:bg-white">
              Revisar un anuncio · {REVISION_PRICE_LABEL} IVA incluido
            </Link>
          </section>
        </article>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
