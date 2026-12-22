import type { FaqItem, JsonLdNode } from "../lib/structuredData.mjs";

export const homeFaqs: Array<[string, string]>;
export const importacionFaqs: FaqItem[];
export const calculatorFaqs: FaqItem[];
export const calculatorMethod: {
  heading: string;
  steps: string[];
  sources: Array<{ text: string; href: string }>;
};
export const revisionUnidadFaqs: FaqItem[];
export const homeJsonLd: JsonLdNode;
export const importacionJsonLd: JsonLdNode;
export const calculatorJsonLd: JsonLdNode;
export const calculatorSeo: { title: string; heading: string; description: string; dateModified: string };
export const revisionUnidadJsonLd: JsonLdNode;
export const fiscalAssistantEntry: {
  heading: string;
  inputs: string;
  description: string;
  href: string;
  cta: string;
  note: string;
};
