import { fit, key, bookKey, esc, CAL, SITE, SOCIAL, EMAIL } from "../layout.mjs";
import { flow } from "./parts.mjs";

export const FAQ = [
  ["What does it cost?", "One automation starts at $499. A connected system of several starts at $1,500, and monthly care starts at $500 a month. Websites start at $399 for a landing page, $1,200 for a full site and $3,000 for a web app. You get a fixed price before any work starts."],
  ["How long does it take?", "Most projects take 2 to 10 weeks, depending on how much there is to build. The quote comes with a date."],
  ["Do I need to know n8n, Notion or code?", "No. I build it, write down how it works and walk you through it. You use it the way you already use your tools."],
  ["Who do you work with?", "Small and mid-sized businesses, usually 5 to 100 people, whose tools don't talk to each other."],
  ["What happens on the 15-minute call?", "You tell me the job you want off your plate. I tell you if it can be automated, roughly how, and roughly what it would cost. If it isn't a good fit, I'll say so."],
];

// The five stations, each with the real n8n step it copies (lead-capture-workflow.json).
export const STATIONS = [
  { title: "A customer fills in your form.", nodes: [0, 1], text: "In the real workflow this is a webhook: your website hands the form to n8n the moment someone presses send. The next step tidies it up, so every name and email arrives in the same shape.", cap: "In n8n: Lead Form Webhook, then Normalize Lead." },
  { title: "Is the email real?", nodes: [2], text: "One check sorts real enquiries from typos and junk. A bad address gets a polite error on the form and goes no further, so your customer list stays clean.", cap: "In n8n: Valid Email? Yes goes on, no goes to Respond Invalid.", bad: true },
  { title: "Into your customer list, once.", nodes: [4, 5], text: "The details go to a Google Sheet and a Notion database at the same moment. Nobody copies anything by hand, so nothing is typed twice or typed wrong.", cap: "In n8n: Save to Google Sheets and Add to Notion CRM." },
  { title: "Your phone rings.", nodes: [6], text: "A Telegram message tells you who wrote and what they want. You hear about it in seconds, wherever you are, instead of the next time you open your inbox.", cap: "In n8n: Telegram Alert." },
  { title: "They get an answer straight away.", nodes: [7, 3], text: "Gmail sends the customer a reply in your words, and the form thanks them on the spot. The first answer goes out while you're still at lunch.", cap: "In n8n: Send Auto-Reply and Respond Success." },
];

const SITES = [
  { name: "Booking assistant", url: "https://booking-assistant.harinivash-studio.workers.dev", img: "booking", text: "Customers book a shop's services in a short chat, in English, Tamil or Hindi. Try booking a haircut.", big: true },
  { name: "Peekflow", url: "https://peekflow.harinivash.studio", img: "peekflow", text: "Paste an n8n or Make workflow and see what it does, what it costs and which passwords it needs.", big: true },
  { name: "Prism", url: "https://prism.harinivash.studio", img: "prism", text: "Thirty-one small tools that run in your browser and send nothing anywhere." },
  { name: "Consisto", url: "https://consisto.pages.dev", img: "consisto", text: "A free habit tracker with streaks and a journal, kept in your own browser." },
  { name: "Nurai Kaapi", url: "https://nurai-kaapi.pages.dev", img: "kaapi", text: "A 3D film of a Tamil coffee stall at dawn.", tag: "Concept" },
];

export const frames = (list = SITES) => list.map((s) => `
      <a class="frame${s.big ? " big" : ""}" href="${s.url}" target="_blank" rel="noopener">
        <span class="frame-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(s.url.replace("https://", ""))}</span></span>
        <img src="/assets/shots/${s.img}.webp" alt="" width="1280" height="800" loading="lazy" decoding="async">
        <span class="frame-txt"><h3>${esc(s.name)}${s.tag ? ` <span class="tag">${s.tag}</span>` : ""}</h3><p>${esc(s.text)}</p></span>
      </a>`).join("");

const JOBS = ["Copying form enquiries into a spreadsheet", "Answering the same questions by email", "Chasing unpaid invoices", "Confirming bookings and sending reminders", "Putting together a weekly report", "Moving orders from one tool to another"];

export default {
  path: "/",
  file: "index.html",
  bodyClass: "home",
  title: "Harinivash Studio | Automations and websites for small teams",
  description: "I build automations that do a small team's repeat work, and websites that bring in its customers. Push the red button and watch one run. Automations from $499, websites from $399.",
  scripts: ["home"],
  jsonld: () => [
    {
      "@context": "https://schema.org", "@type": "ProfessionalService", "@id": `${SITE}/#studio`, name: "Harinivash Studio", url: `${SITE}/`,
      description: "Automations (n8n, Make, Zapier, Notion, AI agents) and websites for small and mid-sized businesses.",
      image: `${SITE}/assets/og/home.png`, email: EMAIL, priceRange: "$399 to $3,000+", areaServed: "Worldwide",
      founder: { "@id": `${SITE}/#me` }, sameAs: SOCIAL.map((s) => s[1]).concat("https://cal.com/harinivash-r-du3qxx"),
      makesOffer: [["One automation", 499], ["Connected automation system", 1500], ["Monthly automation care", 500], ["Landing page", 399], ["Full website", 1200], ["Web app", 3000]].map(([n, p]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: n }, priceSpecification: { "@type": "PriceSpecification", minPrice: p, priceCurrency: "USD" } })),
    },
    { "@context": "https://schema.org", "@type": "Person", "@id": `${SITE}/#me`, name: "Harinivash Ramesh", url: `${SITE}/about`, jobTitle: "Automation and web developer", worksFor: { "@id": `${SITE}/#studio` }, sameAs: SOCIAL.map((s) => s[1]), knowsAbout: ["n8n", "Make", "Zapier", "Notion", "AI agents", "Web design", "three.js"] },
    { "@context": "https://schema.org", "@type": "WebSite", name: "Harinivash Studio", url: `${SITE}/` },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
  body: () => `
<section class="stage" id="machine" aria-labelledby="hero-title">
  <div class="pin">
    <picture aria-hidden="true"><source media="(max-aspect-ratio: 1/1)" srcset="/assets/stills/hero-tall.webp"><img class="poster" src="/assets/stills/hero-wide.webp" alt="" fetchpriority="high" decoding="async"></picture>
    <canvas aria-hidden="true"></canvas>
    <p class="talk" aria-hidden="true"></p>
    <p class="vh" role="status" id="talk-live"></p>
    <div class="result card" hidden tabindex="-1" aria-labelledby="result-title">
      <h2 id="result-title">You pushed one button. Five jobs got done.</h2>
      <ul class="done-list">
        <li>The form was received</li><li>The email was checked</li><li>The customer was filed, once</li><li>Your phone got an alert</li><li>The customer got a reply</li>
      </ul>
      <div class="keys">${bookKey("Book a 15-minute call", { red: true })}<button class="key" type="button" data-bad><span class="key-cap">Send a bad one</span></button></div>
      <p><button class="again" type="button" data-again>Push it again</button></p>
    </div>
    <div class="stage-ui">
      <button class="chip-btn" type="button" data-skip hidden>Skip to the end</button>
      <button class="chip-btn" type="button" data-sound aria-pressed="false">Sound off</button>
    </div>
  </div>

  <div class="hero">
    <div class="hero-copy">
      ${fit(["Give your", "busywork", "to a machine."], { id: "hero-title", narrow: 70 })}
      <p class="hero-p">I'm Harinivash Ramesh. I build automations that do a small team's repeat work, and websites that bring in its customers. Push the red button to watch one run.</p>
      <div class="keys">
        <button class="push" type="button" data-push aria-describedby="push-help"><span class="push-cap">Push</span></button>
        ${bookKey()}
      </div>
      <p class="vh" id="push-help">Plays a ten-second animation of an automation at work.</p>
      <p class="prices-line">Automations from $499. Websites from $399. <a href="/pricing">See prices</a></p>
    </div>
  </div>

  <div class="closer-head" id="closer">
    <h2>Look closer. One job at a time.</h2>
  </div>
  ${STATIONS.map((s, i) => `
  <section class="chapter" data-ch="${i}" aria-labelledby="ch-${i}">
    <div class="card">
      <span class="step-no">Step ${i + 1} of 5</span>
      <h3 id="ch-${i}">${esc(s.title)}</h3>
      <p>${esc(s.text)}</p>
      ${flow(s.nodes, i)}
      <p class="flow-cap">${esc(s.cap)}</p>
      ${s.bad ? `<p><button class="key key-s" type="button" data-bad><span class="key-cap">Send a bad one</span></button></p>` : ""}
    </div>
  </section>`).join("")}
</section>

<section class="sect" id="calc" aria-labelledby="calc-title">
  <div class="wrap">
    <h2 id="calc-title">What would you put in it?</h2>
    <p class="lead">Pick a job your team repeats. Say how long it takes and how often it comes round. The counter shows what it costs you in a year.</p>
    <div class="calc-grid">
      <form class="card" id="calc-form" novalidate>
        <div class="field"><label for="job">The job</label>
          <select id="job" name="job">${JOBS.map((j) => `<option>${esc(j)}</option>`).join("")}<option value="other">Something else</option></select></div>
        <div class="field" id="other-wrap" hidden><label for="other">Describe it in a few words</label><input id="other" name="other" type="text" maxlength="120" autocomplete="off"></div>
        <div class="row2">
          <div class="field"><label for="mins">Minutes each time</label><input id="mins" name="mins" type="number" inputmode="numeric" min="1" max="480" value="10"></div>
          <div class="field"><label for="times">How many times</label><input id="times" name="times" type="number" inputmode="numeric" min="1" max="1000" value="20"></div>
        </div>
        <div class="field"><label for="per">Per</label><select id="per" name="per"><option value="5">day (5 days a week)</option><option value="1" selected>week</option><option value="0.230769">month</option></select></div>
      </form>
      <div class="card" aria-live="polite">
        <div class="counter"><span class="odo" id="odo" aria-hidden="true"></span><span class="counter-unit">hours<br>a year</span></div>
        <p class="sum" id="sum">10 minutes, 20 times a week, 52 weeks a year: 173 hours.</p>
        <p class="small">That's your own estimate. On the call I'll tell you straight if this job is worth automating.</p>
        <div class="keys"><a class="key key-red" id="calc-book" href="${CAL}" target="_blank" rel="noopener"><span class="key-cap">Book a call about this job</span></a></div>
      </div>
    </div>
  </div>
</section>

<section class="sect" id="sites" aria-labelledby="sites-title">
  <div class="wrap">
    <h2 id="sites-title">The same hands build websites.</h2>
    <p class="lead">Sites that move, load fast and get people to book. This page is one of them: <a href="/built">here's how it was made</a>.</p>
    <div class="sites-grid">${frames()}
    </div>
    <p style="margin-top:22px"><a href="/work"><b>All my work, and three automations you can run</b></a></p>
  </div>
</section>

<section class="sect" id="prices" aria-labelledby="prices-title">
  <div class="wrap">
    <h2 id="prices-title">Prices, before you ask.</h2>
    <p class="lead">Each one is a starting price. You get a fixed quote before any work starts.</p>
    <div class="price-cols">
      <div class="card"><h3>Automations</h3><ul class="price-list">
        <li><span>One automation<small>One workflow, built, documented and handed over</small></span><b>$499</b></li>
        <li><span>A connected system<small>Several automations, an AI agent or a Notion setup</small></span><b>$1,500</b></li>
        <li><span>Monthly care<small>New flows, fixes and changes, cancel any time</small></span><b>$500/mo</b></li></ul></div>
      <div class="card"><h3>Websites</h3><ul class="price-list">
        <li><span>Landing page<small>One page, designed for you and put live</small></span><b>$399</b></li>
        <li><span>Full website<small>Several pages, with motion and room for a blog</small></span><b>$1,200</b></li>
        <li><span>Web app<small>Logins, dashboards and your own data</small></span><b>$3,000</b></li></ul></div>
    </div>
    <p style="margin-top:22px"><a href="/pricing"><b>What comes in each one</b></a></p>
  </div>
</section>

<section class="sect" id="faq" aria-labelledby="faq-title">
  <div class="wrap faq">
    <h2 id="faq-title">Five plain questions.</h2>
    ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n    ")}
  </div>
</section>

<section class="sect last" aria-labelledby="last-title">
  <div class="wrap">
    ${fit(["One more", "button."], { tag: "h2", id: "last-title", narrow: 90 })}
    <p class="lead">Fifteen minutes on a video call. Tell me the job you want off your plate, and I'll tell you if a machine can do it.</p>
    <div class="keys">${bookKey("Book a 15-minute call", { red: true })}</div>
  </div>
</section>`,
};
