"""Lokalny serwer HTTP (stdlib) dla prototypu systemu badania czasu reakcji VTS."""

from __future__ import annotations

import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys

ROOT_DIR = Path(__file__).resolve().parent


class VtsRequestHandler(SimpleHTTPRequestHandler):
    """Handler serwujący pliki statyczne z jawnymi typami MIME UTF-8."""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        "": "application/octet-stream",
        ".html": "text/html; charset=utf-8",
        ".htm": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".ico": "image/x-icon",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def do_GET(self) -> None:
        if self.path.split("?", 1)[0] == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format: str, *args) -> None:
        # Ciche logowanie z opcją błędów na stderr bez zaśmiecania stdout testów
        return


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Serwer HTTP prototypu systemu badania czasu reakcji VTS"
    )
    parser.add_argument(
        "--port",
        type=int,
        default=8765,
        help="Port nasłuchiwania na 127.0.0.1 (domyślnie 8765, 0 = losowy wolny port)",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    server = ThreadingHTTPServer(("127.0.0.1", args.port), VtsRequestHandler)
    actual_port = server.server_address[1]
    print(f"Listening on http://127.0.0.1:{actual_port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
