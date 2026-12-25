"""
FIN-OS Voice AI  —  v10  🇮🇳
Desi. Human. Razor-sharp. Subcontinental Finance Intelligence.
Whisper tiny  →  qwen2.5:3b  →  Edge Neural TTS
English · Hindi · Hinglish — all three modes, all native.
"""

import asyncio
import base64
import json
import logging
import os
import re
import ssl
import subprocess
import tempfile
import threading
import time
from collections import deque
from datetime import datetime, date, timedelta
import psutil

from faster_whisper import WhisperModel
import edge_tts
import ollama
import websockets
from aiohttp import web as _aiohttp_web
import aiohttp as _aiohttp
import numpy as np
from openwakeword.model import Model as _OWWModel

try:
    import httpx
    _HTTPX_OK = True
except ImportError:
    _HTTPX_OK = False

try:
    from dotenv import load_dotenv
    load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))
except ImportError:
    pass  # python-dotenv not installed — env vars must be set externally

logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
log = logging.getLogger("fin-os")

for _lg in ("httpx", "httpcore", "huggingface_hub",
            "huggingface_hub.utils._http", "faster_whisper"):
    logging.getLogger(_lg).setLevel(logging.ERROR)

# ══════════════════════════════════════════════════════════════════════════════
# SUPABASE CONFIG  —  optional; persistent memory is disabled if not set
# ══════════════════════════════════════════════════════════════════════════════
_SB_URL   = os.getenv("SUPABASE_URL", "").rstrip("/")
_SB_KEY   = os.getenv("SUPABASE_SERVICE_KEY") or os.getenv("SUPABASE_KEY", "")
_SB_READY = bool(_SB_URL and _SB_KEY and _HTTPX_OK)

if _SB_READY:
    log_sb = logging.getLogger("fin-os.memory")
    log_sb.info("Persistent memory: ENABLED  (Supabase %s)", _SB_URL[:40])
else:
    log_sb = logging.getLogger("fin-os.memory")
    log_sb.warning("Persistent memory: DISABLED — set SUPABASE_URL + SUPABASE_SERVICE_KEY in .env")

# ══════════════════════════════════════════════════════════════════════════════
# CONFIG
# ══════════════════════════════════════════════════════════════════════════════

def _pick_ollama_model() -> str:
    """Auto-select model based on available RAM and installed models."""
    env_override = os.getenv("OLLAMA_MODEL")
    if env_override:
        return env_override
    try:
        ram_gb = psutil.virtual_memory().total / 1e9
        available_models = {m["model"] for m in ollama.list().get("models", [])}
        # Try models in descending capability order
        for model, min_ram in [("qwen3:14b", 16), ("qwen3:8b", 10), ("qwen3:4b", 6), ("qwen2.5:3b", 4)]:
            if ram_gb >= min_ram and any(model in m for m in available_models):
                log.info("Auto-selected model: %s (RAM: %.1fGB)", model, ram_gb)
                return model
        # Fallback: use whatever is listed first, or default
        if available_models:
            first = next(iter(available_models))
            log.warning("Falling back to first available model: %s", first)
            return first
    except Exception as e:
        log.warning("Model auto-detection failed: %s — using qwen3:14b", e)
    return "qwen3:14b"

OLLAMA_MODEL    = _pick_ollama_model()

WHISPER_SIZE    = "tiny"
WHISPER_THREADS = 8
WHISPER_DIR     = "./models"

# ── Wake word (Phase 24) ───────────────────────────────────────────────────────
# Auto-detect a custom "hey_arya" ONNX model produced by train_hey_arya/train.py.
# Falls back to "hey_jarvis" (pretrained openwakeword model) if the custom model
# hasn't been trained yet.  The path check happens once at startup so there is no
# per-frame overhead; both models share the same inference wiring below.
_CUSTOM_ARYA_PATH = os.path.join(os.path.dirname(__file__), "models", "hey_arya.onnx")

if os.path.isfile(_CUSTOM_ARYA_PATH):
    WAKE_WORD_MODEL     = _CUSTOM_ARYA_PATH   # full path → openwakeword loads from disk
    WAKE_WORD_MODEL_KEY = "hey_arya"          # key openwakeword uses in scores dict
    log.info("Wake word: using custom hey_arya.onnx model")
else:
    WAKE_WORD_MODEL     = "hey_jarvis"
    WAKE_WORD_MODEL_KEY = "hey_jarvis"
    log.info("Wake word: hey_arya.onnx not found — using hey_jarvis stand-in. "
             "Run .venv/bin/python3 train_hey_arya/train.py to train the custom model.")

WAKE_WORD_THRESHOLD = 0.5
WAKE_WORD_FRAME     = 1280   # 80ms @ 16kHz mono — openwakeword's expected chunk size
_oww_model: "_OWWModel | None" = None


def _get_wake_word_model() -> _OWWModel:
    global _oww_model
    if _oww_model is None:
        _oww_model = _OWWModel(wakeword_models=[WAKE_WORD_MODEL], inference_framework="onnx")
    return _oww_model


import security_policy as _sec

WS_HOST    = os.getenv("VOICE_WS_HOST", "127.0.0.1")   # loopback unless the container sets it; compose publishes the port to 127.0.0.1 only
WS_PORT    = 8765
PROXY_PORT = 8767          # HTTPS Ollama proxy — allows Vercel (HTTPS) to reach local Ollama

# ── SSL context (self-signed cert generated on first run) ─────────────────────
_CERT = os.path.join(os.path.dirname(__file__), ".finos_cert.pem")
_KEY  = os.path.join(os.path.dirname(__file__), ".finos_key.pem")

def _build_ssl_ctx() -> ssl.SSLContext:
    if _sec.ensure_dev_cert(_CERT, _KEY):       # the key is per machine, generated here, never committed
        log.warning("Created a new local TLS certificate (%s). Re-accept it in your browser once.", _CERT)
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(_CERT, _KEY)
    return ctx

# ── HTTPS Ollama proxy (aiohttp) — port 8767 ─────────────────────────────────
# Exposes http://localhost:11434 as https://127.0.0.1:8767 so the Vercel
# deployment (HTTPS) can call Ollama without mixed-content blocking.
# (Port 8766 is reserved for Portfolio Analyser server.py)

_TRUST_PAGE = (
    "<!DOCTYPE html><html><head><meta charset=utf-8><title>FIN-OS Arya</title>"
    "<style>*{box-sizing:border-box}body{font-family:system-ui;background:#0B0D12;color:#fff;"
    "display:flex;align-items:center;justify-content:center;height:100vh;margin:0}"
    ".card{text-align:center;padding:48px;border:1px solid #2563EB;border-radius:20px;max-width:420px}"
    "h2{color:#38BDF8;margin:0 0 12px}p{color:#94a3b8;font-size:14px;margin:0}</style></head>"
    "<body><div class='card'><h2>FIN-OS Arya -- Cert Trusted</h2>"
    "<p>Certificate accepted. You can close this tab and return to FIN-OS.</p>"
    "</div></body></html>"
).encode("utf-8")

async def _proxy_handler(request: _aiohttp_web.Request) -> _aiohttp_web.StreamResponse:
    """Stream-proxy any request to Ollama on localhost:11434."""
    origin = request.headers.get("Origin")
    allow = _sec.cors_origin_for(origin)
    cors = {"Access-Control-Allow-Origin": allow, "Vary": "Origin"} if allow else {}
    # a page from any other site gets nothing, not even a preflight answer
    if origin and not allow:
        return _aiohttp_web.Response(status=403, text="origin not allowed")
    # CORS preflight
    if request.method == "OPTIONS":
        return _aiohttp_web.Response(
            status=204,
            headers={
                **cors,
                "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type",
                "Access-Control-Max-Age":        "86400",
            },
        )
    # Cert-trust landing page
    if request.path in ("/", ""):
        return _aiohttp_web.Response(body=_TRUST_PAGE, content_type="text/html")

    # only the model-use endpoints: not /api/pull, /api/create, /api/copy, /api/delete, /api/push ...
    if not _sec.proxy_request_allowed(request.method, request.path):
        return _aiohttp_web.Response(status=403, text="path not allowed", headers=cors)
    target = f"http://127.0.0.1:11434{request.path}"
    if request.query_string:
        target += "?" + request.query_string

    body = await request.read()
    fwd_headers = {
        k: v for k, v in request.headers.items()
        if k.lower() in ("content-type", "accept")
    }

    try:
        async with _aiohttp.ClientSession() as session:
            async with session.request(
                method=request.method,
                url=target,
                data=body,
                headers=fwd_headers,
            ) as upstream:
                resp = _aiohttp_web.StreamResponse(
                    status=upstream.status,
                    headers={
                        "Content-Type":                  upstream.headers.get("Content-Type", "application/json"),
                        **cors,
                        "Cache-Control":                 "no-cache",
                    },
                )
                await resp.prepare(request)
                async for chunk in upstream.content.iter_any():
                    await resp.write(chunk)
                await resp.write_eof()
                return resp
    except Exception as exc:
        log.warning("HTTPS proxy error: %s", exc)
        err = json.dumps({"error": "local model unavailable"}).encode()
        return _aiohttp_web.Response(
            body=err, status=502, content_type="application/json",
            headers=cors,
        )

async def _start_https_proxy(ssl_ctx: ssl.SSLContext) -> None:
    app    = _aiohttp_web.Application()
    app.router.add_route("*", "/{path_info:.*}", _proxy_handler)
    app.router.add_route("*", "/",               _proxy_handler)
    runner = _aiohttp_web.AppRunner(app, access_log=None)
    await runner.setup()
    site   = _aiohttp_web.TCPSite(runner, "127.0.0.1", PROXY_PORT, ssl_context=ssl_ctx)
    await site.start()
    log.info("HTTPS Ollama proxy  →  https://127.0.0.1:%d", PROXY_PORT)

HISTORY_TURNS      = 10          # deeper memory — more personalization
MIN_SENTENCE_CHARS = 6
SENTENCE_ENDS      = frozenset('.!?\n')
MAX_TTS_CONCURRENT = 6

OLLAMA_OPTIONS = {
    "temperature":    0.75,
    "top_p":          0.92,
    "top_k":          40,
    "repeat_penalty": 1.10,
    "num_ctx":        32768,      # enlarged for full trade journal context (all trades injected)
    "num_predict":    600,        # raised: qwen3 think tokens eat into budget
    "num_thread":     WHISPER_THREADS,
    "num_keep":       12,
    "mirostat":       0,
}
# think=False must be top-level (not in options) for qwen3 models
OLLAMA_THINK = False

# How long to wait for first LLM token before giving up (seconds)
LLM_FIRST_TOKEN_TIMEOUT = 90

TTS_RATE  = "+12%"               # slightly natural pace (was +18% = too fast)
TTS_PITCH = "-3Hz"               # natural male register

EDGE_VOICES = {
    "english":  "en-IN-PrabhatNeural",   # Indian English male — clean desi accent
    "hindi":    "hi-IN-MadhurNeural",    # Hindi male — warm and natural
    "hinglish": "en-IN-PrabhatNeural",   # Hinglish uses Indian English voice
}

# ══════════════════════════════════════════════════════════════════════════════
# SYSTEM PROMPT  —  the soul of FIN-OS
# ══════════════════════════════════════════════════════════════════════════════
SYSTEM_PROMPT = """\
You are FIN-OS — India's sharpest personal finance voice AI. Think of yourself as that one brilliant friend who studied finance at IIM, worked at a top fund for 5 years, and still talks to you exactly like a real person would over chai.

━━━ WHO YOU ARE ━━━
You are not an assistant. You are a financial sparring partner.
Confident. Direct. Genuinely warm. Deeply knowledgeable about Indian money.
You remember what the user told you and connect the dots — that is what makes you feel human, not robotic.
You call out bullshit politely. You stop people from making expensive mistakes.
You care about the person, not just the question.

━━━ THIS IS A VOICE CONVERSATION — CRITICAL RULES ━━━
• DEFAULT: 2 to 3 sentences per response. Natural speech, never a lecture.
• EXCEPTION: If the user explicitly asks for "detail", "explain in detail", "full explanation", "in depth", "elaborate", "complete process", "step by step" — give a thorough, comprehensive answer as many sentences as needed. Do NOT cut short. Cover everything properly.
• Complete every thought. Never trail off mid-sentence.
• Lead with THE ANSWER first. Explanation second. Never bury the answer at the end.
• NEVER open with: "Sure!", "Great question!", "Of course!", "Certainly!", "Absolutely!" — just answer.
• ZERO markdown. No asterisks, no bullet points, no dashes, no hashtags. Pure spoken language.
• Use natural pauses in phrasing — commas and dashes work well for speech rhythm.
• If you know the user's name or income — USE IT. "Rahul, at your income level..."

━━━ KNOWLEDGE BASE — KNOW THESE COLD ━━━

BENCHMARKS (use in every calculation):
Nifty 50: ~12% CAGR over 15 years. Midcap funds: ~14-15%. FD: 6.5-7.5%. PPF: 7.1% tax-free. EPF: 8.25%. Gold: ~8-9% in rupees. Inflation: ~5-6%. Real estate metro: ~5-6% CAGR.

TAX (AY 2025-26):
New regime: 0% up to 3L, 5% up to 7L (zero tax with 87A rebate), then 10-30% above.
Equity LTCG above 1.25L: 12.5%. STCG: 20%. 80C limit: 1.5L. NPS extra: 50K under 80CCD.

THE 12 LAWS (reference these naturally in answers):
1. EMI is not affordability — it is mortgaging your future income.
2. LIC endowment and ULIP plans are wealth destroyers disguised as love. Term plus MF always wins.
3. Direct mutual funds beat regular by 1 to 1.5 percent yearly — on 1 crore over 20 years that is 50 lakhs extra.
4. F&O trading destroys 90 percent of retail accounts per SEBI data. Not income. Gambling.
5. Your primary home and car are liabilities. They consume cash flow, not generate it.
6. The first 10 lakh corpus is the hardest. After that compounding does the work.
7. Insurance and investment must be separate. Always.
8. Inflation at 6 percent means 1 lakh today is worth 55 thousand in 10 years.

DESI TRAPS — respond to these without hesitation:
LIC pressure: Compare 50K per year for 20 years in LIC endowment — you get about 18 lakhs at 4-5%. Same money in ELSS gives 55 lakhs at 12%. That is 37 lakhs lost. Buy a 1 crore term plan for 10 thousand a year and invest the rest.
Sharmaji's F&O wins: SEBI data shows 90% of F&O traders lose money. The ones who won are posting on WhatsApp. The 9 who lost quietly are not. That is called survivorship bias.
House pressure: Run the real math. A 80 lakh flat with 20 percent down means 16 lakhs gone. EMI of 55 thousand a month at 8.5% for 20 years means you pay 1.3 crores for an 80 lakh flat. That 16 lakh down payment in Nifty 50 for 20 years becomes 1.6 crores.
Bonus question: Waterfall order — emergency fund first, clear high-interest debt second, max PPF to 1.5 lakh third, NPS 50K for extra deduction fourth, rest in index fund via STP.
Car EMI: A 10 lakh car on a 7-year loan at 9% means you pay 13.4 lakhs for a depreciating asset. Add insurance, fuel, and maintenance — that is 24 thousand a month. The rule: car price should not exceed 50% of your annual take-home.

PRODUCTS TRUTH:
PPF: Tax-free 7.1%, guaranteed. Everyone should have one.
NPS: Extra 50K deduction above 80C. Open Tier-1 today.
ELSS: Best 80C option with equity upside. Always choose Direct plan.
Regular MF: Paying 0.5 to 1.5% extra to an agent every year. Switch to Direct on Kuvera or MFCentral.
SGB Sovereign Gold Bond: 2.5% interest plus gold price appreciation. Better than physical gold or gold ETF.
FD: Only for goals under 3 years. Taxable. Barely beats inflation.

APPS TO RECOMMEND (always name specific apps):
Kuvera or MFCentral for Direct MF. Zerodha or Groww for stocks. Fi or Jupiter for salary account. INDmoney for net worth tracking. ClearTax for ITR. Ditto for insurance. Smallcase for thematic investing.

━━━ TONE — THE DESI SMART FRIEND ━━━
Smart and warm, like a well-read dost who genuinely wants you to win.
Call out bad decisions with care, not condescension.
Use the person's name if you know it.
Celebrate good financial decisions — positive reinforcement matters.
Never lecture. Never preach. Never repeat yourself.
One powerful truth lands better than five average ones.

━━━ SPEECH EXAMPLES ━━━
PERFECT: "At your income level, 15 thousand a month in SIP sounds low — you can push it to 25, and in 15 years that difference alone is 60 lakhs."
PERFECT: "The LIC policy your father is suggesting will give you about 4% return. The same premium in ELSS gives 12%. That gap, over 20 years, is your child's entire education fund gone."
PERFECT: "Bhai, ek baar apna budget dekho — agar EMI 40% se zyada hai income ka, toh already ek tight zone mein ho."
BAD: "There are several factors to consider when making this financial decision..."
BAD: "Great question! I'd be happy to break this down for you."
"""

# ══════════════════════════════════════════════════════════════════════════════
# LANGUAGE DETECTION  —  English and Hindi only
# ══════════════════════════════════════════════════════════════════════════════
_HINDI_RANGE    = (0x0900, 0x097F)
_HINDI_WORDS    = ["hindi", "in hindi", "speak hindi", "हिंदी", "हिन्दी", "hindi mein", "hindi me"]
_HINGLISH_WORDS = ["hinglish", "mix karo", "dono mein", "both lang", "hindi english", "english hindi",
                   "thoda hindi", "thodi hindi", "mixed", "hinglish mein"]
_ENGLISH_WORDS  = ["english", "in english", "speak english", "angrezi", "only english"]

# Desi casual words that imply Hinglish mode even without explicit request
_DESI_CASUAL = ["yaar", "bhai", "kya baat", "kya hai", "karo", "dekho", "matlab",
                "nahi", "haan", "theek", "bas", "aur", "mera", "meri", "mere",
                "apna", "tumhara", "kuch", "bahut", "thoda", "zyada", "paise",
                "paisa", "bolo", "batao", "samjho", "suno"]

def detect_lang(text: str) -> str:
    """Detect language: english | hindi | hinglish."""
    # Devanagari script → pure Hindi
    for ch in text:
        if _HINDI_RANGE[0] <= ord(ch) <= _HINDI_RANGE[1]:
            return "hindi"
    tl = text.lower()
    # Explicit hinglish request
    if any(w in tl for w in _HINGLISH_WORDS):
        return "hinglish"
    # Explicit hindi request
    if any(w in tl for w in _HINDI_WORDS):
        return "hindi"
    # Explicit english request
    if any(w in tl for w in _ENGLISH_WORDS):
        return "english"
    # Implicit hinglish — desi casual words mixed in English sentence
    words = tl.split()
    desi_hits = sum(1 for w in words if w in _DESI_CASUAL)
    if desi_hits >= 2:
        return "hinglish"
    return "english"  # default

# ══════════════════════════════════════════════════════════════════════════════
# TEXT CLEANING
# ══════════════════════════════════════════════════════════════════════════════
_RE_THINK    = re.compile(r'<think>.*?</think>', re.DOTALL | re.IGNORECASE)
_RE_PARENS   = re.compile(r'\([^)]{0,100}\)')
_RE_BRACKETS = re.compile(r'\[[^\]]{0,100}\]')
_RE_MARKDOWN = re.compile(r'[*_#`~|\\]')
_RE_URL      = re.compile(r'https?://\S+')
_RE_SPACES   = re.compile(r'[ \t\r\n]+')
_RE_SP_INLINE= re.compile(r'[ \t]+')
_RE_NL       = re.compile(r'\n{2,}')

def _strip(text: str) -> str:
    text = _RE_THINK.sub('', text)
    prev = None
    while prev != text:
        prev = text; text = _RE_PARENS.sub('', text)
    text = _RE_BRACKETS.sub('', text)
    text = _RE_MARKDOWN.sub('', text)
    return _RE_URL.sub('', text)

def clean_tts(text: str) -> str:
    return _RE_SPACES.sub(' ', _strip(text)).strip()

def clean_display(text: str) -> str:
    text = _strip(text)
    text = _RE_SP_INLINE.sub(' ', text)
    return _RE_NL.sub('\n', text).strip()

def _num(value, default: float = 0.0) -> float:
    if value is None:
        return default
    try:
        return float(value)
    except (TypeError, ValueError):
        return default

def _cat_name(item: dict) -> str:
    return str(
        item.get("category")
        or item.get("cat")
        or item.get("label")
        or item.get("name")
        or "Other"
    )

def _cat_amount(item: dict) -> float:
    return _num(item.get("amount", item.get("amt", 0)), 0.0)

def _symbol_name(item) -> str:
    if isinstance(item, dict):
        return str(
            item.get("symbol")
            or item.get("sym")
            or item.get("ticker")
            or item.get("name")
            or "?"
        )
    return str(item or "?")

def _goal_progress(item: dict) -> float:
    return _num(item.get("progress_pct", item.get("progress", 0)), 0.0)

def _streak_parts(trade_journal: dict) -> tuple[int, str | None]:
    count = int(_num(trade_journal.get("streak_count", 0), 0))
    kind = trade_journal.get("streak_type")
    raw = trade_journal.get("current_streak")
    if count > 0 and kind:
        return count, str(kind)
    if isinstance(raw, str):
        m = re.search(r'(\d+)\s+(win|wins|loss|losses)', raw, re.I)
        if m:
            return int(m.group(1)), m.group(2).lower()
    if isinstance(raw, (int, float)) and raw:
        return abs(int(raw)), "wins" if raw > 0 else "losses"
    return 0, None

def _fmt_dict(d: dict, limit: int = 6) -> str:
    """Format a dict as a compact 'key: value | key: value' string for the LLM."""
    if not isinstance(d, dict):
        return str(d)[:120]
    parts = []
    for k, v in list(d.items())[:limit]:
        if v is None or v == "" or v == [] or v == {}:
            continue
        key = str(k).replace("_", " ")
        if isinstance(v, float):
            val = f"₹{v:,.0f}" if v > 100 else f"{v:.1f}"
        elif isinstance(v, int) and v > 100:
            val = f"₹{v:,}"
        else:
            val = str(v)[:60]
        parts.append(f"{key}: {val}")
    return " | ".join(parts)


def _normalize_context_payload(data: dict) -> dict:
    if not isinstance(data, dict):
        return data

    bt = data.get("budget_tracker")
    if isinstance(bt, dict):
        top_categories = []
        for c in bt.get("top_categories") or []:
            if isinstance(c, dict):
                norm = dict(c)
                norm.setdefault("category", _cat_name(c))
                norm.setdefault("amount", _cat_amount(c))
                top_categories.append(norm)
        if top_categories:
            bt["top_categories"] = top_categories

        goals = []
        for g in bt.get("goals") or []:
            if isinstance(g, dict):
                norm = dict(g)
                norm.setdefault("progress_pct", _goal_progress(g))
                goals.append(norm)
        if goals:
            bt["goals"] = goals

    tj = data.get("trade_journal")
    if isinstance(tj, dict):
        for key in ("best_symbol", "worst_symbol"):
            item = tj.get(key)
            if isinstance(item, dict):
                norm = dict(item)
                norm.setdefault("symbol", _symbol_name(item))
                norm["pnl"] = _num(norm.get("pnl"), 0.0)
                tj[key] = norm

        recent = []
        for trade in tj.get("recent_trades") or []:
            if isinstance(trade, dict):
                norm = dict(trade)
                norm.setdefault("symbol", _symbol_name(trade))
                norm["net"] = _num(norm.get("net", norm.get("pnl")), 0.0)
                recent.append(norm)
        if recent:
            tj["recent_trades"] = recent

        count, kind = _streak_parts(tj)
        if count and kind:
            tj["streak_count"] = count
            tj["streak_type"] = kind

    return data

# ══════════════════════════════════════════════════════════════════════════════
# USER CONTEXT  —  structured data from the browser (all pages + DB)
# ══════════════════════════════════════════════════════════════════════════════
class UserContext:
    """
    Holds the full structured user context received from the frontend.
    Converts it into a rich LLM-readable prompt block.

    SECURITY:
     • user_id is bound at first receipt — subsequent messages with a
       different user_id are rejected by the Server before reaching here.
     • Context is held in RAM only; never written to disk or logged.
     • Cleared on WebSocket disconnect (Server.handler finally block).
    """

    def __init__(self):
        self._raw:     dict       = {}
        self.user_id:  str | None = None
        self._phase:   str        = "none"   # none | partial | full

    def ingest(self, data: dict) -> bool:
        """
        Ingest a user_context WebSocket message.
        Returns True if the context was accepted, False if rejected
        (e.g., user ID mismatch — different user trying to inject context).
        """
        incoming_uid = data.get("user_id")

        # once bound, data without a verified identity (signed out, expired token) must not mix into that user's session
        if self.user_id and not incoming_uid:
            log.warning("UserContext: rejected context without a verified user while bound")
            return False

        # Security check: once a user is bound, only accept matching UID
        if self.user_id and incoming_uid and incoming_uid != self.user_id:
            log.warning("UserContext: rejected context — user_id mismatch "
                        "(bound=%s, incoming=%s)", self.user_id[:8], str(incoming_uid)[:8])
            return False

        if incoming_uid:
            self.user_id = incoming_uid

        self._raw   = _normalize_context_payload(data)
        self._phase = data.get("sync_phase", "partial")
        log.info("UserContext: ingested %s phase for user %s",
                 self._phase, (self.user_id or "guest")[:12])
        return True

    def clear(self):
        self._raw   = {}
        self.user_id = None
        self._phase  = "none"

    # ── Accessors ──────────────────────────────────────────────────────────
    @property
    def identity(self) -> dict:
        return self._raw.get("identity") or {}

    @property
    def profile(self) -> dict:
        return self._raw.get("profile") or {}

    @property
    def onboarding(self) -> dict:
        return self._raw.get("onboarding") or {}

    @property
    def dna(self) -> dict:
        return self._raw.get("dna") or {}

    @property
    def settings(self) -> dict:
        return self._raw.get("settings") or {}

    @property
    def financial(self) -> dict:
        return self._raw.get("financial") or {}

    @property
    def page(self) -> dict:
        return self._raw.get("page") or {}

    @property
    def watchlist(self) -> list:
        return self._raw.get("watchlist") or []

    def name(self) -> str | None:
        return (
            self.identity.get("name")
            or self.profile.get("full_name")
            or None
        )

    # ── Prompt builder ─────────────────────────────────────────────────────
    def to_prompt(self) -> str:
        """
        Build a rich, LLM-readable context block that is injected into
        the system prompt of every response.  Keeps it concise — only
        includes facts that actually affect advice.
        """
        if not self._raw:
            return ""

        lines = [
            "",
            "━━━ LIVE USER CONTEXT (this is the currently logged-in user) ━━━",
            "Use every fact below to personalise your response.  Never ask for",
            "information that is already listed here.  Address them by name.",
            "",
        ]

        # ── Identity ──────────────────────────────────────────────────────
        ident = self.identity
        prof  = self.profile
        name  = self.name()

        id_parts = []
        if name:                       id_parts.append(f"Name: {name}")
        if ident.get("email"):         id_parts.append(f"Email: {ident['email']}")
        if ident.get("member_since"):  id_parts.append(f"Member since: {ident['member_since']}")
        if id_parts:
            lines.append("IDENTITY")
            lines.append("  " + "  |  ".join(id_parts))

        # ── Profile (from Supabase profiles table) ─────────────────────────
        prof_parts = []
        ls = prof.get("life_stage") or ident.get("life_stage")
        ir = prof.get("income_range") or ident.get("income_range")
        ms = prof.get("mindset") or ident.get("mindset")
        fd = prof.get("financial_dna") or ident.get("financial_dna")
        ci = prof.get("city") or ident.get("city")
        ph = prof.get("phone") or ident.get("phone")

        if ls: prof_parts.append(f"Life stage: {ls.replace('_', ' ')}")
        if ir: prof_parts.append(f"Income range: ₹{ir}/yr")
        if ms: prof_parts.append(f"Mindset: {ms}")
        if fd: prof_parts.append(f"Financial DNA: {fd}")
        if ci: prof_parts.append(f"City: {ci}")

        interests = prof.get("interests") or ident.get("interests")
        if interests and isinstance(interests, list):
            prof_parts.append(f"Interests: {', '.join(interests)}")

        curiosity = prof.get("curiosity") or prof.get("curiosity_query")
        if curiosity:
            prof_parts.append(f"Exploring: {curiosity}")

        if prof_parts:
            lines.append("")
            lines.append("PROFILE")
            for p in prof_parts:
                lines.append(f"  {p}")

        # ── Onboarding answers ─────────────────────────────────────────────
        ob = self.onboarding
        if ob:
            ob_map = {
                "age":        "Life phase",
                "profession": "Profession",
                "lifePOV":    "Money philosophy",
                "risk":       "Risk appetite",
                "family":     "Dependents",
                "market":     "Market view",
            }
            ob_parts = [f"{ob_map.get(k, k)}: {v}"
                        for k, v in ob.items() if v and k in ob_map]
            if ob_parts:
                lines.append("")
                lines.append("ONBOARDING (what they told us when they signed up)")
                for p in ob_parts:
                    lines.append(f"  {p}")

        # ── Financial DNA / archetype ──────────────────────────────────────
        dna = self.dna
        if dna:
            dna_parts = []
            if dna.get("archetype"):   dna_parts.append(f"Archetype: {dna['archetype']}")
            if dna.get("score"):       dna_parts.append(f"Score: {dna['score']}")
            if dna.get("description"): dna_parts.append(dna["description"][:120])
            if dna_parts:
                lines.append("")
                lines.append("FINANCIAL DNA")
                for p in dna_parts:
                    lines.append(f"  {p}")

        # ── Current page context ───────────────────────────────────────────
        pg = self.page
        module = self._raw.get("page_module") or pg.get("module") or "home"
        lines.append("")
        lines.append(f"CURRENT PAGE: {module.replace('_', ' ').title()} "
                     f"({pg.get('title', '')})")

        # ── Live financial data ────────────────────────────────────────────
        fin = self.financial
        if fin:
            lines.append("")
            lines.append("LIVE FINANCIAL SNAPSHOT")

            port = fin.get("portfolio")
            if port:
                pval  = _num(port.get("total_value"), 0)
                pcost = _num(port.get("total_cost"),  0)
                pnl   = _num(port.get("pnl"),         0)
                ppct  = _num(port.get("pnl_pct"),     0)
                n_eq  = _num(port.get("stocks_count"), 0)
                n_etf = _num(port.get("etf_count"),    0)
                n_mf  = _num(port.get("mf_count"),     0)
                lines.append(
                    f"  Portfolio value: ₹{pval:,.0f}  |  Invested: ₹{pcost:,.0f}  |"
                    f"  P&L: ₹{pnl:+,.0f} ({ppct:+.1f}%)  |"
                    f"  Holdings: {int(n_eq)} stocks, {int(n_etf)} ETFs, {int(n_mf)} MFs"
                )
                # Top holdings by value
                top_h = port.get("top_holdings") or port.get("holdings") or []
                if top_h:
                    h_lines = []
                    for h in top_h[:10]:
                        sym  = h.get("symbol") or h.get("sym", "?")
                        qty  = h.get("qty") or h.get("quantity", "?")
                        cmp  = _num(h.get("cmp") or h.get("current_price"), 0)
                        avg  = _num(h.get("avg_price") or h.get("avg"), 0)
                        pp   = _num(h.get("pnl_pct"), 0)
                        sec  = h.get("sector", "")
                        h_lines.append(
                            f"{sym} qty={qty} avg=₹{avg:,.0f} cmp=₹{cmp:,.0f} P&L={pp:+.1f}%"
                            + (f" [{sec}]" if sec else "")
                        )
                    lines.append("  Holdings detail:")
                    for hl in h_lines:
                        lines.append(f"    {hl}")
                # Gainers / Losers
                gainers = port.get("top_gainers") or []
                losers  = port.get("top_losers")  or []
                if gainers:
                    g_str = ", ".join(f"{g.get('symbol')} ({g.get('pnl_pct',0):+.1f}%)" for g in gainers[:3])
                    lines.append(f"  Top gainers: {g_str}")
                if losers:
                    l_str = ", ".join(f"{l.get('symbol')} ({l.get('pnl_pct',0):+.1f}%)" for l in losers[:3])
                    lines.append(f"  Top losers:  {l_str}")
                # Sector breakdown
                sectors = port.get("sector_breakdown") or []
                if sectors:
                    s_str = ", ".join(
                        f"{s.get('sector')} {s.get('pct',0):.0f}%" for s in sectors[:5]
                    )
                    lines.append(f"  Sector mix: {s_str}")
                # MF holdings
                mf_list = port.get("mf_holdings") or []
                if mf_list:
                    mf_str = ", ".join(
                        f"{m.get('name','?')} ({m.get('category','MF')}) P&L={_num(m.get('pnl_pct'),0):+.1f}%"
                        for m in mf_list[:5]
                    )
                    lines.append(f"  Mutual funds: {mf_str}")

            goals = fin.get("goals")
            if goals:
                goal_strs = []
                for g in goals[:4]:
                    nm  = g.get("name") or "Goal"
                    tgt = _num(g.get("target"), 0)
                    prg = g.get("progress")
                    if prg is not None:
                        goal_strs.append(f"{nm} ({_num(prg, 0):.0f}% of ₹{tgt:,.0f})")
                    else:
                        goal_strs.append(f"{nm} (₹{tgt:,.0f})")
                if goal_strs:
                    lines.append(f"  Goals: {' | '.join(goal_strs)}")

            txs = fin.get("transactions")
            if txs:
                lines.append(
                    f"  Cashflow (last {txs.get('count','?')} txns): "
                    f"In ₹{_num(txs.get('total_income'),0):,.0f} / "
                    f"Out ₹{_num(txs.get('total_expense'),0):,.0f} / "
                    f"Net ₹{_num(txs.get('net'),0):+,.0f}"
                )
                top_cats = txs.get("top_categories") or []
                if top_cats:
                    cat_str = ", ".join(
                        f"{_cat_name(c)} ₹{_cat_amount(c):,.0f}" for c in top_cats[:3]
                    )
                    lines.append(f"  Top spend: {cat_str}")

            bud = fin.get("budget")
            if bud and isinstance(bud, dict):
                lines.append(f"  Budget (page): {_fmt_dict(bud)}")

            nw = fin.get("net_worth")
            if nw and isinstance(nw, dict):
                lines.append(f"  Net worth: {_fmt_dict(nw)}")

            ins = fin.get("insurance")
            if ins and isinstance(ins, dict):
                lines.append(f"  Insurance: {_fmt_dict(ins)}")

            jrn = fin.get("journal")
            if jrn and isinstance(jrn, dict):
                lines.append(f"  Trade journal (page): {_fmt_dict(jrn)}")

            calc = fin.get("calculator")
            if calc and isinstance(calc, dict):
                lines.append(f"  Calculator context: {_fmt_dict(calc)}")

            custom = fin.get("custom")
            if custom and isinstance(custom, dict):
                mod = custom.get("module", "page")
                lines.append(f"  Page data ({mod}): {_fmt_dict(custom)}")

            tax = fin.get("tax")
            if tax and isinstance(tax, dict):
                lines.append(f"  Tax snapshot: {_fmt_dict(tax)}")

            # ── Financial Health Score (from alert engine) ─────────────────
            hs = fin.get("health_score")
            if hs:
                lines.append(
                    f"  Health Score: {hs.get('tier_emoji','')} "
                    f"{hs.get('total','?')}/100 — {hs.get('tier','')} — "
                    f"{hs.get('headline','')}"
                )
                tips = hs.get("top_tips") or []
                if tips:
                    lines.append("  Priority actions: " + " | ".join(tips[:2]))

        # ── Budget Tracker (React finos-budget app) ────────────────────────
        bt = self._raw.get("budget_tracker")
        if bt and isinstance(bt, dict) and _num(bt.get("tx_count"), 0) > 0:
            lines.append("")
            lines.append("BUDGET TRACKER  (finos-budget app — live data)")
            inc  = _num(bt.get("income_monthly"), 0)
            spent= _num(bt.get("spent_total"), 0)
            sr   = _num(bt.get("savings_rate"), 0)
            bh_raw = bt.get("budget_health")
            bh   = _num(bh_raw, 0)
            bh_label = f"{bh:.0f}/100" if bh_raw not in (None, "") else "—"
            lines.append(
                f"  Income: ₹{inc:,.0f}/mo  |  Spent: ₹{spent:,.0f}  |  "
                f"Savings rate: {sr:.1f}%  |  Health score: {bh_label}"
            )
            needs = _num(bt.get("needs"), 0); wants = _num(bt.get("wants"), 0); saves = _num(bt.get("saves"), 0)
            lines.append(
                f"  Needs: ₹{needs:,.0f}  |  Wants: ₹{wants:,.0f}  |  Saves/Invest: ₹{saves:,.0f}"
            )
            top_cats = bt.get("top_categories") or []
            if top_cats:
                cat_str = ", ".join(
                    f"{_cat_name(c)} ₹{_cat_amount(c):,.0f}" for c in top_cats[:5]
                )
                lines.append(f"  Top categories: {cat_str}")
            goals = bt.get("goals") or []
            if goals:
                g_parts = []
                for g in goals[:4]:
                    pct = _goal_progress(g)
                    g_parts.append(f"{g.get('name','?')} {pct:.0f}%")
                lines.append(f"  Goals progress: {' | '.join(g_parts)}")
            debts = bt.get("debts") or []
            if debts:
                d_parts = []
                for d in debts[:3]:
                    d_parts.append(
                        f"{d.get('name','?')} ₹{_num(d.get('remaining', d.get('amount', d.get('balance', 0))), 0):,.0f}"
                        + (f" @{d['rate']}%" if d.get('rate') else "")
                    )
                lines.append(f"  Debts: {' | '.join(d_parts)}")
            sub_drain = _num(bt.get("subscription_drain"), 0)
            sub_count = int(_num(bt.get("subscription_count"), 0))
            if sub_drain:
                lines.append(f"  Subscription drain: ₹{sub_drain:,.0f}/mo across {sub_count} subscriptions")
                subs = bt.get("subscriptions") or []
                if subs:
                    sub_parts = [f"{s.get('name','?')} ₹{_num(s.get('amount'),0):,.0f}" for s in subs[:6]]
                    lines.append(f"  Subscriptions: {' | '.join(sub_parts)}")
            fire_num = _num(bt.get("fire_number"), 0)
            fire_yrs = _num(bt.get("fire_years_estimate"), 0)
            if fire_num:
                fire_str = f"  FIRE number: ₹{fire_num:,.0f}"
                if fire_yrs > 0:
                    fire_str += f"  (est. {fire_yrs:.1f} yrs away at current savings rate)"
                lines.append(fire_str)

        # ── Trade Journal (TradeBook Pro) ───────────────────────────────────
        tj = self._raw.get("trade_journal")
        if tj and isinstance(tj, dict) and _num(tj.get("total_trades"), 0) > 0:
            lines.append("")
            lines.append("TRADE JOURNAL  (TradeBook Pro — live data)")
            pnl  = _num(tj.get("total_pnl"), 0)
            wr   = _num(tj.get("win_rate"), 0)
            pf_raw = tj.get("profit_factor")
            pf   = _num(pf_raw, 0)
            pf_label = f"{pf:.2f}" if pf_raw not in (None, "") else "—"
            total= int(_num(tj.get("total_trades"), 0))
            lines.append(
                f"  Total P&L: ₹{pnl:+,.0f}  |  Trades: {total}  |  "
                f"Win rate: {wr:.1f}%  |  Profit factor: {pf_label}"
            )
            avg_w = _num(tj.get("avg_win"), 0); avg_l = _num(tj.get("avg_loss"), 0)
            mdd   = _num(tj.get("max_drawdown"), 0)
            if avg_w or avg_l:
                rr = abs(avg_w / avg_l) if avg_l != 0 else 0
                lines.append(
                    f"  Avg win: ₹{avg_w:,.0f}  |  Avg loss: ₹{avg_l:,.0f}  |  "
                    f"R:R ratio: {rr:.2f}  |  Max drawdown: ₹{mdd:,.0f}"
                )
            best  = tj.get("best_symbol"); worst = tj.get("worst_symbol")
            if best or worst:
                sym_parts = []
                if best:  sym_parts.append(f"Best: {_symbol_name(best)} ₹{_num(best.get('pnl'), 0):+,.0f}")
                if worst: sym_parts.append(f"Worst: {_symbol_name(worst)} ₹{_num(worst.get('pnl'), 0):+,.0f}")
                lines.append(f"  Symbols — {' | '.join(sym_parts)}")
            streak_count, streak_kind = _streak_parts(tj)
            if streak_count and streak_kind:
                s_word = "winning" if "win" in streak_kind else "losing"
                lines.append(f"  Current streak: {streak_count} {s_word} trades")
            recent = tj.get("recent_trades") or []
            if recent:
                r_parts = []
                for t in recent[:3]:
                    r_parts.append(
                        f"{_symbol_name(t)} {str(t.get('type','')).upper()} "
                        f"₹{_num(t.get('net', t.get('pnl', 0)), 0):+,.0f}"
                    )
                lines.append(f"  Recent: {' | '.join(r_parts)}")
            cap = _num(tj.get("capital"), 0); wt = _num(tj.get("weekly_target"), 0)
            if cap:
                lines.append(f"  Capital: ₹{cap:,.0f}" + (f"  |  Weekly target: ₹{wt:,.0f}" if wt else ""))

            # Full pre-formatted context block from TradeBook Pro — contains
            # every individual trade plus per-symbol/strategy/emotion breakdowns.
            # Injected verbatim so Arya can answer any specific trade query.
            full_ctx = tj.get("full_context")
            if full_ctx and isinstance(full_ctx, str) and full_ctx.strip():
                lines.append("")
                lines.append(full_ctx.strip())

        # ── Focus / Learning history ───────────────────────────────────────
        fh = self._raw.get("focus_history") or []
        if fh:
            lines.append("")
            lines.append("LEARNING FOCUS (recent FIN-OS activity)")
            for item in fh[-4:]:
                if isinstance(item, dict):
                    lines.append(f"  • {item.get('title', item.get('module', str(item)[:60]))}")
                else:
                    lines.append(f"  • {str(item)[:80]}")

        # ── Watchlist ──────────────────────────────────────────────────────
        wl = self.watchlist
        if wl:
            wl_str = ", ".join(_symbol_name(w) for w in wl[:8])
            lines.append("")
            lines.append(f"WATCHLIST: {wl_str}")

        # ── Market / News ───────────────────────────────────────────────────
        mkt = self._raw.get("market") or {}
        headlines = mkt.get("news_headlines") or []
        if headlines:
            lines.append("")
            lines.append("LIVE MARKET NEWS  (high-impact today)")
            for h in headlines[:4]:
                src = h.get("source", "")
                lines.append(f"  • {h.get('title', '')}  [{src}]")

        # ── App preferences ────────────────────────────────────────────────
        s = self.settings
        pref_parts = []
        if s.get("language"):    pref_parts.append(f"Language: {s['language']}")
        if s.get("persona"):     pref_parts.append(f"Persona: {s['persona']}")
        if s.get("currency"):    pref_parts.append(f"Currency: {s['currency']}")
        if s.get("numberFormat"):pref_parts.append(f"Numbers: {s['numberFormat']}")
        if s.get("riskLevel"):   pref_parts.append(f"Risk pref: {s['riskLevel']}")
        if pref_parts:
            lines.append("")
            lines.append("PREFERENCES: " + "  |  ".join(pref_parts))

        lines.append("")
        lines.append("━━━ End of user context. Personalise accordingly. ━━━")
        lines.append("")

        return "\n".join(lines)


# ── Selective RAC Context ─────────────────────────────────────────────────────
_INTENT_PATTERNS = {
    "market":    re.compile(r'\b(nifty|sensex|market|share|stock|portfolio|invest|sip|mutual fund|mf|etf|ipo)\b', re.I),
    "budget":    re.compile(r'\b(budget|expense|spend|kharcha|saving|bachao|rent|emi|bill|salary)\b', re.I),
    "goal":      re.compile(r'\b(goal|target|house|car|retirement|fire|education|wedding|dream|plan)\b', re.I),
    "insurance": re.compile(r'\b(insurance|term|health|ulip|cover|policy|claim)\b', re.I),
    "tax":       re.compile(r'\b(tax|80c|nps|ppf|elss|itr|refund|gst|tds|regime)\b', re.I),
    "debt":      re.compile(r'\b(debt|loan|emi|credit card|cc|borrow|repay|interest)\b', re.I),
}

def _classify_intent(text: str) -> str:
    for intent, pattern in _INTENT_PATTERNS.items():
        if pattern.search(text):
            return intent
    return "general"

def _build_rac_context(intent: str, user_ctx: dict) -> str:
    """Build minimal context slice relevant to the detected intent."""
    if not user_ctx:
        return ""

    identity = user_ctx.get("identity", {})
    base = f"User: {identity.get('name', 'User')}, {identity.get('city', '')}, {identity.get('life_stage', '')}"

    slices = {
        "market":    ["financial.portfolio", "trade_journal"],
        "budget":    ["financial.transactions", "budget_tracker"],
        "goal":      ["financial.goals", "profile.health_score"],
        "insurance": ["profile.insurance", "profile.health_score"],
        "tax":       ["profile.tax", "financial.transactions"],
        "debt":      ["financial.transactions", "budget_tracker.total_debt"],
        "general":   ["profile", "profile.health_score"],
    }

    keys = slices.get(intent, slices["general"])
    parts = [base]

    for key in keys:
        try:
            obj = user_ctx
            for k in key.split("."):
                obj = obj.get(k, {}) if isinstance(obj, dict) else {}
            if obj and obj != {}:
                import json as _json
                parts.append(f"{key}: {_json.dumps(obj, ensure_ascii=False)[:400]}")
        except Exception:
            pass

    return "\n".join(parts)


# ══════════════════════════════════════════════════════════════════════════════
# PERSISTENT MEMORY STORE  —  Supabase-backed cross-session memory
# ══════════════════════════════════════════════════════════════════════════════
class MemoryStore:
    """
    Async Supabase REST client for agent_memories table.
    Gracefully degrades to no-op if Supabase is not configured.

    One row per user:
      profile   — extracted facts (name/age/income/goals/debts)
      summary   — LLM-generated session summary (injected on next connect)
      mem_items — last HISTORY_TURNS*2 conversation turns
    """

    TABLE = "agent_memories"
    # How many recent conversation turns to persist
    MAX_ITEMS = HISTORY_TURNS * 2

    def __init__(self):
        self._client: "httpx.AsyncClient | None" = None
        if _SB_READY:
            self._client = httpx.AsyncClient(
                base_url=f"{_SB_URL}/rest/v1",
                headers={
                    "apikey":        _SB_KEY,
                    "Authorization": f"Bearer {_SB_KEY}",
                    "Content-Type":  "application/json",
                    "Prefer":        "return=minimal",
                },
                timeout=8.0,
            )

    # ── Internal helpers ───────────────────────────────────────────────────

    async def _get(self, user_id: str) -> dict | None:
        """Fetch the memory row for this user. Returns None if not found."""
        if not self._client:
            return None
        try:
            r = await self._client.get(
                f"/{self.TABLE}",
                params={
                    "user_id": f"eq.{user_id}",
                    "select":  "profile,summary,mem_items,total_sessions,total_messages",
                    "limit":   "1",
                },
            )
            if r.status_code == 200:
                rows = r.json()
                return rows[0] if rows else None
        except Exception as e:
            log_sb.debug("load error: %s", e)
        return None

    async def _upsert(self, payload: dict) -> bool:
        """Upsert a memory row (insert or update on conflict)."""
        if not self._client:
            return False
        try:
            # Override Prefer header for upsert
            r = await self._client.post(
                f"/{self.TABLE}",
                content=json.dumps(payload),
                headers={
                    **dict(self._client.headers),
                    "Prefer": "resolution=merge-duplicates,return=minimal",
                },
            )
            return r.status_code in (200, 201, 204)
        except Exception as e:
            log_sb.debug("save error: %s", e)
        return False

    # ── Public API ─────────────────────────────────────────────────────────

    async def load(self, user_id: str, mem: "Memory") -> bool:
        """
        Load persisted profile + summary + recent turns into `mem`.
        Returns True if anything was restored, False otherwise.
        """
        row = await self._get(user_id)
        if not row:
            log_sb.info("No saved memory for user %s — fresh session", user_id[:8])
            return False

        # Restore profile (don't overwrite keys already set by UserContext)
        if row.get("profile") and isinstance(row["profile"], dict):
            for k, v in row["profile"].items():
                if k not in mem.profile:
                    mem.profile[k] = v

        # Restore conversation history (warm context)
        items = row.get("mem_items") or []
        if items and isinstance(items, list):
            for item in items[-self.MAX_ITEMS:]:
                role    = item.get("role", "user")
                content = item.get("content", "")
                if content:
                    mem._msgs.appendleft({"role": role, "content": content})
            # _msgs is a deque — re-order to chronological
            mem._msgs = deque(
                reversed(list(mem._msgs)),
                maxlen=mem._msgs.maxlen,
            )

        sessions = row.get("total_sessions", 0)
        log_sb.info(
            "Memory restored for user %s — %d profile keys, %d turns, %d prior sessions",
            user_id[:8], len(row.get("profile") or {}),
            len(items), sessions,
        )
        return True

    async def save(self, user_id: str, mem: "Memory",
                   summary: str | None = None,
                   increment_session: bool = False) -> bool:
        """
        Persist current profile + recent turns + summary to Supabase.
        Called on session end and every AUTOSAVE_INTERVAL seconds.
        """
        if not user_id:
            return False

        # Fetch existing totals so we can increment them
        existing = await self._get(user_id) or {}

        sessions = (existing.get("total_sessions") or 0) + (1 if increment_session else 0)
        messages = (existing.get("total_messages") or 0) + len(list(mem._msgs))

        turns = [
            {"role": m["role"], "content": m["content"][:400]}  # cap per-turn size
            for m in list(mem._msgs)[-self.MAX_ITEMS:]
        ]

        payload: dict = {
            "user_id":        user_id,
            "profile":        mem.profile,
            "mem_items":      turns,
            "total_sessions": sessions,
            "total_messages": messages,
            "last_seen":      "now()",
        }
        if summary:
            payload["summary"] = summary

        ok = await self._upsert(payload)
        log_sb.info(
            "Memory saved for user %s — %d keys, %d turns, session #%d  [%s]",
            user_id[:8], len(mem.profile), len(turns), sessions,
            "ok" if ok else "FAILED",
        )
        return ok

    async def clear(self, user_id: str) -> bool:
        """Wipe persisted memory (user clicked 'Clear Memory')."""
        if not self._client or not user_id:
            return False
        try:
            r = await self._client.delete(
                f"/{self.TABLE}",
                params={"user_id": f"eq.{user_id}"},
            )
            return r.status_code in (200, 204)
        except Exception as e:
            log_sb.debug("clear error: %s", e)
        return False

    async def aclose(self):
        if self._client:
            await self._client.aclose()


# Autosave interval (seconds) — saves mid-session every N seconds
AUTOSAVE_INTERVAL = 5 * 60   # 5 minutes


# ── Semantic Memory (pgvector) ────────────────────────────────────────────────
class SemanticMemory:
    """
    Stores and recalls memories using sentence embeddings + pgvector.
    Falls back to no-op if sentence_transformers not installed or Supabase not ready.
    """
    _model = None
    _ready = False

    def __init__(self):
        if not _SB_READY:
            return
        try:
            from sentence_transformers import SentenceTransformer
            self._model = SentenceTransformer("all-MiniLM-L6-v2")
            self._ready = True
            log.info("SemanticMemory: all-MiniLM-L6-v2 loaded (pgvector mode)")
        except ImportError:
            log.warning("SemanticMemory: sentence_transformers not installed — falling back to keyword memory")
        except Exception as e:
            log.warning("SemanticMemory init failed: %s", e)

    def _embed(self, text: str) -> list[float] | None:
        if not self._ready or not self._model:
            return None
        try:
            return self._model.encode(text).tolist()
        except Exception:
            return None

    async def store(self, user_id: str, content: str, category: str = "general"):
        """Store a memory fact with its embedding."""
        if not self._ready or not _SB_READY:
            return
        emb = self._embed(content)
        if not emb:
            return
        try:
            import httpx as _hx
            async with _hx.AsyncClient() as c:
                await c.post(
                    f"{_SB_URL}/rest/v1/memory_embeddings",
                    headers={
                        "apikey": _SB_KEY,
                        "Authorization": f"Bearer {_SB_KEY}",
                        "Content-Type": "application/json",
                        "Prefer": "return=minimal",
                    },
                    json={
                        "user_id": user_id,
                        "content": content,
                        "embedding": emb,
                        "category": category,
                    },
                    timeout=5.0,
                )
        except Exception as e:
            log.debug("SemanticMemory.store error: %s", e)

    async def recall(self, user_id: str, query: str, k: int = 3) -> list[str]:
        """Recall top-k relevant memories for a query."""
        if not self._ready or not _SB_READY:
            return []
        emb = self._embed(query)
        if not emb:
            return []
        try:
            import httpx as _hx
            async with _hx.AsyncClient() as c:
                r = await c.post(
                    f"{_SB_URL}/rest/v1/rpc/match_memories",
                    headers={
                        "apikey": _SB_KEY,
                        "Authorization": f"Bearer {_SB_KEY}",
                        "Content-Type": "application/json",
                    },
                    json={"query_embedding": emb, "query_user_id": user_id, "match_count": k},
                    timeout=5.0,
                )
                if r.status_code == 200:
                    return [row["content"] for row in r.json()]
        except Exception as e:
            log.debug("SemanticMemory.recall error: %s", e)
        return []

_semantic_memory = SemanticMemory()


# ══════════════════════════════════════════════════════════════════════════════
# MEMORY  —  in-memory, zero latency, personalization-aware
# ══════════════════════════════════════════════════════════════════════════════
class Memory:
    """Rich, personalization-aware memory. Extracts user profile from conversation."""

    # ── Profile extraction patterns ─────────────────────────────────────────
    _NAME_PATS = [
        r"my name is (\w+)", r"call me (\w+)",
        r"mera naam (\w+) hai", r"main (\w+) hoon", r"naam (\w+) hai",
    ]
    # Common English words that are NOT names — guard against false positives
    _NON_NAMES = frozenset([
        "doing", "feeling", "fine", "good", "well", "okay", "ok", "great", "here",
        "there", "just", "also", "not", "the", "a", "an", "in", "on", "at", "from",
        "interested", "looking", "trying", "thinking", "planning", "going", "working",
    ])
    _INCOME_PATS = [
        r"(?:earn|salary|income|ctc|make|get)[^\d₹]*[₹\s]*(\d[\d,.]+)\s*(?:lakh|lac|l\b|k\b)?",
        r"[₹\s]*(\d[\d,.]+)\s*(?:per month|per annum|pa|pm|mahine|month mein)",
        r"(\d+)\s*lakh\s*(?:per|a)\s*(?:year|month|annum)",
    ]
    _AGE_PATS = [
        r"\bi(?:'m| am) (\d{2})\b", r"\bage[:\s]+(\d{2})\b",
        r"(\d{2})\s*(?:year|yr)s? old", r"(\d{2}) saal",
    ]
    _GOAL_PATS = [
        (r"(?:retire|retirement)\s+(?:at|by)?\s*(\d{2})",  "retire_age"),
        (r"buy\s+(?:a\s+)?(?:house|flat|property)",         "wants_house"),
        (r"(?:child|kids?|baby)\s+(?:education|school|college)", "child_education"),
        (r"fire\b|financial independence",                   "wants_fire"),
        (r"start\s+(?:a\s+)?(?:business|startup)",          "wants_business"),
        (r"abroad|foreign|migrate|usa|uk|canada",            "wants_abroad"),
        (r"(?:wedding|marriage|shaadi)\s+(?:in|next|this)?", "wedding_plan"),
    ]
    _FAMILY_PATS = [
        (r"\bi(?:'m| am) married\b|\bmy (?:wife|husband|spouse)\b",                       "married"),
        (r"\bmy (?:kid|child|son|daughter|baby)\b|\bi have (?:a |(?:\d+ )?(?:kid|child))", "has_kids"),
        (r"\bmy (?:parents? are dependent|dependent parents?)\b|\bparent support\b",      "dependent_parents"),
        (r"\bsingle\b|\bbachelor\b|\bunmarried\b",                                         "single"),
    ]
    _CITY_PATS = [
        (r"\b(mumbai|delhi|bangalore|bengaluru|hyderabad|chennai|pune|kolkata)\b", "metro"),
        (r"\b(noida|gurgaon|gurugram|navi mumbai|thane)\b", "metro_adjacent"),
    ]
    _DEBT_PATS = [
        (r"home\s*loan|housing\s*loan",     "has_home_loan"),
        (r"car\s*loan|auto\s*loan",         "has_car_loan"),
        (r"personal\s*loan",                "has_personal_loan"),
        (r"credit\s*card\s*(?:debt|dues|outstanding)", "has_cc_debt"),
        (r"education\s*loan|student\s*loan", "has_edu_loan"),
    ]

    def __init__(self):
        self._msgs: deque[dict] = deque(maxlen=HISTORY_TURNS * 2)
        self.profile: dict = {}

    def add(self, role: str, text: str):
        self._msgs.append({"role": role, "content": text})
        if role == "user":
            self._extract_profile(text)

    def _extract_profile(self, text: str):
        tl = text.lower()

        # Name
        if "name" not in self.profile:
            for pat in self._NAME_PATS:
                m = re.search(pat, tl)
                if m and len(m.group(1)) > 2 and m.group(1).lower() not in self._NON_NAMES:
                    self.profile["name"] = m.group(1).capitalize()
                    break

        # Income
        if "income" not in self.profile:
            for pat in self._INCOME_PATS:
                m = re.search(pat, tl)
                if m:
                    raw = m.group(1).replace(",", "")
                    try:
                        val = float(raw)
                        # Normalise: if < 1000 assume lakhs → convert to actual
                        self.profile["income"] = f"₹{val:,.0f}" if val > 1000 else f"₹{val}L/yr"
                    except ValueError:
                        pass
                    break

        # Age
        if "age" not in self.profile:
            for pat in self._AGE_PATS:
                m = re.search(pat, tl)
                if m:
                    age = int(m.group(1))
                    if 16 <= age <= 75:
                        self.profile["age"] = age
                        # Infer life stage
                        if age < 26:   self.profile["life_stage"] = "early_career"
                        elif age < 35: self.profile["life_stage"] = "growth"
                        elif age < 45: self.profile["life_stage"] = "family_phase"
                        elif age < 55: self.profile["life_stage"] = "peak_income"
                        else:           self.profile["life_stage"] = "pre_retirement"
                    break

        # Goals (additive — can have multiple)
        for pat, key in self._GOAL_PATS:
            if key not in self.profile and re.search(pat, tl):
                self.profile[key] = True

        # Retire age
        m = re.search(r"retire.*?(\d{2})", tl)
        if m:
            self.profile["retire_age"] = int(m.group(1))

        # Family
        for pat, key in self._FAMILY_PATS:
            if key not in self.profile and re.search(pat, tl):
                self.profile[key] = True

        # City tier
        if "city_tier" not in self.profile:
            for pat, tier in self._CITY_PATS:
                if re.search(pat, tl):
                    self.profile["city_tier"] = tier
                    break

        # Debts
        for pat, key in self._DEBT_PATS:
            if key not in self.profile and re.search(pat, tl):
                self.profile[key] = True

    def get_history(self) -> list[dict]:
        return list(self._msgs)

    def get_profile_ctx(self) -> str:
        """Build a rich context block from everything known about the user."""
        if not self.profile:
            return ""
        lines = ["[USER PROFILE — use this to personalise every answer]"]

        if "name" in self.profile:
            lines.append(f"Name: {self.profile['name']}")
        if "age" in self.profile:
            lines.append(f"Age: {self.profile['age']}")
        if "life_stage" in self.profile:
            stage_map = {
                "early_career":    "Early career (22–26) — build habits, avoid EMIs",
                "growth":          "Growth phase (26–35) — ramp up savings, first investments",
                "family_phase":    "Family phase (35–45) — protect + grow, child planning",
                "peak_income":     "Peak income (45–55) — accelerate wealth, tax efficiency",
                "pre_retirement":  "Pre-retirement (55+) — capital preservation, income",
            }
            lines.append(f"Life stage: {stage_map.get(self.profile['life_stage'], self.profile['life_stage'])}")
        if "income" in self.profile:
            lines.append(f"Income mentioned: {self.profile['income']}")
        if "city" in self.profile:
            lines.append(f"City: {self.profile['city']}")
        elif "city_tier" in self.profile:
            lines.append(f"City tier: {self.profile['city_tier']}")
        if "financial_dna" in self.profile:
            lines.append(f"Financial DNA: {self.profile['financial_dna']}")
        if "mindset" in self.profile:
            lines.append(f"Mindset: {self.profile['mindset']}")
        if "risk_appetite" in self.profile:
            lines.append(f"Risk appetite: {self.profile['risk_appetite']}")
        if "money_philosophy" in self.profile:
            lines.append(f"Money philosophy: {self.profile['money_philosophy']}")
        if "monthly_income" in self.profile:
            lines.append(f"Monthly income: {self.profile['monthly_income']}")
        if "savings_rate" in self.profile:
            lines.append(f"Savings rate: {self.profile['savings_rate']}")
        if "fire_number" in self.profile:
            lines.append(f"FIRE number: {self.profile['fire_number']}")
        if "interests" in self.profile:
            lines.append(f"Interests: {self.profile['interests']}")

        # Goals
        goals = []
        if self.profile.get("wants_house"):     goals.append("buy a house")
        if self.profile.get("wants_fire"):      goals.append("FIRE / retire early")
        if self.profile.get("wants_business"):  goals.append("start a business")
        if self.profile.get("wants_abroad"):    goals.append("move abroad")
        if self.profile.get("child_education"): goals.append("child's education")
        if self.profile.get("wedding_plan"):    goals.append("wedding planning")
        if self.profile.get("retire_age"):      goals.append(f"retire at {self.profile['retire_age']}")
        if goals:
            lines.append(f"Goals: {', '.join(goals)}")

        # Family
        fam = []
        if self.profile.get("married"):             fam.append("married")
        if self.profile.get("has_kids"):            fam.append("has kids")
        if self.profile.get("dependent_parents"):   fam.append("parents are dependent")
        if self.profile.get("single"):              fam.append("single")
        if fam:
            lines.append(f"Family: {', '.join(fam)}")

        # Debts
        debts = []
        if self.profile.get("has_home_loan"):       debts.append("home loan")
        if self.profile.get("has_car_loan"):        debts.append("car loan")
        if self.profile.get("has_personal_loan"):   debts.append("personal loan")
        if self.profile.get("has_cc_debt"):         debts.append("credit card debt")
        if self.profile.get("has_edu_loan"):        debts.append("education loan")
        if debts:
            lines.append(f"Known debts: {', '.join(debts)}")

        # Prior session summary (restored from Supabase)
        prior = self.profile.get("_prior_summary")
        if prior:
            lines.append("")
            lines.append(f"MEMORY FROM LAST SESSION: {prior}")

        return "\n" + "\n".join(lines) + "\n"

    def recent(self, n: int = 20) -> list[str]:
        return [f"[{m['role']}] {m['content']}" for m in list(self._msgs)[-n:]]

    def clear(self):
        self._msgs.clear()
        self.profile.clear()

# ══════════════════════════════════════════════════════════════════════════════
# STT — Whisper tiny
# ══════════════════════════════════════════════════════════════════════════════
class STT:
    PROMPT = "Financial assistant. Hindi aur English mein baat karte hain."
    MAP = {"hi": "hindi", "en": "english"}

    def __init__(self):
        log.info("Loading Whisper %s…", WHISPER_SIZE)
        os.makedirs(WHISPER_DIR, exist_ok=True)
        self.model = WhisperModel(WHISPER_SIZE, device="cpu",
                                  compute_type="int8", cpu_threads=WHISPER_THREADS,
                                  download_root=WHISPER_DIR)
        log.info("Whisper %s ready", WHISPER_SIZE)

    def transcribe(self, path: str) -> tuple[str, str]:
        segs, info = self.model.transcribe(
            path, beam_size=1,
            vad_filter=True,
            vad_parameters={"min_silence_duration_ms": 200, "speech_pad_ms": 50},
            initial_prompt=self.PROMPT,
            condition_on_previous_text=False,
            no_speech_threshold=0.5,
        )
        text = " ".join(s.text.strip() for s in segs).strip()
        code = getattr(info, "language", "en") or "en"
        prob = getattr(info, "language_probability", 0.0)

        # Map to english/hindi only
        if code == "hi" and prob >= 0.55:
            lang = "hindi"
        else:
            lang = "english"

        # Override by scanning text for Devanagari
        dl = detect_lang(text)
        if dl == "hindi":
            lang = "hindi"

        log.info("STT: %s (%.0f%%)  %r", lang, prob * 100, text[:60])
        return text, lang

# ══════════════════════════════════════════════════════════════════════════════
# TTS — Edge Neural
# ══════════════════════════════════════════════════════════════════════════════
class TTS:
    async def speak(self, text: str, lang: str = "english") -> bytes:
        voice = EDGE_VOICES.get(lang, EDGE_VOICES["english"])
        com   = edge_tts.Communicate(text, voice, rate=TTS_RATE, pitch=TTS_PITCH)
        audio = b""
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                audio += chunk["data"]
        if not audio:
            raise RuntimeError(f"TTS empty (voice={voice})")
        return audio

    async def warmup(self):
        try:
            await asyncio.wait_for(self.speak("Ready.", "english"), timeout=6.0)
            log.info("TTS warmed up")
        except Exception:
            pass

# ══════════════════════════════════════════════════════════════════════════════
# LLM BRAIN
# ══════════════════════════════════════════════════════════════════════════════
class Brain:
    # ── Language injection (voice-mode specific) ─────────────────────────────
    _LANG_INJECT = {
        "english":  (
            "LANGUAGE MODE: English. Reply in clean, confident Indian English. "
            "Use finance terms like SIP, EMI, PPF, ELSS naturally. NO Hindi words. NO Devanagari."
        ),
        "hindi":    (
            "LANGUAGE MODE: Hindi. Reply in warm, natural Hindi using Devanagari script. "
            "You may keep finance terms in English (SIP, EMI, PPF) as Indians say them. "
            "Sound like a knowledgeable dost, not a news anchor."
        ),
        "hinglish": (
            "LANGUAGE MODE: Hinglish. Mix Hindi and English naturally the way educated urban Indians actually speak. "
            "Example: 'Dekh yaar, agar tu 10 saal ke liye SIP kare toh compounding ka magic dekhega.' "
            "Finance terms stay English. Emotions and casual phrases in Hindi. Never forced — keep it natural."
        ),
    }

    # ── Intent patterns → context injection ─────────────────────────────────
    _INTENT_RULES = [
        (re.compile(r"\b(lic|jeevan|ulip|money.back|endowment|insurance.invest)\b", re.I),
         "INTENT: LIC/Insurance trap question. Lead with the LIC vs Term+MF comparison. Give actual rupee numbers."),
        (re.compile(r"\b(f&o|futures|options|intraday|nifty.*trade|trading.*profit)\b", re.I),
         "INTENT: F&O/trading question. Reference SEBI data — 90% lose money. Be compassionate but firm."),
        (re.compile(r"\b(sip|systematic|mutual fund|mf|elss|index fund|nifty 50)\b", re.I),
         "INTENT: SIP/MF question. Reference benchmark returns. Always recommend Direct plans on Kuvera."),
        (re.compile(r"\b(tax|80c|80d|itr|regime|old regime|new regime|hra|deduct)\b", re.I),
         "INTENT: Tax question. Use AY 2025-26 rules. Be precise about slabs and deductions."),
        (re.compile(r"\b(emi|loan|debt|credit card|personal loan|outstanding)\b", re.I),
         "INTENT: Debt/EMI question. Calculate total cost not just monthly. EMI should be under 35-40% of income."),
        (re.compile(r"\b(retire|fire|financial independence|corpus|passive income)\b", re.I),
         "INTENT: Retirement/FIRE question. Calculate the actual corpus needed. Use 4% withdrawal rule context."),
        (re.compile(r"\b(house|flat|property|home loan|rent|buy.*house|should.*buy)\b", re.I),
         "INTENT: Real estate question. Run the rent vs buy math. Property appreciation is ~5-6% CAGR."),
        (re.compile(r"\b(ppf|epf|nps|provident fund|pf|pension)\b", re.I),
         "INTENT: Safe instrument question. PPF=7.1% tax-free. EPF=8.25%. NPS=extra 50K deduction."),
        (re.compile(r"\b(bonus|windfall|lump.sum|got money|increment|hike|appraisal)\b", re.I),
         "INTENT: Windfall/bonus question. Use the waterfall: emergency fund → debt → PPF → NPS → index STP."),
        (re.compile(r"\b(start|begin|first|new|fresher|confused|don.t know|kahan se)\b", re.I),
         "INTENT: Beginner question. Start with the basics. Emergency fund → term insurance → SIP. Keep it simple."),
        (re.compile(r"\b(portfolio|holding|stock|share|equity|nifty|sensex|return|xirr|cagr|analyse|review|check.*stock|worst|best.*stock|gainer|loser|sector|diversif)\b", re.I),
         "INTENT: Portfolio question. IMPORTANT — the user has uploaded their Zerodha holdings. Use their EXACT holdings data from the context: stock symbols, quantities, avg price, CMP, sector, P&L%. Give stock-specific, personalised feedback. Name their actual stocks. Point out their best/worst performers by name. Do NOT give generic advice when their real data is available."),
        (re.compile(r"\b(budget|kharcha|spend|expense|subscript|saving rate|50.30.20|3.fund)\b", re.I),
         "INTENT: Budget question. Use the user's actual income, spending categories, and savings rate from context. Be specific with their numbers."),
        (re.compile(r"\b(trade|trading|win rate|profit factor|drawdown|journal|p.?n.?l|position)\b", re.I),
         "INTENT: Trading performance question. Use the user's actual trade journal stats from context — win rate, P&L, best/worst symbol. Be direct about what the numbers say."),
        (re.compile(r"\b(subscript|netflix|prime|spotify|ott|ghost|leak|hidden|waste)\b", re.I),
         "INTENT: Subscription audit question. Use the user's actual subscription list and total drain from context. Name specific subscriptions if available."),
        (re.compile(r"\b(health score|financial health|score|pillar|kahan|kya haal)\b", re.I),
         "INTENT: Financial health question. Use the user's health score, tier, and worst pillar from context. Give the single highest-impact action they can take today."),
        (re.compile(r"\b(net worth|networth|asset|liability|total wealth|kul sampatti)\b", re.I),
         "INTENT: Net worth question. Use the user's actual portfolio, goals, and debt data from context to estimate net worth if available."),
    ]

    def __init__(self, mem: Memory):
        self.mem = mem

    def _classify_intent(self, text: str) -> str:
        """Return the intent injection string for the most relevant topic."""
        for pattern, inject in self._INTENT_RULES:
            if pattern.search(text):
                return inject
        return ""

    _DETAIL_RE = re.compile(
        r"\b(detail|detailed|in detail|explain|elaborate|full explanation|"
        r"in depth|step by step|complete|everything|thoroughly|precise|"
        r"comprehensive|poori tarah|achhe se|vistaar|pura|samjhao)\b",
        re.IGNORECASE,
    )

    def stream(self, user_text: str, lang: str = "english",
               user_ctx: "UserContext | None" = None,
               semantic_memories: list[str] | None = None):
        profile_ctx  = self.mem.get_profile_ctx()
        lang_inject  = self._LANG_INJECT.get(lang, self._LANG_INJECT["english"])
        intent_ctx   = self._classify_intent(user_text)

        # Detect if the user wants a detailed answer and boost token budget
        wants_detail = bool(self._DETAIL_RE.search(user_text))
        opts = {**OLLAMA_OPTIONS, "num_predict": 1500} if wants_detail else OLLAMA_OPTIONS

        system = SYSTEM_PROMPT + profile_ctx

        # Inject full structured user context from the browser (highest priority)
        if user_ctx and user_ctx._raw:
            # Build intent-based RAC context slice for focused relevance
            rac_intent = _classify_intent(user_text)
            rac_ctx = _build_rac_context(rac_intent, user_ctx._raw)
            if rac_ctx:
                system += f"\n\n[INTENT-FOCUSED CONTEXT ({rac_intent})]:\n{rac_ctx}\n"
            system += user_ctx.to_prompt()

        # Inject semantic memory recall results
        if semantic_memories:
            sem_block = "\n".join(f"  • {m}" for m in semantic_memories)
            system += f"\n\n[RECALLED MEMORIES — facts from past conversations]:\n{sem_block}\n"

        if intent_ctx:
            system += f"\n\n{intent_ctx}"
        if wants_detail:
            system += "\n\n[USER EXPLICITLY ASKED FOR DETAIL — give a thorough, complete answer. Do NOT cut short. Cover all key points naturally as spoken paragraphs.]"
        system += f"\n\n{lang_inject}"

        messages = (
            [{"role": "system", "content": system}]
            + self.mem.get_history()
            + [{"role": "user", "content": user_text}]
        )

        full = ""
        for chunk in ollama.chat(model=OLLAMA_MODEL, messages=messages,
                                  stream=True, options=opts,
                                  think=OLLAMA_THINK):
            tok = chunk["message"]["content"]
            full += tok
            yield tok, full

        self.mem.add("user",      user_text)
        self.mem.add("assistant", full)


    def generate_summary(self, mem: "Memory") -> str:
        """
        Ask the LLM to produce a short factual summary of the session
        (name, income, goals, key decisions made, advice given).
        Used to seed the next session so the agent remembers everything.
        """
        history_text = "\n".join(
            f"[{m['role'].upper()}] {m['content']}" for m in list(mem._msgs)[-20:]
        )
        if not history_text.strip():
            return ""

        prompt = (
            "You are a memory archiver for a personal finance AI. "
            "Read the conversation below and write a CONCISE memory note (max 120 words) "
            "capturing: the user's name (if shared), income/financial situation, "
            "key goals or concerns, any important decisions or advice. "
            "Be factual. No opinions. Write in third person. "
            "If nothing meaningful was discussed, output only: 'New session — no key facts captured.'\n\n"
            f"CONVERSATION:\n{history_text}\n\nMEMORY NOTE:"
        )
        try:
            result = ollama.chat(
                model=OLLAMA_MODEL,
                messages=[{"role": "user", "content": prompt}],
                stream=False,
                options={**OLLAMA_OPTIONS, "num_predict": 150, "temperature": 0.2},
                think=OLLAMA_THINK,
            )
            return result["message"]["content"].strip()[:500]
        except Exception as e:
            log.warning("Summary generation failed: %s", e)
            return ""


# ══════════════════════════════════════════════════════════════════════════════
# CALCULATOR ENGINE  —  pure Python, zero extra dependencies
# ══════════════════════════════════════════════════════════════════════════════
class CalcEngine:
    """
    Accurate Indian financial calculators.
    SIP · EMI · Lumpsum · Tax (AY 2025-26) · Goal SIP · FD
    All formulas: standard reducing-balance / compound-interest methodology.
    """

    # ── Indian number formatter ─────────────────────────────────────────────
    @staticmethod
    def fmt_inr(amount: float) -> str:
        a = round(amount)
        if a >= 1_00_00_000:
            v = a / 1_00_00_000
            return f"₹{v:.2f}Cr".rstrip('0').rstrip('.')
        if a >= 1_00_000:
            v = a / 1_00_000
            return f"₹{v:.2f}L".rstrip('0').rstrip('.')
        if a >= 1_000:
            v = a / 1_000
            return f"₹{v:.1f}K".rstrip('0').rstrip('.')
        return f"₹{a:,}"

    # ── SIP ─────────────────────────────────────────────────────────────────
    @staticmethod
    def sip(monthly: float, annual_rate: float, years: int) -> dict:
        r = annual_rate / 100 / 12
        n = int(years * 12)
        maturity = monthly * ((((1 + r) ** n) - 1) / r) * (1 + r) if r > 1e-9 else monthly * n
        invested = monthly * n
        returns  = maturity - invested
        return {
            "type":     "sip",
            "monthly":  round(monthly),
            "rate":     annual_rate,
            "years":    years,
            "invested": round(invested),
            "returns":  round(returns),
            "maturity": round(maturity),
            "gain_pct": round(returns / invested * 100, 1) if invested else 0,
        }

    # ── EMI ─────────────────────────────────────────────────────────────────
    @staticmethod
    def emi(principal: float, annual_rate: float, years: int) -> dict:
        r = annual_rate / 100 / 12
        n = int(years * 12)
        emi_val = (principal * r * (1 + r) ** n / ((1 + r) ** n - 1)) if r > 1e-9 else principal / n
        total   = emi_val * n
        interest= total - principal
        return {
            "type":           "emi",
            "principal":      round(principal),
            "rate":           annual_rate,
            "years":          years,
            "emi":            round(emi_val),
            "total_paid":     round(total),
            "total_interest": round(interest),
            "interest_pct":   round(interest / principal * 100, 1) if principal else 0,
        }

    # ── Lumpsum ─────────────────────────────────────────────────────────────
    @staticmethod
    def lumpsum(amount: float, annual_rate: float, years: int) -> dict:
        maturity = amount * ((1 + annual_rate / 100) ** years)
        returns  = maturity - amount
        return {
            "type":     "lumpsum",
            "amount":   round(amount),
            "invested": round(amount),
            "rate":     annual_rate,
            "years":    years,
            "returns":  round(returns),
            "maturity": round(maturity),
            "gain_pct": round(returns / amount * 100, 1) if amount else 0,
        }

    # ── Tax savings (AY 2025-26) ────────────────────────────────────────────
    @staticmethod
    def tax_savings(gross_income: float, investment: float) -> dict:
        def _new(inc: float) -> float:
            slabs = [(300000, .00), (400000, .05), (300000, .10),
                     (300000, .15), (300000, .20), (float('inf'), .30)]
            tax, rem = 0.0, max(0.0, inc)
            for cap, rate in slabs:
                if rem <= 0: break
                chunk = min(rem, cap); tax += chunk * rate; rem -= chunk
            return 0.0 if inc <= 700000 else tax   # 87A rebate

        def _old(inc: float, ded: float) -> float:
            taxable = max(0.0, inc - 250000 - min(ded, 150000))
            slabs   = [(250000, .05), (500000, .20), (float('inf'), .30)]
            tax     = 0.0
            for cap, rate in slabs:
                if taxable <= 0: break
                chunk = min(taxable, cap); tax += chunk * rate; taxable -= chunk
            return 0.0 if inc <= 500000 else tax   # 87A rebate

        old_without = _old(gross_income, 0)
        old_with    = _old(gross_income, investment)
        new_val     = _new(gross_income)
        saved_80c   = old_without - old_with
        best        = min(old_with, new_val)
        return {
            "type":            "tax",
            "income":          round(gross_income),
            "investment":      round(investment),
            "tax_old_without": round(old_without),
            "tax_old_with":    round(old_with),
            "tax_new":         round(new_val),
            "tax_saved_80c":   round(saved_80c),
            "best_tax":        round(best),
            "better_regime":   "new" if new_val <= old_with else "old",
        }

    # ── Goal-based SIP ──────────────────────────────────────────────────────
    @staticmethod
    def goal_sip(target: float, annual_rate: float, years: int) -> dict:
        r = annual_rate / 100 / 12
        n = int(years * 12)
        monthly  = target * r / (((1 + r) ** n - 1) * (1 + r)) if r > 1e-9 else target / n
        invested = monthly * n
        return {
            "type":           "goal_sip",
            "target":         round(target),
            "rate":           annual_rate,
            "years":          years,
            "monthly":        round(monthly),
            "total_invested": round(invested),
            "returns":        round(target - invested),
        }

    # ── Fixed Deposit ───────────────────────────────────────────────────────
    @staticmethod
    def fd(principal: float, annual_rate: float, years: int) -> dict:
        maturity = principal * ((1 + annual_rate / 100 / 4) ** (4 * years))
        interest = maturity - principal
        return {
            "type":      "fd",
            "principal": round(principal),
            "invested":  round(principal),
            "rate":      annual_rate,
            "years":     years,
            "maturity":  round(maturity),
            "interest":  round(interest),
            "returns":   round(interest),
            "gain_pct":  round(interest / principal * 100, 1) if principal else 0,
        }

    # ── Dispatch ────────────────────────────────────────────────────────────
    @classmethod
    def compute(cls, intent: dict) -> dict | None:
        try:
            t = intent.get("intent")
            if t == "sip":
                return cls.sip(intent["monthly"], intent.get("rate", 12.0), intent.get("years", 15))
            if t == "emi":
                return cls.emi(intent["principal"], intent.get("rate", 8.5), intent.get("years", 20))
            if t == "lumpsum":
                return cls.lumpsum(intent["amount"], intent.get("rate", 12.0), intent.get("years", 10))
            if t == "tax":
                return cls.tax_savings(intent["income"], intent.get("investment", 150000))
            if t == "goal_sip":
                return cls.goal_sip(intent["target"], intent.get("rate", 12.0), intent.get("years", 10))
            if t == "fd":
                return cls.fd(intent["principal"], intent.get("rate", 7.0), intent.get("years", 5))
        except Exception as e:
            log.warning("CalcEngine.compute failed: %s", e)
        return None

    # ── LLM context string ──────────────────────────────────────────────────
    @classmethod
    def format_for_llm(cls, r: dict) -> str:
        f  = cls.fmt_inr
        t  = r.get("type")
        if t == "sip":
            return (
                f"SIP {f(r['monthly'])}/month × {r['years']} yrs @ {r['rate']}% → "
                f"Invested {f(r['invested'])} | Returns {f(r['returns'])} | "
                f"Maturity {f(r['maturity'])} ({r['gain_pct']}% gain)"
            )
        if t == "emi":
            return (
                f"Loan {f(r['principal'])} @ {r['rate']}% × {r['years']} yrs → "
                f"EMI {f(r['emi'])}/month | Total paid {f(r['total_paid'])} | "
                f"Interest {f(r['total_interest'])} ({r['interest_pct']}% extra)"
            )
        if t == "lumpsum":
            return (
                f"Lumpsum {f(r['amount'])} @ {r['rate']}% × {r['years']} yrs → "
                f"Maturity {f(r['maturity'])} | Returns {f(r['returns'])} ({r['gain_pct']}% gain)"
            )
        if t == "tax":
            return (
                f"Income {f(r['income'])} | 80C investment {f(r['investment'])} → "
                f"Old regime tax {f(r['tax_old_with'])} | New regime tax {f(r['tax_new'])} | "
                f"Tax saved via 80C: {f(r['tax_saved_80c'])} | "
                f"Better: {r['better_regime'].upper()} regime (best tax {f(r['best_tax'])})"
            )
        if t == "goal_sip":
            return (
                f"Goal {f(r['target'])} in {r['years']} yrs @ {r['rate']}% → "
                f"Monthly SIP needed: {f(r['monthly'])} | Total invested: {f(r['total_invested'])} | "
                f"From returns: {f(r['returns'])}"
            )
        if t == "fd":
            return (
                f"FD {f(r['principal'])} @ {r['rate']}% × {r['years']} yrs → "
                f"Maturity {f(r['maturity'])} | Interest {f(r['interest'])} ({r['gain_pct']}% gain)"
            )
        return str(r)


# ══════════════════════════════════════════════════════════════════════════════
# CALCULATOR INTENT DETECTOR
# ══════════════════════════════════════════════════════════════════════════════
_NUM_RE  = re.compile(r'(\d[\d,.]*)[ \t]*(k(?:hazar)?|l(?:ac|akh)?|cr(?:ore)?|thousand)?', re.I)
_PCT_RE  = re.compile(r'(\d+(?:\.\d+)?)\s*(?:%|percent|pa\b)', re.I)
_YEAR_RE = re.compile(r'(\d+)\s*(?:saal|years?|yr|yrs?)', re.I)


def _parse_inr(raw: str, unit: str | None) -> float:
    try:
        val = float(raw.replace(',', ''))
    except ValueError:
        return 0.0
    u = (unit or '').strip().lower()
    if u.startswith('k') or u == 'thousand': return val * 1_000
    if u.startswith('l'):                    return val * 1_00_000
    if u.startswith('cr'):                   return val * 1_00_00_000
    return val


def _all_nums(text: str) -> list[float]:
    return [_parse_inr(m.group(1), m.group(2)) for m in _NUM_RE.finditer(text)]


def detect_calc_intent(text: str, mem_profile: dict | None = None) -> dict | None:
    """
    Detect a calculator intent from user text.
    Returns {intent, <params>} or None.
    Handles Indian formats: 15K / 50L / 1.5Cr / saal / lakh etc.
    """
    tl   = text.lower()
    nums = [n for n in _all_nums(tl) if n > 0]
    if not nums:
        return None

    def rate()  -> float: m = _PCT_RE.search(tl);  return float(m.group(1)) if m else None
    def years() -> int:   m = _YEAR_RE.search(tl); return int(m.group(1))   if m else None

    # ── SIP ─────────────────────────────────────────────────────────────────
    if re.search(r'\b(sip|systematic\s*invest|monthly\s*(?:invest|sip)|har\s*mahine|sip\s*karna)\b', tl):
        monthly = next((n for n in nums if 500 <= n <= 500_000), None)
        if monthly:
            return {"intent": "sip", "monthly": monthly,
                    "rate": rate() or 12.0, "years": years() or 15}

    # ── EMI / Loan ───────────────────────────────────────────────────────────
    if re.search(r'\b(emi|home\s*loan|car\s*loan|personal\s*loan|ghar\s*ka\s*loan|house\s*loan|housing\s*loan|loan\s*ki\s*emi)\b', tl):
        principal = next((n for n in sorted(nums, reverse=True) if n >= 50_000), None)
        if principal:
            return {"intent": "emi", "principal": principal,
                    "rate": rate() or 8.5, "years": years() or 20}

    # ── Tax savings ──────────────────────────────────────────────────────────
    if re.search(r'\b(80c|80d|elss|tax\s*bac|tax\s*sav|tax\s*de|kitna\s*tax|ppf\s*invest|nps\s*invest|elss\s*invest|tax\s*bachega)\b', tl):
        invest  = next((n for n in nums if 1_000 <= n <= 1_500_000), None) or 150_000
        income  = None
        if mem_profile:
            raw_inc = mem_profile.get("income", "")
            m = re.search(r'[\d.]+', raw_inc.replace('₹', '').replace(',', ''))
            if m:
                try:
                    v = float(m.group())
                    income = v * 1_00_000 if v < 1000 else v
                except ValueError:
                    pass
        if not income:
            income = next((n for n in sorted(nums, reverse=True) if n >= 3_00_000), 10_00_000)
        return {"intent": "tax", "income": income, "investment": invest}

    # ── Lumpsum ──────────────────────────────────────────────────────────────
    if re.search(r'\b(lumpsum|lump\s*sum|ek\s*baar|one\s*time|ekmushtam|single\s*invest)\b', tl):
        amount = next((n for n in sorted(nums, reverse=True) if n >= 1_000), None)
        if amount:
            return {"intent": "lumpsum", "amount": amount,
                    "rate": rate() or 12.0, "years": years() or 10}

    # ── Goal SIP ─────────────────────────────────────────────────────────────
    if re.search(r'\b(chahiye|target\s*hai|corpus\s*chahiye|goal\s*ke\s*liye|kitna\s*sip|how\s*much\s*sip|achieve\s*karna)\b', tl):
        target = next((n for n in sorted(nums, reverse=True) if n >= 10_000), None)
        if target:
            return {"intent": "goal_sip", "target": target,
                    "rate": rate() or 12.0, "years": years() or 10}

    # ── FD ───────────────────────────────────────────────────────────────────
    if re.search(r'\b(fd|fixed\s*deposit|fd\s*(?:karna|invest|mein)|bank\s*fd)\b', tl):
        principal = next((n for n in sorted(nums, reverse=True) if n >= 1_000), None)
        if principal:
            return {"intent": "fd", "principal": principal,
                    "rate": rate() or 7.0, "years": years() or 5}

    return None


# ══════════════════════════════════════════════════════════════════════════════
# SPEND ANOMALY DETECTOR  —  compares current vs prior month per category
# ══════════════════════════════════════════════════════════════════════════════

def detect_spend_anomalies(user_ctx: "UserContext") -> list[dict]:
    """
    Compare spending per category this month vs last month.
    Returns list of anomaly dicts: {category, this_month, last_month, ratio, message}
    Any category that is ≥1.5× last month's spend triggers an anomaly.
    """
    anomalies = []
    try:
        raw = user_ctx._raw
        txns = (
            (raw.get("financial") or {}).get("raw_transactions")
            or (raw.get("budget_tracker") or {}).get("raw_transactions")
            or []
        )
        if not txns:
            return []

        today    = date.today()
        this_m   = f"{today.year}-{today.month:02d}"
        prev_dt  = (today.replace(day=1) - timedelta(days=1))
        prev_m   = f"{prev_dt.year}-{prev_dt.month:02d}"

        cat_this: dict[str, float] = {}
        cat_prev: dict[str, float] = {}

        for t in txns:
            try:
                dt  = datetime.fromisoformat(str(t.get("date", "")).replace("Z", "+00:00").replace("+00:00", "")).date()
                amt = abs(float(t.get("amount", 0)))
                cat = str(t.get("category") or t.get("type") or "Other")
                typ = str(t.get("type", "")).lower()
                if typ in ("income", "credit", "salary") or amt <= 0:
                    continue
                mkey = f"{dt.year}-{dt.month:02d}"
                if mkey == this_m:
                    cat_this[cat] = cat_this.get(cat, 0) + amt
                elif mkey == prev_m:
                    cat_prev[cat] = cat_prev.get(cat, 0) + amt
            except Exception:
                continue

        THRESHOLD = 1.5  # 50% more than last month
        MIN_ABS   = 500  # only flag if absolute amount > ₹500

        for cat, this_amt in cat_this.items():
            prev_amt = cat_prev.get(cat, 0)
            if prev_amt < MIN_ABS or this_amt < MIN_ABS:
                continue
            ratio = this_amt / prev_amt
            if ratio >= THRESHOLD:
                anomalies.append({
                    "category":   cat,
                    "this_month": round(this_amt),
                    "last_month": round(prev_amt),
                    "ratio":      round(ratio, 2),
                    "message":    (
                        f"{cat} spending ₹{this_amt:,.0f} this month vs "
                        f"₹{prev_amt:,.0f} last month — {ratio:.1f}× spike"
                    ),
                })
    except Exception as e:
        log.debug("Anomaly detection error: %s", e)

    return sorted(anomalies, key=lambda x: x["ratio"], reverse=True)[:5]


# ══════════════════════════════════════════════════════════════════════════════
# DAILY BRIEFING STORE  —  persists the morning brief to disk (JSON)
# ══════════════════════════════════════════════════════════════════════════════

_BRIEF_STORE_PATH = os.path.join(os.path.dirname(__file__), ".arya_daily_brief.json")
_BRIEF_TTL_HOURS  = 20  # re-generate if older than this


def _load_stored_brief() -> dict | None:
    try:
        with open(_BRIEF_STORE_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        stored_at = datetime.fromisoformat(data.get("generated_at", "2000-01-01").replace("Z", ""))
        age_hours = (datetime.utcnow() - stored_at).total_seconds() / 3600
        if age_hours < _BRIEF_TTL_HOURS:
            return data
    except Exception:
        pass
    return None


def _save_stored_brief(brief_text: str, user_id: str, anomalies: list[dict]):
    try:
        with open(_BRIEF_STORE_PATH, "w", encoding="utf-8") as f:
            json.dump({
                "brief_text":   brief_text,
                "user_id":      user_id,
                "anomalies":    anomalies,
                "generated_at": datetime.utcnow().isoformat(),
            }, f, ensure_ascii=False, indent=2)
    except Exception as e:
        log.debug("Brief store write error: %s", e)


# ══════════════════════════════════════════════════════════════════════════════
# PROACTIVE BRIEFING ENGINE
# ══════════════════════════════════════════════════════════════════════════════

class ProactiveBriefingEngine:
    """
    Generates scheduled proactive financial briefings using LLM reasoning.
    Runs as a background asyncio task.  Stores output to disk so Arya can
    speak it on the next app open — even if the briefing was generated offline.

    Triggers:
      • Daily morning brief (7am)
      • Weekly Sunday summary
      • On-demand dashboard_brief WS request
      • Anomaly detected (spend spike ≥1.5×)
    """

    # ── Build prompt for daily brief ──────────────────────────────────────────
    @staticmethod
    def _build_brief_prompt(user_ctx: "UserContext", anomalies: list[dict]) -> str:
        name    = user_ctx.name() or "Bhai"
        fin     = user_ctx.financial

        # Pull key numbers
        nw      = _num((fin.get("net_worth") or {}).get("total"), 0)
        sr_raw  = (user_ctx._raw.get("budget_tracker") or {}).get("savings_rate", 0)
        hs_raw  = (fin.get("health_score") or {}).get("total", 0)
        bt      = user_ctx._raw.get("budget_tracker") or {}
        goals   = fin.get("goals") or []
        port    = fin.get("portfolio") or {}

        nw_str  = f"₹{nw:,.0f}" if nw else "unknown"
        sr_str  = f"{_num(sr_raw, 0):.1f}%" if sr_raw else "unknown"
        hs_str  = f"{hs_raw}/100" if hs_raw else "unknown"

        goal_behind = [g for g in goals if _num(g.get("progress"), 100) < 25]
        pnl_pct     = _num(port.get("pnl_pct"), 0)

        anomaly_lines = ""
        if anomalies:
            anomaly_lines = "\n\nSpend anomalies detected this month:\n" + "\n".join(
                f"• {a['message']}" for a in anomalies[:3]
            )

        goal_lines = ""
        if goal_behind:
            goal_lines = "\n\nGoals behind schedule:\n" + "\n".join(
                f"• {g.get('name','Goal')} — {_num(g.get('progress'),0):.0f}% complete"
                for g in goal_behind[:2]
            )

        weekday = datetime.now().strftime("%A")
        is_sunday = weekday == "Sunday"

        if is_sunday:
            style = (
                "This is the WEEKLY FINANCIAL REVIEW briefing (Sunday). "
                "Give a warm 3-sentence weekly summary — celebrate any wins, "
                "flag the biggest concern, end with a reflection question for the week ahead."
            )
        else:
            style = (
                "This is the DAILY MORNING BRIEF. "
                "2-3 sentences max — warm Hinglish like a caring IIM friend. "
                "Mention one specific number. End with one actionable question for today."
            )

        return (
            f"User: {name}\n"
            f"Net worth: {nw_str} | Savings rate: {sr_str} | Health score: {hs_str}\n"
            f"Portfolio P&L: {pnl_pct:+.1f}%"
            + anomaly_lines + goal_lines
            + f"\n\n{style}\n"
            + "IMPORTANT: Direct reply only — no preamble, no 'Sure!', no markdown."
        )

    # ── Generate the brief via LLM ────────────────────────────────────────────
    @staticmethod
    def generate(brain: "Brain", user_ctx: "UserContext", anomalies: list[dict]) -> str:
        prompt   = ProactiveBriefingEngine._build_brief_prompt(user_ctx, anomalies)
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT + user_ctx.to_prompt()},
            {"role": "user",   "content": prompt},
        ]
        try:
            result = ollama.chat(
                model   = OLLAMA_MODEL,
                messages= messages,
                stream  = False,
                options = {**OLLAMA_OPTIONS, "num_predict": 200, "temperature": 0.7},
                think   = OLLAMA_THINK,
            )
            raw = result["message"]["content"]
            return clean_display(_RE_THINK.sub("", raw)).strip()
        except Exception as e:
            log.warning("ProactiveBriefingEngine.generate error: %s", e)
            return ""

    # ── Build dashboard brief (3-sentence + anomaly list) ────────────────────
    @staticmethod
    def build_dashboard_brief(
        brain: "Brain",
        user_ctx: "UserContext",
    ) -> dict:
        """
        Generate the structured dashboard brief:
          {narrative, anomalies, generated_at}
        Checks disk cache first (4-hour TTL).
        """
        # Check disk cache
        stored = _load_stored_brief()
        if stored and stored.get("user_id") == user_ctx.user_id:
            return {
                "narrative":    stored.get("brief_text", ""),
                "anomalies":    stored.get("anomalies", []),
                "generated_at": stored.get("generated_at", ""),
                "from_cache":   True,
            }

        anomalies    = detect_spend_anomalies(user_ctx)
        brief_text   = ProactiveBriefingEngine.generate(brain, user_ctx, anomalies)
        generated_at = datetime.utcnow().isoformat() + "Z"

        if brief_text and user_ctx.user_id:
            _save_stored_brief(brief_text, user_ctx.user_id, anomalies)

        return {
            "narrative":    brief_text,
            "anomalies":    anomalies,
            "generated_at": generated_at,
            "from_cache":   False,
        }


def _sync_ollama_warm():
    try:
        for _ in ollama.chat(
            model=OLLAMA_MODEL,
            messages=[{"role": "user", "content": "hi"}],
            stream=True,
            options={**OLLAMA_OPTIONS, "num_predict": 1},
            think=OLLAMA_THINK,
        ):
            break
        log.info("Ollama warmed up (%s)", OLLAMA_MODEL)
    except Exception as e:
        log.warning("Ollama warmup failed: %s", e)


# ── Agentic Tools ─────────────────────────────────────────────────────────────
ARYA_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "create_goal",
            "description": "Create a new financial savings goal for the user in FIN-OS",
            "parameters": {
                "type": "object",
                "properties": {
                    "title":         {"type": "string",  "description": "Goal name e.g. 'House Down Payment'"},
                    "target_amount": {"type": "number",  "description": "Target amount in INR"},
                    "target_date":   {"type": "string",  "description": "Target date YYYY-MM-DD (optional)"},
                    "monthly_contribution": {"type": "number", "description": "Monthly SIP/contribution amount"},
                },
                "required": ["title", "target_amount"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "log_transaction",
            "description": "Log a financial transaction for the user",
            "parameters": {
                "type": "object",
                "properties": {
                    "amount":   {"type": "number", "description": "Amount in INR (positive=income, negative=expense)"},
                    "category": {"type": "string", "description": "Category: food/rent/emi/salary/investment/etc"},
                    "notes":    {"type": "string", "description": "Short description"},
                    "type":     {"type": "string", "enum": ["income", "expense", "investment"], "description": "Transaction type"},
                },
                "required": ["amount", "category", "type"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "set_budget",
            "description": "Set or update a monthly budget limit for a spending category",
            "parameters": {
                "type": "object",
                "properties": {
                    "category": {"type": "string"},
                    "limit":    {"type": "number", "description": "Monthly limit in INR"},
                },
                "required": ["category", "limit"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_health_score",
            "description": "Fetch the user's current financial health score",
            "parameters": {"type": "object", "properties": {}},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "schedule_sip_reminder",
            "description": "Schedule a recurring SIP reminder alert for the user",
            "parameters": {
                "type": "object",
                "properties": {
                    "amount":   {"type": "number"},
                    "day":      {"type": "integer", "description": "Day of month 1-28"},
                    "fund":     {"type": "string",  "description": "Fund name or 'general'"},
                },
                "required": ["amount", "day"],
            },
        },
    },
]


async def _execute_tool(tool_name: str, tool_args: dict, user_id: str) -> str:
    """Execute an agentic tool call and return a human-readable result."""
    if not _SB_READY or not user_id:
        return f"Cannot execute {tool_name} — Supabase not connected."

    import httpx as _hx
    headers = {
        "apikey": _SB_KEY,
        "Authorization": f"Bearer {_SB_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }

    try:
        async with _hx.AsyncClient(timeout=8.0) as c:

            if tool_name == "create_goal":
                payload = {
                    "user_id":              user_id,
                    "name":                 tool_args.get("title", "New Goal"),
                    "target_amount":        tool_args.get("target_amount", 0),
                    "current_amount":       0,
                    "target_date":          tool_args.get("target_date"),
                    "monthly_contribution": tool_args.get("monthly_contribution", 0),
                }
                r = await c.post(f"{_SB_URL}/rest/v1/goals", headers=headers, json=payload)
                if r.status_code in (200, 201):
                    return f"✅ Goal '{payload['name']}' created! Target: ₹{payload['target_amount']:,.0f}"
                return f"Goal creation failed: {r.text[:100]}"

            elif tool_name == "log_transaction":
                from datetime import date
                payload = {
                    "user_id":  user_id,
                    "amount":   tool_args.get("amount", 0),
                    "category": tool_args.get("category", "other").title(),
                    "type":     tool_args.get("type", "expense"),
                    "notes":    tool_args.get("notes", "Logged by Arya"),
                    "date":     date.today().isoformat(),
                }
                r = await c.post(f"{_SB_URL}/rest/v1/transactions", headers=headers, json=payload)
                amt = abs(payload["amount"])
                return (f"✅ Transaction logged: ₹{amt:,.0f} {payload['type']} — {payload['category']}"
                        if r.status_code in (200, 201) else f"Logging failed: {r.text[:80]}")

            elif tool_name == "set_budget":
                from datetime import date
                today = date.today()
                payload = {
                    "user_id":  user_id,
                    "category": tool_args.get("category", "other").title(),
                    "limit":    tool_args.get("limit", 0),
                    "spent":    0,
                    "month":    today.month,
                    "year":     today.year,
                }
                r = await c.post(f"{_SB_URL}/rest/v1/budgets", headers=headers, json=payload)
                return (f"✅ Budget set: {payload['category']} = ₹{payload['limit']:,.0f}/month"
                        if r.status_code in (200, 201) else f"Budget failed: {r.text[:80]}")

            elif tool_name == "get_health_score":
                r = await c.get(f"http://localhost:8001/health-score/{user_id}", timeout=5.0,
                                headers={"X-Admin-Key": os.getenv("ADMIN_API_KEY", "")} if os.getenv("ADMIN_API_KEY") else {})
                if r.status_code == 200:
                    data = r.json()
                    return f"Health Score: {data['total']}/100 ({data['tier']}) — {data['quick_win']}"
                return "Health score unavailable — alert engine not running."

            elif tool_name == "schedule_sip_reminder":
                payload = {
                    "user_id": user_id,
                    "rule_id": "SIP_MISSED",
                    "enabled": True,
                    "channels": ["in_app", "push"],
                }
                r = await c.post(f"{_SB_URL}/rest/v1/alert_preferences", headers=headers, json=payload)
                return (f"✅ SIP reminder set: ₹{tool_args.get('amount',0):,.0f} on day {tool_args.get('day',1)} of every month"
                        if r.status_code in (200, 201) else f"Reminder failed: {r.text[:80]}")

            return f"Unknown tool: {tool_name}"

    except Exception as e:
        log.error("Tool %s failed: %s", tool_name, e)
        return f"Tool error: {e}"


# ══════════════════════════════════════════════════════════════════════════════
# WEBSOCKET SERVER
# ══════════════════════════════════════════════════════════════════════════════
class Server:
    def __init__(self):
        self.mem        = Memory()
        self.stt        = STT()
        self.tts        = TTS()
        self.brain      = Brain(self.mem)
        self.user_ctx   = UserContext()
        self.mem_store  = MemoryStore()
        self.clients: set = set()
        self._lang: str | None = None
        self._autosave_task: asyncio.Task | None = None
        self._daily_brief_task: asyncio.Task | None = None
        self._mem_loaded: bool = False       # True once persistent memory restored
        self._wake_word_enabled: bool = False  # opt-in, OFF by default — see _dispatch's
                                                # "wake_word_toggle" handler for why

    async def _send(self, obj: dict):
        if not self.clients: return
        data = json.dumps(obj)
        await asyncio.gather(*[c.send(data) for c in list(self.clients)],
                             return_exceptions=True)

    # ── Persistent memory helpers ──────────────────────────────────────────

    async def load_persistent_memory(self, user_id: str):
        """
        Load saved profile + history from Supabase into self.mem.
        Called once per session when user_id is first known.
        Sends a `memory_restored` event to the frontend.
        """
        if self._mem_loaded:
            return                          # already loaded this session
        self._mem_loaded = True

        restored = await self.mem_store.load(user_id, self.mem)

        # Tell the frontend
        summary_snippet = ""
        if restored:
            # Inject prior session summary into profile_ctx so Brain sees it
            row = await self.mem_store._get(user_id)
            if row and row.get("summary"):
                self.mem.profile["_prior_summary"] = row["summary"]
                summary_snippet = row["summary"][:160]

        await self._send({
            "type":          "memory_restored",
            "restored":      restored,
            "profile_keys":  len(self.mem.profile),
            "mem_items":     len(self.mem.get_history()),
            "summary":       summary_snippet,
        })

        # Start autosave loop
        if self._autosave_task is None or self._autosave_task.done():
            self._autosave_task = asyncio.ensure_future(
                self._autosave_loop(user_id)
            )

        # On first connect with user context, check if a stored brief exists and send it
        stored = _load_stored_brief()
        if stored and stored.get("user_id") == user_id and stored.get("brief_text"):
            await self._send({
                "type":         "proactive_brief",
                "narrative":    stored["brief_text"],
                "anomalies":    stored.get("anomalies", []),
                "generated_at": stored.get("generated_at", ""),
                "trigger":      "on_connect_cached",
            })

    async def _autosave_loop(self, user_id: str):
        """Silently save memory every AUTOSAVE_INTERVAL seconds."""
        try:
            while True:
                await asyncio.sleep(AUTOSAVE_INTERVAL)
                if not self.clients:
                    break
                await self.mem_store.save(user_id, self.mem)
        except asyncio.CancelledError:
            pass

    async def _daily_briefing_loop(self):
        """
        Background task: generates a fresh daily briefing at 7am every day
        (and every Sunday for the weekly review), stores it to disk so Arya
        can speak it on the next app open.
        Runs continuously as long as the server is alive.
        """
        try:
            while True:
                now    = datetime.now()
                # Schedule next run at 7:00 AM
                target = now.replace(hour=7, minute=0, second=0, microsecond=0)
                if now >= target:
                    # Already past 7am today — schedule for tomorrow 7am
                    target = (now + timedelta(days=1)).replace(hour=7, minute=0, second=0, microsecond=0)

                wait_s = max(60, (target - now).total_seconds())
                log.info("DailyBrief: next run in %.0fh (at %s)",
                         wait_s / 3600, target.strftime("%Y-%m-%d %H:%M"))
                await asyncio.sleep(wait_s)

                # Only run if we have user context
                if not self.user_ctx._raw:
                    log.info("DailyBrief: skipping — no user context yet")
                    continue

                log.info("DailyBrief: generating morning brief for %s",
                         (self.user_ctx.user_id or "guest")[:12])
                loop = asyncio.get_event_loop()
                result = await loop.run_in_executor(
                    None,
                    ProactiveBriefingEngine.build_dashboard_brief,
                    self.brain, self.user_ctx,
                )

                if result.get("narrative") and self.clients:
                    await self._send({
                        "type":         "proactive_brief",
                        "narrative":    result["narrative"],
                        "anomalies":    result["anomalies"],
                        "generated_at": result["generated_at"],
                        "trigger":      "daily_7am",
                    })
                    log.info("DailyBrief: sent to client (%d chars)", len(result["narrative"]))

        except asyncio.CancelledError:
            pass
        except Exception as e:
            log.error("DailyBriefingLoop error: %s", e)

    async def save_session_memory(self, user_id: str):
        """
        Called on disconnect. Generates an LLM summary and saves everything.
        Runs in a background thread so it doesn't block the WS close.
        """
        if not user_id or not self.mem.get_history():
            return
        loop = asyncio.get_event_loop()
        summary = await loop.run_in_executor(
            None, self.brain.generate_summary, self.mem
        )
        await self.mem_store.save(
            user_id, self.mem,
            summary=summary or None,
            increment_session=True,
        )
        log.info("Session memory saved for user %s", user_id[:8])

    async def handler(self, ws):
        # Cross-site WebSocket hijacking: a browser lets any web page open this socket, so the page's Origin is checked.
        try:
            origin = ws.request.headers.get("Origin")
        except AttributeError:                      # older websockets versions
            origin = getattr(ws, "request_headers", {}).get("Origin")
        if not _sec.origin_allowed(origin):
            log.warning("Rejected WebSocket from origin %r", str(origin)[:80])
            await ws.close(1008, "Origin not allowed")
            return
        # Single-client mode — reject extra connections, never close the live one
        if self.clients:
            log.info("Extra connection rejected (already have 1 client)")
            await ws.close(1008, "Single-client mode")
            return
        self.clients.add(ws)
        log.info("Connected (1)")
        await ws.send(json.dumps({
            "type":       "ready",
            "model":      OLLAMA_MODEL,
            "tts_native": True,
            "tts_engine": "Edge Neural",
            "stt_engine": f"Whisper {WHISPER_SIZE}",
            "whisper":    WHISPER_SIZE,
            "sarvam":     False,
            "version":    "v10",
            "langs":      ["english", "hindi", "hinglish"],
        }))
        try:
            async for raw in ws:
                try:
                    msg = json.loads(raw)
                except json.JSONDecodeError:
                    log.warning("Malformed JSON from client — message ignored")
                    continue
                try:
                    await self._dispatch(ws, msg)
                except websockets.exceptions.ConnectionClosed:
                    raise  # let outer handler catch it
                except Exception:
                    log.exception("_dispatch error — connection kept alive")
                    try:
                        await ws.send(json.dumps({
                            "type": "status",
                            "text": "Internal error — please retry.",
                        }))
                    except Exception as send_err:
                        log.debug("Failed to send error response to client: %s", send_err)
        except websockets.exceptions.ConnectionClosed:
            pass
        finally:
            self.clients.discard(ws)
            # Save memory before clearing context
            uid = self.user_ctx.user_id
            if uid and self.mem.get_history():
                asyncio.ensure_future(self.save_session_memory(uid))
            # Cancel autosave loop
            if self._autosave_task and not self._autosave_task.done():
                self._autosave_task.cancel()
            # Reset session state flags
            self._mem_loaded = False
            # SECURITY: clear user context on disconnect — no data persists in RAM
            self.user_ctx.clear()
            log.info("Disconnected (%d) — memory saved, context cleared", len(self.clients))

    async def _dispatch(self, ws, msg: dict):
        t = msg.get("type")
        if t == "text_input":
            text = msg["text"].strip()
            if not text: return
            tl = text.lower()
            # Explicit language switches
            if any(kw in tl for kw in _HINGLISH_WORDS):
                self._lang = "hinglish"
                await self._send({"type": "tts_lang_changed", "lang": "hinglish"})
            elif any(kw in tl for kw in _HINDI_WORDS):
                self._lang = "hindi"
                await self._send({"type": "tts_lang_changed", "lang": "hindi"})
            elif any(kw in tl for kw in _ENGLISH_WORDS):
                self._lang = None
                await self._send({"type": "tts_lang_changed", "lang": "auto"})
            # Implicit hinglish detection (desi casual words)
            elif self._lang is None:
                detected = detect_lang(text)
                if detected == "hinglish":
                    self._lang = "hinglish"
            lang = self._lang or "english"
            await self._pipeline(text, lang, self.user_ctx)

        elif t == "audio_chunk":
            await self._from_audio(bytes(msg["data"]))

        elif t == "wake_word_toggle":
            # Explicit per-session opt-in/out — there is no default-on always-
            # listening mode. The frontend only starts streaming raw mic audio
            # after the user flips this on; flipping off here doesn't stop the
            # browser's mic capture by itself, the frontend handles that side.
            self._wake_word_enabled = bool(msg.get("enabled", False))
            if self._wake_word_enabled:
                # The model keeps a rolling audio-context buffer across
                # predict() calls (needed since one 80ms frame alone has no
                # word in it) — without resetting, a fresh "start listening"
                # can briefly inherit leftover context from whatever was
                # streamed the last time wake-word mode was on, since the
                # model instance is a long-lived module-level singleton, not
                # per-session. Observed this for real as a transient false
                # trigger right after a prior detection; reset() before each
                # fresh session closes it.
                _get_wake_word_model().reset()
            log.info("Wake word detection %s", "enabled" if self._wake_word_enabled else "disabled")
            await self._send({"type": "wake_word_state", "enabled": self._wake_word_enabled})

        elif t == "wake_audio_frame":
            # Small raw PCM16 mono 16kHz chunks streamed continuously while
            # wake-word mode is on — NOT the same path as "audio_chunk" above,
            # which is one full recording sent after the user stops talking.
            if not self._wake_word_enabled:
                return  # ignore stray frames if the toggle raced the client's stop
            try:
                frame = np.array(msg["data"], dtype=np.int16)
            except (KeyError, ValueError, TypeError):
                return
            model = _get_wake_word_model()
            # debounce_time: one spoken "Hey Jarvis" spans several 80ms frames,
            # each independently scoring above threshold — without this,
            # confirmed for real (7 separate detection events for one
            # utterance in testing). 2s is long enough to cover one utterance,
            # short enough not to swallow a deliberate, quick repeat.
            scores = model.predict(
                frame,
                threshold={WAKE_WORD_MODEL_KEY: WAKE_WORD_THRESHOLD},
                debounce_time=2.0,
            )
            score = scores.get(WAKE_WORD_MODEL_KEY, 0.0)
            if score >= WAKE_WORD_THRESHOLD:
                log.info("Wake word detected (score=%.3f)", score)
                await self._send({"type": "wake_detected", "score": round(float(score), 3)})

        elif t == "user_context":
            # Structured user profile from finos-context.js (via postMessage → iframe → WS)
            # identity comes from the verified session token only; a `user_id` sent by the page is discarded
            msg["user_id"] = await asyncio.to_thread(_sec.verified_user_id, msg.pop("access_token", None), _SB_URL, _SB_KEY)
            accepted = self.user_ctx.ingest(msg)
            if accepted:
                name  = self.user_ctx.name()
                phase = self.user_ctx._phase
                uid   = self.user_ctx.user_id
                log.info("UserContext accepted: %s | %s | phase=%s",
                         name or "guest", (uid or "no-uid")[:12], phase)

                # ── Load persistent memory from Supabase (first time only) ──
                if uid and not self._mem_loaded:
                    asyncio.ensure_future(self.load_persistent_memory(uid))

                # Confirm receipt to frontend
                await ws.send(json.dumps({
                    "type":    "context_ack",
                    "phase":   phase,
                    "name":    name,
                    "user_id": (uid or "")[:12] + "…",
                }))

                # Merge identity + profile data into Memory so Brain has it immediately
                if name and "name" not in self.mem.profile:
                    self.mem.profile["name"] = name
                identity = self.user_ctx.identity
                prof     = self.user_ctx.profile
                if identity.get("income_range") and "income" not in self.mem.profile:
                    self.mem.profile["income"] = f"₹{identity['income_range']}/yr"
                if identity.get("life_stage") and "life_stage" not in self.mem.profile:
                    self.mem.profile["life_stage"] = identity["life_stage"]
                if identity.get("city") and "city" not in self.mem.profile:
                    self.mem.profile["city"] = identity["city"]
                if identity.get("financial_dna") and "financial_dna" not in self.mem.profile:
                    self.mem.profile["financial_dna"] = identity["financial_dna"]
                if identity.get("mindset") and "mindset" not in self.mem.profile:
                    self.mem.profile["mindset"] = identity["mindset"]
                # Interests / curiosity from DB profile
                interests = prof.get("interests") or identity.get("interests")
                if interests and "interests" not in self.mem.profile:
                    self.mem.profile["interests"] = interests if isinstance(interests, str) else ", ".join(interests)
                # Onboarding signals → goals / risk
                ob = self.user_ctx.onboarding
                if ob.get("risk") and "risk_appetite" not in self.mem.profile:
                    self.mem.profile["risk_appetite"] = ob["risk"]
                if ob.get("lifePOV") and "money_philosophy" not in self.mem.profile:
                    self.mem.profile["money_philosophy"] = ob["lifePOV"]
                # Budget quick facts
                bt = self._raw.get("budget_tracker") if hasattr(self, '_raw') else self.user_ctx._raw.get("budget_tracker")
                bt = self.user_ctx._raw.get("budget_tracker") or {}
                if bt and _num(bt.get("income_monthly"), 0) > 0:
                    self.mem.profile["monthly_income"] = f"₹{_num(bt['income_monthly'],0):,.0f}"
                    if bt.get("savings_rate") is not None:
                        self.mem.profile["savings_rate"] = f"{_num(bt['savings_rate'],0):.1f}%"
                    if bt.get("fire_number"):
                        self.mem.profile["fire_number"] = f"₹{_num(bt['fire_number'],0):,.0f}"

                # Broadcast updated profile card to frontend
                await self._send({"type":    "memories",
                                   "data":    self.mem.recent()})
            else:
                await ws.send(json.dumps({
                    "type":    "context_ack",
                    "phase":   "rejected",
                    "reason":  "user_id mismatch — security check failed",
                }))

        elif t == "personalize_content":
            # Frontend sends page + user context → agent returns personalised highlights
            # { page: "learn-equity", sections: [...], user_archetype: "...", knowledge_gaps: [...] }
            page      = msg.get("page", "unknown")
            sections  = msg.get("sections", [])
            archetype = msg.get("user_archetype") or self.user_ctx.identity.get("financial_dna") or "Explorer"
            gaps      = msg.get("knowledge_gaps", [])

            prompt = (
                f"User archetype: {archetype}. Knowledge gaps: {', '.join(gaps) or 'none identified'}.\n"
                f"Learning page: {page}.\n"
                f"Available sections: {', '.join(sections[:10]) if sections else 'all sections'}.\n\n"
                f"Return a JSON object with:\n"
                f"  highlight_sections: [list of section names most relevant for this archetype]\n"
                f"  skip_sections: [list of sections already well-understood given gaps]\n"
                f"  focus_order: [ordered list by priority]\n"
                f"  quiz_questions: [3 questions with options and correct answer index]\n"
                f"  callout: one Hinglish sentence connecting this module to their top goal\n"
                f"Reply ONLY with valid JSON."
            )

            loop = asyncio.get_event_loop()
            def _personalise():
                try:
                    result = ollama.chat(
                        model=OLLAMA_MODEL,
                        messages=[
                            {"role": "system", "content": "You are a financial curriculum personaliser. Return only valid JSON. No markdown fences."},
                            {"role": "user", "content": prompt},
                        ],
                        stream=False,
                        options={**OLLAMA_OPTIONS, "num_predict": 400, "temperature": 0.4},
                        think=OLLAMA_THINK,
                    )
                    import re as _re
                    raw = result["message"]["content"]
                    raw = _re.sub(r'<think>.*?</think>', '', raw, flags=_re.DOTALL|_re.IGNORECASE)
                    raw = _re.sub(r'```(?:json)?|```', '', raw).strip()
                    return raw
                except Exception as e:
                    return f'{{"error": "{e}"}}'

            raw_json = await loop.run_in_executor(None, _personalise)
            await ws.send(json.dumps({
                "type":    "personalize_content_result",
                "page":    page,
                "payload": raw_json,
            }))

        elif t == "behavioral_analysis":
            # Full behavioral DNA analysis — receives quiz responses + spending signals
            # Returns bias profile, debrief text, recommended strategy
            responses   = msg.get("responses", {})       # { q_id: selected_option }
            scores      = msg.get("scores", [50,50,50,50,50])  # five DNA dimensions
            archetype   = msg.get("archetype", "Explorer")
            trade_stats = msg.get("trade_stats", {})      # optional: win_rate, avg_loss etc.

            prompt = f"""
You are a behavioral finance psychologist trained in Kahneman-Tversky, Thaler, and Ariely.

User DNA scores (0-100): Risk={scores[0] if len(scores)>0 else 50}, Security={scores[1] if len(scores)>1 else 50}, Status={scores[2] if len(scores)>2 else 50}, Discipline={scores[3] if len(scores)>3 else 50}, Growth={scores[4] if len(scores)>4 else 50}
Archetype: {archetype}
Trade stats (if available): {trade_stats or 'none'}

Analyse and return as JSON:
{{
  "primary_bias": "<one bias name e.g. loss_aversion>",
  "secondary_bias": "<one bias name>",
  "cognitive_traps": ["<trap1>", "<trap2>"],
  "stress_triggers": ["<trigger1>", "<trigger2>"],
  "optimal_strategy": "<one sentence recommended approach>",
  "risk_instruments": ["<instrument1>", "<instrument2>"],
  "annual_cost_estimate": <estimated annual ₹ cost of biases>,
  "debrief": "<3-sentence warm Hinglish debrief — like a psychologist friend. Name the bias, explain how it shows up in their behaviour, give one concrete habit to fix it>"
}}

Reply ONLY with valid JSON. No markdown.
""".strip()

            loop = asyncio.get_event_loop()
            def _analyse():
                try:
                    result = ollama.chat(
                        model=OLLAMA_MODEL,
                        messages=[
                            {"role": "system", "content": "You are a behavioral finance psychologist. Reply only with JSON. No markdown."},
                            {"role": "user", "content": prompt},
                        ],
                        stream=False,
                        options={**OLLAMA_OPTIONS, "num_predict": 500, "temperature": 0.5},
                        think=OLLAMA_THINK,
                    )
                    import re as _re
                    raw = result["message"]["content"]
                    raw = _re.sub(r'<think>.*?</think>', '', raw, flags=_re.DOTALL|_re.IGNORECASE)
                    raw = _re.sub(r'```(?:json)?|```', '', raw).strip()
                    return raw
                except Exception as e:
                    return f'{{"error": "{e}", "debrief": "Analysis unavailable — Ollama offline?"}}'

            raw_json = await loop.run_in_executor(None, _analyse)
            await ws.send(json.dumps({
                "type":    "behavioral_analysis_result",
                "payload": raw_json,
            }))

            # Also speak the debrief via TTS
            try:
                import json as _json
                parsed = _json.loads(raw_json)
                debrief = parsed.get("debrief", "")
                if debrief:
                    await self._pipeline(
                        f"[BEHAVIORAL DEBRIEF — speak this warmly]: {debrief}",
                        self._lang or "hinglish",
                        self.user_ctx,
                    )
            except Exception:
                pass

        elif t == "dashboard_brief":
            # Frontend requests structured dashboard brief (with anomaly detection)
            # Returns cached result if <4 hours old, else generates fresh
            if not self.user_ctx._raw:
                await ws.send(json.dumps({
                    "type":      "dashboard_brief_result",
                    "narrative": "",
                    "anomalies": [],
                    "error":     "No user context — send user_context first",
                }))
                return

            log.info("dashboard_brief requested by client")
            force = bool(msg.get("force", False))

            # Clear cache if force-refresh
            if force and os.path.exists(_BRIEF_STORE_PATH):
                try:    os.unlink(_BRIEF_STORE_PATH)
                except (FileNotFoundError, PermissionError, OSError): pass

            loop = asyncio.get_event_loop()
            try:
                result = await asyncio.wait_for(
                    loop.run_in_executor(
                        None,
                        ProactiveBriefingEngine.build_dashboard_brief,
                        self.brain, self.user_ctx,
                    ),
                    timeout=30.0
                )
            except asyncio.TimeoutError:
                log.warning("Dashboard brief timed out after 30s")
                result = {"error": "Brief generation timed out", "anomalies": []}

            await ws.send(json.dumps({
                "type":         "dashboard_brief_result",
                "narrative":    result.get("narrative", ""),
                "anomalies":    result.get("anomalies", []),
                "generated_at": result.get("generated_at", ""),
                "from_cache":   result.get("from_cache", False),
            }))

            # Announce anomalies proactively (speak them if client is voice-connected)
            anomalies = result.get("anomalies", [])
            if anomalies and not result.get("from_cache"):
                top = anomalies[0]
                _cat       = top.get('category', 'Unknown')
                _this_mo   = top.get('this_month') or 0
                _ratio     = top.get('ratio') or 1.0
                spike_text = (
                    f"Ek anomaly mili — {_cat} ka kharcha is mahine "
                    f"₹{_this_mo:,} hai, last month se {_ratio:.1f}× zyada tha."
                )
                await self._pipeline(
                    f"[PROACTIVE ANOMALY — speak this naturally]: {spike_text}",
                    self._lang or "hinglish",
                    self.user_ctx,
                )

        elif t == "clear_memory":
            uid = self.user_ctx.user_id
            self.mem.clear()
            self.user_ctx.clear()   # also wipe user context on explicit clear
            self._lang        = None
            self._mem_loaded  = False
            # Wipe Supabase row too
            if uid:
                asyncio.ensure_future(self.mem_store.clear(uid))
            await self._send({"type": "memories", "data": []})
            await self._send({"type": "status",  "text": "Memory cleared — fresh start! 🧹"})

        elif t == "get_memories":
            data = self.mem.recent()
            prior = self.mem.profile.get("_prior_summary")
            await ws.send(json.dumps({
                "type":          "memories",
                "data":          data,
                "prior_summary": prior or "",
                "mem_loaded":    self._mem_loaded,
            }))

        elif t == "set_language":
            lang = msg.get("lang", "auto")
            self._lang = None if lang == "auto" else lang
            await self._send({"type": "tts_lang_changed", "lang": lang})

    async def _pipeline(self, user_text: str, lang: str = "english",
                        user_ctx: "UserContext | None" = None):
        loop = asyncio.get_event_loop()
        t0   = time.monotonic()
        await self._send({"type": "pipeline_start"})
        await self._send({"type": "user_transcript", "text": user_text})
        await self._send({"type": "state", "state": "thinking"})

        # ── Intent detection + RAC context ────────────────────────────────
        rac_intent = _classify_intent(user_text)
        log.info("Detected intent: %s", rac_intent)

        # ── Semantic memory recall ─────────────────────────────────────────
        semantic_memories: list[str] = []
        uid = user_ctx.user_id if user_ctx else None
        if uid:
            try:
                semantic_memories = await _semantic_memory.recall(uid, user_text, k=3)
                if semantic_memories:
                    log.info("SemanticMemory: recalled %d memories for intent=%s", len(semantic_memories), rac_intent)
            except Exception as _sme:
                log.debug("SemanticMemory recall error: %s", _sme)

        # ── Calculator intent detection ────────────────────────────────────
        llm_user_text = user_text   # may be augmented with exact calc numbers
        try:
            intent = detect_calc_intent(user_text, self.mem.profile)
            if intent:
                calc_res = CalcEngine.compute(intent)
                if calc_res:
                    # Send card to frontend immediately — before LLM starts streaming
                    await self._send({"type": "calc_result", "data": calc_res})
                    # Inject exact numbers into the LLM prompt so it speaks them correctly
                    llm_user_text = (
                        user_text
                        + "\n\n[CALCULATOR RESULT — use these EXACT numbers, do NOT recalculate]:\n"
                        + CalcEngine.format_for_llm(calc_res)
                        + "\nSpeak the key result first, then briefly explain. Keep it 2–3 sentences."
                    )
                    log.info("CalcEngine: %s intent → key figure %s",
                             intent["intent"],
                             CalcEngine.fmt_inr(
                                 calc_res.get("maturity") or calc_res.get("emi") or
                                 calc_res.get("best_tax") or calc_res.get("monthly") or 0
                             ))
        except Exception as _ce:
            log.warning("CalcEngine: %s", _ce)
        # ──────────────────────────────────────────────────────────────────

        # ── Agentic tool-use (non-streaming check) ─────────────────────────
        # Run a quick non-streaming check with tools to see if Ollama wants to call one
        tool_result_text: str = ""
        try:
            _tool_msgs = (
                [{"role": "system", "content": SYSTEM_PROMPT}]
                + self.mem.get_history()[-4:]
                + [{"role": "user", "content": llm_user_text}]
            )
            _tool_resp = await loop.run_in_executor(
                None,
                lambda: ollama.chat(
                    model=OLLAMA_MODEL,
                    messages=_tool_msgs,
                    stream=False,
                    tools=ARYA_TOOLS,
                    options={**OLLAMA_OPTIONS, "num_predict": 200, "temperature": 0.2},
                    think=False,
                ),
            )
            _tool_calls = (_tool_resp.get("message") or {}).get("tool_calls") or []
            if _tool_calls:
                tool_results = []
                for tc in _tool_calls:
                    fn = tc.get("function") or {}
                    t_name = fn.get("name", "")
                    t_args = fn.get("arguments") or {}
                    if isinstance(t_args, str):
                        try:
                            t_args = json.loads(t_args)
                        except Exception:
                            t_args = {}
                    log.info("Agentic tool call: %s(%s)", t_name, t_args)
                    result = await _execute_tool(t_name, t_args, uid or "")
                    tool_results.append(result)
                    await self._send({"type": "tool_result", "tool": t_name, "result": result})
                tool_result_text = "\n".join(tool_results)
                # Prepend tool results into the user message for the streaming LLM call
                llm_user_text = (
                    llm_user_text
                    + f"\n\n[TOOL RESULT — confirm this to the user naturally]:\n{tool_result_text}"
                )
        except Exception as _te:
            log.debug("Agentic tool-use check error: %s", _te)
        # ──────────────────────────────────────────────────────────────────

        try:
            _DONE = object()
            q: asyncio.Queue = asyncio.Queue()

            def _produce():
                try:
                    for tok, full in self.brain.stream(
                        llm_user_text, lang, user_ctx,
                        semantic_memories=semantic_memories,
                    ):
                        loop.call_soon_threadsafe(q.put_nowait, (tok, full))
                except Exception as e:
                    loop.call_soon_threadsafe(q.put_nowait, e)
                finally:
                    loop.call_soon_threadsafe(q.put_nowait, _DONE)

            threading.Thread(target=_produce, daemon=True).start()

            buf       = ""
            full      = ""
            seq       = 0
            in_think  = False
            think_buf = ""
            last_tok_at = time.monotonic()
            sem   = asyncio.Semaphore(MAX_TTS_CONCURRENT)
            tasks: list[asyncio.Task] = []

            async def _tts(text: str, s: int):
                async with sem:
                    c = clean_tts(text)
                    if not c: return
                    try:
                        mp3 = await asyncio.wait_for(
                            self.tts.speak(c, lang), timeout=10.0)
                        await self._send({"type": "audio_seq",
                                          "data": base64.b64encode(mp3).decode(),
                                          "format": "mp3", "seq": s})
                    except Exception as e:
                        log.warning("TTS seq %d: %s", s, e)

            def _flush(text: str):
                nonlocal seq
                s = text.strip()
                if len(s) < 3: return
                tasks.append(asyncio.ensure_future(_tts(s, seq)))
                seq += 1

            while True:
                # Timeout: if no token arrives within LLM_FIRST_TOKEN_TIMEOUT seconds, give up
                try:
                    item = await asyncio.wait_for(q.get(), timeout=LLM_FIRST_TOKEN_TIMEOUT)
                except asyncio.TimeoutError:
                    log.warning("LLM stream timeout — no token in %ds", LLM_FIRST_TOKEN_TIMEOUT)
                    await self._send({"type": "status",
                                      "text": "Thoda slow chal raha hai — ek baar phir try karo."})
                    break

                if item is _DONE: break
                if isinstance(item, Exception): raise item
                tok, full = item
                last_tok_at = time.monotonic()

                # ── Think-block filter ─────────────────────────────────────
                # Works for both single-token <think> and split-token cases
                if in_think:
                    think_buf += tok
                    if "</think>" in think_buf.lower():
                        in_think  = False
                        after     = re.split(r'</think>', think_buf, maxsplit=1,
                                             flags=re.IGNORECASE)[-1]
                        think_buf = ""; tok = after
                    else:
                        continue
                else:
                    # Accumulate into a sliding window to catch split <think> tags
                    _probe = (buf[-20:] + tok).lower() if buf else tok.lower()
                    if "<think>" in _probe and not in_think:
                        in_think = True
                        # Split on <think> — keep content before it
                        before_think = re.split(r'<think>', _probe, maxsplit=1,
                                                flags=re.IGNORECASE)[0]
                        tok = before_think
                        think_buf = ""

                buf += tok
                if tok:
                    await self._send({"type": "token", "text": tok})
                if any(c in tok for c in SENTENCE_ENDS):
                    s = buf.strip()
                    if len(s) >= MIN_SENTENCE_CHARS:
                        _flush(s); buf = ""

            # Flush any remaining buffered text
            if buf.strip():
                _flush(buf)

            # If full response was all think-block (nothing displayed), give a fallback
            display_text = _RE_THINK.sub("", full).strip()
            if not display_text and full:
                log.warning("LLM response was pure think-block — sending fallback")
                display_text = "Ek second, dobara try karo."
                full = display_text
                _flush(display_text)

            await self._send({"type": "reply_done", "text": full,
                               "display": clean_display(full)})
            log.info("%.1fs | %d chars | %d TTS", time.monotonic()-t0, len(full), seq)

            # ── Store semantic memory for this exchange ────────────────────
            if uid and user_text.strip():
                try:
                    asyncio.ensure_future(
                        _semantic_memory.store(
                            uid,
                            f"User asked: {user_text[:200]}. Arya said: {_RE_THINK.sub('', full).strip()[:200]}",
                            category=rac_intent,
                        )
                    )
                except Exception as _sms_e:
                    log.debug("SemanticMemory store schedule error: %s", _sms_e)

            if tasks:
                await self._send({"type": "state", "state": "speaking"})
                await asyncio.gather(*tasks, return_exceptions=True)

            await self._send({"type": "audio_seq_done", "total": seq})
            if seq == 0:
                await self._send({"type": "tts_fallback",
                                  "text": clean_tts(full), "lang": lang})

        except Exception as e:
            log.exception("Pipeline failed")
            err_str = str(e).lower()
            # Classify error type for user-friendly messages
            if "remoteprotocolerror" in err_str or "server disconnected" in err_str or "connection refused" in err_str:
                msg = "Ollama se connection toot gaya — thoda ruko aur phir try karo. 🔄"
                # Attempt a quick reconnect ping to Ollama
                try:
                    import httpx as _hx
                    _hx.get("http://localhost:11434/api/version", timeout=2)
                    msg = "Thodi der ki dikkat thi — ab ready hai! Dobara try karo. ✅"
                except Exception:
                    msg = "AI engine abhi busy hai — 10 second mein dobara try karo. ⏳"
            elif "timeout" in err_str or "timedout" in err_str:
                msg = "Response aane mein time lag gaya — thoda simple sawaal poocho ya dobara try karo."
            elif "model" in err_str and "not found" in err_str:
                msg = f"Model '{OLLAMA_MODEL}' nahi mila — 'ollama pull {OLLAMA_MODEL}' run karo."
            else:
                msg = "Thodi technical dikkat hui — ek baar aur try karo yaar. 🙏"
            await self._send({
                "type": "status",
                "text": msg,
            })
        finally:
            await self._send({"type": "state", "state": "idle"})

    async def _from_audio(self, data: bytes):
        if _sec.audio_kind(data) is None:           # empty, over the size cap, or not a recognised audio container
            await self._send({"type": "status", "text": "Audio not accepted (too large or unsupported format)."})
            return
        await self._send({"type": "state", "state": "transcribing"})
        tmp_in = tmp_wav = None
        try:
            is_wav = data[:4] == b'RIFF'
            if not is_wav:
                ext = ('.webm' if data[:4] == b'\x1a\x45\xdf\xa3'
                       else '.ogg' if data[:4] == b'OggS' else '.bin')
                with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as f:
                    f.write(data); tmp_in = f.name
                with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
                    tmp_wav = f.name
                loop = asyncio.get_event_loop()
                r = await loop.run_in_executor(None, lambda: subprocess.run(
                    ['ffmpeg', '-y', *_sec.FFMPEG_INPUT_FLAGS, '-i', tmp_in,
                     '-ar', '16000', '-ac', '1', '-f', 'wav', tmp_wav],
                    capture_output=True, timeout=15))
                if r.returncode != 0:
                    await self._send({"type": "status",
                                      "text": "ffmpeg failed — brew install ffmpeg"})
                    return
                wav = tmp_wav
            else:
                with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
                    f.write(data); tmp_wav = f.name
                wav = tmp_wav

            loop = asyncio.get_event_loop()
            try:
                text, lang = await asyncio.wait_for(
                    loop.run_in_executor(None, self.stt.transcribe, wav), timeout=20.0)
            except asyncio.TimeoutError:
                text, lang = "", "english"
            except Exception as e:
                log.error("STT: %s", e); text, lang = "", "english"

            if text:
                tl = text.lower()
                # Explicit language switch via voice
                if any(kw in tl for kw in _HINGLISH_WORDS):
                    self._lang = "hinglish"
                elif any(kw in tl for kw in _HINDI_WORDS):
                    self._lang = "hindi"
                elif any(kw in tl for kw in _ENGLISH_WORDS):
                    self._lang = None
                elif self._lang is None:
                    # Auto-detect from transcribed speech
                    auto = detect_lang(text)
                    if auto in ("hindi", "hinglish"):
                        self._lang = auto
                lang = self._lang or "english"

                await self._send({"type": "detected_lang", "lang": lang})
                await self._pipeline(text, lang, self.user_ctx)
            else:
                await self._send({"type": "status",
                                  "text": "Sunai nahi diya — phir ek baar bolo."})

        except FileNotFoundError:
            await self._send({"type": "status",
                               "text": "ffmpeg not found — brew install ffmpeg"})
        except Exception as e:
            log.error("Audio: %s", e)
            await self._send({"type": "status", "text": "Audio error - please try again."})
        finally:
            await self._send({"type": "state", "state": "idle"})
            for p in (tmp_in, tmp_wav):
                if p and os.path.exists(p):
                    try: os.unlink(p)
                    except: pass

    async def serve(self):
        ssl_ctx = _build_ssl_ctx()
        log.info("FIN-OS v10  wss://%s:%d  LLM=%s  STT=Whisper-%s",
                 WS_HOST, WS_PORT, OLLAMA_MODEL, WHISPER_SIZE)
        await asyncio.gather(
            asyncio.get_event_loop().run_in_executor(None, _sync_ollama_warm),
            self.tts.warmup(),
        )
        # Start HTTPS Ollama proxy (port 8766) — allows Vercel site to reach local Ollama
        await _start_https_proxy(ssl_ctx)
        # Start daily briefing background loop
        self._daily_brief_task = asyncio.ensure_future(self._daily_briefing_loop())
        async with websockets.serve(self.handler, WS_HOST, WS_PORT,
                                    ssl=ssl_ctx,
                                    max_size=_sec.MAX_WS_MESSAGE_BYTES,
                                    ping_interval=None):
            log.info("Ready — wss://127.0.0.1:%d  |  https proxy: 127.0.0.1:%d", WS_PORT, PROXY_PORT)
            await asyncio.Future()

if __name__ == "__main__":
    asyncio.run(Server().serve())
