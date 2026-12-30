# DOC-10 Threat model
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: project owner   Reader: security reviewer   Answers: what can go wrong and what stops it
Classification: confidential. Keep out of any published build (see TH-02).
Source of truth: code, `.vercelignore`, `agent-notes/backend-security.md`
Current as of: bef42083, 2026-12-27

Not legal or penetration-test advice. Only TH-01 and TH-02 were checked against the live site; other mitigations were read or unit-tested, not attacked.

```mermaid
flowchart LR
  subgraph U[Untrusted]
    b[Browser or phone]
    x[Anyone on the internet]
  end
  subgraph V[Hosted]
    s[Static site on Vercel]
    e[Edge function api/chat.js]
  end
  subgraph L[User machine]
    py[Local Python services]
    o[Ollama]
  end
  db[(Supabase)]
  x -- any path --> s
  b -- pages --> s
  b -- chat text --> e -- prompt --> or[OpenRouter]
  b -- local HTTP and WebSocket --> py --> o
  b -- session token --> db
```
The reading: the live site was built before the allowlist, so non-site files are still reachable until the next deploy.

| ID | Asset | Threat | Mitigation | Evidence | Residual risk, owner |
| --- | --- | --- | --- | --- | --- |
| TH-01 | Voice TLS private key | Disclosure: served by the site until 2026-12-27; not served on 2026-12-27 evening | Untracked from git; the key remains in the history of a public repository | `scripts/probe_exposure.sh`, `git log` | **Open**: treat the key as disclosed and replace it. Owner |
| TH-02 | Source, SQL, internal docs | Disclosure: backend source, SQL, internal notes and this file were served on 2026-12-27; the GitHub repository is also public | `.vercelignore` allowlist is committed but the live deploy does not apply it (likely because it was built from git; inferred) | `scripts/probe_exposure.sh` | **Open**. Owner |
| TH-03 | User rows | Elevation: RLS off on `profiles` | SQL files written, not run | PENDING U1 | **Open** (project reported unreachable; NOT VERIFIED today). Owner |
| TH-04 | Model credit | Denial: public chat proxy | a Supabase session token is now required, plus model allow-list, token cap, per-instance limit | `api/chat.js`, `tests/test_security_api_chat.py` | no shared quota; not deployed |
| TH-05 | Alert data | Spoofing: unauthenticated service-role API | token must match `user_id` | `tests/test_security_alerts.py` | real Supabase path never exercised |
| TH-06 | Internal network | SSRF through URL reading | public IPs only, redirects rechecked | `services/arya-ai/netguard.py`, `tests/test_security_arya.py` | DNS rebinding on https |
| TH-07 | Voice session | Spoofing: client-supplied `user_id` | the agent now takes the user from a verified Supabase token | `voiceagent/security_policy.py`, `voiceagent/agent.py` | live sign-in not tried |
| TH-08 | Local models | Tampering through open proxy | path allow-list, CORS | `tests/test_security_voiceagent.py` | end to end not run |
| TH-09 | Voice memory store | Disclosure: the chroma database was tracked in git | no longer tracked | `git ls-files` | still in git history, contents not inspected. Owner |

## Known limits
No Python dependency advisory scan was run. nginx and Docker builds were not run.

As of 2026-12-27, `tests/test_deploy_surface.py` (the allowlist guard) and `supabase/other_tables_rls.sql` exist only in the working tree; neither is committed.

## Routes without a sign-in check (static scan, 2026-12-29)

A name-based read of the route code, not a live test. It matters wherever a service is reachable by others.

| Service | What is open | Note |
| --- | --- | --- |
| rag-engine | 8 `/api/ingest/*` routes and `/api/feedback` | The only guard rejects foreign browser origins; a request with no `Origin` header passes. `docker-compose.yml` and `0.0.0.0` binding would expose it on the network |
| arya-ai | `/api/chat`, `/api/tool`, `/api/tts`, most reads | Dockerfile binds `0.0.0.0`; `/api/cache/clear` needs the admin token |
| document-ai | `/parse/cas`, `/parse/document` | Accepts uploaded statements |
| stock-engine | `/screen/natural` | |
| Portfolio Analyser | `/arya`, `/arya/stream`, `/ai-analysis` | Binds `127.0.0.1` when run directly |

With `docker-compose.yml` only the API gateway (port 8000) and the frontend (3000) are published, on all interfaces (Ollama is bound to 127.0.0.1). The gateway rate-limits the model routes but the config read shows no sign-in check, so `/api/rag/` (including ingest), `/api/arya/` and `/api/docs/` are open to anyone who can reach port 8000. It does block `/api/arya/api/cache/clear`.

Before any of these is hosted, put a key or sign-in check on the ingest, upload and model routes and add rate limits.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First model; TH-01 and TH-02 found |
| 1.1 | 2026-12-25 | documentation engineer | Allowlist in repository, live site still exposed |
| 1.2 | 2026-12-25 | documentation engineer | Rechecked against f3ed1e1c |
| 1.3 | 2026-12-27 | documentation engineer | Live probe and uncommitted files recorded; other rows not re-read |
| 1.4 | 2026-12-27 | documentation engineer | TH-01, TH-02 after the live probe |
| 1.5 | 2026-12-27 | documentation engineer | TH-03 to TH-09 evidence files checked; their tests pass |
