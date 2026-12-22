import { fit, bookKey, esc } from "../layout.mjs";
import { frames } from "./home.mjs";
import { wfSvg, LEAD, HOTEL, TELEGRAM } from "./parts.mjs";

// Each run is made-up data passing through the real workflow: [node, what happens there].
const AUTOMATIONS = [
  {
    id: "lead", name: "Lead capture, with an instant alert", def: LEAD,
    text: "A website form sends each enquiry to n8n. The email is checked; good leads go to Google Sheets and Notion, you get a Telegram message, and the customer gets a reply from Gmail. Bad emails get an error back and stop there.",
    run: [[0, "Form sent: Priya N., priya.n@example.com, \"cake for 40\""], [1, "Name and email tidied"], [2, "Email looks real"], [4, "Row added to the Google Sheet"], [5, "Card added to the Notion CRM"], [6, "Telegram: \"New lead: Priya N., cake for 40\""], [7, "Gmail reply sent to Priya"], [3, "Form shows: \"Thanks, we'll be in touch\""]],
  },
  {
    id: "hotel", name: "Hotel booking agent on Telegram", def: HOTEL,
    text: "Guests message a hotel's Telegram bot. An AI agent (Gemini) reads the message, remembers the chat, looks up free rooms in a Google Sheet and books one. If anything fails, the guest gets a polite fallback message.",
    run: [[0, "Guest: \"Do you have a double for Friday night?\""], [1, "The agent works out what they want"], [3, "It remembers this chat"], [4, "Checks the sheet: rooms 204 and 310 are free"], [1, "Guest: \"204 please\""], [5, "Room 204 booked for Friday"], [6, "Reply: \"Booked. Room 204, Friday. See you then.\""]],
  },
  {
    id: "tg", name: "Personal assistant on Telegram", def: TELEGRAM,
    text: "Send a Telegram message and it works out what you want: your latest emails, today's AI news, your calendar, or an answer from OpenAI. Each answer is tidied and sent back to the same chat.",
    run: [[0, "You: \"what's on today?\""], [1, "Command read"], [2, "Sent to the calendar branch"], [5, "3 events found in Google Calendar"], [9, "Turned into a short list"], [11, "Reply: \"10:00 call with Arun, 13:00 lunch, 16:30 dentist\""]],
  },
];

export default {
  path: "/work",
  file: "work.html",
  title: "Work | Harinivash Studio",
  description: "Websites and tools you can open right now, and three real n8n automations drawn out step by step, with a button that runs each one on made-up data.",
  scripts: ["work"],
  body: () => `
<section class="opener wrap">
  ${fit(["Work you", "can open."], { narrow: 80 })}
  <p class="lead">Everything here is real and running. Open the sites, then push the buttons below to send made-up data through three automations I built.</p>
</section>

<section class="sect" style="padding-top:0" aria-labelledby="live-title">
  <div class="wrap">
    <h2 id="live-title">Try it live.</h2>
    <div class="sites-grid">${frames()}
    </div>
  </div>
</section>

<section class="sect" aria-labelledby="auto-title">
  <div class="wrap">
    <h2 id="auto-title">Automations I built.</h2>
    <p class="lead">These are drawn from the n8n files themselves: the same steps, the same names. The data in the demo is made up.</p>
    <div class="stack-gap">
    ${AUTOMATIONS.map((a) => `
    <article class="card wf" data-wf="${a.id}" aria-labelledby="wf-${a.id}">
      <h3 id="wf-${a.id}">${esc(a.name)}</h3>
      <p>${esc(a.text)}</p>
      ${wfSvg(a.def, { id: a.id })}
      <div class="keys"><button class="key key-red" type="button" data-run><span class="key-cap">Run it</span></button></div>
      <p class="wf-log" aria-live="polite"></p>
      <script type="application/json">${JSON.stringify(a.run)}</script>
    </article>`).join("")}
    </div>
  </div>
</section>

<section class="sect" aria-labelledby="work-last">
  <div class="wrap">
    <h2 id="work-last">Got one of these jobs?</h2>
    <p class="lead">Tell me what your team does by hand every week. On a 15-minute call I'll say if it can be automated, and roughly what it would cost.</p>
    <div class="keys">${bookKey("Book a 15-minute call", { red: true })}</div>
  </div>
</section>`,
};
