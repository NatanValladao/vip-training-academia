import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const distDir = path.resolve("dist");
const ssrDir = path.resolve("dist-ssr");
const ssrEntry = path.join(ssrDir, "entry-prerender.js");

const mod = await import(pathToFileURL(ssrEntry).href);
const siteUrl = mod.resolveSiteUrl(process.env.VITE_SITE_URL);
const appHtml = mod.renderAppHtml();
const jsonLd = JSON.stringify(mod.buildStructuredDataGraph(siteUrl)).replace(
  /</g,
  "\\u003c",
);
const today = new Date().toISOString().slice(0, 10);

const indexPath = path.join(distDir, "index.html");
let html = fs.readFileSync(indexPath, "utf8");
html = html
  .replaceAll("%SITE_URL%", siteUrl)
  .replace(
    "<!--json-ld-->",
    () => `<script type="application/ld+json">${jsonLd}</script>`,
  )
  .replace("<!--app-html-->", () => appHtml);

// Self-check built HTML so placeholder drift or `$` escaping bugs fail the build immediately.
for (const marker of ["%SITE_URL%", "<!--json-ld-->", "<!--app-html-->"]) {
  if (html.includes(marker)) {
    throw new Error(`Prerender failed: leftover marker ${marker} in dist/index.html`);
  }
}
const ldMatch = html.match(
  /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
);
if (!ldMatch) {
  throw new Error("Prerender failed: missing JSON-LD script in dist/index.html");
}
const parsedLd = JSON.parse(ldMatch[1]);
const gymNode = parsedLd["@graph"]?.find((n) => n["@type"] === "ExerciseGym");
if (!gymNode || gymNode.priceRange !== "$$") {
  throw new Error(`Prerender failed: unexpected ExerciseGym JSON-LD (${JSON.stringify(gymNode?.priceRange)})`);
}

fs.writeFileSync(indexPath, html, "utf8");
fs.writeFileSync(path.join(distDir, "robots.txt"), mod.buildRobotsTxt(siteUrl), "utf8");
fs.writeFileSync(
  path.join(distDir, "sitemap.xml"),
  mod.buildSitemapXml(siteUrl, today),
  "utf8",
);
fs.writeFileSync(path.join(distDir, "llms.txt"), mod.buildLlmsTxt(siteUrl), "utf8");

try {
  fs.rmSync(ssrDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
} catch {
  // Windows may briefly keep the imported SSR bundle locked until process exit.
}
process.stdout.write(
  `Prerendered dist/index.html (${appHtml.length} chars) + SEO files for ${siteUrl}\n`,
);
