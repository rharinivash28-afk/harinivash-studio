import { fit, bookKey, SOCIAL, SITE } from "../layout.mjs";

// The story is the owner's own, from the old About page, in plainer words. The claim about clients in other
// countries is gone. A daylight photo can go in the second column when there is one (see STATUS.md).
export default {
  path: "/about",
  file: "about.html",
  title: "About Harinivash Ramesh | Harinivash Studio",
  description: "Harinivash Ramesh builds automations, Notion systems, AI agents and websites for businesses whose tools don't talk to each other. Based in India, working remotely, one client at a time.",
  jsonld: () => [{ "@context": "https://schema.org", "@type": "ProfilePage", url: `${SITE}/about`, mainEntity: { "@type": "Person", "@id": `${SITE}/#me`, name: "Harinivash Ramesh", url: `${SITE}/about`, sameAs: SOCIAL.map((s) => s[1]) } }],
  body: () => `
<section class="opener wrap">
  ${fit(["Hi, I'm", "Harinivash."], { narrow: 78 })}
  <p class="lead">I build automations, Notion systems, AI agents and websites for businesses whose tools don't talk to each other.</p>
</section>
<section class="wrap two" aria-label="About me">
  <div class="card">
    <p>Plenty of people connect tools. I design the system underneath them: the part that copes with odd inputs, keeps going at the weekend and doesn't need anyone watching it. If your team still copies data from one app to another every week, a system is missing, and building it is my job.</p>
    <p>I'm not the loudest person in the room, but I'm usually the last one to give up on a problem. I take on a few clients at a time so I can focus. Nobody hands you on to someone junior or puts you in a ticket queue: you deal with me from the first call to the handover.</p>
    <p>I'd rather build something properly than build something that only looks good in a demo.</p>
    <dl class="facts">
      <dt>Based in</dt><dd>India, working remotely</dd>
      <dt>I build</dt><dd>Automations, Notion systems, AI agents, websites</dd>
      <dt>Replies</dt><dd>Within a day</dd>
      <dt>Find me on</dt><dd>${SOCIAL.slice(0, 3).map(([l, h]) => `<a href="${h}" target="_blank" rel="noopener me">${l}</a>`).join(", ")}</dd>
    </dl>
  </div>
  <div class="stack-gap">
    <div class="card"><h3>Built for real use</h3><p>When a step fails, it tries again or tells someone. Odd inputs are handled. You don't have to ask for that.</p></div>
    <div class="card"><h3>Plain words</h3><p>You'll know what you're getting, how it works and why, without a wall of jargon.</p></div>
    <div class="card"><h3>You own it</h3><p>Written notes and a live walkthrough, so you never need me just to understand your own system.</p></div>
    <div class="card"><h3>Straight answers</h3><p>If automation is the wrong fix for your problem, I'll tell you. I'd rather lose the project than build you the wrong thing.</p></div>
  </div>
</section>
<section class="sect" aria-labelledby="a-last">
  <div class="wrap">
    <h2 id="a-last">Say hello.</h2>
    <p class="lead">Fifteen minutes, on a video call, about the job you'd like off your plate.</p>
    <div class="keys">${bookKey("Book a 15-minute call", { red: true })}</div>
  </div>
</section>`,
};
