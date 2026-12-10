import test from "node:test";
import assert from "node:assert/strict";

import {
  getInitialEmissionsStandard,
  getInitialIntegerParam,
  getInitialRateParam,
  getInitialRawParamValue,
  getInitialSpecialCase,
  getInitialVehicleCondition,
  normalizeCalculatorRegistrationDate,
  parseCalculatorBoeValue,
  parseCalculatorNumberInput,
} from "./calculatorUrlPrefill.ts";

test("los campos ausentes quedan vacíos y el valor explícito tiene prioridad sobre los alias", () => {
  const aliases = ["valor_boe", "precio"];
  assert.equal(getInitialRawParamValue(new URLSearchParams(), aliases), null);
  assert.equal(getInitialRawParamValue(new URLSearchParams("precio=47100"), aliases), "47100");
  assert.equal(getInitialRawParamValue(new URLSearchParams("valor_boe=&precio=47100"), aliases), "");
  assert.equal(getInitialRawParamValue(new URLSearchParams("valor_boe=abc&precio=47100"), aliases), "abc");
});

test("el valor BOE acepta escritura española y valores sin separador", () => {
  for (const formatted of ["45000", "45.000", "45 000", "45\u202f000 €", "45.000,00"]) {
    assert.equal(parseCalculatorBoeValue(formatted), 45000);
  }
  assert.equal(parseCalculatorBoeValue("45.000,50"), 45000.5);
  assert.equal(parseCalculatorBoeValue("200000"), 200000);
  assert.equal(parseCalculatorBoeValue("45,000,00"), null);
  assert.equal(parseCalculatorBoeValue(""), null);
  assert.equal(parseCalculatorBoeValue("abc"), null);
});

test("el CO₂ distingue un cero real de un campo vacío", () => {
  assert.equal(parseCalculatorNumberInput("0"), 0);
  assert.equal(parseCalculatorNumberInput("155,5"), 155.5);
  assert.equal(parseCalculatorNumberInput(""), null);
  assert.equal(parseCalculatorNumberInput("abc"), null);
});

test("la primera matriculación acepta las fechas alemanas, españolas e ISO", () => {
  for (const date of ["15/08/2021", "15.08.2021", "15-8-2021", "2021-08-15"]) {
    assert.equal(normalizeCalculatorRegistrationDate(date), "2021-08-15");
  }
  for (const date of ["08/2021", "8/2021", "08.2021", "2021-08"]) {
    assert.equal(normalizeCalculatorRegistrationDate(date), "2021-08");
  }
  assert.equal(normalizeCalculatorRegistrationDate("abc"), "abc");
});

test("la antigüedad opcional del enlace distingue un valor ausente de un valor inválido", () => {
  const parse = (query) => getInitialIntegerParam(new URLSearchParams(query), ["antiguedad_meses"], 0);
  assert.equal(parse("").status, "absent");
  for (const value of ["", "-1", "12.5", "abc"]) {
    assert.equal(parse(`antiguedad_meses=${value}`).status, "invalid");
  }
  assert.equal(parse("antiguedad_meses=0").status, "valid");
  assert.equal(parse("antiguedad_meses=145").value, 145);
  assert.equal(parse("antiguedad_meses=999").value, 999);
});

test("el tramo de un enlace admite punto y coma como separadores decimales", () => {
  const parse = (query) => getInitialRateParam(new URLSearchParams(query), ["tramo"]);
  assert.equal(parse("").status, "absent");
  assert.equal(parse("tramo=").status, "invalid");
  assert.equal(parse("tramo=abc").status, "invalid");
  assert.equal(parse("tramo=4,75").value, 4.75);
  assert.equal(parse("tramo=4.75").value, 4.75);
});

test("los enlaces del asistente conservan el supuesto, condición y norma", () => {
  const params = new URLSearchParams("condicion=usado_importado&norma_emisiones=wltp&emisiones_no_acreditadas=s%C3%AD");
  assert.equal(getInitialVehicleCondition(params), "usado_importado");
  assert.equal(getInitialEmissionsStandard(params), "wltp");
  assert.equal(getInitialSpecialCase(params), true);
  assert.equal(getInitialSpecialCase(new URLSearchParams()), false);
});
