#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-dev.txt
if [[ "$(uname -s)" == Linux ]]; then
  .venv/bin/python -m playwright install --with-deps --only-shell chromium
else
  .venv/bin/python -m playwright install --only-shell chromium
fi
