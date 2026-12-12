import { useEffect, useId, useMemo, useState } from "react";
import { loadCompressedJson } from "../lib/loadCompressedJson";
import { normalizeTerritoryKey } from "../lib/registrationTax.mjs";
import type { Municipality, MunicipalityCatalogue } from "../lib/importIvtm";

const inputClass = "w-full rounded-xl border border-white/15 bg-black px-3 py-2.5 text-base text-white outline-none focus:border-gold-400";

function displayName(name: string) {
  const suffix = /^(.*), (A|O|El|Los|La|Las|Les|Es|Sa|L')$/i.exec(name);
  if (!suffix) return name;
  return `${suffix[2]}${suffix[2].endsWith("'") ? "" : " "}${suffix[1]}`;
}

export function MunicipalityLookup({ selected, initialQuery, onSelect }: {
  selected: Municipality | null | undefined;
  initialQuery?: string;
  onSelect: (municipality: Municipality | null) => void;
}) {
  const id = useId();
  const [query, setQuery] = useState(selected?.name ?? initialQuery ?? "");
  const [catalogue, setCatalogue] = useState<MunicipalityCatalogue | null>(null);
  const [failed, setFailed] = useState(false);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const controller = new AbortController();
    loadCompressedJson<MunicipalityCatalogue>("/ivtm/municipalities.json.gz", controller.signal)
      .then(setCatalogue)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  const places = useMemo(() => catalogue ? Object.entries(catalogue.names).map(([ineCode, name]) => {
    const provinceCode = ineCode.slice(0, 2);
    const [provinceName, autonomousCommunityName, autonomousCommunityCode] = catalogue.provinces[provinceCode];
    const label = displayName(name);
    return {
      municipality: { ineCode, name: label, provinceCode, provinceName, autonomousCommunityCode,
        autonomousCommunityName, catalogYear: catalogue.catalogYear },
      nameKey: normalizeTerritoryKey(label),
      searchKey: normalizeTerritoryKey(`${label} ${name} ${provinceName} ${ineCode}`),
    };
  }) : [], [catalogue]);

  const queryKey = normalizeTerritoryKey(query);
  const matches = !selected && queryKey.length >= 2 ? places
    .filter(({ searchKey }) => queryKey.split("_").every((word) => searchKey.includes(word)))
    .sort((a, b) => Number(b.nameKey === queryKey) - Number(a.nameKey === queryKey)
      || Number(b.nameKey.startsWith(queryKey)) - Number(a.nameKey.startsWith(queryKey))
      || a.municipality.name.localeCompare(b.municipality.name, "es"))
    .slice(0, 12) : [];
  const visible = focused && matches.length > 0;
  const choose = (municipality: Municipality) => {
    setQuery(municipality.name);
    setActive(-1);
    setFocused(false);
    onSelect(municipality);
  };

  return (
    <div className="relative min-w-0">
      <label className="mb-1.5 block text-sm font-bold text-gold-300" htmlFor={id}>Municipio de matriculación en España</label>
      <input id={id} role="combobox" aria-autocomplete="list" aria-expanded={visible}
        aria-controls={`${id}-options`} aria-describedby={`${id}-hint`}
        aria-activedescendant={visible && matches[active] ? `${id}-option-${active}` : undefined}
        value={query} placeholder="Ej. Teruel o Cambrils" autoComplete="off" className={inputClass}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(-1);
          setFocused(true);
          onSelect(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setFocused(false);
          if (!matches.length) return;
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setFocused(true);
            const next = event.key === "ArrowDown" ? active + 1 : active < 0 ? matches.length - 1 : active - 1;
            setActive((next + matches.length) % matches.length);
          }
          if (event.key === "Enter" && visible) {
            event.preventDefault();
            const exact = matches.filter(({ nameKey }) => nameKey === queryKey);
            const match = matches[active] ?? (matches.length === 1 ? matches[0] : exact.length === 1 ? exact[0] : null);
            if (match) choose(match.municipality);
          }
        }} />
      <ul id={`${id}-options`} role="listbox" aria-label="Municipios" hidden={!visible}
        className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-white/15 bg-neutral-950 shadow-xl">
        {visible && matches.map(({ municipality }, index) => (
          <li key={municipality.ineCode} role="option" aria-selected={index === active} id={`${id}-option-${index}`}
            onMouseDown={(event) => event.preventDefault()} onClick={() => choose(municipality)}
            className={`cursor-pointer px-3 py-2.5 text-sm text-white hover:bg-white/10 ${index === active ? "bg-white/10" : ""}`}>
            <span className="block font-semibold">{municipality.name}</span>
            <span className="text-xs text-gray-400">{municipality.provinceName}</span>
          </li>
        ))}
      </ul>
      <p id={`${id}-hint`} className="mt-1.5 text-xs leading-relaxed text-gray-400">
        {failed ? "El catálogo municipal no se ha podido cargar. Recarga la página para volver a intentarlo."
          : !catalogue ? "Cargando el catálogo de municipios…"
          : selected ? `${selected.provinceName} · ${selected.autonomousCommunityName}`
          : queryKey.length >= 2 && !matches.length ? "No encontramos ese nombre. Prueba con la denominación del municipio."
          : "Elige tu municipio para aplicar los impuestos de la zona."}
      </p>
    </div>
  );
}
