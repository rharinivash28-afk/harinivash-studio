// The machine on the home page: the baked model, the live sun and its shadows, and the run played back from the
// precomputed timeline. Nothing here decides *when* things happen; home.js asks for a time and a camera, then draws.
import * as THREE from "three";
import { fetchModel, decodePart, decodeRun } from "./data.js";

// The yellow paint is mixed so that, under the baked light (which comes out orange from bouncing between yellow
// surfaces), the backdrop shows exactly the page's #F2B705 at the default exposure.
const COL = { paint: "#E8BF08", cove: "#E8BF08", ink: "#16140f", white: "#f6f3ec", black: "#22201c", blue: "#1D4E89", red: "#D62828", card: "#f6f3ec", paper: "#fbf9f4" };
const ROUGH = { paint: 0.42, cove: 1, ink: 0.5, white: 0.6, black: 0.35, blue: 0.38, red: 0.25, card: 0.6, paper: 0.7 };
const DEG = Math.PI / 180;
export const PAGE = "#F2B705";

// The baked light is stored as its square root: square it back, and keep the sky's diffuse light out of parts that already carry it.
const MAPS = THREE.ShaderChunk.lights_fragment_maps
  .replace("lightMapTexel.rgb * lightMapIntensity", "lightMapTexel.rgb * lightMapTexel.rgb * lightMapIntensity")
  .replace("iblIrradiance += getIBLIrradiance( geometryNormal );", "");

/** The surroundings the moving parts see: warm sky above, the yellow sweep behind and below. Linear light, 64 x 32. */
function environment(renderer) {
  const W = 64, H = 32, d = new Float32Array(W * H * 4);
  const sky = [0.62, 0.6, 0.575], wall = [0.74, 0.39, 0.0015], floor = [1.2, 0.64, 0.0024];
  const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let j = 0; j < H; j++) {
    const y = Math.sin(((j + 0.5) / H - 0.5) * Math.PI);
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W) * 2 * Math.PI, z = -Math.cos(ph) * Math.sqrt(1 - y * y);
      const hor = mix(sky, wall, sm(0.2, -0.6, z));
      const c = y > 0 ? mix(hor, sky, sm(0.05, 0.6, y)) : mix(hor, floor, sm(0, -0.45, y));
      d.set([c[0], c[1], c[2], 1], (j * W + i) * 4);
    }
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromEquirectangular(t);
  pm.dispose();
  t.dispose();
  return rt.texture;
}

/** The customer's card: blank until the press stamps it. */
function cardTexture(printed) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 348;
  const g = c.getContext("2d");
  g.fillStyle = "#f6f3ec";
  g.fillRect(0, 0, 512, 348);
  if (printed) {
    g.fillStyle = "#1D4E89";
    g.font = "700 52px Anybody, system-ui, sans-serif";
    g.fillText("Priya N.", 36, 92);
    g.font = "500 30px 'Atkinson Hyperlegible Next', system-ui, sans-serif";
    g.fillText("Cake order, 40 people", 36, 150);
    g.fillText("Saturday 14th", 36, 194);
    g.fillRect(36, 236, 440, 4);
    g.font = "700 26px 'Atkinson Hyperlegible Next', system-ui, sans-serif";
    g.fillText("NEW CUSTOMER", 36, 292);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The reply that comes out of the printer, top of the page first. */
function paperTexture() {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 640;
  const g = c.getContext("2d");
  g.fillStyle = "#fbf9f4";
  g.fillRect(0, 0, 384, 640);
  g.fillStyle = "#16140f";
  g.font = "700 34px 'Atkinson Hyperlegible Next', system-ui, sans-serif";
  g.fillText("Hi Priya,", 28, 64);
  g.font = "400 25px 'Atkinson Hyperlegible Next', system-ui, sans-serif";
  ["Thanks for asking about", "a cake for Saturday.", "", "We have your details,", "and I'll call you", "before 6 pm today.", "", "Meena", "Meena's Bakes"].forEach((s, i) => g.fillText(s, 28, 128 + i * 40));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function loadTexture(url) {
  return new Promise((ok, no) => new THREE.TextureLoader().load(url, ok, undefined, () => no(new Error(`${url} did not load`))));
}

export async function createMachine(canvas, opts = {}) {
  const base = opts.base || "/assets/machine/", v = opts.v ? `?v=${opts.v}` : "", small = !!opts.small;
  const [{ man, buf }, lmTex, lm] = await Promise.all([
    fetchModel(base, v),
    loadTexture(`${base}${small ? "lm-s" : "lm"}.webp${v}`),
    fetch(`${base}lm.json${v}`).then((r) => r.json()),
  ]);
  lmTex.channel = 1;
  lmTex.anisotropy = 4;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(new THREE.Color(PAGE), 1);
  renderer.toneMapping = THREE.LinearToneMapping;
  renderer.toneMappingExposure = opts.exposure ?? 0.765;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  scene.environment = environment(renderer);

  const sunDir = new THREE.Vector3().fromArray(man.sun).normalize();
  const sun = new THREE.DirectionalLight(new THREE.Color(1, 0.965, 0.91), 2.9);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.004;
  sun.shadow.radius = 2;
  scene.add(sun, sun.target);

  const pc = new THREE.Color().setStyle(PAGE, THREE.NoColorSpace), uPage = { value: new THREE.Vector3(pc.r, pc.g, pc.b) }; // as the screen shows it (sRGB), since it is mixed in after the conversion
  const mats = new Map();
  function material(name, kind, part) {
    const key = `${name}:${kind}:${part === "cove" ? "cove" : ""}`;
    if (mats.has(key)) return mats.get(key);
    const m = new THREE.MeshStandardMaterial({ color: COL[name], roughness: ROUGH[name], metalness: 0 });
    if (kind === "lm") {
      m.lightMap = lmTex;
      m.lightMapIntensity = Math.PI * lm.scale;
    }
    m.onBeforeCompile = (sh) => {
      if (kind === "vc") {
        sh.uniforms.uVc = { value: Math.PI * man.mx };
        sh.vertexShader = "attribute vec3 lmc;\nvarying vec3 vLmc;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvLmc = lmc;");
        sh.fragmentShader = "varying vec3 vLmc;\nuniform float uVc;\n" + sh.fragmentShader.replace("#include <lights_fragment_maps>", "#if defined( RE_IndirectDiffuse )\nirradiance += vLmc * vLmc * uVc;\n#endif\n" + MAPS);
      } else if (kind === "lm") {
        sh.fragmentShader = sh.fragmentShader.replace("#include <lights_fragment_maps>", MAPS);
      }
      if (name === "cove") {
        // the sweep fades into the page colour before its edges, so the canvas has no border
        sh.uniforms.uPage = uPage;
        sh.vertexShader = "varying vec3 vWp;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <aomap_fragment>", "reflectedLight.directSpecular = vec3(0.0);\nreflectedLight.indirectSpecular = vec3(0.0);\n#include <aomap_fragment>");
        sh.fragmentShader = "varying vec3 vWp;\nuniform vec3 uPage;\n" + sh.fragmentShader.replace(
          "#include <dithering_fragment>",
          "float fk = max(max(smoothstep(2.1, 3.3, abs(vWp.x - 0.05)), smoothstep(1.25, 2.05, vWp.y)), smoothstep(0.9, 1.7, vWp.z));\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uPage, fk);\n#include <dithering_fragment>",
        );
      }
    };
    if (name === "cove") m.envMapIntensity = 0; // matte paper: no sky in it
    m.customProgramCacheKey = () => key;
    m.dithering = true;
    mats.set(key, m);
    return m;
  }

  const cardBlank = cardTexture(false), cardPrinted = cardTexture(true);
  const parts = {};
  const statics = new THREE.Box3();
  for (const e of man.parts) {
    const a = decodePart(e, buf);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(a.pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(a.nor, 3, true));
    if (a.uv) g.setAttribute(e.k === "lm" ? "uv1" : "uv", new THREE.BufferAttribute(a.uv, 2, true));
    if (a.lmc) g.setAttribute("lmc", new THREE.BufferAttribute(a.lmc, 3, true));
    g.setIndex(new THREE.BufferAttribute(a.idx, 1));
    g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, material(e.m, e.k, e.m));
    mesh.name = e.n;
    mesh.receiveShadow = true;
    mesh.castShadow = e.m !== "cove";
    if (e.p) {
      mesh.position.fromArray(e.p);
      mesh.userData.home = mesh.position.clone();
      if (e.h) {
        mesh.rotation.order = "YZX";
        mesh.rotation.y = e.h;
      }
    }
    if (e.n === "card") mesh.material = new THREE.MeshStandardMaterial({ color: "#ffffff", map: cardBlank, roughness: 0.6, side: THREE.DoubleSide });
    if (e.m !== "cove" && !e.p && e.n !== "ball") { g.computeBoundingBox(); statics.union(g.boundingBox); }
    if (e.p || e.n === "ball") parts[e.n] = mesh;
    mesh.matrixAutoUpdate = !!(e.p || e.n === "ball");
    if (!mesh.matrixAutoUpdate) mesh.updateMatrix();
    scene.add(mesh);
  }

  // the sun's shadow box hugs the machine, seen from the sun
  const centre = statics.getCenter(new THREE.Vector3());
  sun.target.position.copy(centre);
  sun.position.copy(centre).addScaledVector(sunDir, 6);
  sun.updateMatrixWorld();
  sun.target.updateMatrixWorld();
  {
    const view = new THREE.Matrix4().lookAt(sun.position, centre, new THREE.Vector3(0, 1, 0)).invert().multiply(new THREE.Matrix4().makeTranslation(-sun.position.x, -sun.position.y, -sun.position.z));
    const box = new THREE.Box3(), p = new THREE.Vector3(), grow = statics.clone().expandByScalar(0.15);
    for (let i = 0; i < 8; i++) box.expandByPoint(p.set(i & 1 ? grow.max.x : grow.min.x, i & 2 ? grow.max.y : grow.min.y, i & 4 ? grow.max.z : grow.min.z).applyMatrix4(view));
    const c = sun.shadow.camera;
    c.left = box.min.x; c.right = box.max.x; c.bottom = box.min.y; c.top = box.max.y; c.near = 0.5; c.far = 14;
    c.updateProjectionMatrix();
  }

  // the reply, a strip of paper that grows out of the printer's slot and curls towards you
  const P = parts;
  const slot = new THREE.Vector3(man.info.printer[0], 0.3225, -0.022);
  const SEG = 28, PW = 0.19, PL = 0.34;
  const paperGeo = new THREE.BufferGeometry();
  const ppos = new Float32Array((SEG + 1) * 6), puv = new Float32Array((SEG + 1) * 4), pidx = [];
  for (let i = 0; i < SEG; i++) { const a = i * 2; pidx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  paperGeo.setAttribute("position", new THREE.BufferAttribute(ppos, 3));
  paperGeo.setAttribute("uv", new THREE.BufferAttribute(puv, 2));
  paperGeo.setIndex(pidx);
  const paper = new THREE.Mesh(paperGeo, new THREE.MeshStandardMaterial({ color: "#ffffff", map: paperTexture(), roughness: 0.7, side: THREE.DoubleSide }));
  paper.castShadow = true;
  paper.receiveShadow = true;
  paper.frustumCulled = false;
  scene.add(paper);
  function setPaper(k) {
    const L = Math.max(0.0005, PL * k), s0 = 0.14, r = 0.22;
    for (let i = 0; i <= SEG; i++) {
      const s = (L * i) / SEG; // distance from the slot: straight up, then the top flops gently towards you
      let y = s, z = 0;
      if (s > s0) { const th = (s - s0) / r; y = s0 + r * Math.sin(th); z = r * (1 - Math.cos(th)); }
      for (let side = 0; side < 2; side++) {
        const j = (i * 2 + side) * 3;
        ppos[j] = slot.x + (side ? PW / 2 : -PW / 2);
        ppos[j + 1] = slot.y + y;
        ppos[j + 2] = slot.z + z;
        puv[(i * 2 + side) * 2] = side;
        puv[(i * 2 + side) * 2 + 1] = 1 - (L - s) / PL; // the free end shows the top of the page
      }
    }
    paperGeo.attributes.position.needsUpdate = true;
    paperGeo.attributes.uv.needsUpdate = true;
    paperGeo.computeVertexNormals();
    paper.visible = k > 0.002;
  }

  // ---- the run
  const run = decodeRun(man.run, buf);
  const C = run.C, I = run.index, fps = man.run.fps;
  const runs = { good: { data: run.good, n: man.run.n, end: man.run.end, ev: man.run.ev }, bad: { data: run.bad, n: man.run.nb, end: man.run.badEnd, ev: man.run.evb } };
  const row = new Float32Array(C);
  const sample = (which, t) => {
    const r = runs[which], f = Math.min(r.n - 1, Math.max(0, t * fps)), i = Math.floor(f), j = Math.min(r.n - 1, i + 1), k = f - i;
    for (let c = 0; c < C; c++) row[c] = r.data[i * C + c] * (1 - k) + r.data[j * C + c] * k;
    return row;
  };
  const qdir = P.q0 ? P.q0.userData.home.clone().sub(P.q1.userData.home).normalize() : null;
  const BR = 0.0325;
  function pose(which, t) {
    const c = sample(which, t), g = (n) => c[I[n]];
    P.ball.position.set(g("x"), g("z"), -g("y"));
    P.ball.quaternion.set(g("qx"), g("qz"), -g("qy"), g("qw")).normalize();
    P.btn.position.y = P.btn.userData.home.y - 0.028 * g("btn");
    P.latch.rotation.z = 18 * DEG * g("latch");
    const q = g("queue");
    for (const n of ["q0", "q1", "q2"]) { P[n].position.copy(P[n].userData.home).addScaledVector(qdir, 0.0655 * q); P[n].rotation.z = (-0.0655 * q) / BR; }
    P.needle.rotation.z = -48 * DEG * g("needle");
    P.arm.rotation.z = 80 * DEG * g("arm");
    P.trap.rotation.z = -75 * DEG * g("trap");
    P.lever.rotation.z = -g("lever");
    P.ram.position.y = P.ram.userData.home.y - 0.156 * g("ram");
    const cd = g("card");
    P.card.position.x = P.card.userData.home.x + 0.238 * Math.min(1, cd);
    P.card.rotation.x = 74 * DEG * Math.max(0, cd - 1);
    P.card.material.map = g("ink") > 0.5 ? cardPrinted : cardBlank;
    for (let i = 0; i < 7; i++) P[`d${i}`].rotation.z = -g(`d${i}`);
    P.ham.rotation.z = -g("ham");
    P.bell.rotation.z = -g("bell");
    P.wheel.rotation.z = g("wheel");
    const pp = g("paper");
    P.roller.rotation.x = -pp * 14;
    setPaper(pp);
    renderer.shadowMap.needsUpdate = true;
    return c;
  }
  /** Where the ball is at time t, in the page's 3D space. */
  const ballAt = (which, t, out = new THREE.Vector3()) => { const c = sample(which, t); return out.set(c[I.x], c[I.z], -c[I.y]); };

  // ---- camera
  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
  const view = { p: new THREE.Vector3(), t: new THREE.Vector3(), hf: 30, sx: 0, sy: 0 };
  function aim(p, t, hf, sx = 0, sy = 0) {
    view.p.copy(p); view.t.copy(t); view.hf = hf; view.sx = sx; view.sy = sy;
    const aspect = cam.aspect, vf = 2 * Math.atan(Math.tan((hf * DEG) / 2) / aspect) / DEG;
    cam.fov = Math.min(64, Math.max(16, vf));
    cam.position.copy(p);
    cam.lookAt(t);
    cam.updateProjectionMatrix();
    // shift the picture without turning the camera, so the machine can sit beside the words
    cam.projectionMatrix.elements[8] -= sx;
    cam.projectionMatrix.elements[9] -= sy;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }

  // ---- size, drawing and the frame-time governor
  const maxDpr = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 2), minDpr = Math.min(1, maxDpr);
  let dpr = maxDpr;
  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    aim(view.p, view.t, view.hf, view.sx, view.sy);
  }
  let slow = 0, fast = 0;
  function govern(ms) {
    if (ms > 24) { slow += ms; fast = 0; } else if (ms < 18.5) { fast += ms; slow = Math.max(0, slow - ms * 0.5); }
    if (slow > 600 && dpr > minDpr) { slow = 0; dpr = Math.max(minDpr, dpr - 0.25); resize(); }
    else if (fast > 5000 && dpr < maxDpr) { fast = 0; dpr = Math.min(maxDpr, dpr + 0.125); resize(); }
  }
  const draw = () => renderer.render(scene, cam);

  /** Get every shader and picture onto the graphics card before the first visible frame, so nothing stalls later. */
  async function warm() {
    pose("good", 0);
    await renderer.compileAsync(scene, cam);
    for (const t of [cardPrinted, cardBlank]) { P.card.material.map = t; draw(); }
    setPaper(0.5); draw(); setPaper(0);
    pose("good", 0);
    draw();
  }

  const project = (p, out = new THREE.Vector3()) => out.copy(p).project(cam);

  return { renderer, scene, cam, man, runs, marks: man.run.marks, info: man.info, parts: P, pose, ballAt, aim, view, resize, draw, warm, govern, project, THREE };
}
