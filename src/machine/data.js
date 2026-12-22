// Reads the packed machine (bake.py in D:\.cache\studio-3d): one JSON file that describes the parts, and one
// gzip file with their shapes and the precomputed run. The packing stores each column as the difference from the
// row before, so the numbers stay small and zip well.

const unzz = (z) => (z >>> 1) ^ -(z & 1);

export async function fetchModel(base, v = "") {
  const [man, raw] = await Promise.all([
    fetch(`${base}m.json${v}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`m.json ${r.status}`)))),
    fetch(`${base}m.bin.gz${v}`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`m.bin.gz ${r.status}`)))),
  ]);
  let buf = new Uint8Array(raw);
  // some servers unzip it on the way; only unzip it here if it is still zipped
  if (buf[0] === 0x1f && buf[1] === 0x8b) buf = new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  if (buf.length !== man.size) throw new Error("machine file is cut short");
  return { man, buf };
}

/** One part's arrays: positions, normals, light-map or card coordinates, baked light per corner, and the triangle list. */
export function decodePart(e, b) {
  const n = e.v, ni = e.i;
  let o = e.o;
  const pos = new Float32Array(n * 3);
  for (let c = 0; c < 3; c++) {
    const L = o + c * n, H = o + 3 * n + c * n, lo = e.lo[c], k = e.ex[c] / 65535;
    for (let i = 0, a = 0; i < n; i++) {
      a = (a + unzz(b[L + i] | (b[H + i] << 8))) & 0xffff;
      pos[i * 3 + c] = lo + a * k;
    }
  }
  o += 6 * n;
  // normals: folded onto an octahedron, 8 bits per axis
  const nor = new Int8Array(n * 3);
  for (let i = 0, x = 0, y = 0; i < n; i++) {
    x = ((x + unzz(b[o + i])) << 24) >> 24;
    y = ((y + unzz(b[o + n + i])) << 24) >> 24;
    let X = x / 127, Y = y / 127;
    const Z = 1 - Math.abs(X) - Math.abs(Y);
    if (Z < 0) {
      const t = X;
      X = (1 - Math.abs(Y)) * (X >= 0 ? 1 : -1);
      Y = (1 - Math.abs(t)) * (Y >= 0 ? 1 : -1);
    }
    const s = 127 / Math.hypot(X, Y, Z);
    nor[i * 3] = Math.round(X * s);
    nor[i * 3 + 1] = Math.round(Y * s);
    nor[i * 3 + 2] = Math.round(Z * s);
  }
  o += 2 * n;
  let uv = null, lmc = null;
  if (e.k === "lm" || e.k === "uv") {
    uv = new Uint16Array(n * 2);
    for (let c = 0; c < 2; c++) {
      const L = o + c * n, H = o + 2 * n + c * n;
      for (let i = 0, a = 0; i < n; i++) {
        a = (a + unzz(b[L + i] | (b[H + i] << 8))) & 0xffff;
        uv[i * 2 + c] = a;
      }
    }
    o += 4 * n;
  }
  if (e.k === "vc") {
    lmc = new Uint8Array(n * 3);
    for (let c = 0; c < 3; c++) for (let i = 0, a = 0; i < n; i++) { a = (a + unzz(b[o + c * n + i])) & 255; lmc[i * 3 + c] = a; }
    o += 3 * n;
  }
  const idx = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  for (let j = 0, hw = 0; j < ni; j++) {
    const d = b[o + j] | (b[o + ni + j] << 8) | (e.b === 3 ? b[o + 2 * ni + j] << 16 : 0);
    idx[j] = hw - d;
    if (d === 0) hw++;
  }
  return { pos, nor, uv, lmc, idx };
}

/** The run: every channel at 60 samples a second, the good ball first and then the bad one. */
export function decodeRun(run, b) {
  const C = run.ch.length;
  let o = run.o;
  const one = (n) => {
    const out = new Float32Array(n * C), tot = n * C;
    for (let c = 0; c < C; c++) {
      const lo = run.lo[c], k = run.ex[c] / 65535;
      for (let i = 0, a = 0; i < n; i++) {
        const q = c * n + i;
        a = (a + (b[o + q] | (b[o + tot + q] << 8))) & 0xffff;
        out[i * C + c] = lo + a * k;
      }
    }
    o += 2 * tot;
    return out;
  };
  const good = one(run.n), bad = one(run.nb);
  return { C, good, bad, index: Object.fromEntries(run.ch.map((name, i) => [name, i])) };
}
