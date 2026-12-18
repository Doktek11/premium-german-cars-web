import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, ArrowUpRight, FileText, Images, LayoutGrid, Link2, Upload, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { SEO } from "../components/SEO";
import { ListingReport, SellerQuestions } from "../components/ListingReport";
import { findClues, listingExamples } from "../data/listingExamples";
import { REVISION_PRICE_LABEL } from "../data/servicePricing.mjs";
import "./AnalizarCoche.css";

const modes = [
  { title: "Ejemplos", Icon: LayoutGrid },
  { title: "Enlace", Icon: Link2 },
  { title: "Capturas", Icon: Images },
  { title: "Texto", Icon: FileText },
] as const;

function ListingLink() {
  const [url, setUrl] = useState("");
  const [checked, setChecked] = useState(false);

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecked(true);
  }

  function validLink() {
    try {
      const parsed = new URL(url.trim());
      return ["https:", "http:"].includes(parsed.protocol) && parsed.hostname.includes(".")
        && !parsed.username && !parsed.password;
    } catch {
      return false;
    }
  }

  return (
    <form onSubmit={check} className="space-y-4" noValidate>
      <label htmlFor="listing-url" className="block font-semibold">Enlace del anuncio</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id="listing-url" type="url" inputMode="url" value={url} autoComplete="off"
          placeholder="https://suchen.mobile.de/…" className="pgc-input flex-1"
          onChange={event => { setUrl(event.target.value); setChecked(false); }} />
        <button className="pgc-action">Comprobar enlace <ArrowRight size={17} /></button>
      </div>
      {checked && (validLink() ? (
        <div role="status" className="space-y-3">
          <p>Formato válido. Puedes llevar este enlace al formulario de revisión profesional.</p>
          <Link className="pgc-text-link" to="/revision-unidad-alemania?cta=pgc-intelligence#solicitud-revision"
            state={{ announcementUrl: url.trim() }}>Solicitar revisión · {REVISION_PRICE_LABEL} <ArrowRight size={16} /></Link>
        </div>
      ) : <p role="alert" className="text-amber-300">Introduce la dirección completa del anuncio, incluido https://.</p>)}
      <p className="pgc-note">La demo solo comprueba el formato. Para buscar expresiones en alemán, pega la descripción en Texto.</p>
    </form>
  );
}

function Thumbnail({ file, remove }: { file: File; remove: () => void }) {
  const [src, setSrc] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <div className="relative min-w-0">
      {failed ? <p className="py-12 text-xs">Imagen ilegible</p> :
        src && <img src={src} alt={file.name} onError={() => setFailed(true)}
          className="h-36 w-full rounded-lg bg-black object-contain" />}
      <button className="absolute right-0 top-0 rounded-full bg-black/90 p-3" aria-label={`Quitar ${file.name}`} onClick={remove}>
        <X size={18} />
      </button>
    </div>
  );
}

function Screenshots() {
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  function add(filesToAdd: FileList | null) {
    const chosen = Array.from(filesToAdd ?? []);
    if (files.length + chosen.length > 3) return setError("Puedes añadir hasta tres capturas.");
    if (chosen.some(file => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      return setError("Elige imágenes JPG, PNG o WebP de hasta 5 MB cada una.");
    }
    const unique = new Set([...files, ...chosen].map(file => file.name + file.lastModified));
    if (unique.size < files.length + chosen.length) return setError("Hay una captura repetida. Elige otra imagen.");
    setFiles([...files, ...chosen]);
    setError("");
  }
  return (
    <div className="space-y-4">
      {files.length < 3 && <label className="relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-white/30 p-5 hover:border-gold-300 focus-within:ring-2 focus-within:ring-gold-300">
        <Upload className="text-gold-300" />
        <span className="font-semibold">Elegir capturas</span>
        <span className="pgc-note">Hasta 3 imágenes · JPG, PNG o WebP · 5 MB por imagen</span>
        <input type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only"
          onChange={event => { add(event.target.files); event.target.value = ""; }} />
      </label>}
      {error && <p role="alert" className="text-amber-300">{error}</p>}
      {files.length > 0 && <div className="grid grid-cols-3 gap-3">
        {files.map(file => <Thumbnail key={file.name + file.lastModified} file={file}
          remove={() => { setFiles(files.filter(item => item !== file)); setError(""); }} />)}
      </div>}
      <p className="pgc-note">Vista previa local. Las capturas se quedan en tu dispositivo y la demo aún no interpreta las imágenes.</p>
    </div>
  );
}

function ListingText() {
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(false);
  const clues = findClues(text);
  return (
    <div className="space-y-4">
      <label htmlFor="listing-text" className="block font-semibold">Descripción del anuncio en alemán</label>
      <textarea className="pgc-input" id="listing-text" rows={4} maxLength={15000} value={text}
        placeholder="Pega aquí el texto del vendedor…" onChange={event => { setText(event.target.value); setChecked(false); }} />
      <div className="flex flex-wrap items-center gap-4">
        <button className="pgc-action" disabled={!text.trim()} onClick={() => setChecked(true)}>Buscar expresiones <ArrowRight size={17} /></button>
        <button className="pgc-text-link" onClick={() => { setText(listingExamples[1].description); setChecked(false); }}>Cargar texto de ejemplo</button>
      </div>
      <p className="pgc-note">La demo busca cinco expresiones literales. Lee la frase completa para comprobar si el vendedor afirma o niega cada punto.</p>
      {checked && (clues.length ? <SellerQuestions clues={clues} /> :
        <p role="status">No hemos encontrado esas expresiones. El resto del anuncio queda pendiente de revisión.</p>)}
    </div>
  );
}

function Analyzer() {
  const [mode, setMode] = useState<string>("Ejemplos");
  return (
    <section className="pgc-desk" aria-label="Analizador de anuncios">
      <div role="group" aria-label="Tipo de entrada" className="pgc-modes">
        {modes.map(({ title, Icon }) => (
          <button key={title} aria-pressed={mode === title} onClick={() => setMode(title)}>
            <Icon size={17} aria-hidden="true" />{title}
          </button>
        ))}
      </div>
      <div className="p-4 sm:p-7">
        <div hidden={mode !== "Ejemplos"}>
          <h2 className="mb-4 text-sm text-neutral-300">Elige un anuncio ficticio para probar el análisis.</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {listingExamples.map(example => (
              <Link key={example.id} to={`?ejemplo=${example.id}`} className="pgc-example group">
                <img src={example.image} alt="" className="transition-transform duration-500 motion-safe:group-hover:scale-105" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{example.name}</h3>
                  <p className="mt-1 text-xs text-neutral-400">{example.firstRegistration.slice(0, 4)} · {example.mileage}</p>
                </div>
                <ArrowUpRight size={19} className="shrink-0 text-gold-300" />
              </Link>
            ))}
          </div>
        </div>
        <div hidden={mode !== "Enlace"}><ListingLink /></div>
        <div hidden={mode !== "Capturas"}><Screenshots /></div>
        <div hidden={mode !== "Texto"}><ListingText /></div>
      </div>
    </section>
  );
}

export default function AnalizarCoche() {
  const [params] = useSearchParams();
  const example = listingExamples.find(car => car.id === params.get("ejemplo"));
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [example]);

  return (
    <>
      <SEO noIndex title="PGC Intelligence | Analiza un coche de Alemania"
        description="Prueba el análisis de anuncios de Alemania con ejemplos simulados y estima los impuestos de matriculación en tu municipio." />
      <Navbar />
      <main className="pgc-analysis">
        {example ? <ListingReport key={example.id} example={example} /> :
          <div className="pgc-shell">
            <section className="pgc-hero">
              <img src="/amggtr-mobile-1280.webp" alt="" className="pgc-hero-image" />
              <div className="relative">
                <p className="pgc-brand">PGC Intelligence <span>Demo</span></p>
                <h1 className="font-serif font-bold">¿Compensa importar<br /><em>este coche?</em></h1>
                <p className="pgc-intro">Descubre qué gastos tendrás en España, qué detalles del anuncio revisar y qué preguntar al vendedor en alemán.</p>
              </div>
            </section>
            <Analyzer />
            <p className="mt-7 text-center text-sm text-neutral-400">
              ¿Solo quieres calcular los impuestos?{" "}
              <Link to="/asistente-fiscal" className="pgc-text-link">Abrir el asistente fiscal <ArrowRight size={15} /></Link>
            </p>
          </div>}
      </main>
      <Footer />
    </>
  );
}
