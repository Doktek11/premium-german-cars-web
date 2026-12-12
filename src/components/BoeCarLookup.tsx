import { useEffect, useId, useState } from "react";
import { loadCompressedJson } from "../lib/loadCompressedJson";

type CarRow = [model: string, start: string, end: string, fuel: string, kw: string, cv: string, value: number, cc: string, cvf: string];
export type BoeCar = { label: string; value: number; fuel: string; engineDisplacement: number | null; fiscalHorsepower: number | null };
type BrandIndex = Record<string, number>;

export const BOE_CAR_CATALOG_YEAR = 2026;
const catalogPath = `/boe-cars/${BOE_CAR_CATALOG_YEAR}`;
const BOE_CARS_SOURCE = "https://www.boe.es/eli/es/o/2025/12/17/hac1501/dof/spa/html";

const normalizeModel = (value: string) => value
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]/g, "");

const fuelLabels: Record<string, string> = {
  G: "Gasolina", D: "Diésel", Elc: "Eléctrico", GyE: "Híbrido gasolina",
  DyE: "Híbrido diésel", PHEV: "Híbrido enchufable", S: "GLP",
};

const fieldClass = "w-full rounded-xl border border-white/15 bg-black px-3 py-2.5 text-base text-white outline-none focus:border-gold-400";

function technicalNumber(value?: string) {
  const number = Number(value?.replace(",", "."));
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function BoeCarLookup({ year, initialBrand = "", initialModel = "", onSelect }: {
  year?: number; initialBrand?: string; initialModel?: string; onSelect: (car: BoeCar | null) => void;
}) {
  const id = useId();
  const [brands, setBrands] = useState<BrandIndex | null>(null);
  const [brand, setBrand] = useState(initialBrand.toUpperCase());
  const [catalog, setCatalog] = useState<{ brand: string; rows: CarRow[] } | null>(null);
  const [query, setQuery] = useState(initialModel);
  const [indexFailed, setIndexFailed] = useState(false);
  const [failedBrand, setFailedBrand] = useState("");
  const [selection, setSelection] = useState("");

  useEffect(() => {
    if (brands || indexFailed) return;

    const controller = new AbortController();
    fetch(`${catalogPath}/index.json`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("No se pudo cargar el catálogo");
        const index = await response.json() as BrandIndex;
        setBrand((current) => Object.prototype.hasOwnProperty.call(index, current) ? current : "");
        setBrands(index);
      })
      .catch(() => {
        if (!controller.signal.aborted) setIndexFailed(true);
      });

    return () => controller.abort();
  }, [brands, indexFailed]);

  const group = brands?.[brand];
  useEffect(() => {
    if (group === undefined || catalog?.brand === brand || failedBrand === brand) return;

    const controller = new AbortController();
    loadCompressedJson<Record<string, CarRow[]>>(`${catalogPath}/${group}.json.gz`, controller.signal)
      .then((data) => setCatalog({ brand, rows: data[brand] }))
      .catch(() => {
        if (!controller.signal.aborted) setFailedBrand(brand);
      });

    return () => controller.abort();
  }, [group, brand, catalog, failedBrand]);

  const terms = query.trim().split(/\s+/).map(normalizeModel).filter(Boolean);
  const searchReady = terms.join("").length >= 2;
  const rows = catalog?.brand === brand ? catalog.rows : null;
  const matches = rows && searchReady ? rows.flatMap((row, index) => {
    const [model, start, end, , , cv] = row;
    const searchable = normalizeModel(`${brand} ${model} ${cv}`);
    const preferred = Boolean(year && Number(start) <= year && (!end || Number(end) >= year));
    return terms.every((term) => searchable.includes(term)) ? [{ row, index, preferred }] : [];
  }) : [];
  const visibleMatches = matches.sort((left, right) => Number(right.preferred) - Number(left.preferred)).slice(0, 30);
  const selectedRow = selection ? rows?.[Number(selection)] : null;
  if (selectedRow && !visibleMatches.some(({ row }) => row === selectedRow)) {
    visibleMatches.unshift({ row: selectedRow, index: Number(selection), preferred: false });
  }
  const clearSelection = () => {
    if (selection) onSelect(null);
    setSelection("");
  };

  return (
    <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
        {indexFailed ? (
          <p className="text-sm text-gray-300">No se ha podido cargar el buscador. Puedes consultar la tabla o enviarnos el anuncio.</p>
        ) : !brands ? (
          <p role="status" className="text-sm text-gray-300">Cargando marcas…</p>
        ) : (
          <>
            <div>
              <label htmlFor={`${id}-brand`} className="block text-sm text-gray-200">Marca</label>
              <select
                id={`${id}-brand`}
                className={`mt-1 ${fieldClass}`}
                value={brand}
                onChange={(event) => {
                  setBrand(event.target.value);
                  setQuery("");
                  clearSelection();
                  setFailedBrand("");
                }}
              >
                <option value="">Elige la marca</option>
                {Object.keys(brands).map((name) => <option key={name}>{name}</option>)}
              </select>
            </div>
            {brand && (
              <div>
                <label htmlFor={`${id}-model`} className="block text-sm text-gray-200">Modelo o versión</label>
                <input
                  id={`${id}-model`}
                  className={`mt-1 ${fieldClass}`}
                  placeholder="Ej. 320d Touring"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    clearSelection();
                  }}
                />
              </div>
            )}
            {brand && !rows && failedBrand !== brand && <p role="status" className="text-sm text-gray-300">Cargando modelos…</p>}
            {failedBrand === brand && brand && <p className="text-sm text-gray-300">No se han podido cargar los modelos de esta marca. Puedes enviarnos el anuncio para que lo comprobemos.</p>}
            {rows && searchReady && (visibleMatches.length ? (
              <div>
                <label htmlFor={`${id}-version`} className="block text-sm text-gray-200">Elige la versión exacta</label>
                <select
                  id={`${id}-version`}
                  className={`mt-1 ${fieldClass}`}
                  value={selection}
                  onChange={(event) => {
                    const selectionId = event.target.value;
                    setSelection(selectionId);
                    const row = selectionId ? rows?.[Number(selectionId)] : null;
                    onSelect(row ? {
                      label: `${brand} ${row[0]}`, value: row[6], fuel: row[3],
                      engineDisplacement: technicalNumber(row[7]), fiscalHorsepower: technicalNumber(row[8]),
                    } : null);
                  }}
                >
                  <option value="">Selecciona una versión</option>
                  {visibleMatches.map(({ row: [model, start, end, fuel, kw, cv, value], index }) => (
                    <option key={index} value={index}>
                      {model} · {start}{end ? `–${end}` : ""} · {fuelLabels[fuel] ?? fuel} · {cv || kw} {cv ? "CV" : "kW"} · {value.toLocaleString("es-ES")} €
                    </option>
                  ))}
                </select>
                {matches.length > visibleMatches.length && <span className="mt-1 block text-xs text-gray-400">Añade la potencia o el acabado para acotar la búsqueda.</span>}
              </div>
            ) : <p role="status" className="text-sm text-gray-300">No encontramos esa versión. Prueba con menos palabras o pide una revisión con el enlace del anuncio.</p>)}
          </>
        )}
      {selectedRow && <p className="text-sm text-white">Valor de referencia BOE {BOE_CAR_CATALOG_YEAR} <strong>{selectedRow[6].toLocaleString("es-ES")} €</strong></p>}
      <a href={BOE_CARS_SOURCE} target="_blank" rel="noreferrer" className="inline-block text-xs text-gold-300 underline underline-offset-2">Tabla oficial del BOE {BOE_CAR_CATALOG_YEAR}</a>
    </div>
  );
}
