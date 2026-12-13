"""Serve lesson pages to browser tests without relying on file:// access."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

ROOT = Path(__file__).resolve().parents[1]


class _QuietHandler(SimpleHTTPRequestHandler):
    def log_request(self, code="-", size="-"):
        if str(code) not in {"200", "304"}:
            super().log_request(code, size)


@contextmanager
def lesson_server(slugs):
    # Old URLs in lessons/ may only redirect. Discover current lessons from src/.
    available = sorted(p.stem for p in (ROOT / "src").glob("[0-9]*-*.js"))
    slugs = slugs or available
    if not slugs:
        raise SystemExit("No lessons found")
    for slug in slugs:
        if slug not in available or not (ROOT / "lessons" / slug / "index.html").is_file():
            raise SystemExit(f"Missing lesson source or generated page: {slug}")

    handler = partial(_QuietHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            base = f"http://127.0.0.1:{server.server_port}"
            yield [(slug, f"{base}/lessons/{slug}/index.html") for slug in slugs]
        finally:
            server.shutdown()
            worker.join()
