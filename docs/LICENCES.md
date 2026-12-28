# DOC-18 Licence and dependency register
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: project owner   Reader: owner, counsel   Answers: what we depend on and under which licence
Classification: internal
Source of truth: `mobile/package.json`, `services/*/requirements.txt`, installed package metadata
Current as of: f20f7c0, 2026-12-23

Not legal advice. Direct dependencies only. The repository has no `LICENSE` file.

## Read this first
`pymupdf` 1.25.1, used by `services/rag-engine/`, is **AGPL-3.0**. Offering that service to others over a network can carry source-release duties. [UNKNOWN: acceptable, replace, or buy a licence -> counsel]

## Checked
| Component | Licence | Read from |
| --- | --- | --- |
| Mobile runtime packages (Expo, React, React Native and the rest of `dependencies`) | MIT | `mobile/node_modules/*/package.json`, 2026-12-23 |
| `typescript` (dev) | Apache-2.0 | same |
| rag-engine: fastapi, beautifulsoup4, presidio-analyzer, redis | MIT | venv metadata |
| rag-engine: uvicorn, httpx, torch | BSD-3-Clause | venv metadata |
| rag-engine: rq, feedparser | BSD-2-Clause | venv metadata |
| rag-engine: qdrant-client, sentence-transformers | Apache-2.0 | venv metadata |
| rag-engine: pymupdf | AGPL-3.0 | venv metadata |

## NOT VERIFIED
Python packages of the other services and `voiceagent/`; `News1/`; CDN libraries and fonts loaded by pages; images from Unsplash; models (bge-m3, qwen, Whisper, Gemini via OpenRouter, Edge TTS service terms); Zerodha, Yahoo and NSE data terms.

## Read on 2026-12-27
32 installed packages were read from the metadata in `services/rag-engine/.venv` and `voiceagent/.venv`.

| Component | Licence |
| --- | --- |
| `pymupdf` | AGPL-3.0 |
| `edge-tts` (voice agent) | LGPL-3.0 |
| The other 30 | MIT, BSD, Apache-2.0, MIT-CMU (`pillow`) and numpy's combined permissive notice |

LGPL generally allows use as an unmodified library; whether that is enough here is a question for counsel.

Not read, because the package is not installed here or its files were offloaded: `cachetools`, `casparser`, `faster-whisper`, `flask`, `flask-cors`, `gunicorn`, `lxml`, `ollama`, `openpyxl`, `pandas`, `pdfplumber`, `psutil`, `py-vapid`, `pytesseract`, `pytest-asyncio`, `pywebpush`, `slowapi`, `structlog`, `supabase`, `ta`, `trafilatura`, `weasyprint`, `yfinance`. Their licences are NOT VERIFIED.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First register; AGPL dependency found |
| 1.1 | 2026-12-27 | documentation engineer | Python metadata re-read; LGPL dependency added |
