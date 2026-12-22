// "Run it": a red ball travels the drawn workflow, lighting each step and saying what happened there.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

for (const card of document.querySelectorAll("[data-wf]")) {
  const svg = card.querySelector("svg"), log = card.querySelector(".wf-log"), btn = card.querySelector("[data-run]");
  const steps = JSON.parse(card.querySelector('script[type="application/json"]').textContent);
  const nodes = [...svg.querySelectorAll(".n")];
  const ns = "http://www.w3.org/2000/svg";
  const dot = document.createElementNS(ns, "circle");
  dot.setAttribute("r", "7"); dot.setAttribute("class", "dot"); dot.style.display = "none";
  svg.append(dot);
  const centre = (i) => { const r = nodes[i].querySelector("rect"); return [+r.getAttribute("x") + 12, +r.getAttribute("y") + +r.getAttribute("height") / 2]; };
  let running = false;
  btn.addEventListener("click", async () => {
    if (running) return;
    running = true; btn.disabled = true;
    nodes.forEach((n) => n.classList.remove("on", "done"));
    dot.style.display = "";
    let [px, py] = centre(steps[0][0]);
    for (const [i, text] of steps) {
      const [x, y] = centre(i);
      if (!still) {
        const t0 = performance.now(), D = 420;
        await new Promise((ok) => {
          const f = (now) => {
            const k = Math.min(1, (now - t0) / D), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
            dot.setAttribute("cx", px + (x - px) * e); dot.setAttribute("cy", py + (y - py) * e);
            k < 1 ? requestAnimationFrame(f) : ok();
          };
          requestAnimationFrame(f);
        });
      } else { dot.setAttribute("cx", x); dot.setAttribute("cy", y); }
      nodes.forEach((n) => n.classList.contains("on") && (n.classList.remove("on"), n.classList.add("done")));
      nodes[i].classList.add("on");
      log.textContent = text;
      [px, py] = [x, y];
      await new Promise((ok) => setTimeout(ok, still ? 900 : 700));
    }
    btn.disabled = false; running = false;
    btn.querySelector(".key-cap").textContent = "Run it again";
  });
}
