import { Suspense, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { cars } from "./data/cars";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { SEO } from "./components/SEO";
import { WhatsAppButton } from "./components/WhatsAppButton";
import { lazyNamed } from "./lib/lazyNamed";
import { homeJsonLd } from "./data/corePageSchemas.mjs";
import { getResponsiveImageProps } from "./lib/responsiveImages";

const Guarantee = lazyNamed(() => import("./components/Guarantee"), "Guarantee");
const ImportForm = lazyNamed(() => import("./components/ImportForm"), "ImportForm");
const Testimonials = lazyNamed(() => import("./components/Testimonials"), "Testimonials");
const Footer = lazyNamed(() => import("./components/Footer"), "Footer");
const HomeLandingSeo = lazyNamed(() => import("./components/HomeLandingSeo"), "HomeLandingSeo");

function SectionLoader() {
  return (
    <div className="py-12 text-center text-xs uppercase tracking-[0.2em] text-gray-500">
      Cargando sección...
    </div>
  );
}

export function Home() {
  const location = useLocation();
  const sectionHash = location.hash === "#stock" || location.hash === "#guarantee" ? location.hash : "";

  useEffect(() => {
    if (sectionHash) {
      const target = document.getElementById(sectionHash.slice(1));
      const main = target?.closest("main");
      if (!target || !main) return;

      let frame = 0;
      const scrollWhenReady = () => {
        if (!main.querySelector("#introduccion-importacion") || !main.querySelector("#import")) return;
        if (sectionHash === "#guarantee" && !target.querySelector("h2")) return;

        observer.disconnect();
        frame = window.requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: "instant", block: "start" });
        });
      };
      const observer = new MutationObserver(scrollWhenReady);
      observer.observe(main, { childList: true, subtree: true });
      scrollWhenReady();
      return () => {
        observer.disconnect();
        window.cancelAnimationFrame(frame);
      };
    }

    const id = location.state?.scrollTo;
    if (id) {
      const el = document.querySelector(id);
      if (el) {
        const timer = window.setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
        return () => window.clearTimeout(timer);
      }
    }
  }, [location, sectionHash]);

  return (
    <div className="bg-black">
      <SEO
        title="Importación de coches premium desde Alemania a España | Premium German Cars"
        description="Importa tu coche premium desde Alemania con verificación, transporte, ITV y matriculación en España. Búsqueda personalizada y entrega llave en mano."
        canonical="https://www.premiumgermancars.com/"
        jsonLd={homeJsonLd}
      />

      <Navbar />

      <main>
        <section id="home">
          <Hero />
        </section>

        <Suspense fallback={<SectionLoader />}>
          <HomeLandingSeo />
        </Suspense>

        <section className={sectionHash ? undefined : "content-auto"}>
          <Suspense fallback={<SectionLoader />}>
            <ImportForm />
          </Suspense>
        </section>

        {/* STOCK CON COLOR SUAVIZADO */}
        <section id="stock" className={`scroll-mt-24 py-16 sm:py-24 md:py-32 bg-metallic-900 ${sectionHash ? "" : "content-auto"}`}>
          <div className="container mx-auto px-4 sm:px-6">
            <span className="text-gold-400 text-xs font-bold tracking-widest uppercase mb-4 block">
              Showroom
            </span>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white mb-12 sm:mb-16 md:mb-20">
              Stock Seleccionado
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 md:gap-10">
              {cars.map((car) => (
                <Link
                  key={car.id}
                  to={`/car/${car.slug}`}
                  className="premium-card group bg-metallic-950 border border-white/5 overflow-hidden flex flex-col h-full hover:border-gold-400/30 transition-all duration-500"
                >
                  <div className="h-64 overflow-hidden relative">
                    <div
                      className={`absolute top-0 right-0 z-10 px-4 py-2 text-[10px] font-bold uppercase tracking-widest ${
                        car.status === "Disponible" ? "bg-white text-black" : "bg-black/80 text-gray-400"
                      }`}
                    >
                      {car.status}
                    </div>

                    <img
                      {...getResponsiveImageProps(
                        car.image,
                        "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      )}
                      alt={`${car.make} ${car.model}`}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>

                  <div className="p-6 sm:p-8 flex flex-col flex-grow">
                    <h3 className="text-xl font-serif font-bold text-white mb-2">
                      {car.make} <br />
                      <span className="text-gray-400 font-sans font-light">{car.model}</span>
                    </h3>

                    <p className="text-gold-400 font-serif font-bold text-xl mb-6">
                      {car.price.toLocaleString("de-DE")} €
                    </p>

                    <span className="mt-auto inline-block px-6 py-3 border border-gold-400/50 text-gold-400 text-xs font-bold uppercase tracking-widest group-hover:bg-gold-400 group-hover:text-black transition-all duration-300 text-center">
                      Más información
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="guarantee" className={`scroll-mt-24 ${sectionHash ? "" : "content-auto"}`}>
          <Suspense fallback={<SectionLoader />}>
            <Guarantee />
          </Suspense>
        </section>

        <section id="testimonials" className="content-auto">
          <Suspense fallback={<SectionLoader />}>
            <Testimonials />
          </Suspense>
        </section>

        <section id="contact" className="content-auto">
          <Suspense fallback={<SectionLoader />}>
            <Footer />
          </Suspense>
        </section>

      </main>

      <WhatsAppButton />
    </div>
  );
}
