import { fit, bookKey, esc } from "../layout.mjs";

// The tools from the old stack page, by drawer. The count on the page is worked out from this list.
export const DRAWERS = [
  ["Automation", ["n8n", "Zapier", "Make", "Webflow", "Mailchimp", "Intercom", "Typeform", "Slack", "Twilio", "Brevo"]],
  ["AI", ["Claude", "Gemini", "Perplexity", "Hugging Face", "LangChain", "Cloudflare", "OpenAI", "Anthropic", "Ollama", "ElevenLabs", "Replicate"]],
  ["Workspaces and projects", ["Notion", "Airtable", "Asana", "Trello", "ClickUp", "Linear", "Jira", "Confluence", "Basecamp", "Obsidian", "Coda", "Miro", "Loom", "Google Docs", "Google Drive", "Google Forms"]],
  ["Data and analytics", ["Google Sheets", "PostgreSQL", "MongoDB", "Supabase", "Firebase", "Redis", "SQLite", "Snowflake", "Databricks", "Mixpanel", "PostHog", "GA4", "Elasticsearch", "GraphQL", "BigQuery", "Tableau", "Metabase", "pandas"]],
  ["Messages", ["Gmail", "Google Meet", "Telegram", "Discord", "WhatsApp", "Zoom", "Zendesk", "Zoho", "Twitch"]],
  ["Payments and CRM", ["Stripe", "HubSpot", "Calendly", "Shopify", "QuickBooks", "Xero", "PayPal", "Salesforce"]],
  ["Web and front end", ["Next.js", "React", "Vue", "Svelte", "Astro", "TypeScript", "Tailwind", "Figma", "WordPress", "Framer", "Wix", "Contentful", "Sanity", "Strapi", "Squarespace"]],
  ["Back end", ["Node.js", "Python", "Go", "Rust", "PHP", "Laravel", "Django", "FastAPI", "GitHub", "GitLab", "MySQL", "Prisma", "Postman", "Vitest"]],
  ["Hosting and running it", ["Vercel", "Google Cloud", "Docker", "Kubernetes", "Terraform", "Nginx", "Railway", "Sentry", "Datadog", "Auth0", "Clerk", "AWS", "Amazon S3", "Netlify", "DigitalOcean", "Heroku", "Grafana", "Prometheus", "Jenkins", "RabbitMQ", "Kafka", "GitHub Actions"]],
];
const COUNT = new Set(DRAWERS.flatMap((d) => d[1])).size;

export default {
  path: "/stack",
  file: "stack.html",
  title: "Stack | Harinivash Studio",
  description: `Does it work with your tools? Search the ${COUNT} tools I build with, from n8n, Make and Zapier to Notion, Google Sheets, HubSpot, Stripe and OpenAI.`,
  scripts: ["stack"],
  body: () => `
<section class="opener wrap">
  ${fit(["Does it work", "with yours?"], { narrow: 82 })}
  <p class="lead">These are the ${COUNT} tools I reach for most. If yours isn't here, it can usually still be connected: anything with an API, a webhook or even a CSV export.</p>
  <div class="find card">
    <div class="field" style="margin:0"><label for="q">Does it work with...</label><input id="q" type="search" placeholder="Type a tool, like HubSpot" autocomplete="off" spellcheck="false"></div>
    <p class="answer" id="answer" aria-live="polite"></p>
  </div>
</section>
<section class="wrap" aria-label="Tools, by drawer">
  <div class="drawers">
  ${DRAWERS.map(([name, tools]) => `
    <details class="drawer"><summary><span>${esc(name)}</span><span class="drawer-count">${tools.length}</span></summary><ul>${tools.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></details>`).join("")}
  </div>
</section>
<section class="sect" aria-labelledby="s-last">
  <div class="wrap">
    <h2 id="s-last">Tell me your stack.</h2>
    <p class="lead">Name the tools you use. I'll tell you which jobs between them can run by themselves.</p>
    <div class="keys">${bookKey("Book a 15-minute call", { red: true })}</div>
  </div>
</section>`,
};
