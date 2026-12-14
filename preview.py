"""Serve the notes on a fixed, local-only port."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

if __name__ == "__main__":
    os.chdir(Path(__file__).resolve().parent)
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 3000), SimpleHTTPRequestHandler)
    except OSError as error:
        raise SystemExit(f"无法监听 127.0.0.1:3000，未切换端口。{error}")
    with server:
        print("http://127.0.0.1:3000/  按 Ctrl+C 停止", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
