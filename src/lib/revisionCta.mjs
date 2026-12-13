const revisionCtas = ["blog-riesgos", "caso-macan", "asistente-pgc"];

export function readRevisionCta(value) {
  return revisionCtas.includes(value) ? value : "";
}

export function readLegacyRevisionCta(params) {
  const hasCampaign = ["utm_campaign", "utm_term", "utm_content"].some((key) => params.has(key));
  return params.get("utm_medium") === "web" && !hasCampaign
    ? readRevisionCta(params.get("utm_source"))
    : "";
}

export function readRevisionCtaFromSearch(search) {
  const params = new URLSearchParams(search);
  return readRevisionCta(params.get("cta")) || readLegacyRevisionCta(params);
}
