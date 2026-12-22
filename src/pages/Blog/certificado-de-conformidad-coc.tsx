import { ArrowRight, ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";
import { SEO } from "../../components/SEO";
import { getBlogArticleJsonLd, getBlogArticleMetadata } from "../../data/blogArticleSchemas.mjs";

const article = getBlogArticleMetadata("/blog/certificado-conformidad-coc-itv-matriculacion");
const articleJsonLd = getBlogArticleJsonLd(article.path);
const updatedDate = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(article.dateModified));

const dgtGuide = "https://www.dgt.es/nuestros-servicios/tu-vehiculo/quieres-traer-o-llevarte-un-vehiculo-del-extranjero/matricular-un-vehiculo-proveniente-de-la-ue/";
const homologationRegulation = "https://www.boe.es/buscar/act.php?id=BOE-A-2010-9994#a5";
const cocRegulation = "https://eur-lex.europa.eu/eli/reg/2018/858/oj?locale=es";
const linkClass = "text-gold-300 underline underline-offset-4 hover:text-white";

const CertificadoConformidadCOC = () => (
  <>
    <SEO
      title={article.title}
      description={article.description}
      article
      image={article.image}
      canonical={article.url}
      jsonLd={articleJsonLd}
    />
    <Navbar />

    <main className="bg-black pb-16 pt-28 text-white sm:pt-36">
      <article className="container mx-auto max-w-4xl space-y-12 px-4 sm:px-6">
        <header className="space-y-5">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-gold-300">
            <ChevronLeft size={16} aria-hidden="true" /> Volver al blog
          </Link>
          <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">{article.headline}</h1>
          <p className="text-lg text-gray-300">{article.description}</p>
          <time className="block text-sm text-gray-400" dateTime={article.dateModified}>
            Actualizado el {updatedDate}
          </time>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {article.prerenderSections?.map(({ id, heading, paragraphs }) => (
            <section key={id} aria-labelledby={id} className="space-y-3 rounded-xl border border-white/15 bg-white/5 p-5 sm:p-6">
              <h2 id={id} className="text-xl font-bold">{heading}</h2>
              {paragraphs.map((paragraph) => (
                <p key={paragraph} className="leading-relaxed text-gray-300">{paragraph}</p>
              ))}
            </section>
          ))}
        </div>

        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-bold">COC, ficha reducida u homologación específica</h2>
          <p className="leading-relaxed text-gray-300">
            Para un coche usado que ya está matriculado en Alemania, comprueba el número de homologación en la documentación y pregunta si el coche tiene reformas. Con esos datos, la ITV te puede orientar sobre qué documentación presentar para tu caso.
          </p>
          <dl className="divide-y divide-white/10 rounded-xl border border-white/15 px-5">
            <div className="space-y-1 py-4">
              <dt className="font-semibold">Tienes el COC y coincide con el coche</dt>
              <dd className="text-gray-300">Comprueba que el bastidor coincide con la documentación alemana. Presenta el certificado en la ITV junto con el resto de la documentación.</dd>
            </div>
            <div className="space-y-1 py-4">
              <dt className="font-semibold">El coche tiene homologación europea y falta el COC</dt>
              <dd className="text-gray-300">Pide un duplicado a la marca o consulta a la ITV si puedes presentar una ficha reducida. Un técnico competente prepara esa ficha con los datos del vehículo concreto.</dd>
            </div>
            <div className="space-y-1 py-4">
              <dt className="font-semibold">La homologación no está clara o el coche tiene reformas</dt>
              <dd className="text-gray-300">Enseña la documentación y declara las modificaciones a la ITV antes de comprar. Según el caso, puede hacer falta acreditar la equivalencia, tramitar las reformas o solicitar una homologación individual.</dd>
            </div>
          </dl>
          <h3 className="text-xl font-semibold">Qué llevar a la ITV de un coche importado de Alemania</h3>
          <ul className="list-disc space-y-2 pl-5 text-gray-300">
            <li>El permiso de circulación y la documentación técnica original del país de origen.</li>
            <li>El COC, la ficha reducida o la acreditación de homologación que corresponda a esa unidad.</li>
            <li>El contrato de compraventa o la factura si el permiso de circulación está a nombre de otra persona.</li>
          </ul>
          <p className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <a className={linkClass} href={dgtGuide}>Guía de la DGT para vehículos procedentes de la UE</a>
            <a className={linkClass} href={homologationRegulation}>Requisitos de homologación en el BOE</a>
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-bold">Cómo conseguir el COC de un coche de Alemania</h2>
          <ol className="list-decimal space-y-4 pl-5 leading-relaxed text-gray-300">
            <li>
              <strong className="text-white">Pídeselo al vendedor.</strong> Pregunta si entrega el CoC con el coche. En alemán puedes pedir la <span lang="de">Übereinstimmungsbescheinigung</span>. Comprueba que corresponda al bastidor de la unidad.
            </li>
            <li>
              <strong className="text-white">Si falta, contacta con la marca.</strong> Solicita un duplicado al fabricante o a su red oficial. Ten preparado el VIN y la documentación del vehículo y pregunta qué prueba de titularidad te piden.
            </li>
            <li>
              <strong className="text-white">Consulta a la ITV antes de pagar.</strong> Si tienes dudas sobre el formato del certificado o la homologación, pregunta qué admite la estación para esa unidad y compara el coste y el plazo del duplicado con los de la ficha reducida, cuando proceda.
            </li>
          </ol>
          <div className="space-y-2 rounded-xl border border-white/15 p-5">
            <h3 className="font-semibold">Ejemplo con un coche usado ya matriculado en Alemania</h3>
            <p className="text-gray-300">
              El vendedor de un BMW 320d entrega la documentación alemana y confirma que falta el COC. Antes de dar la señal, comprueba el bastidor y el número de homologación. Si consta homologación europea y el coche no tiene reformas, consulta si la ITV admite una ficha reducida. Así puedes comparar las dos opciones antes de aceptar un presupuesto por el duplicado.
            </p>
            <p className="leading-relaxed text-gray-300">
              Si ya tienes el COC o la ficha técnica, busca las emisiones oficiales de CO₂ de esa versión.
              Con ese dato puedes{" "}
              <Link className={linkClass} to="/calculadora-impuesto-matriculacion">calcular el impuesto de matriculación del coche</Link>{" "}
              antes de reservarlo.
            </p>
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="font-serif text-3xl font-bold">Preguntas frecuentes sobre el COC</h2>
          <dl className="divide-y divide-white/10">
            {article.faqs?.map(({ question, answer }) => (
              <div key={question} className="space-y-2 py-4">
                <dt className="font-semibold">{question}</dt>
                <dd className="leading-relaxed text-gray-300">{answer}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm">
            <a className={linkClass} href={cocRegulation}>Reglamento europeo sobre el COC y los duplicados, artículos 36 y 37</a>
          </p>
        </section>

        <section className="space-y-4 border-t border-white/15 pt-8">
          <h2 className="font-serif text-2xl font-bold">Siguientes pasos para traer el coche a España</h2>
          <ul className="space-y-2">
            <li><Link className={linkClass} to="/blog/como-importar-coche-alemania">Guía para importar un coche de Alemania</Link></li>
            <li><Link className={linkClass} to="/blog/cuanto-cuesta-importar-coche-alemania-2026">Cuánto cuesta importar un coche de Alemania</Link></li>
            <li><Link className={linkClass} to="/asistente-fiscal">Estimar impuestos y tasa DGT con el Asistente Fiscal PGC</Link></li>
          </ul>
          <a
            href="https://wa.me/34603743608?text=Hola,%20tengo%20dudas%20con%20el%20COC%20y%20la%20matriculaci%C3%B3n."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gold-300 hover:text-white"
          >
            Consultar mi caso <ArrowRight size={16} aria-hidden="true" />
          </a>
        </section>
      </article>
    </main>

    <Footer />
  </>
);

export default CertificadoConformidadCOC;
