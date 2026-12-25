# Public-file exposure (T-011)

Status 2026-12-24: **open**. `bash scripts/probe_exposure.sh` exits 1 against https://finos1.vercel.app.

## Downloadable by anyone today
| Path | What it gives away |
|---|---|
| `/voiceagent/.finos_key.pem` | TLS private key of the local voice server |
| `/voiceagent/.finos_cert.pem` | its certificate |
| `/services/arya-ai/server.py` | backend source |
| `/Porfolio%20Analyser/server.py` | backend source |
| `/supabase/core_tables.sql` | table and policy layout |
| `/sml/TRACKER.md` | internal work list |
| `/docs/ops/PENDING.md` | internal work list |
| `/docs/agent-notes/backend-security.md` | notes on backend security |

## Window
The first day these were reachable is not established. Exposure was confirmed on 2026-12-23. Treat the key as
compromised from the first deploy that contained it (check the Vercel deployment list).

## What to do, in order (owner)
1. Commit, so `.vercelignore` (allowlist) and the untracking of the key are part of a deploy.
2. Delete the key and certificate and generate a new pair (`voiceagent/README.md`).
3. Deploy, then run the probe again. It must exit 0.
4. Decide whether to purge the key and database from git history (T-008). A new key makes the old one useless,
   so this is about the database contents.

## Also open
The `profiles` table returns rows to the public anon key (`scripts/probe_rls.py`). Fix: run `supabase/profiles_rls.sql`.

## Not checked
Access logs (whether anyone downloaded these files), and paths outside the probe's list.
