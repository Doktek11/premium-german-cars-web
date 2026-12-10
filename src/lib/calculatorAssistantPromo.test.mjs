import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../pages/CalculadoraImpuestos.tsx", import.meta.url), "utf8");

test("la calculadora mantiene su URL canónica y los metadatos de búsqueda", () => {
  assert.equal((source.match(/<h1\b/g) ?? []).length, 1);
  assert.match(source, /<SEO title="Calculadora Impuesto Matriculacion 2026/);
  assert.match(source, /canonical="https:\/\/www\.premiumgermancars\.com\/calculadora-impuesto-matriculacion"/);
  assert.match(source, /jsonLd=\{calculatorJsonLd\}/);
});

test("el formulario precede al asistente de ChatGPT", () => {
  const form = source.indexOf('aria-label="Calculadora de IEDMT"');
  const assistant = source.indexOf('data-assistant-pgc-block="primary"');
  assert.ok(form > 0 && form < assistant);
  assert.doesNotMatch(source.slice(form, assistant), /<details[^>]*>\s*<summary[^>]*>[^<]*calculadora manual/i);
});

test("el asistente conserva el destino y un único botón con seguimiento", () => {
  assert.equal((source.match(/onClick=\{abrirAsistenteIA\}/g) ?? []).length, 1);
  assert.match(source, /channel: "assistant".*cta: "calculator_ai_assistant"/);
  assert.match(source, /window\.open\("https:\/\/chatgpt\.com\/g\/g-6a1be090eecc8191861cf1da04ae2a44-pgc-asistente-de-valoracion-oficial", "_blank"\)/);
});

test("WhatsApp sigue disponible mientras faltan datos", () => {
  const button = source.match(/<button[^>]*onClick=\{handleWhatsAppVerification\}[^>]*>/);
  assert.ok(button);
  assert.doesNotMatch(button[0], /disabled/);
  assert.match(source, /Enviar el anuncio por WhatsApp/);
  assert.match(source, /const handleWhatsAppVerification = \(\) => \{\n\s*trackLeadEvent/);
});
