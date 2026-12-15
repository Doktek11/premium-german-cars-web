export const registrationExample = {
  id: "ejemplo-matriculacion",
  heading: "Ejemplo de matriculación de un coche importado en Teruel",
  description: "BMW 320d de Alemania, matriculado por primera vez el 15 de junio de 2016, con 138 g/km de CO₂ (NEDC). Alta en Teruel el 13 de diciembre de 2026.",
  charges: [
    { label: "Impuesto de matriculación", amount: 211.27 },
    { label: "Impuesto de circulación del primer año", amount: 31.81 },
    { label: "Tasa DGT", amount: 99.77 },
  ],
};

export const registrationExampleTotal = registrationExample.charges.reduce(
  (cents, { amount }) => cents + Math.round(amount * 100),
  0,
) / 100;

export const calculatorRevisionReportPath = "/revision-unidad-alemania?cta=calculadora-resultado#informe-de-muestra";
