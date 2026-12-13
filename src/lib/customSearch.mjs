export const customSearchCtas = Object.freeze([
  "asistente-resultado", "importacion-cabecera", "importacion-opciones",
  "importacion-cierre", "guia-costes", "guia-modelos",
]);

export function readCustomSearchCta(value) {
  return customSearchCtas.includes(value) ? value : "";
}
