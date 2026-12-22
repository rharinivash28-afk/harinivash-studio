// What every page does: keys that go down under the keyboard too, and a menu that closes after a choice.

for (const k of document.querySelectorAll(".key, .push")) {
  k.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") k.classList.add("down"); });
  k.addEventListener("keyup", () => k.classList.remove("down"));
  k.addEventListener("blur", () => k.classList.remove("down"));
}
// links styled as keys answer Space like buttons do
for (const a of document.querySelectorAll("a.key, a.push")) a.addEventListener("keydown", (e) => { if (e.key === " ") { e.preventDefault(); a.click(); } });

const menu = document.querySelector(".menu");
if (menu) {
  document.addEventListener("click", (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });
}
