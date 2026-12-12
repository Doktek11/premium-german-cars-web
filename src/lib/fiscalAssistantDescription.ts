const monthNames = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
const monthPattern = monthNames.join("|");
const brandAliases = { VW: "VOLKSWAGEN", "MERCEDES BENZ": "MERCEDES" };
const articles = /^(.*), (A|O|El|Los|La|Las|Les|Es|Sa|L')$/i;

const plain = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const words = (value: string) => plain(value).replace(/[^a-z0-9]+/g, " ").trim();
const exactOne = (values: Iterable<string>) => {
  const unique = [...new Set(values)];
  return unique.length === 1 ? unique[0] : "";
};

function firstRegistration(text: string) {
  const candidates: string[] = [];
  for (const match of text.matchAll(new RegExp(`\\b(${monthPattern})\\s+(?:(?:de|del)\\s+)?((?:19|20)\\d{2})\\b`, "g"))) {
    candidates.push(`${match[2]}-${String(monthNames.indexOf(match[1]) + 1).padStart(2, "0")}`);
  }
  for (const match of text.matchAll(/\b(0?[1-9]|1[0-2])[/-]((?:19|20)\d{2})\b/g)) {
    candidates.push(`${match[2]}-${match[1].padStart(2, "0")}`);
  }
  for (const match of text.matchAll(/\b((?:19|20)\d{2})-(0[1-9]|1[0-2])\b/g)) {
    candidates.push(`${match[1]}-${match[2]}`);
  }
  return exactOne(candidates);
}

function findVehicle(text: string, brands: readonly string[]) {
  const brandSet = new Set(brands);
  const aliases = Object.entries(brandAliases).filter(([, brand]) => brandSet.has(brand));
  const matches = [...brands.map((brand) => [brand, brand]), ...aliases].flatMap(([term, brand]) => {
    const key = words(term);
    if (!key) return [];
    const match = new RegExp(`(?:^|[^a-z0-9])${key.replace(/ /g, "[ -]+")}(?=$|[^a-z0-9])`).exec(text);
    return match ? [{ brand, end: match.index + match[0].length }] : [];
  });
  const brand = exactOne(matches.map((match) => match.brand));
  if (!brand) return { brand: "", model: "" };

  const end = Math.max(...matches.map((match) => match.end));
  const rest = text.slice(end).replace(/^[\s:\-]+/, "");
  const stop = new RegExp(`[,;!?]|\\b(?:de|del|en|para|con|matricular|matriculacion|alta|${monthPattern})\\b|\\b(?:\\d{1,2}[/. -])?(?:19|20)\\d{2}\\b`);
  const model = rest.split(stop, 1)[0].trim();
  return { brand, model: /[a-z0-9]/.test(model) ? model : "" };
}

function findMunicipality(text: string, municipalities: readonly string[]) {
  const lookup = new Map<string, string>();
  for (const official of municipalities) {
    const article = articles.exec(official);
    const name = article ? `${article[2]}${article[2].endsWith("'") ? "" : " "}${article[1]}` : official;
    for (const variant of name.split("/")) {
      lookup.set(words(variant), variant.trim());
    }
  }

  const candidates = text.split(/[,;.!?]|\b(?:en|municipio de|municipio:|para)\s+/).slice(1);
  return exactOne(candidates.flatMap((candidate) => {
    const name = candidate.split(/\b(?:el \d{1,2}|un|una|con|matricular|fecha de alta)\b/, 1)[0];
    const match = lookup.get(words(name));
    return match ? [match] : [];
  }));
}

export function readFiscalDescription(description: string, brands: readonly string[], municipalities: readonly string[]) {
  const text = plain(description.slice(0, 500)).replace(/\b(?:https?:\/\/|www\.)\S+/g, " ");
  const planned = text.search(/\b(?:matricular(?:lo|la|e)?|dar de alta|fecha prevista|alta en espana)\b/);
  const origin = planned === -1 ? text : text.slice(0, planned);
  return {
    ...findVehicle(text, brands),
    firstRegistration: firstRegistration(origin),
    municipality: findMunicipality(planned === -1 ? text : text.slice(planned), municipalities),
  };
}
