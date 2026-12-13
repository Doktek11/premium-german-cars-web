import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { getLeadContext, persistLeadAttribution } from "./leadAttribution.ts";
import { readRevisionCtaFromSearch } from "./revisionCta.mjs";

const revisionPath = "/revision-unidad-alemania";
const google = "https://www.google.es/";
const revisionLinks = [
  ["/blog/5-riesgos-importar-coche-alemania", "../pages/Blog/5-riesgos-importar-coche-alemania.tsx", "blog-riesgos"],
  ["/blog/importar-porsche-macan-alemania", "../pages/Blog/CasoMacanAlemania.tsx", "caso-macan"],
  ["/asistente-fiscal", "../pages/AsistenteFiscal.tsx", "asistente-pgc"],
  ["/calculadora-impuesto-matriculacion", "../pages/CalculadoraImpuestos.tsx", "calculadora-resultado"],
  ["/blog/cuanto-cuesta-importar-coche-alemania-2026", "../pages/Blog/CosteImportacionAlemania.tsx", "guia-costes"],
  ["/", "../components/Hero.tsx", "portada"],
  ["/importacion-coches-alemania", "../pages/ImportacionAlemania.tsx", "importacion"],
];

function mockBrowser(t) {
  const storage = new Map();
  globalThis.window = {
    location: { hostname: "www.premiumgermancars.com" },
    sessionStorage: {
      getItem: (key) => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
    },
  };
  globalThis.document = { referrer: google };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });
  return storage;
}

for (const [entry, pageFile, cta] of revisionLinks) {
  test(`la revisión desde ${cta} conserva Google y registra el botón`, (t) => {
    mockBrowser(t);
    const source = readFileSync(new URL(pageFile, import.meta.url), "utf8");
    const links = [...source.matchAll(/"(\/revision-unidad-alemania\?[^"]+)"/g)];
    assert.ok(links.length, "Falta el enlace a la revisión");

    persistLeadAttribution(entry, "", google);

    for (const [, href] of links) {
      const { pathname, search, searchParams } = new URL(href, "https://www.premiumgermancars.com");
      assert.equal(searchParams.has("utm_source"), false);
      persistLeadAttribution(pathname, search, google);
      const context = getLeadContext(pathname, search, "Revisión");
      assert.equal(readRevisionCtaFromSearch(search), cta);
      assert.equal(context.entryPath, entry);
      assert.equal(context.entryQuery, "");
      assert.equal(context.utmSource, "google");
      assert.equal(context.utmMedium, "organic");
    }
  });
}

test("los enlaces antiguos conservan el botón, también con atribución guardada antes del cambio", (t) => {
  const storage = mockBrowser(t);
  const search = "?utm_source=blog-riesgos&utm_medium=web";
  storage.set("pgc_lead_attribution", JSON.stringify({
    entryPath: "/blog/5-riesgos-importar-coche-alemania",
    entryQuery: search,
    firstReferrer: google,
    utmSource: "blog-riesgos",
    utmMedium: "web",
  }));
  const context = getLeadContext(revisionPath, search, "Revisión");
  assert.equal(readRevisionCtaFromSearch(search), "blog-riesgos");
  assert.equal(context.utmSource, "google");
  assert.equal(context.utmMedium, "organic");
});

test("la campaña de entrada y el botón se conservan por separado hasta el webhook", async (t) => {
  mockBrowser(t);
  t.mock.property(process, "env", {
    ...process.env,
    LEADS_WEBHOOK_URL: "https://webhook.example.invalid/fixture",
    RESEND_API_KEY: "",
  });
  const { default: handler } = await import("../../api/import-request.js");
  const webhook = t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, process.env.LEADS_WEBHOOK_URL);
    return new Response("ok");
  });

  const entry = "/blog/importar-porsche-macan-alemania";
  const search = "?cta=caso-macan";
  persistLeadAttribution(entry, "?utm_source=instagram&utm_medium=social&utm_campaign=macan", google);
  persistLeadAttribution(revisionPath, search, google);
  await handler({
    method: "POST",
    body: {
      ...getLeadContext(revisionPath, search, "Revisión"),
      leadType: "revision-unidad-alemania",
      leadCta: readRevisionCtaFromSearch(search),
      announcementUrl: "https://example.invalid/anuncio",
      registrationPlace: "Teruel",
      name: "Prueba ficticia",
      email: "prueba@example.invalid",
      phone: "600000000",
      servicePrice: "79",
    },
  }, {
    status(code) { assert.equal(code, 200); return this; },
    json(body) { assert.equal(body.webhookSent, true); },
  });
  assert.equal(webhook.mock.callCount(), 1);
  const record = JSON.parse(webhook.mock.calls[0].arguments[1].body);
  assert.equal(record.leadCta, "caso-macan");
  assert.equal(record.entryPath, entry);
  assert.equal(record.utmSource, "instagram");
  assert.equal(record.utmMedium, "social");
  assert.equal(record.utmCampaign, "macan");
  assert.equal(record.servicePrice, "59");
  assert.equal(record.contact.servicePrice, "59");
});
