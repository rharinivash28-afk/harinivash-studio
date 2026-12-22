// Builds the site into the repository root, which Cloudflare Pages serves as it is (no build step there).
//   node src/build.mjs          build everything
//   node src/build.mjs --dev    readable scripts, with source maps
import * as esbuild from "esbuild";
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { page, SITE } from "./layout.mjs";

const src = import.meta.dirname, root = path.resolve(src, "..");
const dev = process.argv.includes("--dev");
const t0 = Date.now();

// ---- the 3D machine's files, made in D:\.cache\studio-3d (bake.py); copied in when they are there
const machineSrc = process.env.MACHINE_SRC || "D:/.cache/studio-3d/site";
const machineOut = path.join(root, "assets", "machine");
try {
  await stat(path.join(machineSrc, "m.json"));
  await rm(machineOut, { recursive: true, force: true });
  await cp(machineSrc, machineOut, { recursive: true });
} catch { /* keep what is committed */ }
const machineV = createHash("sha256").update(await readFile(path.join(machineOut, "m.bin.gz"))).update(await readFile(path.join(machineOut, "lm.webp"))).digest("hex").slice(0, 10);

// ---- scripts and styles, with a fingerprint in every file name
const outdir = path.join(root, "assets", "build");
await rm(outdir, { recursive: true, force: true });
const entries = ["site", "home", "work", "method", "stack", "contact"];
const existing = [];
for (const n of entries) { try { await stat(path.join(src, "js", `${n}.js`)); existing.push(n); } catch {} }
const result = await esbuild.build({
  entryPoints: { ...Object.fromEntries(existing.map((n) => [n, path.join(src, "js", `${n}.js`)])), style: path.join(src, "css", "site.css") },
  bundle: true, splitting: true, format: "esm", outdir, entryNames: "[name]-[hash]", chunkNames: "c-[hash]",
  minify: !dev, sourcemap: dev ? "linked" : false, target: ["es2022", "chrome111", "safari16.4", "firefox115"],
  external: ["/assets/*"], legalComments: "none", metafile: true, logLevel: "warning",
  define: { MACHINE_V: JSON.stringify(machineV) },
});
const out = result.metafile.outputs, built = {};
for (const [file, info] of Object.entries(out)) {
  if (!info.entryPoint) continue;
  const name = path.basename(info.entryPoint).replace(/\.(js|css)$/, "");
  built[name === "site" && file.endsWith(".css") ? "css" : name] = "/" + path.relative(root, path.resolve(process.cwd(), file)).replaceAll("\\", "/");
}
const rel = (f) => "/" + path.relative(root, path.resolve(process.cwd(), f)).replaceAll("\\", "/");
/** The files a page needs straight away (its scripts and the chunks they import), so they can be fetched together. */
function needs(names) {
  const seen = new Set();
  const walk = (f) => { if (seen.has(f) || !out[f]) return; seen.add(f); out[f].imports.filter((i) => i.kind === "import-statement").forEach((i) => walk(i.path)); };
  for (const [file, info] of Object.entries(out)) if (info.entryPoint && names.some((n) => info.entryPoint.endsWith(`js/${n}.js`))) walk(file);
  return [...seen].map(rel);
}

// ---- real numbers for the "How this site was made" page
const { gzipSync } = await import("node:zlib");
const gz = async (f) => gzipSync(await readFile(f)).length;
const ctx = { js: {}, machine: {} };
for (const [file, info] of Object.entries(out)) if (!file.endsWith(".map")) ctx.js[path.basename(file)] = { raw: info.bytes, gz: await gz(path.resolve(process.cwd(), file)), entry: info.entryPoint || "" };
for (const f of await readdir(machineOut)) ctx.machine[f] = (await stat(path.join(machineOut, f))).size;
ctx.man = JSON.parse(await readFile(path.join(machineOut, "m.json"), "utf8"));
for (const f of await readdir(path.join(root, "assets", "fonts"))) if (f.endsWith(".woff2")) ctx.machine["font:" + f] = (await stat(path.join(root, "assets", "fonts", f))).size;

if (process.env.DEBUG_CTX) console.log(ctx.js);
// ---- pages
const pagesDir = path.join(src, "pages");
const modules = [];
for (const f of (await readdir(pagesDir)).filter((f) => f.endsWith(".mjs") && f !== "parts.mjs")) {
  const m = await import(pathToFileURL(path.join(pagesDir, f)).href + `?t=${t0}`);
  for (const p of [].concat(m.default || [], m.pages || [])) modules.push(p);
}
const sitemap = [];
for (const p of modules) {
  const scripts = ["site", ...(p.scripts || [])].filter((n) => built[n]);
  const pre = needs(scripts).filter((f) => !scripts.some((n) => built[n] === f)).map((f) => `<link rel="modulepreload" href="${f}">`).join("\n");
  const html = page({
    ...p,
    body: typeof p.body === "function" ? p.body(ctx) : p.body,
    jsonld: typeof p.jsonld === "function" ? p.jsonld() : p.jsonld || [],
    head: `<link rel="stylesheet" href="${built.css}">\n${pre}${p.head ? "\n" + p.head : ""}`,
    scripts: scripts.map((n) => `<script type="module" src="${built[n]}"></script>`).join("\n"),
  });
  const file = path.join(root, p.file);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
  if (!p.noindex) sitemap.push(p);
}

// ---- files for search engines and assistants
const today = new Date().toISOString().slice(0, 10);
await writeFile(path.join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${p.updated || today}</lastmod></url>`).join("\n")}
</urlset>
`);
await writeFile(path.join(root, "robots.txt"), `# Harinivash Studio: search engines and AI assistants are welcome
User-agent: *
Allow: /
Disallow: /src/

Sitemap: ${SITE}/sitemap.xml
`);
const llms = (await import(pathToFileURL(path.join(src, "llms.mjs")).href + `?t=${t0}`)).default(modules);
await writeFile(path.join(root, "llms.txt"), llms);
await writeFile(path.join(root, "_headers"), `# Cloudflare Pages headers (written by src/build.mjs)
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

# file names carry a fingerprint, so they can be kept for a year
/assets/build/*
  Cache-Control: public, max-age=31536000, immutable
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable

# the machine is asked for with ?v=<fingerprint>
/assets/machine/*
  Cache-Control: public, max-age=31536000, immutable
/assets/machine/m.bin.gz
  Content-Type: application/octet-stream
  Cache-Control: public, max-age=31536000, immutable

/assets/stills/*
  Cache-Control: public, max-age=604800
/assets/shots/*
  Cache-Control: public, max-age=604800
/assets/og/*
  Cache-Control: public, max-age=604800

# the source folder is for building, not for visitors
/src/*
  X-Robots-Tag: noindex
`);

const kb = (n) => (n / 1024).toFixed(1) + " KB";
const sizes = Object.entries(out).filter(([f]) => !f.endsWith(".map")).map(([f, i]) => `${path.basename(f)} ${kb(i.bytes)}`);
console.log(`built ${modules.length} pages in ${Date.now() - t0} ms\n  ${sizes.join("\n  ")}`);
