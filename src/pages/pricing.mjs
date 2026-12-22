import { fit, bookKey, esc, SITE } from "../layout.mjs";

// What comes in each plan, from the old pricing page, in plain words. Prices unchanged.
const KITS = {
  auto: [
    { name: "One automation", price: "$499", note: "one-off", parts: ["A scoping call and a written plan", "One automation or Notion build", "Built in n8n, Zapier or Make", "Notes on how it works, and a handover", "A week of support after"] },
    { name: "A connected system", price: "$1,500", note: "multi-part", parts: ["A map of your current workflow", "Several automations that work together", "An AI agent or a Notion system", "Connections to the other tools' APIs", "A training session and written notes", "Two weeks of support after"] },
    { name: "Monthly care", price: "$500", note: "a month", parts: ["Build hours every month", "New flows, fixes and changes", "Your requests answered first", "Looking after your AI agents", "Cancel any time"] },
  ],
  web: [
    { name: "Landing page", price: "$399", note: "one page", parts: ["One page, designed for you", "Fast, and right on phones", "Built so search engines can read it", "Put live for you"] },
    { name: "Full website", price: "$1,200", note: "several pages", parts: ["Several pages: marketing or portfolio", "A design system of its own", "Motion and interactions", "Ready for a blog", "Tuned for speed and search"] },
    { name: "Web app", price: "$3,000", note: "custom build", parts: ["An app or product site that does things", "Built in React or Next.js", "Hooked up to your automations and APIs", "Dashboards and live data", "A full handover with notes"] },
  ],
};
const kit = (k, letter) => `
      <article class="kit" aria-labelledby="kit-${letter}">
        <div class="kit-top"><h3 id="kit-${letter}">${esc(k.name)}</h3><p class="kit-price">from ${k.price} <small>${esc(k.note)}</small></p></div>
        <ul class="kit-sprue" aria-label="In the box">${k.parts.map((p, i) => `<li><span aria-hidden="true">${letter}${i + 1}</span><span>${esc(p)}</span></li>`).join("")}</ul>
      </article>`;

export default {
  path: "/pricing",
  file: "pricing.html",
  title: "Pricing | Harinivash Studio",
  description: "Automations from $499, monthly care from $500, websites from $399 and web apps from $3,000. Every plan listed part by part, with a fixed price agreed before work starts.",
  jsonld: () => [{
    "@context": "https://schema.org", "@type": "OfferCatalog", name: "Harinivash Studio plans", url: `${SITE}/pricing`,
    itemListElement: [...KITS.auto, ...KITS.web].map((k) => ({ "@type": "Offer", name: k.name, description: k.parts.join(". "), priceSpecification: { "@type": "PriceSpecification", minPrice: +k.price.replace(/[$,]/g, ""), priceCurrency: "USD" } })),
  }],
  body: () => `
<section class="opener wrap">
  ${fit(["Prices, part", "by part."], { narrow: 80 })}
  <p class="lead">Each plan is laid out like a model kit: everything that comes in the box. These are starting prices. Before any work starts, you get one fixed price for your project.</p>
</section>
<section class="wrap" aria-labelledby="auto-h">
  <h2 id="auto-h">Automations</h2>
  <div class="kits">${KITS.auto.map((k, i) => kit(k, "ABC"[i])).join("")}</div>
</section>
<section class="wrap kit-group" aria-labelledby="web-h">
  <h2 id="web-h">Websites</h2>
  <div class="kits">${KITS.web.map((k, i) => kit(k, "DEF"[i])).join("")}</div>
</section>
<section class="wrap kit-group" aria-labelledby="custom-h">
  <div class="card">
    <h2 id="custom-h">Something bigger, or both?</h2>
    <p class="lead">A larger build, a few months of work, or automations and a website together: I put them into one quote, with no mark-up on the tools you pay for.</p>
    <ul class="list-dots"><li>Longer projects and full rebuilds of how your tools fit together</li><li>Automation, Notion, AI and a website, as one project</li><li>Training for your team, and written notes</li><li>A fixed price, agreed before work starts</li></ul>
    <p>Most full projects land between $1,500 and $10,000. We settle the real number on a free 15-minute call.</p>
    <div class="keys">${bookKey("Book a 15-minute call", { red: true })}</div>
  </div>
</section>
<div style="height:clamp(64px,9vw,120px)"></div>`,
};
