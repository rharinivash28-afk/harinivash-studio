// The parts every page shares: the head, the header, the footer and the push buttons.
import widths from "./content/anybody-widths.json" with { type: "json" };

export const SITE = "https://harinivash.studio";
export const CAL = "https://cal.com/harinivash-r-du3qxx/discovery";
export const EMAIL = "rharinivash28@gmail.com";
export const SOCIAL = [
  ["LinkedIn", "https://linkedin.com/in/harinivashr"],
  ["GitHub", "https://github.com/rharinivash28-afk"],
  ["X", "https://x.com/Harinivash_R"],
  ["Instagram", "https://instagram.com/harinivash_consultant"],
  ["Reddit", "https://reddit.com/user/Harinivash_R"],
  ["Facebook", "https://facebook.com/profile.php?id=61591566150119"],
];
export const NAV = [
  ["/work", "Work"],
  ["/pricing", "Pricing"],
  ["/methodology", "How I work"],
  ["/stack", "Stack"],
  ["/about", "About"],
  ["/blog/", "Blog"],
];

const ENT = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ENT[c]);

/** A key that really goes down when pressed. Red is kept for the ones that start something; the rest are white. */
export const key = (label, href, { red = false, cls = "", attrs = "", ext = false } = {}) =>
  `<a class="key${red ? " key-red" : ""}${cls ? " " + cls : ""}" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ""}${attrs ? " " + attrs : ""}><span class="key-cap">${label}</span></a>`;
export const bookKey = (label = "Book a 15-minute call", opts = {}) => key(label, CAL, { ext: true, ...opts });

/**
 * A headline whose lines all run to the same width: each line gets its own setting on Anybody's width axis.
 * Widths are worked out here from the font's own letter widths, so nothing moves when the page loads.
 */
export function fit(lines, { tag = "h1", cls = "", id = "", narrow = 72 } = {}) {
  const { upm, wdth, adv } = widths;
  const at = (s, w) => {
    const k = Math.min(wdth.length - 2, Math.max(0, Math.floor((w - wdth[0]) / (wdth[1] - wdth[0]))));
    const f = (w - wdth[k]) / (wdth[k + 1] - wdth[k]);
    let t = 0;
    for (const ch of s) { const a = adv[ch] || adv["n"]; t += a[k] + (a[k + 1] - a[k]) * f; }
    return t;
  };
  const longest = lines.reduce((a, b) => (at(b, 100) > at(a, 100) ? b : a));
  const T = Math.min(at(longest, narrow), ...lines.map((l) => at(l, 150)));
  const ws = lines.map((l) => {
    const a = at(l, 50), b = at(l, 150);
    return Math.min(150, Math.max(50, 50 + ((T - a) / (b - a)) * 100));
  });
  const em = T / upm;
  const spans = lines.map((l, i) => `<span class="fit-l" style="--w:${ws[i].toFixed(2)}%;--d:${i}">${esc(l)}</span>`).join("");
  return `<${tag} class="fit${cls ? " " + cls : ""}"${id ? ` id="${id}"` : ""} style="--em:${em.toFixed(4)}" aria-label="${esc(lines.join(" "))}"><span class="fit-in" aria-hidden="true">${spans}</span></${tag}>`;
}

const ball = `<svg class="ball" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.2" fill="#D62828" stroke="#111" stroke-width="2.4"/><circle cx="7.2" cy="7" r="2" fill="#fff" opacity=".55"/></svg>`;

function header(path) {
  const links = NAV.map(([href, label]) => `<a href="${href}"${path === href || (href !== "/" && path.startsWith(href) && href.length > 1) ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  return `<header class="top">
  <a class="skip" href="#main">Skip to content</a>
  <a class="mark" href="/" aria-label="Harinivash Studio, home">${ball}<span>Harinivash<b> Studio</b></span></a>
  <nav class="nav" aria-label="Main">${links}</nav>
  <details class="menu"><summary aria-label="Menu"><span>Menu</span></summary><nav aria-label="Main, small screens">${links}<a href="/contact">Contact</a></nav></details>
  ${key("Book a call", CAL, { ext: true, cls: "key-s top-book" })}
</header>`;
}

function footer() {
  return `<footer class="foot">
  <div class="foot-in">
    <p class="foot-big">Got a job you do every week that a machine could do?</p>
    <p class="foot-mail">Write to <a href="mailto:${EMAIL}">${EMAIL}</a> or ${`<a href="${CAL}" target="_blank" rel="noopener">book 15 minutes</a>`}. I reply within a day.</p>
    <nav class="foot-nav" aria-label="Footer">
      <a href="/">Home</a>${NAV.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}<a href="/contact">Contact</a><a href="/built">How this site was built</a><a href="/privacy-policy">Privacy &amp; terms</a>
    </nav>
    <p class="foot-social">${SOCIAL.map(([l, h]) => `<a href="${h}" target="_blank" rel="noopener me">${l}</a>`).join("")}</p>
    <p class="foot-small">Harinivash Ramesh, working from India for teams anywhere. © 2026 Harinivash Studio.</p>
  </div>
</footer>`;
}

/** The whole page. `head` and `scripts` come from the build (hashed file names). */
export function page({ path, title, description, body, head = "", scripts = "", jsonld = [], og = "/assets/og/home.png", bodyClass = "", noindex = false }) {
  const url = SITE + (path === "/" ? "/" : path);
  const ld = jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#F2B705">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Harinivash Studio">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@Harinivash_R">
<link rel="icon" href="/assets/icons/ball.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icons/ball-180.png">
<link rel="preload" href="/assets/fonts/anybody-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/atkinson-next-var.woff2" as="font" type="font/woff2" crossorigin>
${head}
<script>document.documentElement.classList.add("js")</script>
${ld}
</head>
<body class="${bodyClass}">
${header(path)}
<main id="main">
${body}
</main>
${footer()}
${scripts}
</body>
</html>
`;
}
