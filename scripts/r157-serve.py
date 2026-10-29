#!/usr/bin/env python3
"""Serve site-src/dist for R15.7 verification."""
import sys
from http.server import SimpleHTTPRequestHandler
import socketserver
from pathlib import Path

DIST = Path(__file__).resolve().parent.parent / "dist"
PORT = 8957


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(DIST), **kw)

    def log_message(self, *a):
        pass


socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORT), H)
print(f"serving {DIST} on {PORT}", flush=True)
srv.serve_forever()
