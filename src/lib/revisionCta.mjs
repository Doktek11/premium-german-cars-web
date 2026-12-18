const legacyRevisionCtas = ["blog-riesgos", "caso-macan", "asistente-pgc"];
const revisionCtas = [...legacyRevisionCtas, "calculadora-resultado", "guia-costes", "portada", "importacion", "pgc-intelligence"];

export function readRevisionCta(value) {
  return revisionCtas.includes(value) ? value : "";
}

export function readLegacyRevisionCta(params) {
  const hasCampaign = ["utm_campaign", "utm_term", "utm_content"].some((key) => params.has(key));
  const source = params.get("utm_source");
  return params.get("utm_medium") === "web" && !hasCampaign && legacyRevisionCtas.includes(source)
    ? source
    : "";
}

export function readRevisionCtaFromSearch(search) {
  const params = new URLSearchParams(search);
  return readRevisionCta(params.get("cta")) || readLegacyRevisionCta(params);
}
