# Working on llm-visual-notes

Interactive, bilingual (zh/en) visual notes that grow with the owner's LLM study (深维 LLM course, chapter by chapter). Lessons 01–13 cover course chapters 1.3.1–1.4.5.

## Rules
- Never commit course material: no handout text, no figures, no course source code, no course corpora. Course code carries `lpf2-...` watermark comments tied to the owner's account.
- Numbers must come from real runs: either recorded runs of the course code (`*.trace.json`, `outputs/*.json` in the owner's local folder `~/Desktop/llm & agent study/<chapter>/`) or live in-page computation from formulas. Small numeric examples may be adapted. Always credit the source in the page footer (`credit` in the spec).
- Design (from the owner's ai-eval-visuals skill): step title = the takeaway (computed from the data when dynamic); subtitle = data and conditions; one focal colour (blue `focus`), grey context, orange `warn` only for risk / negatives / "bad" options; dashed reference lines (uniform, training length, memory limit); bars start at zero; heatmaps show the number too; no rainbow palettes; at most ~4 chunks per step.
- One lesson = `src/NN-slug.json` (title, lead, takeaways, credit, chapter, prev/next) + `src/NN-slug.js` (steps) [+ `src/NN-slug.data.json`, exposed as `D`]. Generate with `python3 tools/mk.py NN-slug`; commit both src and the generated `lessons/NN-slug/index.html`. No CDN, no runtime build.
- Shared helpers in `assets/lesson.js`: `stepper`, `tbl`, `bars`, `lineChart`, `softmax`, `num`, `big`, `esc`. Bilingual strings use `t(zh, en)`; steps re-render on language change.
- Test every step in zh and en with a headless browser (no page errors) before pushing.
- When adding a lesson, update the cards in `index.html`, both tables in `README.md`, and prev/next links.
- Site: https://terryllm.github.io/llm-visual-notes/ (GitHub Pages from `main` / root).
