// The home page: one push plays the run; scrolling through "Look closer" walks along the machine and scrubs the
// same run, one station at a time. Whichever the visitor did last is in charge.
import { calc } from "./calc.js";
import { sound } from "../machine/sound.js";

calc();

const stage = document.querySelector(".stage"), pin = stage.querySelector(".pin"), canvas = pin.querySelector("canvas");
const poster = pin.querySelector(".poster"), posterTall = pin.querySelector("source");
const talk = pin.querySelector(".talk"), live = document.getElementById("talk-live"), result = pin.querySelector(".result");
const pushBtn = stage.querySelector("[data-push]"), skipBtn = pin.querySelector("[data-skip]"), soundBtn = pin.querySelector("[data-sound]");
const heroTitle = document.getElementById("hero-title");
const chapters = [...stage.querySelectorAll(".chapter")], closer = document.getElementById("closer");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

// ---- what the machine says, and when (seconds into the run)
const LINES = {
  good: [[0.15, "You pressed it. I've got their form."], [1.0, "First I tidy up their name and email."], [3.35, "Is the email real? It is. Through you go."], [5.0, "Filed in your sheet and in Notion, once."], [7.1, "Now I let you know."], [7.8, "Ding. That's your phone."], [9.0, "And a reply to them, in your words."]],
  bad: [[0.15, "You pressed it. I've got their form."], [1.0, "First I tidy up their name and email."], [3.35, "Is the email real? No."], [3.95, "Into the bin. Your list stays clean."]],
};
// the stretch of the run each "Look closer" step scrubs through
const SEG = [[0, 2.6], [2.6, 4.9], [4.9, 6.95], [6.95, 8.7], [8.7, 10.77]];

// ---- stills, for while the 3D loads, for reduced motion and for browsers without WebGL
function still(i) {
  const name = i < 0 ? "hero" : `ch${i}`;
  if (poster.dataset.now === name) return;
  poster.dataset.now = name;
  poster.src = `/assets/stills/${name}-wide.webp`;
  posterTall.srcset = `/assets/stills/${name}-tall.webp`;
}

// ---- scroll position, read once per frame
let vh = innerHeight;
const zone = () => {
  const y = scrollY + vh * 0.5;
  for (let i = chapters.length - 1; i >= 0; i--) {
    const el = chapters[i], top = el.offsetTop, h = el.offsetHeight;
    if (y >= top) return { s: i + Math.min(1, (y - top) / h), i };
  }
  const ct = closer.offsetTop;
  return { s: y >= ct ? -1 + (y - ct) / Math.max(1, chapters[0].offsetTop - ct) : -1 - Math.max(0, (ct - y) / vh), i: -1 };
};

let M = null, loading = null, wanted = null;
const S = { mode: "idle", run: "good", t: 0, t0: 0, ctx: "hero", line: -1, lastS: null };

function say(text) {
  if (!text) { talk.classList.remove("on"); return; }
  talk.textContent = text;
  live.textContent = text;
  talk.classList.add("on");
}

function showResult(kind) {
  if (kind === null) { result.hidden = true; return; }
  const bad = kind === "bad";
  result.classList.toggle("bad", bad);
  result.querySelector("h2").textContent = bad ? "The bad one stopped at the gate." : "You pushed one button. Five jobs got done.";
  result.querySelector(".done-list").innerHTML = (bad ? ["The form was received", "The email failed the check", "It never reached your customer list"] : ["The form was received", "The email was checked", "The customer was filed, once", "Your phone got an alert", "The customer got a reply"]).map((s) => `<li>${s}</li>`).join("");
  result.querySelector("[data-bad] .key-cap").textContent = bad ? "Send a good one" : "Send a bad one";
  result.hidden = false;
  if (stage.contains(document.activeElement) && document.activeElement !== document.body) result.focus({ preventScroll: true });
}

function setRunning(on) {
  stage.classList.toggle("running", on);
  skipBtn.hidden = !on;
}

/** Start a run from the beginning, by the clock. `where` is "hero" (the camera follows the ball) or a step number. */
async function play(run, where = "hero") {
  if (!M) {
    wanted = [run, where]; pushBtn.setAttribute("aria-busy", "true");
    say("Starting the machine..."); const r = pushBtn.getBoundingClientRect(); talk.style.transform = `translate(${Math.round(r.left)}px, ${Math.round(r.top - 64)}px)`;
    return start();
  }
  S.mode = "play"; S.run = run; S.t = 0; S.t0 = performance.now(); S.ctx = where; S.line = -1; S.playS = zone().s;
  showResult(null);
  if (where === "hero") { setRunning(true); heroTitle.classList.remove("squash"); void heroTitle.offsetWidth; heroTitle.classList.add("squash"); }
  kick();
}

function finish() {
  S.t = M.runs[S.run].end;
  if (S.ctx === "hero") { S.mode = "done"; setRunning(false); stage.classList.add("running"); showResult(S.run); say(""); }
  else { S.mode = "held"; }
  sound.rolling(0);
  kick();
}

// ---- cameras (three.js space: x right, y up, z towards you), worked out in the test page
let shots = null;
function makeShots(THREE) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  return {
    st: [
      { p: V(-1.62, 1.45, 1.7), t: V(-1.12, 0.78, 0.0), hf: 40, w: 1.42, h: 1.20 },
      { p: V(-0.62, 1.2, 1.55), t: V(-0.42, 0.66, 0.0), hf: 40, w: 1.05, h: 0.98 },
      { p: V(0.16, 1.12, 1.55), t: V(0.45, 0.55, 0.0), hf: 40, w: 1.20, h: 1.12 },
      { p: V(0.82, 1.0, 1.6), t: V(1.0, 0.42, 0.1), hf: 40, w: 1.12, h: 0.90 },
      { p: V(1.52, 0.92, 1.6), t: V(1.42, 0.32, 0.1), hf: 40, w: 1.05, h: 0.90 },
    ],
  };
}
const tall = () => innerWidth / innerHeight < 1 || innerWidth < 760;
const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

let follow = null; // per run: smoothed ball path the camera looks at
function makeFollow(run) {
  const r = M.runs[run], n = r.n, fps = 60, pts = new Float32Array(n * 3), p = new M.THREE.Vector3();
  for (let i = 0; i < n; i++) { M.ballAt(run, i / fps, p); pts.set([p.x, p.y, p.z], i * 3); }
  // smooth both ways, so the camera is never late
  const out = new Float32Array(n * 3), R = 26, w = [];
  for (let k = -R; k <= R; k++) w.push(Math.exp(-(k * k) / (2 * (R / 2.2) ** 2)));
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) {
    let a = 0, ws = 0;
    for (let k = -R; k <= R; k++) { const j = Math.min(n - 1, Math.max(0, i + k)); a += pts[j * 3 + c] * w[k + R]; ws += w[k + R]; }
    out[i * 3 + c] = a / ws;
  }
  return out;
}

const cur = { p: null, t: null, hf: 40, sx: 0, sy: 0 }, want = { p: null, t: null, hf: 40, sx: 0, sy: 0 };
const heroCopy = stage.querySelector(".hero-copy");
/** The part of the screen the text leaves free, as fractions of its width and height. */
function freeBox(panel) {
  const W = innerWidth, H = innerHeight, r = panel.getBoundingClientRect(), T = tall();
  if (!T) return { x0: Math.min(0.62, (r.right + 28) / W), x1: 1 - 44 / W, y0: 76 / H, y1: 1 - 40 / H };
  // on a phone the text sits above (the opening) or below (the result and the steps)
  const above = r.top + r.height / 2 < H / 2;
  return above ? { x0: 0.02, x1: 0.98, y0: Math.min(0.72, (r.bottom + 8) / H), y1: 0.99 } : { x0: 0.02, x1: 0.98, y0: 70 / H, y1: Math.max(0.3, (r.top - 8) / H) };
}
/** Put a thing of size w x h metres, seen along `dir`, in the middle of the free box. */
function fitInto(box, target, dir, w, h, hf, into) {
  const aspect = innerWidth / innerHeight, fw = box.x1 - box.x0, fh = box.y1 - box.y0;
  // the same limits as machine.aim(): the vertical angle stays between 16 and 64 degrees
  const vf = Math.min(64, Math.max(16, (2 * Math.atan(Math.tan((hf * Math.PI) / 360) / aspect) * 180) / Math.PI)) * Math.PI / 180;
  const hEff = 2 * Math.atan(Math.tan(vf / 2) * aspect);
  const dW = w / (fw * 2 * Math.tan(hEff / 2)), dH = h / (fh * 2 * Math.tan(vf / 2));
  const d = Math.max(dW, dH);
  into.t.copy(target); into.p.copy(dir).normalize().multiplyScalar(d).add(target); into.hf = hf;
  into.sx = box.x0 + box.x1 - 1; into.sy = 1 - (box.y0 + box.y1);
}
function heroView(into) {
  const V = M.THREE.Vector3, T = tall();
  const panel = !result.hidden ? result : heroCopy;
  if (T) fitInto(freeBox(panel), new V(0.05, 0.5, -0.1), new V(1.1, 1.1, 3.4), 3.75, 1.45, 44, into);
  else fitInto(freeBox(panel), new V(0.1, 0.47, -0.08), new V(0.12, 1.0, 3.3), 3.6, 1.35, 34, into);
}
function stationView(s, into) {
  // s runs from -1 (the "Look closer" heading) to 5; each step's shot is held around its middle
  const st = shots.st;
  const a = s - 0.5 - Math.floor(s - 0.5), i0 = Math.max(0, Math.floor(s - 0.5)), i1 = Math.min(st.length - 1, i0 + 1);
  const card = chapters[Math.min(4, Math.max(0, Math.round(s - 0.5)))].querySelector(".card");
  const box = freeBox(card), one = (sh, o) => fitInto(box, sh.t, sh.p.clone().sub(sh.t), sh.w, sh.h, sh.hf, o);
  if (s < 0.5) {
    const h = { p: new M.THREE.Vector3(), t: new M.THREE.Vector3() }, g = { p: new M.THREE.Vector3(), t: new M.THREE.Vector3() };
    heroView(h); one(st[0], g);
    const f = sm((s + 1) / 1.5);
    into.p.lerpVectors(h.p, g.p, f); into.t.lerpVectors(h.t, g.t, f); into.hf = h.hf + (g.hf - h.hf) * f; into.sx = h.sx + (g.sx - h.sx) * f; into.sy = h.sy + (g.sy - h.sy) * f;
  } else {
    const A = { p: new M.THREE.Vector3(), t: new M.THREE.Vector3() }, B = { p: new M.THREE.Vector3(), t: new M.THREE.Vector3() };
    one(st[i0], A); one(st[i1], B);
    const f = i1 !== i0 ? sm((a - 0.6) / 0.4) : 0;
    into.p.lerpVectors(A.p, B.p, f); into.t.lerpVectors(A.t, B.t, f); into.hf = A.hf + (B.hf - A.hf) * f; into.sx = A.sx + (B.sx - A.sx) * f; into.sy = A.sy + (B.sy - A.sy) * f;
  }
}
function followView(t, into) {
  const f = follow[S.run], n = M.runs[S.run].n, i = Math.min(n - 1, Math.max(0, Math.round(t * 60)));
  const tx = f[i * 3], ty = f[i * 3 + 1], tz = f[i * 3 + 2], T = tall();
  into.t.set(tx, ty, tz);
  into.p.set(tx - 0.1, ty + 0.55, tz + (T ? 2.0 : 1.55));
  into.hf = T ? 54 : 46; into.sx = 0; into.sy = T ? 0.12 : 0;
  // ease in from the hero shot, and back out to it after the last job
  const h = { p: new M.THREE.Vector3(), t: new M.THREE.Vector3() }; heroView(h);
  const end = M.marks.done, k = sm(t / 0.9) * (1 - sm((t - end - 0.1) / 1.1));
  into.p.lerpVectors(h.p, into.p, k); into.t.lerpVectors(h.t, into.t, k); into.hf = h.hf + (into.hf - h.hf) * k;
  into.sx = h.sx * (1 - k); into.sy = h.sy + (into.sy - h.sy) * k;
}

// ---- the loop: runs only while something moves
let raf = 0, last = 0, visible = true;
const kick = () => { if (!raf && M && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } };

function frame(now) {
  raf = 0;
  const ms = now - last, dt = Math.min(0.05, ms / 1000); last = now;
  if (ms > 0 && ms < 120 && !document.hidden) M.govern(ms);
  const z = zone(), inSteps = z.s > -1;
  // scrolling into the steps takes over from a push
  if (S.mode === "play" && (S.ctx === "hero" ? inSteps : Math.abs(z.s - S.playS) > 0.3)) { S.mode = "scrub"; setRunning(false); stage.classList.remove("running"); }
  if ((S.mode === "done" || S.mode === "held") && S.lastS !== null && Math.abs(z.s - S.lastS) > 0.02 && inSteps) S.mode = "scrub";
  if (S.mode === "idle" || S.mode === "scrub") {
    if (inSteps) {
      S.mode = "scrub"; showResult(null); stage.classList.remove("running");
      const i = Math.min(4, Math.max(0, z.i)), u = z.s - Math.max(0, z.i);
      S.run = "good"; S.t = z.i < 0 ? 0 : SEG[i][0] + (SEG[i][1] - SEG[i][0]) * sm((u - 0.18) / 0.62);
    } else { S.mode = "idle"; S.t = 0; S.run = "good"; }
  }
  S.lastS = z.s;
  stage.classList.toggle("steps", inSteps);
  let moving = false;
  if (S.mode === "play") {
    const prevT = S.t;
    S.t = (now - S.t0) / 1000;
    const r = M.runs[S.run];
    // sounds for everything that happened since the last frame
    if (sound.on) for (const [et, type, k] of r.ev) if (et > prevT && et <= S.t) sound.hit(type, k);
    const a = M.ballAt(S.run, S.t), b = M.ballAt(S.run, Math.max(0, S.t - 1 / 30), new M.THREE.Vector3());
    sound.rolling(a.distanceTo(b) * 30 * (Math.abs(a.y - b.y) * 30 > 1.5 ? 0 : 1));
    if (S.t >= r.end + (S.ctx === "hero" ? 1.4 : 0.6)) finish(); else moving = true;
  }
  const tt = Math.min(S.t, M.runs[S.run].end);
  M.pose(S.run, tt);

  // what the machine says
  if (S.mode === "play" || S.mode === "scrub") {
    const L = LINES[S.run]; let li = -1;
    for (let i = 0; i < L.length; i++) if (tt >= L[i][0]) li = i;
    if (S.mode === "scrub" && (z.i < 0)) li = -1;
    if (li !== S.line) {
      S.line = li; say(li >= 0 ? L[li][1] : "");
      S.anchor = li >= 0 ? M.ballAt(S.run, L[li][0] + 0.3).clone().add(new M.THREE.Vector3(0, 0.13, 0)) : null;
    }
  } else if (S.line !== -1) { S.line = -1; say(""); }

  // where the camera wants to be
  if (S.mode === "play" && S.ctx === "hero" || S.mode === "done") followView(S.mode === "done" ? M.marks.done + 2 : tt, want);
  else if (S.mode === "play" || S.mode === "held" || S.mode === "scrub") stationView(S.mode === "scrub" ? z.s : S.ctx + 0.5, want);
  else heroView(want);
  const k = 1 - Math.exp(-dt * (S.mode === "play" ? 30 : 9));
  cur.p.lerp(want.p, k); cur.t.lerp(want.t, k);
  cur.hf += (want.hf - cur.hf) * k; cur.sx += (want.sx - cur.sx) * k; cur.sy += (want.sy - cur.sy) * k;
  const settling = cur.p.distanceTo(want.p) + cur.t.distanceTo(want.t) + Math.abs(cur.hf - want.hf) * 0.01 + Math.abs(cur.sx - want.sx) + Math.abs(cur.sy - want.sy) > 0.0005;
  M.aim(cur.p, cur.t, cur.hf, cur.sx, cur.sy);
  M.draw();

  // the speech bubble sits beside the part that is working
  if (S.anchor && talk.classList.contains("on")) {
    const q = M.project(S.anchor), w = canvas.clientWidth, h = canvas.clientHeight;
    const T = tall();
    let x = (q.x * 0.5 + 0.5) * w - 26, y = (-q.y * 0.5 + 0.5) * h - talk.offsetHeight - 14;
    if (T) { x = 12; y = h - talk.offsetHeight - (S.mode === "scrub" ? h * 0.58 : 96); }
    // keep it out of the text panel
    const panel = S.mode === "scrub" ? chapters[Math.min(4, Math.max(0, z.i))].querySelector(".card") : !result.hidden ? result : null;
    const left = !T && panel ? panel.getBoundingClientRect().right + 14 : 12;
    x = Math.min(w - talk.offsetWidth - 12, Math.max(left, x)); y = Math.min(h - talk.offsetHeight - 12, Math.max(76, y));
    talk.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
  if (moving || settling) raf = requestAnimationFrame(frame);
}

// ---- loading the 3D: after the page has drawn, or at once when the visitor pushes
function canGL() {
  try { const c = document.createElement("canvas"); return !!c.getContext("webgl2"); } catch { return false; }
}
function start() {
  if (loading) return loading;
  if (reduced.matches || !canGL()) { loading = Promise.resolve(null); noMotion(); return loading; }
  loading = (async () => {
    const { createMachine } = await import("../machine/machine.js");
    const small = Math.min(screen.width, screen.height) < 700 || navigator.hardwareConcurrency <= 4;
    M = await createMachine(canvas, { base: "/assets/machine/", v: typeof MACHINE_V !== "undefined" ? MACHINE_V : "", small });
    shots = makeShots(M.THREE);
    follow = { good: makeFollow("good"), bad: makeFollow("bad") };
    cur.p = new M.THREE.Vector3(); cur.t = new M.THREE.Vector3(); want.p = new M.THREE.Vector3(); want.t = new M.THREE.Vector3();
    heroView(cur);
    M.resize(); M.aim(cur.p, cur.t, cur.hf, cur.sx, cur.sy);
    await M.warm();
    pin.classList.add("live");
    window.__machine = { M, S };
    if (wanted) { const [r, w] = wanted; wanted = null; pushBtn.removeAttribute("aria-busy"); play(r, w); }
    kick();
    return M;
  })().catch((e) => {
    console.warn("3D machine did not start:", e); noMotion(); say("");
    if (wanted) { wanted = null; closer.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth" }); }
    return null;
  });
  return loading;
}

// without the 3D the buttons still lead somewhere useful: to the steps, each with its picture
function noMotion() {
  still3d = true;
  pushBtn.removeAttribute("role"); // it is a plain link to the steps now
  pushBtn.removeAttribute("aria-busy");
  for (const b of stage.querySelectorAll("[data-bad]")) b.hidden = true;
  soundBtn.hidden = true;
}
// until the 3D is up (and for good without it), the picture behind the steps follows the step on screen
{
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting && !M) still(e.target.dataset.ch === undefined ? -1 : +e.target.dataset.ch); }, { rootMargin: "-45% 0px -45% 0px" });
  chapters.forEach((c) => io.observe(c));
  io.observe(stage.querySelector(".hero"));
}

let still3d = false; // set when the 3D cannot run: the push button then leads to the steps instead
// without JavaScript the push button is a link to the steps; with it, it starts the run
pushBtn.setAttribute("role", "button");
pushBtn.addEventListener("click", (e) => { if (!still3d) { e.preventDefault(); play("good", "hero"); } });
skipBtn.addEventListener("click", () => { if (S.mode === "play") { S.t0 = performance.now() - (M.runs[S.run].end + 1.5) * 1000; kick(); } });
for (const b of stage.querySelectorAll("[data-bad]")) b.addEventListener("click", () => {
  const ch = b.closest(".chapter");
  const run = result.contains(b) && result.classList.contains("bad") ? "good" : "bad";
  play(run, ch ? +ch.dataset.ch : "hero");
});
pin.querySelector("[data-again]").addEventListener("click", () => play("good", "hero"));
let soundOn = false; // off on every visit, until the visitor turns it on
const setSound = (v) => { soundOn = v; soundBtn.setAttribute("aria-pressed", String(v)); soundBtn.textContent = v ? "Sound on" : "Sound off"; };
soundBtn.addEventListener("click", () => { setSound(!soundOn); sound.enable(soundOn); });

addEventListener("scroll", () => { if (M) kick(); else if (scrollY > 40) start(); }, { passive: true });
addEventListener("resize", () => { vh = innerHeight; if (M) { M.resize(); kick(); } });
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(stage);
reduced.addEventListener?.("change", () => location.reload());

// start fetching the 3D once the first picture is up and the browser is idle
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
if (document.readyState === "complete") idle(() => start()); else addEventListener("load", () => idle(() => start()), { once: true });
