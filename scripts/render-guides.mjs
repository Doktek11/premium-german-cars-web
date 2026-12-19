import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

// Compile the public pages at build time only. Keep the server bundle outside dist.
export async function renderGuidePages() {
  const outDir = await mkdtemp(join(process.cwd(), ".pgc-render-"));
  try {
    await build({
      configFile: false,
      logLevel: "warn",
      publicDir: false,
      ssr: { noExternal: ["react-helmet-async"] },
      esbuild: { jsx: "automatic" },
      build: {
        ssr: "scripts/guide-pages.jsx",
        outDir,
        rollupOptions: { output: { entryFileNames: "pages.mjs" } },
      },
    });
    const { pages } = await import(pathToFileURL(join(outDir, "pages.mjs")).href);
    return pages;
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
}
