import { fit, bookKey, esc } from "../layout.mjs";

// The six steps from the old process page, in plain words.
const STOPS = [
  ["We talk", "A call where you show me your tools, the problem, and what a good result would look like."],
  ["I write down the plan", "What gets built, how it works, and how we'll know it's done. You approve it before I start."],
  ["I build it", "Workflows, systems and sites made to keep running: when a step fails, it tries again or tells someone."],
  ["I try to break it", "Real cases, failures and odd inputs. You see it when it's ready, not before."],
  ["I hand it over", "A live walkthrough, a recording and written notes. You know what you have and how it works."],
  ["I look after it, if you want", "A monthly plan for updates, fixes and new pieces. It's there if you want it."],
];
const ball = `<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14.5" fill="#D62828" stroke="#111" stroke-width="3"/><path d="M17 4.5v25M4.5 17h25" stroke="#a81d1d" stroke-width="2"/><circle cx="12" cy="11" r="3.4" fill="#fff" opacity=".5"/></svg>`;

export default {
  path: "/methodology",
  file: "methodology.html",
  title: "How I work | Harinivash Studio",
  description: "Six steps from the first call to the handover: talk, plan, build, test, hand over, and optional monthly care. You approve the plan and the price before anything is built.",
  scripts: ["method"],
  body: () => `
<section class="opener wrap">
  ${fit(["One track,", "six stops."], { narrow: 84 })}
  <p class="lead">Every project runs the same way, from the first call to the handover. Scroll, and the ball rolls down the track with you.</p>
</section>
<section class="wrap" aria-label="The six steps">
  <div class="track">
    <div class="track-line" aria-hidden="true"></div>
    <div class="track-ball" aria-hidden="true">${ball}</div>
    ${STOPS.map(([h, p], i) => `
    <section class="stop" aria-labelledby="stop-${i}">
      <div class="card"><span class="stop-n">Stop ${i + 1}</span><h3 id="stop-${i}">${esc(h)}</h3><p>${esc(p)}</p></div>
    </section>`).join("")}
  </div>
</section>
<section class="sect" aria-labelledby="m-last">
  <div class="wrap">
    <h2 id="m-last">Start at stop one.</h2>
    <p class="lead">The first call takes 15 minutes and costs nothing.</p>
    <div class="keys">${bookKey("Book a 15-minute call", { red: true })}</div>
  </div>
</section>`,
};
