// llms.txt: a plain summary for AI assistants, made from the same facts as the pages.
import { SITE, EMAIL, CAL } from "./layout.mjs";
export default (pages) => `# Harinivash Studio

> Harinivash Ramesh builds automations (n8n, Make, Zapier, Notion, AI agents) that do a small team's repeat work, and websites that bring in its customers. Based in India, working with teams anywhere. Fixed price agreed before any work starts.

## Prices (starting prices, USD)
- One automation: from $499
- A connected system of automations, an AI agent or a Notion setup: from $1,500
- Monthly care: from $500 a month
- Landing page: from $399
- Full website: from $1,200
- Web app: from $3,000

## Things you can try
- Booking assistant: ${"https://booking-assistant.harinivash-studio.workers.dev"}
- Peekflow, inspect an n8n or Make workflow: https://peekflow.harinivash.studio
- Prism, 31 browser tools: https://prism.harinivash.studio
- Consisto, habit tracker: https://consisto.pages.dev
- Nurai Kaapi, a concept site: https://nurai-kaapi.pages.dev

## Pages
${pages.filter((p) => !p.noindex).map((p) => `- [${p.title.split(" | ")[0]}](${SITE}${p.path}): ${p.description}`).join("\n")}

## Contact
- Email: ${EMAIL}
- Book a 15-minute call: ${CAL}
`;
