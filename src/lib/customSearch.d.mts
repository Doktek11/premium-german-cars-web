export const customSearchCtas: readonly [
  "asistente-resultado", "importacion-cabecera", "importacion-opciones",
  "importacion-cierre", "guia-costes", "guia-modelos",
];
export type CustomSearchCta = typeof customSearchCtas[number];
export function readCustomSearchCta(value: unknown): CustomSearchCta | "";
