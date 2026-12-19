export const customSearchCtas: readonly [
  "asistente-resultado", "importacion-cabecera", "importacion-opciones",
  "importacion-cierre", "guia-costes", "guia-honorarios", "guia-modelos", "caso-macan",
  "calculadora-resultado", "ficha-vendida", "portada",
];
export type CustomSearchCta = typeof customSearchCtas[number];
export function readCustomSearchCta(value: unknown): CustomSearchCta | "";
