export const customSearchCtas = Object.freeze([
  "asistente-resultado", "importacion-cabecera", "importacion-opciones",
  "importacion-cierre", "guia-costes", "guia-honorarios", "guia-modelos", "caso-macan",
  "calculadora-resultado", "ficha-vendida", "portada",
]);

export function readCustomSearchCta(value) {
  return customSearchCtas.includes(value) ? value : "";
}
