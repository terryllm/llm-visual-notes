# Working on llm-visual-notes

Interactive, bilingual (zh/en) visual notes that grow with the owner's LLM study (深维 LLM course, chapter by chapter). Lessons 01–13 cover course chapters 1.3.1–1.4.5.

## Lessons learned from the owner's review (2026-12-11, lessons 02–05)
These came up again and again while the owner studied; apply them to every step.
1. **Introduce before use.** Never show a symbol, term or quantity (q, k, std, √d, "1/16") before the step that says what it is. Each step's first line says what it is and what it is for (training, inference or both).
2. **Say the subject of every chart.** State who is doing what, what is being compared, what each line/bar is, what each axis is, and what every reference line means. Give the proper name of a statistic (e.g. 标准差 / standard deviation) and how it is computed.
3. **Whole table first, then one row.** Show the full matrix (e.g. 4×4, 4×8) with the selected row highlighted and others dimmed, then break down that one row/cell. Batch view + single view, never only one.
4. **Draw comparisons as comparisons.** Two numbers to compare become paired bars, side-by-side panels or a before/after, not two numbers in a card.
5. **Show the computation for abstract numbers.** A summary number (std, average, ratio) comes with a worked example built from the live numbers on the page, plus a note on why a small example differs from the full result.
6. **Interactive cascades.** When a quantity depends on a setting (dimension d, temperature, layer), add a selector; everything below updates, and a global view marks the current setting.
7. **Conventional diagrams.** Structure diagrams follow the standard layout (main path in compute order; residual as a bypass arc); parts are clickable to show their role.
8. **Link lessons both ways.** When a step relies on or explains something in another lesson, link to the exact step (`../NN-slug/#step-N`) and add the reverse link there.
9. **Say how deep to go.** When a step mentions something covered later, say where (细讲在第 NN 课) so the reader can park it.
10. **Check claims.** Explanations of model behaviour must match current research (e.g. 9.11 vs 9.9 is not caused by token count); cite in the footer.
11. **Progressive reveal.** The stepper shows only the title + condition first; body chunks are revealed one by one (Continue / Space / →). Write bodies as a sequence of chunks in teaching order: caption (`p.muted`, numbered ①②… or ending in a colon) + its figure/table, then the next. A closing remark is its own `p.muted`. Use `data-join="next"` / `data-beat="new"` to override grouping.

## Rules
- Never commit course material: no handout text, no figures, no course source code, no course corpora. Course code carries `lpf2-...` watermark comments tied to the owner's account.
- Numbers must come from real runs: either recorded runs of the course code (`*.trace.json`, `outputs/*.json` in the owner's local folder `~/Desktop/llm & agent study/<chapter>/`) or live in-page computation from formulas. Small numeric examples may be adapted. Always credit the source in the page footer (`credit` in the spec).
- Design (from the owner's ai-eval-visuals skill): step title = the takeaway (computed from the data when dynamic); subtitle = data and conditions; one focal colour (blue `focus`), grey context, orange `warn` only for risk / negatives / "bad" options; dashed reference lines (uniform, training length, memory limit); bars start at zero; heatmaps show the number too; no rainbow palettes; at most ~4 chunks per step.
- One lesson = `src/NN-slug.json` (title, lead, takeaways, credit, chapter, prev/next) + `src/NN-slug.js` (steps) [+ `src/NN-slug.data.json`, exposed as `D`]. Generate with `python3 tools/mk.py NN-slug`; commit both src and the generated `lessons/NN-slug/index.html`. No CDN, no runtime build.
- Shared helpers in `assets/lesson.js`: `stepper`, `tbl`, `bars`, `lineChart`, `softmax`, `num`, `big`, `esc`. Bilingual strings use `t(zh, en)`; steps re-render on language change.
- Test every step in zh and en with a headless browser (no page errors) before pushing.
- When adding a lesson, update the cards in `index.html`, both tables in `README.md`, and prev/next links.
- Site: GitHub Pages is off at the owner's request; the owner reads a private claude.ai artifact copy (links rewritten to explicit index.html).
