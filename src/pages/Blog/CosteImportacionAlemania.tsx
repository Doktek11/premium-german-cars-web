import React, { useEffect } from "react";
import { Navbar } from "../../components/Navbar";
import { Footer } from "../../components/Footer";
import { WhatsAppButton } from "../../components/WhatsAppButton";
import { SEO } from "../../components/SEO";
import { ArrowRight, Calculator } from "lucide-react";
import { Link } from "react-router-dom";
import { SeoIntentLinks, seoIntentLinks } from "../../components/SeoIntentLinks";
import { getBlogArticleJsonLd, getBlogArticleMetadata } from "../../data/blogArticleSchemas.mjs";

const articlePath = "/blog/cuanto-cuesta-importar-coche-alemania-2026";
const article = getBlogArticleMetadata(articlePath);
const articleJsonLd = getBlogArticleJsonLd(articlePath);
const dgtImportGuide = "https://www.dgt.es/nuestros-servicios/tu-vehiculo/quieres-traer-o-llevarte-un-vehiculo-del-extranjero/matricular-un-vehiculo-proveniente-de-la-ue/";
type BudgetItem = { label: string; min: number; max?: number };
const vehicleAndTransport: BudgetItem[] = [
  { label: "Vehículo usado con factura profesional", min: 25000 },
  { label: "Transporte", min: 1100 },
];
const registrationItems: BudgetItem[] = [
  { label: "Impuesto de matriculación (IEDMT)", min: 550, max: 750 },
  { label: "Circulación del primer año (IVTM)", min: 90 },
  { label: "Tasa DGT redondeada", min: 100 },
];
const budgetExample: BudgetItem[] = [
  ...vehicleAndTransport,
  { label: "ITV de importación", min: 160 },
  ...registrationItems,
  { label: "Placas", min: 40 },
  { label: "Gestoría", min: 220 },
  { label: "Servicio de gestión integral presupuestado", min: 2000 },
];
const euro = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const formatBudget = (min: number, max = min) => min === max ? euro.format(min) : `${euro.format(min)}–${euro.format(max)}`;
const totalExample = (items: BudgetItem[]) => formatBudget(
  items.reduce((sum, item) => sum + item.min, 0),
  items.reduce((sum, item) => sum + (item.max ?? item.min), 0),
);

export const CosteImportacionAlemania: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <SEO
        title={article.title}
        description={article.description}
        canonical={article.url}
        article={true}
        image="/logoPGC.svg"
        jsonLd={articleJsonLd}
      />

      <Navbar />

      <main className="bg-black text-white pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 md:pb-20">
        <section className="container mx-auto px-4 sm:px-6 max-w-4xl text-center mb-14 sm:mb-18 md:mb-22">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-6 leading-tight">
            {article.headline}
          </h1>
          <p className="text-lg sm:text-xl text-gray-300">
            Suma al precio del anuncio el transporte, la ITV, los impuestos, la tasa de la DGT, las placas y la gestión. Abajo tienes un presupuesto desglosado para ver cómo se llega al precio puesto en España.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/calculadora-impuesto-matriculacion"
              className="inline-flex items-center gap-2 bg-gold-400 text-black px-6 py-4 rounded-full text-[11px] uppercase tracking-[0.15em] font-bold hover:bg-white transition-colors min-h-[48px]"
            >
              Calcular con el Asistente Fiscal PGC <Calculator size={16} />
            </Link>
            <a
              href="https://wa.me/34603743608?text=Hola,%20quiero%20calcular%20el%20coste%20real%20de%20importar%20un%20coche."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/15 text-white px-6 py-4 rounded-full text-[11px] uppercase tracking-[0.15em] font-bold hover:bg-white hover:text-black transition-colors min-h-[48px]"
            >
              Hablar por WhatsApp <ArrowRight size={16} />
            </a>
          </div>
        </section>

        <section className="container mx-auto px-4 sm:px-6 max-w-4xl mb-12 sm:mb-16 md:mb-20">
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            La pregunta clave no es cuánto cuesta el coche, sino cuánto cuesta realmente traerlo y matricularlo en España.
          </p>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            Si encuentras una oferta en Mobile.de, compárala con un coche equivalente en España cuando tengas ambos presupuestos completos.
          </p>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">Porque el precio del anuncio es solo el principio.</p>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            Antes de reservar, confirma quién vende el coche, qué incluye la factura, qué documentación tiene la unidad y dónde se va a matricular.
          </p>
          <p className="text-gray-300 text-lg leading-relaxed">
            Con esos datos puedes pedir una cotización de transporte, comprobar los trámites y estimar las partidas fiscales de tu coche.
          </p>
        </section>

        <section className="bg-metallic-900 py-12 sm:py-16 md:py-20 mb-12 sm:mb-16 md:mb-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-6">1. Transporte: el coste oculto que muchos subestiman</h2>
            <p className="text-gray-300 text-lg leading-relaxed mb-6">
              El transporte es uno de los puntos donde más dinero se pierde sin darse cuenta. No se trata solo de traer el coche, sino de hacerlo con garantías: seguro, plazos y responsabilidad.
            </p>
            <h3 className="text-xl font-bold mb-3">Coste real del transporte en 2026</h3>
            <p className="text-gray-300 text-lg leading-relaxed mb-6">
              Entre 700€ y 1.500€, según origen y tipo de servicio.
            </p>
            <h3 className="text-xl font-bold mb-3">Elegir opciones baratas suele acabar en</h3>
            <ul className="space-y-2 text-sm mb-6">
              <li>Retrasos de varias semanas</li>
              <li>Falta de cobertura ante daños</li>
              <li>Costes imprevistos</li>
            </ul>
            <h3 className="text-xl font-bold mb-3">En Premium German Cars gestionamos transporte profesional</h3>
            <ul className="space-y-2 text-sm">
              <li>Seguro total sin intermediarios</li>
              <li>Seguimiento 24/7</li>
              <li>Rutas optimizadas para reducir costes</li>
            </ul>
            <p className="text-gray-300 text-lg leading-relaxed mt-6">
              Aquí no está el ahorro fácil… pero sí uno de los mayores riesgos económicos.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 sm:px-6 max-w-4xl mb-12 sm:mb-16 md:mb-20">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-6">2. Elegir bien el coche: impacto directo en impuestos</h2>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            No todos los coches cuestan lo mismo al importarlos, aunque el precio de compra sea similar. Actualmente hay una tendencia clara: los familiares premium están resultando más eficientes que muchos SUV.
          </p>
          <h3 className="text-xl font-bold mb-3">Muchos SUV tienen</h3>
          <ul className="space-y-2 text-sm mb-6">
            <li>Mayores emisiones de CO₂</li>
            <li>Impuestos de matriculación más altos</li>
            <li>Coste fiscal total superior</li>
          </ul>
          <h3 className="text-xl font-bold mb-3">En cambio, modelos como un BMW Serie 3 Touring suelen ofrecer</h3>
          <ul className="space-y-2 text-sm mb-6">
            <li>Menor carga fiscal</li>
            <li>Mejor eficiencia</li>
            <li>Mismo nivel de confort</li>
          </ul>
          <p className="text-gray-300 text-lg leading-relaxed">
            Elegir bien el modelo puede suponer un ahorro de miles de euros.
          </p>
        </section>

        <section className="bg-metallic-950 py-12 sm:py-16 md:py-20 mb-12 sm:mb-16 md:mb-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-6">3. Impuestos y tasa de matriculación</h2>
            <p className="text-gray-300 text-lg leading-relaxed mb-6">
              El Asistente Fiscal PGC estima el impuesto de matriculación, el impuesto municipal de circulación del primer año y la tasa de la DGT. Si falta alguna partida, muestra un subtotal y qué dato queda pendiente.
            </p>
            <ul className="space-y-2 text-sm mb-6">
              <li>Para estimar la matriculación, indica el coche, el mes y año de la primera matriculación y las emisiones de CO₂ si las conoces.</li>
              <li>Para estimar la circulación, indica el municipio y la fecha prevista de matriculación en España.</li>
              <li>Para revisar la fiscalidad de la compra, indica si el vendedor es particular o profesional y qué figura en el contrato o la factura.</li>
            </ul>
            <p className="text-gray-300 text-lg leading-relaxed">
              Consulta los justificantes que corresponden a tu compra en la <a className="text-gold-400 underline underline-offset-4" href={dgtImportGuide}>guía de matriculación de vehículos de la UE de la DGT</a>.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 sm:px-6 max-w-4xl mb-12 sm:mb-16 md:mb-20">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-6">4. Pegatina ambiental: clave en 2026</h2>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            En 2026, el distintivo ambiental ya no es un detalle: es determinante. Para evitar problemas, es clave importar vehículos que cumplan normativas recientes de emisiones (como Euro 6) y que puedan acceder a distintivos ambientales favorables.
          </p>
          <h3 className="text-xl font-bold mb-3">En general</h3>
          <ul className="space-y-2 text-sm mb-6">
            <li>Vehículos gasolina modernos → etiqueta C</li>
            <li>Vehículos diésel Euro 6 → etiqueta C</li>
            <li>Híbridos → etiqueta ECO (según homologación)</li>
          </ul>
          <h3 className="text-xl font-bold mb-3">Esto permite</h3>
          <ul className="space-y-2 text-sm mb-6">
            <li>Acceso a Zonas de Bajas Emisiones (ZBE)</li>
            <li>Evitar restricciones en ciudades como Barcelona</li>
            <li>Mantener el valor de reventa</li>
          </ul>
          <p className="text-gray-300 text-lg leading-relaxed">
            Un coche sin etiqueta adecuada pierde valor y puede quedar limitado en uso. No es solo normativa, es una decisión estratégica.
          </p>
        </section>

        <section className="bg-metallic-900 py-12 sm:py-16 md:py-20 mb-12 sm:mb-16 md:mb-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-6">5. Auditoría técnica: el mayor ahorro está en evitar errores</h2>
            <p className="text-gray-300 text-lg leading-relaxed mb-6">
              Uno de los errores más comunes es confiar únicamente en la apariencia del coche. Muchos vehículos esconden fallos electrónicos, historial manipulado y problemas estructurales.
            </p>
            <h3 className="text-xl font-bold mb-3">En Premium German Cars, este análisis forma parte del proceso</h3>
            <ul className="space-y-2 text-sm mb-6">
              <li>Diagnosis avanzada</li>
              <li>Verificación de historial oficial</li>
              <li>Inspección mecánica completa</li>
            </ul>
            <p className="text-gray-300 text-lg leading-relaxed">
              Evitar un mal coche no es cuestión de suerte, sino de método.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 sm:px-6 max-w-4xl mb-12 sm:mb-16 md:mb-20">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-6">Ejemplo de presupuesto para un coche de 25.000 €</h2>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            Supongamos un coche usado comprado a un profesional, con precio final en factura y sin ITP en el supuesto. Los importes son ilustrativos y sirven para ver qué suma cada partida.
          </p>
          <dl className="divide-y divide-white/10 border-y border-white/10">
            {budgetExample.map(({ label, min, max }) => (
              <div key={label} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-gray-300">{label}</dt>
                <dd className="shrink-0 text-right tabular-nums">{formatBudget(min, max)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 py-4 font-bold text-gold-400">
              <dt>Total puesto en España</dt>
              <dd className="shrink-0 text-right tabular-nums">{totalExample(budgetExample)}</dd>
            </div>
          </dl>
          <p className="text-gray-300 leading-relaxed mt-6">
            En este ejemplo, matriculación, circulación y tasa DGT suman {totalExample(registrationItems)}. La gestoría y el resto de partidas del presupuesto se añaden por separado.
          </p>
        </section>

        <section className="bg-metallic-950 py-12 sm:py-16 md:py-20 mb-12 sm:mb-16 md:mb-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-6">Costes principales al importar un coche</h2>
            <ul className="space-y-2 text-sm mb-6">
              <li>Transporte: 700€ – 1.500€</li>
              <li>Impuestos y tasa DGT: según vehículo, municipio, fecha y tipo de compra</li>
              <li>Gestión: 300€ – 800€</li>
              <li>Revisión técnica: variable</li>
            </ul>
            <p className="text-gray-300 text-lg leading-relaxed">
              El precio del anuncio es solo una parte del coste total.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 sm:px-6 max-w-4xl mb-12 sm:mb-16 md:mb-20">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-6">Preguntas frecuentes sobre importar coches de Alemania</h2>
          <h3 className="text-xl font-bold mb-3">¿Es rentable importar un coche en 2026?</h3>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            Sí, pero solo si se controlan todos los costes. Sin una buena gestión, el ahorro desaparece.
          </p>
          <h3 className="text-xl font-bold mb-3">¿Cuánto tarda el proceso?</h3>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            Entre 2 y 5 semanas, dependiendo de transporte y trámites.
          </p>
          <h3 className="text-xl font-bold mb-3">¿Qué coches no merece la pena importar?</h3>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            Vehículos con altas emisiones, modelos con bajo valor de mercado y coches sin historial claro.
          </p>
          <h3 className="text-xl font-bold mb-3">¿Se puede financiar un coche importado?</h3>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            Sí, dependiendo de la entidad financiera y del estado del vehículo.
          </p>
          <h3 className="text-xl font-bold mb-3">¿Qué pasa si el coche tiene un problema después de importarlo?</h3>
          <p className="text-gray-300 text-lg leading-relaxed">
            El coste de reparación puede ser elevado y difícil de reclamar si no se ha verificado correctamente en origen.
          </p>
        </section>

        <SeoIntentLinks
          title="Completa el presupuesto antes de comprar"
          intro="Estima los impuestos con el Asistente Fiscal PGC y confirma los costes de transporte, documentación y revisión antes de pagar."
          links={seoIntentLinks.cost}
        />

        <section className="container mx-auto px-4 sm:px-6 max-w-4xl mb-16 sm:mb-20 md:mb-24">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold mb-6">Conclusión: importar bien o pagar el error</h2>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            Importar un coche de Alemania puede ser una excelente decisión… o un error costoso. La diferencia no está en encontrar un buen precio, sino en controlar todo el proceso: fiscalidad, transporte y verificación técnica.
          </p>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            Cuando todo está optimizado, el ahorro es real. Cuando no, el coste se multiplica.
          </p>
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            ¿Estás pensando en importar un coche? Antes de tomar una decisión, es clave saber el coste real de tu caso concreto.
          </p>
          <p className="text-gray-300 text-lg leading-relaxed mb-8">
            En Premium German Cars analizamos cada vehículo, sus impuestos y su viabilidad antes de comprarlo, para que sepas exactamente cuánto vas a pagar —sin sorpresas.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/calculadora-impuesto-matriculacion"
              className="inline-flex items-center gap-2 bg-gold-400 text-black px-6 py-4 rounded-full text-[11px] uppercase tracking-[0.15em] font-bold hover:bg-white transition-colors min-h-[48px]"
            >
              Calcular con el Asistente Fiscal PGC <Calculator size={16} />
            </Link>
            <a
              href="https://wa.me/34603743608?text=Hola,%20quiero%20analizar%20el%20coste%20real%20de%20importar%20un%20coche%20desde%20Alemania."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/15 text-white px-6 py-4 rounded-full text-[11px] uppercase tracking-[0.15em] font-bold hover:bg-white hover:text-black transition-colors min-h-[48px]"
            >
              Solicitar análisis por WhatsApp <ArrowRight size={16} />
            </a>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppButton />
    </>
  );
};

export default CosteImportacionAlemania;

