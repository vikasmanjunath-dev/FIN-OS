"""Every web service refuses oversized request bodies and answers a health check."""
import ast
import asyncio
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent / "services"
FASTAPI = ["alerts/alert-engine.py", "gateway/health_aggregator.py", "rag-engine/server.py", "stock-engine/backend/app/main.py"]


def body_limit(path):
    source = (ROOT / path).read_text()
    node = next(n for n in ast.parse(source).body if isinstance(n, ast.ClassDef) and n.name == "BodyLimit")
    space = {}
    exec(ast.get_source_segment(source, node), space)
    assert "app.add_middleware(BodyLimit" in source
    return space["BodyLimit"]


def status(limit_class, headers, chunks):
    seen = {"body": b""}
    queue = [{"type": "http.request", "body": c, "more_body": i < len(chunks) - 1} for i, c in enumerate(chunks)]

    async def app(scope, receive, send):
        more = True
        while more:
            message = await receive()
            seen["body"] += message["body"]
            more = message["more_body"]
        seen["status"] = 200

    async def receive():
        return queue.pop(0)

    async def send(message):
        seen.setdefault("status", message.get("status"))

    asyncio.run(limit_class(app, 10)({"type": "http", "headers": headers}, receive, send))
    return seen["status"], seen["body"]


@pytest.mark.parametrize("path", FASTAPI)
def test_body_limit(path):
    cls = body_limit(path)
    assert status(cls, [(b"content-length", b"11")], [b"x" * 11]) == (413, b"")
    assert status(cls, [], [b"x" * 6, b"x" * 6]) == (413, b"")
    assert status(cls, [], [b"ab", b"cd"]) == (200, b"abcd")
    assert status(cls, [(b"content-length", b"10")], [b"x" * 10]) == (200, b"x" * 10)


def test_market_intelligence():
    source = (ROOT / "market-intelligence/app.py").read_text()
    assert "MAX_CONTENT_LENGTH" in source and "@app.route('/health'" in source
