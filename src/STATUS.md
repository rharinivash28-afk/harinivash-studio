# harinivash.studio, "One push" redesign: status

Branch `machine`, worktree `D:\.cache\studio-machine`. Nothing here is live until it is merged to `main`
(Cloudflare Pages deploys `main` from the repository root, with no build step there).

## How it fits together
- `src/build.mjs` writes every page into the repository root: `node src/build.mjs` (run `npm install` in `src/` first).
- `src/layout.mjs` is the head, header, footer and keys; `src/pages/*.mjs` are the pages; `src/content/` holds the blog
  posts, the privacy text and Anybody's letter widths (for the headlines whose lines all reach the same width).
- `src/js/` page scripts, `src/machine/` the 3D machine (three.js), `src/css/site.css` all styles.
- The machine's files (`assets/machine/`) come from `D:\.cache\studio-3d`: `machine.py` (model), `track.py` (the run),
  `bake.py` + `lm.py` (light, export), run as `bash full.sh 128 2048` (about 16 minutes). The build copies them in.
- Pictures: `D:\.cache\studio-dev` has `images.py` (blog covers, share images, icon), `shots.py` (live project
  screenshots), `stills.py` (machine stills, needs the local server: `python serve.py D:/.cache/studio-machine 8766`).

## Done
- Model, run, bake, browser player, camera that fits the machine beside the text at any screen size.
- Home: push run with speech, result card, bad ball, five scroll steps with the real n8n workflow lit, calculator
  (sends the estimate to Cal.com notes), live sites, prices, FAQ, sound (off by default).
- Work (three real workflows you can run on made-up data), Pricing (model kits), How I work (track), Stack (search),
  About, Contact (FormSubmit, same as before), Privacy, 404, Blog + 5 posts (text unchanged), How this site was made.
- Invented claims removed: hours saved, founder counts, client cards, "clients across IN/US/EU", "Most popular".

## Live
- 2026-12-22: QA done (16 widths, phones, reduced motion, JavaScript off, keyboard, contact form with blocked requests,
  frame rate 60 fps on this laptop), preview checked, then `main` fast-forwarded to `machine` with the owner's yes.
  To undo: `git revert` the three commits after `bbae5dd` on `main`.
- Still open: a real Android phone check; the simulated slow phone gave 1.7 to 3.3 s to main content (noisy runs).

## Needs the owner
- A daylight photo for About (the page works without one).
- Cloudflare AI Crawl Control: allow OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Applebot (they get 403 today).
- A real client quote, when there is one.
