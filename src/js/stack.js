// "Does it work with...?": open the drawers that hold a match and light it up.
const q = document.getElementById("q"), answer = document.getElementById("answer");
const drawers = [...document.querySelectorAll(".drawer")];
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
const ALIAS = { gsheets: "googlesheets", sheets: "googlesheets", postgres: "postgresql", js: "nodejs", node: "nodejs", gpt: "openai", chatgpt: "openai", make: "make", integromat: "make", mail: "gmail", s3: "amazons3", gh: "github", next: "nextjs", hubspotcrm: "hubspot" };

if (q) {
  const items = drawers.flatMap((d) => [...d.querySelectorAll("li")].map((li) => ({ li, d, key: norm(li.textContent) })));
  const run = () => {
    const raw = q.value.trim(), k = ALIAS[norm(raw)] || norm(raw);
    items.forEach((i) => i.li.classList.remove("hit"));
    if (!k) { answer.textContent = ""; return; }
    const exact = items.filter((i) => i.key === k), near = exact.length ? exact : items.filter((i) => i.key.includes(k) || (k.length > 3 && k.includes(i.key)));
    near.forEach((i) => { i.li.classList.add("hit"); i.d.open = true; });
    if (exact.length) answer.textContent = `Yes. ${exact[0].li.textContent} is one of the tools I build with.`;
    else if (near.length) answer.textContent = `Close matches: ${near.slice(0, 4).map((i) => i.li.textContent).join(", ")}.`;
    else answer.textContent = `${raw} isn't on my list yet. If it has an API, a webhook or a CSV export, it can usually be connected. Ask me on a call.`;
  };
  q.addEventListener("input", run);
}
