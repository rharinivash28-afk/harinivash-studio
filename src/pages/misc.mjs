// Privacy and terms, the 404 page, and the blog.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fit, bookKey, esc, SITE } from "../layout.mjs";

const dir = path.resolve(import.meta.dirname, "..", "content");
const privacy = readFileSync(path.join(dir, "privacy.html"), "utf8");
export const POSTS = JSON.parse(readFileSync(path.join(dir, "posts.json"), "utf8"));
const when = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

const legal = {
  path: "/privacy-policy",
  file: "privacy-policy.html",
  title: "Privacy and terms | Harinivash Studio",
  description: "What data Harinivash Studio collects and why, and the terms for projects, in plain language.",
  body: () => `
<section class="opener wrap">
  ${fit(["Privacy and", "terms."], { narrow: 90 })}
  <p class="lead">Last updated June 2026. The plain-language version: ask me about anything that isn't clear.</p>
</section>
<section class="wrap"><div class="prose legal">${privacy}</div></section>
<div style="height:clamp(64px,9vw,120px)"></div>`,
};

const lost = {
  path: "/404",
  file: "404.html",
  noindex: true,
  title: "Page not found | Harinivash Studio",
  description: "This page doesn't exist. The ball rolled off the track.",
  body: () => `
<section class="wrap lost">
  <div>
    ${fit(["The ball rolled", "off the track."], { narrow: 74 })}
    <p class="lead">There's no page at this address. It may have moved, or the link has a typo.</p>
    <div class="keys"><a class="key key-red" href="/"><span class="key-cap">Back to the machine</span></a>${bookKey("Book a call")}</div>
    <p style="margin-top:24px">Or try <a href="/work">Work</a>, <a href="/pricing">Pricing</a>, <a href="/about">About</a> or <a href="/blog/">the blog</a>.</p>
  </div>
</section>`,
};

const blog = {
  path: "/blog/",
  file: "blog/index.html",
  title: "Blog | Harinivash Studio",
  description: "Notes on automation, Notion and choosing tools: when to automate, n8n vs Zapier vs Make, and when a spreadsheet should become a system.",
  og: "/assets/og/blog.png",
  body: () => `
<section class="opener wrap">
  ${fit(["Notes from", "the workshop."], { narrow: 80 })}
  <p class="lead">Short pieces on automation, Notion and picking the right tool, written for people who run a business.</p>
</section>
<section class="wrap posts" aria-label="Posts">
  ${POSTS.map((p) => `<a class="post-row" href="/blog/${p.slug}"><img src="/assets/blog/${p.slug}.webp" alt="" width="1200" height="630" loading="lazy" decoding="async"><span><span class="meta">${when(p.date)} · ${esc(p.read)} · ${esc(p.category)}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p></span></a>`).join("\n  ")}
</section>
<div style="height:clamp(64px,9vw,120px)"></div>`,
};

const posts = POSTS.map((p) => ({
  path: `/blog/${p.slug}`,
  file: `blog/${p.slug}.html`,
  title: `${p.title} | Harinivash Studio`,
  description: p.description === p.title ? p.excerpt : p.description,
  og: `/assets/og/${p.slug}.png`,
  updated: p.date,
  jsonld: () => [{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, image: `${SITE}/assets/og/${p.slug}.png`, url: `${SITE}/blog/${p.slug}`, datePublished: p.date, dateModified: p.date, author: { "@type": "Person", name: "Harinivash Ramesh", url: `${SITE}/about` }, publisher: { "@type": "Organization", name: "Harinivash Studio", url: `${SITE}/` } }],
  body: () => `
<article>
  <header class="opener wrap">
    <p class="meta"><a href="/blog/">Blog</a> · ${esc(p.category)} · ${when(p.date)} · ${esc(p.read)}</p>
    <h1 style="font-size:clamp(2.2rem,5.6vw,4.4rem);line-height:.95;font-stretch:82%;max-width:14em">${esc(p.title)}</h1>
  </header>
  <div class="wrap">
    <img class="post-cover" src="/assets/blog/${p.slug}.webp" alt="" width="1200" height="630" decoding="async">
    <div class="prose">${p.body.replace(/href="\/blog\/([a-z0-9-]+)\.html"/g, 'href="/blog/$1"')}</div>
    <div style="max-width:780px;margin-top:28px" class="keys"><a href="/blog/"><b>All posts</b></a>${bookKey("Book a 15-minute call", { red: true })}</div>
  </div>
</article>
<div style="height:clamp(64px,9vw,120px)"></div>`,
}));

export const pages = [legal, lost, blog, ...posts];
