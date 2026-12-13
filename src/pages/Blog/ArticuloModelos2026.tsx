import { Calculator } from "lucide-react";
import { Link } from "react-router-dom";
import { CustomSearchLink } from "../../components/CustomSearchLink";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";
import { SEO } from "../../components/SEO";
import { SeoIntentLinks, seoIntentLinks } from "../../components/SeoIntentLinks";
import { WhatsAppButton } from "../../components/WhatsAppButton";
import { getBlogArticleJsonLd, getBlogArticleMetadata } from "../../data/blogArticleSchemas.mjs";

const article = getBlogArticleMetadata("/blog/mejores-modelos-importar-alemania-2026");
const articleJsonLd = getBlogArticleJsonLd(article.path);

const models = [
  { name: "BMW Serie 1 (F40)", use: "Compacto premium para uso diario.", check: "Compara la motorización y los extras que realmente usarás. Pide historial con facturas y confirma el equipamiento con el número de bastidor." },
  { name: "Volkswagen Golf", use: "Compacto polivalente para comparar con facilidad en España.", check: "Iguala generación, cambio, motor y acabado. Si es automático, verifica el mantenimiento que corresponde al cambio concreto." },
  { name: "Audi A3 Sportback", use: "Compacto de cinco puertas si priorizas equipamiento.", check: "Comprueba los extras anunciados y el tipo de propulsión. Si la etiqueta ambiental condiciona la compra, revisa la homologación de esa unidad." },
  { name: "Mercedes-Benz Clase A", use: "Compacto premium si buscas confort en trayectos frecuentes.", check: "Confirma qué asistentes incluye, si los servicios digitales siguen disponibles y en qué condiciones se aplica la garantía." },
  { name: "BMW X1", use: "SUV compacto si necesitas más espacio y un acceso más alto.", check: "Compara la generación, la tracción y el CO₂ de la versión. En un híbrido enchufable, pide información sobre la batería y la carga." },
];

export const ArticuloModelos2026 = () => (
  <>
    <SEO title={article.title} description={article.description} canonical={article.url}
      article image={article.image} jsonLd={articleJsonLd} />
    <Navbar />
    <main className="bg-black pb-16 pt-28 text-white sm:pt-36">
      <article className="container mx-auto max-w-4xl space-y-12 px-4 sm:px-6">
        <header className="space-y-5">
          <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">{article.headline}</h1>
          <p className="text-lg text-gray-300">
            Para un compacto de uso diario, empieza por Golf, Serie 1, A3 o Clase A. Si necesitas más espacio, incluye el BMW X1. La importación merece la pena cuando la unidad concreta encaja por historial, equipamiento y precio final en España.
          </p>
          <div className="flex flex-wrap gap-3">
            <CustomSearchLink cta="guia-modelos" />
            <Link to="/asistente-fiscal" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold hover:bg-white hover:text-black">
              Estimar la matriculación <Calculator size={16} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-bold">Cinco modelos para empezar a comparar</h2>
          <div className="divide-y divide-white/10">
            {models.map(({ name, use, check }) => (
              <div key={name} className="space-y-2 py-4">
                <h3 className="text-xl font-semibold">{name}</h3>
                <p className="text-gray-200">{use}</p>
                <p className="leading-relaxed text-gray-300">{check}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-white/15 bg-white/5 p-5 sm:p-8">
          <h2 className="font-serif text-3xl font-bold">Cómo decidir entre dos unidades</h2>
          <ol className="list-decimal space-y-3 pl-5 text-gray-300">
            <li>Define el uso, los extras imprescindibles y el presupuesto máximo con el coche en España.</li>
            <li>Compara anuncios de la misma generación, motor, cambio, kilometraje y equipamiento. Pide el historial y los documentos a los vendedores que encajen.</li>
            <li>Introduce versión, primera matriculación, CO₂ y municipio en el asistente. Añade transporte, ITV y gestoría según la <Link to="/blog/cuanto-cuesta-importar-coche-alemania-2026" className="text-gold-300 underline">guía de costes de importación</Link>.</li>
            <li>Compara con unidades en España de historial y garantía equivalentes. Valora también lo difícil que es encontrar aquí la configuración que quieres.</li>
          </ol>
          <p className="text-sm text-gray-300">Si ya tienes un enlace, puedes solicitar la <Link to="/revision-unidad-alemania" className="text-gold-300 underline">revisión de esa unidad</Link>.</p>
        </section>

        <SeoIntentLinks title="Recursos para elegir y verificar el coche" intro="Compara motorizaciones, comprueba los riesgos y afina tu presupuesto." links={seoIntentLinks.models} />
      </article>
    </main>
    <Footer />
    <WhatsAppButton />
  </>
);

export default ArticuloModelos2026;
