# DOC-10 Threat model
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: project owner   Reader: security reviewer   Answers: what can go wrong and what stops it
Classification: confidential. Keep out of any published build (see TH-02).
Source of truth: code, `.vercelignore`, `agent-notes/backend-security.md`
Current as of: f20f7c0, 2026-12-23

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
| TH-01 | Voice TLS private key | Disclosure: `/voiceagent/.finos_key.pem` returned HTTP 200 on 2026-12-23; also tracked in git | Deploy allowlist and untracking are in the repository; **not deployed** | header check, 200 again 2026-12-25 | **Open** until redeploy and a new key (planning task 3). Owner |
| TH-02 | Source, SQL, internal docs | Disclosure: `services/arya-ai/server.py`, `supabase/core_tables.sql`, `sml/TRACKER.md`, `docs/ops/PENDING.md`, `docs/agent-notes/backend-security.md` returned HTTP 200 on 2026-12-23 | `.vercelignore` is now an allowlist, guarded by `tests/test_deploy_surface.py`; **not deployed** | header check, 200 again 2026-12-25 | **Open** until redeploy; verify with `scripts/probe_exposure.sh`. Owner |
| TH-03 | User rows | Elevation: RLS off on `profiles` | SQL files written, not run | PENDING U1 | **Open** (project reported unreachable; NOT VERIFIED today). Owner |
| TH-04 | Model credit | Denial: public chat proxy | signed-in token required, model allow-list, 1024 token cap, per-instance rate limit | `api/chat.js`, `tests/test_security_api_chat.py` | no shared quota; not deployed |
| TH-05 | Alert data | Spoofing: unauthenticated service-role API | token must match `user_id` | `tests/test_security_alerts.py` | real Supabase path never exercised |
| TH-06 | Internal network | SSRF through URL reading | public IPs only, redirects rechecked | `services/arya-ai/netguard.py`, `tests/test_security_arya.py` | DNS rebinding on https |
| TH-07 | Voice session | Spoofing: client-supplied `user_id` | user id taken only from a token verified with Supabase; page `user_id` discarded | `voiceagent/security_policy.py`, `tests/test_security_voiceagent.py` | fixed in code (12-24, uncommitted); live voice sign-in not exercised |
| TH-08 | Local models | Tampering through open proxy | path allow-list, CORS | `tests/test_security_voiceagent.py` | end to end not run |
| TH-09 | Voice memory store | Disclosure: `voiceagent/chroma_db/chroma.sqlite3` tracked in git | excluded from deploy | `git ls-files` | contents not inspected. Owner |

## Known limits
No Python dependency advisory scan was run. nginx and Docker builds were not run.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First model; TH-01 and TH-02 found |
| 1.1 | 2026-12-25 | documentation engineer | Allowlist in repository, live site still exposed |
