# Working on llm-visual-notes

Interactive, bilingual (zh/en) visual notes that grow with the owner's LLM study (深维 LLM course, chapter by chapter).

## Rules
- Never commit course material: no handout text, no figures, no course source code, no course corpora. Course code carries `lpf2-...` watermark comments tied to the owner's account.
- Small numeric examples from the course may be adapted, with a credit line in the page footer.
- Numbers shown must come from real runs. Put the script that regenerates them in `scripts/`.
- One lesson = one folder `lessons/NN-slug/index.html`: static HTML + vanilla JS, shared `assets/style.css` and `assets/common.js`. No build step, no CDN dependencies.
- Bilingual: markup uses `<span class="zh">…</span><span class="en">…</span>`; JS strings use `t(zh, en)` and re-render on the `langchange` event.
- Prefer stepper interactions (step buttons + Back/Next) that show every intermediate number.
- When adding a lesson, update the cards in `index.html` and both tables in `README.md`.
- Site: https://terryllm.github.io/llm-visual-notes/ (GitHub Pages from `main` / root).
