import { fit, bookKey, EMAIL } from "../layout.mjs";

export default {
  path: "/contact",
  file: "contact.html",
  title: "Contact | Harinivash Studio",
  description: "Book a free 15-minute call or send a message about the job you'd like automated, or the website you need. Replies within a day.",
  scripts: ["contact"],
  body: () => `
<section class="opener wrap">
  ${fit(["Tell me what", "eats your week."], { narrow: 76 })}
  <p class="lead">Book a free 15-minute call, or write to me below. I reply within a day.</p>
  <div class="keys">${bookKey("Book a 15-minute call", { red: true })}</div>
</section>
<section class="wrap two" aria-label="Write to me">
  <form class="card" id="contact" action="https://formsubmit.co/ajax/${EMAIL}" method="POST">
    <h2 style="font-size:2.2rem">Send a message</h2>
    <div class="field"><label for="cn">Your name</label><input id="cn" name="name" type="text" required autocomplete="name"></div>
    <div class="field"><label for="ce">Your email</label><input id="ce" name="email" type="email" required autocomplete="email"></div>
    <div class="field"><label for="cs">What do you need?</label><select id="cs" name="service"><option>An automation (n8n, Zapier or Make)</option><option>A Notion system</option><option>An AI agent</option><option>A website</option><option>Data work or advice</option><option>A bit of everything</option><option>Not sure yet</option></select></div>
    <div class="field"><label for="cm">The job, in your words</label><textarea id="cm" name="message" required></textarea><span class="hint">What do you do by hand now, how often, and what would good look like?</span></div>
    <input type="hidden" name="_subject" value="New inquiry from harinivash.studio">
    <input type="hidden" name="_template" value="table">
    <input type="hidden" name="_captcha" value="false">
    <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="key key-red" type="submit"><span class="key-cap">Send message</span></button>
    <p class="status" id="status" role="status"></p>
  </form>
  <div class="stack-gap">
    <div class="card">
      <h3>What happens next</h3>
      <ol class="steps"><li>You send a message or book a call.</li><li>I reply with questions and a rough direction. It's free, and there's no sales pitch.</li><li>If it's a fit, you get a clear plan and a fixed price before any work starts.</li></ol>
    </div>
    <div class="card">
      <h3>Or email me</h3>
      <p><a href="mailto:${EMAIL}">${EMAIL}</a> <button class="copy-mail" type="button" data-copy="${EMAIL}">Copy</button></p>
      <p class="small">I work from India (IST) with teams anywhere, usually 5 to 100 people.</p>
    </div>
  </div>
</section>
<div style="height:clamp(64px,9vw,120px)"></div>`,
};
