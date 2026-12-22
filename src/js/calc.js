// "What would you put in it?": minutes x times x weeks, shown on a mechanical counter, and sent along to the booking page.
const CAL = "https://cal.com/harinivash-r-du3qxx/discovery";

export function calc() {
  const form = document.getElementById("calc-form");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const odo = $("odo"), sum = $("sum"), book = $("calc-book"), job = $("job"), other = $("other"), otherWrap = $("other-wrap");
  const DIGITS = 5;
  odo.innerHTML = Array.from({ length: DIGITS }, () => `<span class="odo-d"><span class="odo-s">${Array.from({ length: 10 }, (_, i) => `<span>${i}</span>`).join("")}</span></span>`).join("");
  const strips = [...odo.querySelectorAll(".odo-s")];
  const per = { "5": "a day", "1": "a week", "0.230769": "a month" };
  const num = (el, lo, hi, d) => { const v = Math.round(+el.value); return Number.isFinite(v) && v >= lo ? Math.min(hi, v) : d; };

  function update() {
    const mins = num($("mins"), 1, 480, 10), times = num($("times"), 1, 1000, 20), f = +$("per").value;
    const perWeek = times * f, hours = Math.round((mins * perWeek * 52) / 60);
    const shown = Math.min(hours, 10 ** DIGITS - 1);
    String(shown).padStart(DIGITS, "0").split("").forEach((d, i) => { strips[i].style.transform = `translateY(${-d * 10}%)`; });
    odo.parentElement.setAttribute("aria-label", `${hours} hours a year`);
    const weeks = hours / 40;
    sum.textContent = `${mins} minute${mins === 1 ? "" : "s"}, ${times} time${times === 1 ? "" : "s"} ${per[$("per").value]}, all year: ${hours.toLocaleString("en")} hours.` +
      (weeks >= 1 ? ` That's about ${Math.round(weeks)} working week${Math.round(weeks) === 1 ? "" : "s"}.` : "");
    otherWrap.hidden = job.value !== "other";
    const what = job.value === "other" ? other.value.trim() || "a repeat job" : job.value;
    const notes = `From the calculator on harinivash.studio: "${what}", ${mins} min, ${times} times ${per[$("per").value]}, about ${hours} hours a year.`;
    book.href = `${CAL}?notes=${encodeURIComponent(notes)}`;
  }
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  update();
}
