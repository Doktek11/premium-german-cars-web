import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.js";
import { HelmetProvider } from "react-helmet-async";
import { ImportacionAlemania as Importacion } from "../src/pages/ImportacionAlemania";
import Blog from "../src/pages/Blog/index";
import { FAQPage } from "../src/pages/FAQPage";
import Honorarios from "../src/pages/Blog/Honorarios";
import Costes from "../src/pages/Blog/CosteImportacionAlemania";
import Riesgos from "../src/pages/Blog/5-riesgos-importar-coche-alemania";
import Certificado from "../src/pages/Blog/certificado-de-conformidad-coc";
import Revision from "../src/pages/Blog/ProtocoloAuditoria2026";
import ComoImportar from "../src/pages/Blog/como-importar-coche-alemania";

const routes = {
  "/blog/cuanto-cobra-empresa-importar-coche-alemania-2027": Honorarios,
  "/blog": Blog,
  "/preguntas-frecuentes": FAQPage,
  "/importacion-coches-alemania": Importacion,
  "/blog/cuanto-cuesta-importar-coche-alemania-2026": Costes,
  "/blog/5-riesgos-importar-coche-alemania": Riesgos,
  "/blog/certificado-conformidad-coc-itv-matriculacion": Certificado,
  "/blog/revision-coche-alemania-protocolo-auditoria": Revision,
  "/blog/como-importar-coche-alemania": ComoImportar,
};

export const pages = new Map();
for (const [path, Page] of Object.entries(routes)) {
  const html = renderToStaticMarkup(
    <HelmetProvider>
      <StaticRouter location={path}>
        <Page />
      </StaticRouter>
    </HelmetProvider>
  );
  if (!html.includes("<h1") || !html.includes("<h2") || html.includes("<form")) {
    throw new Error(`Check static content and interactive forms for ${path}`);
  }
  pages.set(path, html);
}
