import { fit, bookKey } from "../layout.mjs";

const kb = (n) => `${Math.round(n / 1024)} KB`;

export default {
  path: "/built",
  file: "built.html",
  title: "How this site was made | Harinivash Studio",
  description: "The parts behind the machine on the home page: a Blender model written in Python, a precomputed run, baked light, three.js, and the real file sizes.",
  body: (ctx) => {
    const m = ctx.man, movers = m.parts.filter((e) => e.p || e.n === "ball").length, tris = m.parts.reduce((a, e) => a + e.i / 3, 0);
    const three = Object.values(ctx.js).filter((j) => j.entry.endsWith("machine/machine.js")).reduce((a, j) => a + j.gz, 0);
    const pageJs = Object.values(ctx.js).filter((j) => j.entry.endsWith("js/site.js") || j.entry.endsWith("js/home.js")).reduce((a, j) => a + j.gz, 0);
    const css = Object.values(ctx.js).filter((j) => j.entry.endsWith(".css")).reduce((a, j) => a + j.gz, 0);
    const fonts = Object.entries(ctx.machine).filter(([k]) => /^font:(anybody|atkinson)/.test(k)).reduce((a, [, v]) => a + v, 0);
    const model = ctx.machine["m.bin.gz"], light = ctx.machine["lm.webp"], lightS = ctx.machine["lm-s.webp"];
    const run = m.run, secs = run.end.toFixed(1), frames = run.n;
    const total = three + model + light;
    return `
<section class="opener wrap">
  ${fit(["How this page", "was made."], { narrow: 80 })}
  <p class="lead">The machine on the home page is a real 3D model that runs in your browser. Here are its parts, with the sizes measured when the site was built.</p>
</section>
<section class="wrap nums" aria-label="Measured sizes">
  <div class="card"><b>${tris.toLocaleString("en")}</b>triangles in the machine</div>
  <div class="card"><b>${movers}</b>moving parts, counting the ball</div>
  <div class="card"><b>${secs} s</b>one run, stored as ${frames} moments</div>
  <div class="card"><b>${kb(total)}</b>for all the 3D, downloaded after the page is up</div>
</section>
<section class="wrap two" style="margin-top:22px" aria-label="The parts">
  <div class="stack-gap">
    <div class="card"><h3>A model written as code</h3><p>Nothing was drawn by hand. A Python script builds the machine in Blender 4.5: every rail, post, lever and domino is a line of code, so changing the track means changing a number and building it again.</p></div>
    <div class="card"><h3>A run worked out in advance</h3><p>The ball's path, the funnel, the trapdoor, the lever, the press and the dominoes were calculated once and saved as a timeline, sixty moments a second. Your browser plays that timeline back. Pushing the button plays it by the clock, scrolling plays it by position, so both always show the same run. The good run and the bad one are stored side by side.</p></div>
    <div class="card"><h3>Light calculated once, sun drawn live</h3><p>The soft light from the sky, and the light bouncing between yellow surfaces, were calculated in Blender's Cycles renderer and saved in one picture (${kb(light)}, or ${kb(lightS)} on phones). The sun and its shadows are drawn live, so the moving parts cast shadows as they move.</p></div>
  </div>
  <div class="stack-gap">
    <div class="card"><h3>The page itself</h3><p>Plain HTML, CSS and JavaScript, put together by a small build script. <a href="https://threejs.org" target="_blank" rel="noopener">three.js</a> draws the machine. The page shows text and a picture first and starts the 3D after; with reduced motion turned on, or without WebGL, you get pictures of each step instead.</p></div>
    <div class="card"><h3>Type</h3><p>Headlines are set in Anybody. Each line of a headline gets its own setting on the font's width axis, so every line runs to the same width. Text is set in Atkinson Hyperlegible Next, made to be easy to read. Both are free under the SIL Open Font License.</p></div>
    <div class="card"><h3>What you download</h3>
      <dl class="facts">
        <dt>Styles</dt><dd>${kb(css)} zipped</dd>
        <dt>Page scripts</dt><dd>${kb(pageJs)} zipped</dd>
        <dt>Fonts</dt><dd>${kb(fonts)}</dd>
        <dt>three.js and the machine</dt><dd>${kb(three)} zipped, home page only</dd>
        <dt>Model and run</dt><dd>${kb(model)}</dd>
        <dt>Light picture</dt><dd>${kb(light)}</dd>
      </dl>
    </div>
    <div class="card"><h3>What it copies</h3><p>The five stations follow a real n8n workflow I built: a website form, an email check, Google Sheets and Notion, a Telegram alert and a Gmail reply. You can <a href="/work">run it on the Work page</a>.</p></div>
  </div>
</section>
<section class="sect" aria-labelledby="b-last">
  <div class="wrap">
    <h2 id="b-last">Want a page that does something?</h2>
    <p class="lead">Websites start at $399. Tell me what yours should do.</p>
    <div class="keys">${bookKey("Book a 15-minute call", { red: true })}</div>
  </div>
</section>`;
  },
};
