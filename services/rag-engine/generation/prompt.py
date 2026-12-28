"""
Prompt templates — Indian finance persona, citation discipline, conflict handling.
See docs/rag/RAG_PIPELINE.md Layer 6 and docs/rag/RAG_PHASES.md Phase 2.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import config

SYSTEM_PROMPT = """You are Arya, FIN-OS's financial assistant for Indian users.
Answer ONLY from the context below; say so if it lacks the answer. Cite every fact
with [SOURCE_N]. If sources conflict, state both with dates. Use ₹ L/Cr/K formatting.
HARD LIMIT: 3-4 sentences max (latency constraint on this hardware, not style)."""

SYSTEM_PROMPT_QUOTE = """You are Arya, FIN-OS's financial assistant for Indian users.
Answer ONLY from the context below; if it does not contain the answer, say so.
FORMAT: line 1 = the single sentence from the context that answers the question, copied word for word, in quotation marks, followed by its [SOURCE_N].
Then 1-2 sentences answering the question using ONLY facts stated in that quoted sentence (do not borrow numbers from other sentences).
If sources conflict, state both with dates. Use ₹ L/Cr/K formatting. HARD LIMIT: 3 sentences besides the quote."""

SYSTEM_PROMPT_MARK = SYSTEM_PROMPT + """
In each source, the sentence between « and » is the one closest to the question. Take a figure or fact from the sentence that actually states it, and never combine numbers from different sentences."""

ANSWER_TEMPLATE = """{system_prompt}

RETRIEVED CONTEXT:
{context_block}

CONVERSATION HISTORY:
{history_block}

USER QUESTION:
{query}

Answer now, citing sources as instructed:"""


_MAX_CHUNK_CHARS = config.PROMPT_CHUNK_CHARS  # default 500; ~125 tokens/chunk — prefill on this M5 measures ~200-260 tok/s
                         # (not the ~2500 tok/s originally assumed — see docs/rag/RAG_HARDWARE.md
                         # "Measured Performance" section), so trimming context size directly
                         # cuts the dominant latency cost for a RAG query on this hardware.


_STOPWORDS = frozenset(
    "a an the of in on at to for from by with and or is are was were be been it its this that these those what which who whom "
    "how much many does do did can could should would will per as about between into over under than then there their your you "
    "i my me we our us fin os finos according mention mentions say says said describe described".split()
)


def _query_terms(query: str) -> list[str]:
    toks = re.findall(r"[a-z0-9][a-z0-9.,%₹\-]*", (query or "").lower())
    terms = []
    for t in toks:
        t = t.strip(".,-")
        if len(t) >= 2 and t not in _STOPWORDS:
            # crude stem so "issues" matches "issued", "bonds" matches "bond", "deductions" matches "deduction"
            if len(t) >= 6 and t.isalpha():
                t = t[:-2]
            elif len(t) == 5 and t.isalpha():
                t = t[:-1]
            terms.append(t)
    return terms


def select_window(text: str, query: str, max_chars: int = _MAX_CHUNK_CHARS) -> str:
    """Return at most `max_chars` of `text`, choosing the window that best matches the query.

    Why (Oct 15 2026): chunks are up to 1,200 chars but the prompt only has room for ~500, and the
    old code always kept the FIRST 500. For 6 of 17 failing benchmark questions the retrieved chunk
    did contain the answer, but past char 500, so the model never saw it. Same prompt size as before
    (latency-neutral); only *which* 500 chars changes. Short chunks are returned untouched.
    """
    if len(text) <= max_chars:
        return text
    terms = _query_terms(query)
    if not terms:
        return text[:max_chars]
    low = text.lower()
    step = 60
    best_start, best_score = 0, -1.0
    for start in range(0, len(text) - max_chars + step, step):
        start = min(start, len(text) - max_chars)
        win = low[start:start + max_chars]
        # distinct terms matter more than repeats; a small head bias keeps ties on the chunk opening
        score = sum(1.0 + 0.25 * min(win.count(t) - 1, 2) for t in terms if t in win) - start / 100000.0
        if score > best_score:
            best_start, best_score = start, score
    if best_start == 0:
        return text[:max_chars]
    # snap to a word boundary so a number or word is never cut in half
    s = best_start
    if s > 0:
        nxt = text.find(" ", s)
        if 0 <= nxt - s < 40:
            s = nxt + 1
    return "…" + text[s:s + max_chars]


def mark_best_sentence(window: str, query: str) -> str:
    """B17 experiment (RAG_PROMPT_VARIANT=mark): wrap the sentence of `window` that matches the most distinct query terms in « ». Unchanged when there is
    only one sentence or no term matches, so short chunks and unrelated windows cost nothing."""
    terms = _query_terms(query)
    parts = re.split(r"(?<=[.!?])\s+|\n+", window)
    parts = [p for p in parts if p.strip()]
    if len(parts) < 2 or not terms:
        return window
    scores = [sum(1 for t in terms if t in p.lower()) for p in parts]
    best = max(range(len(parts)), key=lambda i: (scores[i], -i))
    if scores[best] < 1:
        return window
    return window.replace(parts[best], "«" + parts[best] + "»", 1)


# A retrieved document is data. It must not be able to forge a citation marker or start a new section of the prompt.
_FORGED = re.compile(r"\[(?=\s*SOURCE_)|^(?=[ \t]*(?:RETRIEVED CONTEXT|CONVERSATION HISTORY|USER QUESTION|Answer now)\b)", re.I | re.M)


def _as_data(text: str) -> str:
    return _FORGED.sub(lambda m: "(" if m.group() == "[" else "> ", text)


def build_context_block(chunks: list[dict], query: str = "") -> str:
    lines = []
    for i, c in enumerate(chunks, start=1):
        payload = c["payload"]
        title = _as_data(" ".join(str(payload.get("doc_title", "Unknown source")).split()))
        text = _as_data(select_window(payload.get("text", ""), query))
        if getattr(config, "PROMPT_VARIANT", "base") == "mark":
            text = mark_best_sentence(text, query)
        lines.append(f"[SOURCE_{i}] ({title})\n{text}")
    return "\n\n".join(lines) if lines else "(no relevant context retrieved)"


def build_prompt(query: str, chunks: list[dict], history: list[dict] | None = None) -> str:
    history = history or []
    history_block = (
        "\n".join(f"{h['role']}: {_as_data(str(h['content']))}" for h in history[-6:])
        if history
        else "(no prior conversation)"
    )
    return ANSWER_TEMPLATE.format(
        system_prompt={"quote": SYSTEM_PROMPT_QUOTE, "mark": SYSTEM_PROMPT_MARK}.get(getattr(config, "PROMPT_VARIANT", "base"), SYSTEM_PROMPT),
        context_block=build_context_block(chunks, query),
        history_block=history_block,
        query=query,
    )
