// Workflow drawings. Node names and wiring are copied from the real n8n files; only the layout is redrawn to fit a card.
import { esc } from "../layout.mjs";

const W = 7.1; // about how wide one character of the 12px label is
/** def: { w, h, nodes: [[label, x, y]], edges: [[from, to, label?, "ai"?]] }. `on` lists the lit nodes. */
export function wfSvg(def, { on = [], cls = "wf-svg", id = "", size = 12, label = "" } = {}) {
  const k = size / 12;
  const box = (n) => ({ w: Math.max(84, n[0].length * W * k + 22), h: 28 * k });
  const B = def.nodes.map(box);
  const mid = (i, side) => {
    const [, x, y] = def.nodes[i], b = B[i];
    return side === "r" ? [x + b.w, y + b.h / 2] : side === "l" ? [x, y + b.h / 2] : side === "b" ? [x + b.w / 2, y + b.h] : [x + b.w / 2, y];
  };
  const paths = def.edges.map(([a, b, lbl, kind]) => {
    const [ax, ay] = def.nodes[a], [bx, by] = def.nodes[b];
    let d, lx, ly;
    if (by + B[b].h < ay) { const p = mid(a, "t"), q = mid(b, "b"), c = (p[1] + q[1]) / 2; d = `M${p[0]} ${p[1]}C${p[0]} ${c} ${q[0]} ${c} ${q[0]} ${q[1] + 4}`; lx = p[0] + 5; ly = p[1] - 8; }
    else if (Math.abs(ax - bx) < 5) { const p = mid(a, "b"), q = mid(b, "t"); d = `M${p[0]} ${p[1]}V${q[1] - 4}`; lx = p[0] + 6; ly = (p[1] + q[1]) / 2 + 4; }
    else if (bx > ax) { const p = mid(a, "r"), q = mid(b, "l"), c = (p[0] + q[0]) / 2; d = `M${p[0]} ${p[1]}C${c} ${p[1]} ${c} ${q[1]} ${q[0] - 4} ${q[1]}`; lx = c - 8; ly = (p[1] + q[1]) / 2 - 4; }
    else { const p = mid(a, "t"), q = mid(b, "b"); d = `M${p[0]} ${p[1]}C${p[0]} ${p[1] - 30} ${q[0]} ${q[1] + 30} ${q[0]} ${q[1] + 4}`; lx = (p[0] + q[0]) / 2; ly = (p[1] + q[1]) / 2; }
    return `<path${kind === "ai" ? ' class="ai"' : ""} d="${d}" marker-end="url(#ah${id})"/>${lbl ? `<text class="lbl" x="${lx.toFixed(0)}" y="${ly.toFixed(0)}">${lbl}</text>` : ""}`;
  }).join("");
  const nodes = def.nodes.map((n, i) => `<g class="n${on.includes(i) ? " on" : ""}" data-n="${i}"><rect x="${n[1]}" y="${n[2]}" width="${B[i].w.toFixed(0)}" height="${B[i].h}" rx="${7 * k}"/><text x="${(n[1] + 11 * k).toFixed(0)}" y="${(n[2] + 18.5 * k).toFixed(1)}" style="font-size:${size}px">${esc(n[0])}</text></g>`).join("");
  return `<svg class="${cls}" viewBox="0 0 ${def.w} ${def.h}" style="max-width:${Math.round(def.w * 1.45)}px" role="img" aria-label="${esc(label || "Workflow: " + def.nodes.map((n) => n[0]).join(", "))}"><defs><marker id="ah${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="#111" stroke="none"/></marker></defs>${paths}${nodes}</svg>`;
}

// Lead Capture → CRM + Instant Alert (D:\n8n worflows\1st workflow\lead-capture-workflow.json)
export const LEAD = {
  w: 400, h: 262,
  nodes: [["Lead Form Webhook", 0, 8], ["Normalize Lead", 0, 64], ["Valid Email?", 0, 120], ["Respond Success", 236, 4], ["Save to Google Sheets", 236, 44], ["Add to Notion CRM", 236, 84], ["Telegram Alert", 236, 124], ["Send Auto-Reply", 236, 164], ["Respond Invalid", 236, 226]],
  edges: [[0, 1], [1, 2], [2, 3, "yes"], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8, "no"]],
};
export const flow = (on, i) => wfSvg(LEAD, { on, cls: "flow", id: `f${i}`, size: 11, label: "The lead-capture workflow in n8n, with this step lit" });

// Telegram Personal Assistant (telegram-assistant-workflow.json)
export const TELEGRAM = {
  w: 760, h: 300,
  nodes: [["Telegram Trigger", 0, 136], ["Parse Command", 0, 196], ["Route Intent", 150, 166], ["Fetch Emails", 300, 6], ["Fetch AI News", 300, 86], ["Fetch Calendar Events", 300, 166], ["AI Answer", 300, 246], ["Format Emails", 486, 6], ["Format News", 486, 86], ["Format Events", 486, 166], ["Format AI Reply", 486, 246], ["Send Telegram Reply", 600, 126]],
  edges: [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5], [2, 6], [3, 7], [4, 8], [5, 9], [6, 10], [7, 11], [8, 11], [9, 11], [10, 11]],
};
// Hotel Reservation Telegram Bot (D:\n8 project\hotel_telegram_workflow.json), without its sticky notes
export const HOTEL = {
  w: 760, h: 250,
  nodes: [["On Telegram Message", 0, 40], ["Hotel Concierge Agent", 214, 40], ["Gemini 2.5 Flash (Vision)", 20, 200], ["Per-Chat Memory", 230, 200], ["Get_Available_Rooms", 380, 200], ["Book_Room", 560, 200], ["Send Reply", 520, 0], ["Send Error Fallback", 520, 80]],
  edges: [[0, 1], [1, 6, "ok"], [1, 7, "error"], [2, 1, "model", "ai"], [3, 1, "memory", "ai"], [4, 1, "tool", "ai"], [5, 1, "tool", "ai"]],
};
