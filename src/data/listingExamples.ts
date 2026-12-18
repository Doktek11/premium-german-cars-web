import type { EmissionsStandard } from "../lib/registrationTax.mjs";

export const listingClues = [
  {
    phrase: "Preis nur bei Finanzierung",
    title: "Precio sujeto a financiación",
    advice: "Pide el importe final al contado para exportar a España antes de comparar precios.",
    question: "Wie hoch ist der Endpreis für den Export nach Spanien ohne Finanzierung?",
    translation: "¿Cuál es el precio final para exportarlo a España sin financiar?",
  },
  {
    phrase: "Im Kundenauftrag",
    title: "Venta por encargo",
    advice: "Aclara quién figurará como vendedor en el contrato y qué garantía ofrece.",
    question: "Wer steht als Verkäufer im Kaufvertrag und welche Garantie bieten Sie an?",
    translation: "¿Quién figurará como vendedor en el contrato y qué garantía ofrece?",
  },
  {
    phrase: "Nachlackierung",
    title: "Posible repintado",
    advice: "Pregunta qué piezas se pintaron y por qué. Un repintado por sí solo no acredita un accidente.",
    question: "Welche Teile wurden aus welchem Grund nachlackiert? Gibt es Fotos und Rechnungen dazu?",
    translation: "¿Qué piezas se repintaron y por qué? ¿Hay fotos y facturas?",
  },
  {
    phrase: "Unfallschaden",
    title: "Referencia a daños por accidente",
    advice: "Comprueba si la frase afirma o niega que haya habido daños. Si hubo una reparación, pide el informe.",
    question: "Gab es einen Unfallschaden? Falls ja, können Sie den Reparaturbericht schicken?",
    translation: "¿Hubo daños por accidente? Si fue así, ¿podrían enviar el informe de reparación?",
  },
  {
    phrase: "Nur für Export",
    title: "Condiciones de exportación",
    advice: "Confirma si el vendedor admite compradores particulares residentes en España.",
    question: "Verkaufen Sie auch an Privatpersonen mit Wohnsitz in Spanien?",
    translation: "¿Venden también a particulares residentes en España?",
  },
];

export function findClues(description: string) {
  const text = description.toLowerCase().replace(/\s+/g, " ");
  return listingClues.filter(({ phrase }) => text.includes(phrase.toLowerCase()));
}

export type ListingExample = {
  id: string;
  name: string;
  image: string;
  firstRegistration: string;
  mileage: string;
  engine: string;
  price: number;
  description: string;
  verdict: string;
  reply: string;
  followUp: string;
  vehicle: { value: number; fuel: string; fiscalHorsepower: number };
  emissions: number | null;
  standard: EmissionsStandard;
};

// Anuncios ficticios. El primer supuesto reproduce el ejemplo de Teruel de la calculadora.
export const listingExamples: ListingExample[] = [
  {
    id: "bmw-320d",
    name: "BMW 320d",
    image: "/cockpit-640.webp",
    firstRegistration: "2016-06-15",
    mileage: "112.400 km",
    engine: "Diésel · 190 CV",
    price: 16490,
    description: "BMW 320d, Automatik, LED-Scheinwerfer. Nachlackierung am hinteren Stoßfänger. Scheckheft vorhanden.",
    verdict: "Pide fotos del paragolpes trasero antes de reservar. El anuncio indica que se ha repintado.",
    reply: "Es war ein Parkkratzer. Die Rechnung ist vorhanden, Fotos von vorher leider nicht.",
    followUp: "El vendedor atribuye el repintado a un roce de aparcamiento. Tiene factura, pero carece de fotos previas. Pide la factura y comprueba qué piezas se repararon.",
    vehicle: { value: 32900, fuel: "D", fiscalHorsepower: 13.3 },
    emissions: 138,
    standard: "nedc",
  },
  {
    id: "audi-a3",
    name: "Audi A3 Sportback",
    image: "/audi1-960.webp",
    firstRegistration: "2022-03-08",
    mileage: "54.200 km",
    engine: "35 TFSI · 150 CV",
    price: 21900,
    description: "Audi A3 Sportback 35 TFSI S line S tronic, 1. Hand. Preis nur bei Finanzierung. Barpreis auf Anfrage.",
    verdict: "Confirma el precio al contado. Los 21.900 € anunciados exigen financiar la compra.",
    reply: "Der Barpreis für den Export beträgt 23.400 € brutto.",
    followUp: "El precio al contado es de 23.400 € brutos. Son 1.500 € más que en el anuncio. Usa esa cifra para comparar la compra con una unidad en España.",
    vehicle: { value: 30100, fuel: "G", fiscalHorsepower: 11.2 },
    emissions: 143,
    standard: "wltp",
  },
  {
    id: "amg-gt-r",
    name: "Mercedes-AMG GT R",
    image: "/amggtr-mobile-960.webp",
    firstRegistration: "2019-09-10",
    mileage: "37.600 km",
    engine: "Gasolina · 585 CV",
    price: 134900,
    description: "AMG GT R 4.0 V8. Im Kundenauftrag. Reparierter Unfallschaden vorne rechts. Weitere Unterlagen auf Anfrage.",
    verdict: "Aclara quién vende el coche y pide la factura de la reparación delantera derecha. Falta el CO₂ para estimar la matriculación.",
    reply: "Der Eigentümer verkauft privat. Für die Reparatur liegt uns keine Rechnung vor.",
    followUp: "El propietario vende como particular y el intermediario carece de factura de reparación. Revisa el posible ITP y pide una inspección independiente antes de adelantar dinero.",
    vehicle: { value: 172000, fuel: "G", fiscalHorsepower: 26.57 },
    emissions: null,
    standard: "unknown",
  },
];
