# LLM Visual Notes

Read `CLAUDE.md` for lesson design, bilingual content, sourcing and navigation conventions. Keep course handouts, datasets, credentials and local study folders out of Git. Do not enable public hosting as part of development.

- Edit `src/<slug>.js` and `src/<slug>.json`, then run `python3 tools/mk.py <slug>`. Include the regenerated `lessons/<slug>/index.html` in the same change.
- Preview the static site from the repository root with `python3 -m http.server 8000 --bind 127.0.0.1`. No build or API keys are required for preview.
- For a fresh development container without Playwright, run `bash tools/setup-dev.sh` during setup with network access. Codespaces runs it on container creation. This installs Python Playwright and headless Chromium in a development environment.
- Run `.venv/bin/python tools/heads.py <slug>` to inspect section headings and `.venv/bin/python tools/revealtest.py` to check every lesson in Chinese and English. In a prepared Codex cloud environment with Playwright already available, use its configured Python instead of creating a second environment. The test scripts start their own loopback HTTP server on a free port and accept specific lesson slugs such as `07-minigpt`. The old `02-self-attention` URL is a redirect.
- Check `git diff --check` and review the generated files before committing. The map and home page are edited by hand.
