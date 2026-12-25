# DOC-21 Environment switches
Version: 1.0   Date: 2026-12-25   Status: DRAFT
Owner: documentation   Reader: builder   Answers: which settings the servers read
Classification: internal
Source of truth: `getenv` and `process.env` calls
Current as of: 3e01d009, 2026-12-25. Generated from the code; descriptions are not reviewed.

Defaults are the literal second argument in code, where one exists. Secret values are never listed.

| Name | Default in code | Read in |
| --- | --- | --- |
| `ADMIN_API_KEY` | - | `services/alerts/alert-engine.py`, `voiceagent/agent.py` |
| `ALERTS_AUTH` | `"required"` | `services/alerts/alert-engine.py` |
| `ALERTS_CORS` | `"https://finos1.vercel.app"` | `services/alerts/alert-engine.py` |
| `ALERTS_HOST` | `"127.0.0.1"` | `services/alerts/alert-engine.py` |
| `ALLOWED_ORIGINS` | `"http://localhost:3000,http://localhost:5173,http:` | `app.py`, `services/stock-engine/backend/app/main.py` |
| `ANTHROPIC_API_KEY` | - | `Porfolio Analyser/server.py` |
| `ARYA_ADMIN_TOKEN` | - | `services/arya-ai/config.py` |
| `ARYA_CHAT_CONCURRENCY` | `"4"` | `services/arya-ai/server.py` |
| `ARYA_CORS` | `"http://localhost:7474,http://127.0.0.1:7474,https` | `services/arya-ai/config.py` |
| `ARYA_HOST` | `"0.0.0.0"` | `services/arya-ai/config.py` |
| `ARYA_KITE_OPENER_PORTS` | `"3000,5173,7474,8000,8080,8081,8082"` | `services/arya-ai/server.py` |
| `ARYA_PORT` | `7475` | `services/arya-ai/config.py` |
| `ARYA_RATE_LIMITS` | - | `services/arya-ai/ratelimit.py` |
| `ARYA_TRUST_PROXY` | `""` | `services/arya-ai/ratelimit.py` |
| `DOCAI_CORS` | `"https://finos1.vercel.app"` | `services/document-ai/server.py` |
| `FINOS_HEALTH_TIMEOUT` | `"2.5"` | `services/gateway/health_aggregator.py` |
| `FINOS_SERVICES_JSON` | `"null"` | `services/gateway/health_aggregator.py` |
| `FLASK_DEBUG` | `"false"` | `app.py` |
| `KITE_API_KEY` | - | `services/arya-ai/config.py`, `services/arya-ai/data/kite.py` |
| `KITE_API_SECRET` | - | `services/arya-ai/config.py`, `services/arya-ai/data/kite.py` |
| `MARKET_CORS` | `"https://finos1.vercel.app"` | `services/market-intelligence/app.py` |
| `MFAPI_BASE` | `"https://api.mfapi.in/mf"` | `services/arya-ai/data/market.py` |
| `OLLAMA_BASE` | `"http://localhost:11434"` | `services/arya-ai/config.py` |
| `OLLAMA_BASE_URL` | `"http://localhost:11434"` | `services/document-ai/server.py` |
| `OLLAMA_MODEL` | `"qwen3:14b"` | `services/arya-ai/config.py`, `services/document-ai/parser.py`, `services/document-ai/server.py` |
| `OLLAMA_URL` | `"http://localhost:11434/api/generate"` | `services/document-ai/parser.py` |
| `OPENROUTER_API_KEY` | - | `api/chat.js` |
| `PARSER_CORS` | `"https://finos1.vercel.app"` | `services/document-ai/parser.py` |
| `PARSER_HOST` | `"127.0.0.1"` | `services/document-ai/parser.py` |
| `PORTFOLIO_ANALYSER_CORS` | `"https://finos1.vercel.app"` | `Porfolio Analyser/server.py` |
| `RAG_COLLECTION` | `"finos_chunks_bge_m3"` | `services/rag-engine/config.py` |
| `RAG_CORS` | `"https://finos1.vercel.app"` | `services/rag-engine/server.py` |
| `RAG_EMBED_MODEL` | `"bge-m3"` | `services/rag-engine/config.py` |
| `RAG_GENERATION_MODEL` | `"qwen3:8b"` | `services/rag-engine/config.py` |
| `RAG_NEWS_DEMOTION` | `"1.0"` | `services/rag-engine/config.py` |
| `RAG_NUM_PREDICT` | `"170" if PROMPT_VARIANT == "quote" else "120"` | `services/rag-engine/config.py` |
| `RAG_PERSONAL_POOL_K` | `"4"` | `services/rag-engine/config.py` |
| `RAG_PERSONAL_PRIOR` | `"1.0"` | `services/rag-engine/config.py` |
| `RAG_PERSONAL_QUOTA` | `"1"` | `services/rag-engine/config.py` |
| `RAG_PROMPT_VARIANT` | `"base"` | `services/rag-engine/config.py` |
| `RAG_RERANK_WINDOW_CHARS` | `"800"` | `services/rag-engine/config.py` |
| `RAG_RETRIEVE_K` | `"10"` | `services/rag-engine/config.py` |
| `REDIS_URL` | - | `services/stock-engine/backend/app/cache.py` |
| `SEARCH_TIMEOUT` | `8` | `services/arya-ai/config.py` |
| `SUPABASE_ANON_KEY` | - | `api/chat.js`, `services/alerts/alert-engine.py`, `services/arya-ai/config.py` |
| `SUPABASE_KEY` | - | `voiceagent/agent.py` |
| `SUPABASE_SERVICE_KEY` | - | `services/alerts/alert-engine.py`, `services/rag-engine/config.py`, `voiceagent/agent.py` |
| `SUPABASE_URL` | `""` | `api/chat.js`, `services/alerts/alert-engine.py`, `services/arya-ai/config.py` |
| `TTL_CRYPTO` | `60` | `services/arya-ai/config.py` |
| `TTL_FX` | `300` | `services/arya-ai/config.py` |
| `TTL_GOLD` | `300` | `services/arya-ai/config.py` |
| `TTL_INDEX` | `15` | `services/arya-ai/config.py` |
| `TTL_MF_NAV` | `3600` | `services/arya-ai/config.py` |
| `TTL_NEWS` | `600` | `services/arya-ai/config.py` |
| `TTL_QUOTE` | `10` | `services/arya-ai/config.py` |
| `TTL_SEARCH` | `300` | `services/arya-ai/config.py` |
| `TTL_TECHNICAL` | `300` | `services/arya-ai/config.py` |
| `VAPID_PRIVATE_KEY` | - | `services/alerts/alert-engine.py` |
| `VAPID_PUBLIC_KEY` | - | `services/alerts/alert-engine.py` |
| `VOICE_ORIGINS` | `""` | `voiceagent/security_policy.py` |
| `VOICE_WS_HOST` | `"127.0.0.1"` | `voiceagent/agent.py` |

Total: 61 names. Browser switches (`finos_*` flags) are listed in [PRIVACY](../features/PRIVACY.md).

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-25 | documentation engineer | Generated from code |
