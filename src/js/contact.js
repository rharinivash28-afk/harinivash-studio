// The contact form posts to FormSubmit and says plainly what happened. If it fails, the message stays in the form.
const EMAIL = "rharinivash28@gmail.com";
const form = document.getElementById("contact"), status = document.getElementById("status");

if (form) {
  const btn = form.querySelector('button[type="submit"]'), cap = btn.querySelector(".key-cap");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    btn.disabled = true; cap.textContent = "Sending...";
    status.className = "status"; status.textContent = "";
    try {
      const r = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !(d.success === true || d.success === "true")) throw new Error(d.message || `the server answered ${r.status}`);
      form.reset();
      status.textContent = "Sent. I'll reply within a day, usually sooner.";
      cap.textContent = "Sent";
    } catch (err) {
      status.className = "status err";
      status.textContent = `That didn't send (${err.message || "no connection"}). Your message is still here: try again, or copy it and email ${EMAIL}.`;
      cap.textContent = "Try again";
    } finally {
      btn.disabled = false;
    }
  });
}

for (const b of document.querySelectorAll("[data-copy]")) {
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; }
    catch { b.textContent = "Select and copy it"; }
    setTimeout(() => (b.textContent = "Copy"), 2200);
  });
}
