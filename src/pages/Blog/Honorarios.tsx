import { IMPORT_PRICE_EUR, IMPORT_PRICE_LABEL, IMPORT_DEPOSIT_EUR, REVISION_PRICE_LABEL } from "../../data/servicePricing.mjs";
import { Link } from "react-router-dom";
import { CustomSearchLink } from "../../components/CustomSearchLink";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";
import { SEO } from "../../components/SEO";
import { WhatsAppButton } from "../../components/WhatsAppButton";
import { getBlogArticleJsonLd, getBlogArticleMetadata } from "../../data/blogArticleSchemas.mjs";

const article = getBlogArticleMetadata("/blog/cuanto-cobra-empresa-importar-coche-alemania-2027");
const articleJsonLd = getBlogArticleJsonLd(article.path);


const link = "text-gold-200 underline underline-offset-4 hover:text-white";
const heading = "font-serif text-3xl font-bold text-white";
const money = (amount: number) => amount.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const message = "Hola, Pablo. He leído la guía de honorarios de PGC. ¿Cuándo podemos hacer una videollamada para hablar del coche que quiero importar?";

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
          <p className="text-xl">En Premium German Cars, la búsqueda y la importación a la carta cuestan <strong className="text-gold-200">{IMPORT_PRICE_LABEL} con IVA incluido</strong>, sea cual sea el precio del coche. El coche y los gastos de traerlo y matricularlo se pagan aparte.</p>
          <p>Si estás pensando en comprar en 2027, aquí tienes nuestra tarifa de diciembre de 2026. Antes de decidir, tendrás una propuesta por escrito para tu caso.</p>
        </header>
        <section className="space-y-5 border-l-2 border-gold-300 bg-white/5 p-6 sm:p-8">
          <h2 className={heading}>Soy Pablo. ¿Vemos el anuncio juntos?</h2>
          <p>Imagina que has encontrado el coche que buscabas y el vendedor te pide una señal para guardártelo. Estás a punto de enviar dinero a alguien que nunca has visto. ¿Por dónde empiezas?</p>
          <p>En la primera llamada, cuéntame qué te preocupa. Si prefieres ponerme cara, hacemos una videollamada. Podemos abrir el anuncio juntos y hablar de lo que falta por saber antes de reservar. Si todavía estás buscando, empezamos por cuánto quieres gastar con el coche en casa.</p>
          <p>Esta primera conversación es gratuita. Puedes escribirme a cualquier hora y acordamos cuándo hablar.</p>
          <div className="flex flex-wrap items-center gap-5">
            <a className="rounded bg-gold-300 px-5 py-3 font-semibold text-black hover:bg-white" href={"https://wa.me/34603743608?text=" + encodeURIComponent(message)}>Pedir videollamada por WhatsApp</a>
            <a className={link} href="tel:+34603743608">Llamar a Pablo · 603 743 608</a>
          </div>
        </section>
        <section className="space-y-5">
          <h2 className={heading}>Antes de enviar una señal a Alemania</h2>
          <h3 className="text-xl font-semibold text-white">¿A quién le pago el coche?</h3>
          <p>Pagas directamente al vendedor alemán. Los honorarios de PGC van por separado. Antes de transferir nada, comprueba que la empresa que figura en el contrato coincide con la titular de la cuenta. Si recibes un cambio de IBAN por correo, para y llama al concesionario a un número que hayas verificado por otra vía.</p>
          <h3 className="text-xl font-semibold text-white">¿Y si el coche ha tenido un golpe?</h3>
          <p>Una foto puede dejar dudas. Pide por escrito el historial de daños y las facturas de reparación. Si falta documentación, te explicaré qué sigue sin comprobarse y cuándo merece la pena pedir un peritaje presencial. Su coste se presupuesta aparte.</p>
          <h3 className="text-xl font-semibold text-white">¿Cuándo recuperaría la señal del vendedor?</h3>
          <p>Antes de reservar, pide que consten por escrito el plazo de reserva y las condiciones de devolución. La señal que pueda pedirte el vendedor y el anticipo de PGC son dos pagos distintos.</p>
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
          <p>Si quieres un análisis por escrito después de hablar, por {REVISION_PRICE_LABEL} con IVA revisamos una unidad concreta. Recibirás una estimación del coste en España, la documentación que falta y nuestra recomendación antes de reservar.</p>
          <div className="flex flex-wrap gap-5">
            <Link className={link} to="/revision-unidad-alemania?cta=guia-honorarios#informe-de-muestra">Ver el informe de muestra</Link>
            <Link className={link} to="/revision-unidad-alemania?cta=guia-honorarios#solicitud-revision">Solicitar revisión por {REVISION_PRICE_LABEL}</Link>
          </div>
        </section>
      </article>
    </main>
    <Footer /><WhatsAppButton message={message} />
  </>;
}
