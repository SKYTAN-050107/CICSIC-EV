import os
import sys


BASE_DIR = os.path.dirname(os.path.dirname(__file__))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")

if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from main import app as backend_app


class StripApiPrefixMiddleware:
    def __init__(self, app, prefix: str = "/api"):
        self.app = app
        self.prefix = prefix

    async def __call__(self, scope, receive, send):
        if scope.get("type") in {"http", "websocket"}:
            path = scope.get("path", "")
            if path.startswith(self.prefix):
                trimmed = path[len(self.prefix):] or "/"
                scope = {**scope, "path": trimmed}
        await self.app(scope, receive, send)


app = StripApiPrefixMiddleware(backend_app)
