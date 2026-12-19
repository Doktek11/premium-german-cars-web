import { Link } from "react-router-dom";
import { CustomSearchLink } from "../../components/CustomSearchLink";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";
import { SEO } from "../../components/SEO";
import { WhatsAppButton } from "../../components/WhatsAppButton";
import { getBlogArticleJsonLd, getBlogArticleMetadata } from "../../data/blogArticleSchemas.mjs";

const article = getBlogArticleMetadata("/blog/cuanto-cobra-empresa-importar-coche-alemania-2027");
const articleJsonLd = getBlogArticleJsonLd(article.path);
import { IMPORT_PRICE_EUR, IMPORT_PRICE_LABEL, IMPORT_DEPOSIT_EUR, REVISION_PRICE_LABEL } from "../../data/servicePricing.mjs";

const link = "text-gold-200 underline underline-offset-4 hover:text-white";
const heading = "font-serif text-3xl font-bold text-white";
const money = (amount: number) => amount.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const offers = [
  ["Importocoches", "https://importocoches.com/preguntas-frecuentes", "350 € o 690 €", "Por 350 € te asesoran y tú haces las gestiones. Por 690 € preparan la operación y tú recoges el coche. Su opción llave en mano parte de 1.452 € y varía según el precio del vehículo."],
  ["Auto Importaciones PS", "https://www.autoimportacionesps.com/condiciones-de-servicio/", "1.452 €", "Publica 1.200 € de honorarios más 252 € de IVA. Pide el desglose de gastos para tu destino antes de comparar el total."],
  ["Top Secret Autos", "https://topsecretautos.com/importar-coche-alemania/", "2.990 €", "Incluye transporte hasta Madrid, ITV, tasas DGT y gestoría. Matriculación y circulación se pagan aparte. Si vives en otra ciudad, pregunta por la entrega final."],
];

export default function Honorarios() {
  return <>
    <SEO title={article.title} description={article.description} canonical={article.url}
      article image={article.image} jsonLd={articleJsonLd} />
    <Navbar />
    <main className="bg-black pb-16 pt-28 text-gray-200 sm:pt-36">
      <article className="container mx-auto max-w-4xl space-y-12 px-4 leading-relaxed sm:px-6">
        <header className="space-y-5">
          <p className="text-sm uppercase tracking-widest text-gold-300">Guía de compra · 19 diciembre 2026</p>
          <h1 className="font-serif text-4xl font-bold text-white sm:text-5xl">{article.headline}</h1>
          <p className="text-xl">Si piensas importar en 2027, hoy puedes encontrar asesoramiento por 350 € y servicios llave en mano desde 1.452 €. En Premium German Cars cobramos <strong className="text-gold-200">{IMPORT_PRICE_LABEL} con IVA</strong> por buscar el coche y coordinar la operación hasta la matriculación.</p>
          <p>La pregunta que cambia el presupuesto es quién paga el transporte. Coordinar el camión y pagar la factura del transportista son dos cosas distintas.</p>
        </header>
        <section className="space-y-5">
          <h2 className={heading}>¿Qué incluye cada tarifa?</h2>
          <p>Estos ejemplos incluyen IVA. Son precios publicados que consultamos el 19 de diciembre de 2026. Confirma su vigencia para 2027 y pide la oferta por escrito.</p>
          {offers.map(([name, url, price, detail]) => <div key={name} className="border-t border-white/20 pt-5">
            <h3 className="mb-2 flex flex-wrap justify-between gap-2 text-lg font-bold"><a className={link} href={url}>{name}</a><span>{price}</span></h3>
            <p>{detail}</p>
          </div>)}
        </section>
        <section className="space-y-4 border border-gold-400/40 bg-gold-400/5 p-5 sm:p-8">
          <h2 className={heading}>Cómo se pagan los {IMPORT_PRICE_LABEL} de PGC</h2>
          <p>La primera consulta es gratuita. Buscamos y seleccionamos unidades, comprobamos el coche elegido y coordinamos la compra, el transporte, la ITV y la matriculación.</p>
          <p>Al aceptar la propuesta adelantas <strong>{IMPORT_DEPOSIT_EUR} € a cuenta</strong>. Quedan {money(IMPORT_PRICE_EUR - IMPORT_DEPOSIT_EUR)} de honorarios. Si ya pagaste la revisión de {REVISION_PRICE_LABEL} de ese mismo coche, también la descontamos.</p>
          <p>Presupuesta aparte el coche, el transporte, la ITV, los impuestos, las tasas, las placas y la gestoría. Si necesitas un peritaje presencial, pide su precio antes de contratarlo.</p>
          <CustomSearchLink cta="guia-honorarios">Pedir una propuesta para mi presupuesto</CustomSearchLink>
        </section>
        <section className="space-y-5">
          <h2 className={heading}>Ejemplo con un BMW 320d de 16.000 € para Teruel</h2>
          <p>Usamos el <Link className={link} to="/blog/cuanto-cuesta-importar-coche-alemania-2026">desglose de nuestra guía de costes</Link> y mantenemos los mismos gastos en ambos casos para aislar los honorarios. Es una simulación con cifras de 2026. Para una compra en 2027 habrá que actualizar los impuestos y los presupuestos.</p>
          <dl className="divide-y divide-white/20">
            {[
              ["Compra en Alemania", "16.000 €"],
              ["Transporte, ITV, impuestos y demás trámites", "2.281,48 € – 2.306,33 €"],
              ["Total si lo gestionas tú", "18.281,48 € – 18.306,33 €"],
              ["Honorarios de PGC con IVA", IMPORT_PRICE_LABEL],
              ["Total con PGC, incluido el coche", money(18281.48 + IMPORT_PRICE_EUR) + " – " + money(18306.33 + IMPORT_PRICE_EUR)],
            ].map(([label, amount]) => <div key={label} className="flex flex-wrap justify-between gap-2 py-3 last:font-bold last:text-gold-200"><dt>{label}</dt><dd>{amount}</dd></div>)}
          </dl>
          <p>Si otra oferta incluye el camión, elimina primero el transporte de tu cálculo. Haz lo mismo con cada partida incluida y compara el coste final en tu domicilio.</p>
        </section>
        <section className="space-y-4">
          <h2 className={heading}>Qué preguntar antes de adelantar dinero</h2>
          <blockquote className="border-l-2 border-gold-300 pl-5">¿Me podéis enviar el precio final con IVA y entrega en mi municipio? ¿Qué gastos tendré que pagar directamente a terceros? ¿Quién revisa el coche en Alemania y qué informe recibiré? Si la revisión detecta daños o el vendedor vende el coche antes de reservarlo, ¿qué pasa con mi anticipo?</blockquote>
          <h2 className={heading}>¿Ya tienes un anuncio?</h2>
          <p>Por {REVISION_PRICE_LABEL} con IVA revisamos una unidad concreta. Recibirás una estimación del coste en España, la documentación que falta y nuestra recomendación antes de reservar.</p>
          <div className="flex flex-wrap gap-5">
            <Link className={link} to="/revision-unidad-alemania?cta=guia-honorarios#informe-de-muestra">Ver el informe de muestra</Link>
            <Link className={link} to="/revision-unidad-alemania?cta=guia-honorarios#solicitud-revision">Solicitar revisión por {REVISION_PRICE_LABEL}</Link>
          </div>
        </section>
      </article>
    </main>
    <Footer /><WhatsAppButton />
  </>;
}
