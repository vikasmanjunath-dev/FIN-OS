#!/usr/bin/env bash
# Exit 0 only if the site is up and no private file is downloadable. Usage: probe_exposure.sh [base-url]
base="${1:-https://finos1.vercel.app}"; base="${base%/}"; fail=0
# HEAD, not a byte range: the host answers 206 to a ranged request even for a missing path.
code() { curl -s -o /dev/null -I --max-time 20 -w '%{http_code}' "$base$1"; }
for p in / /html/dashboard.html /js/finos-context.js; do
  c=$(code "$p"); case $c in 200|206) ;; *) echo "DOWN $c $p"; fail=1 ;; esac
done
for p in /voiceagent/.finos_key.pem /voiceagent/.finos_cert.pem /voiceagent/chroma_db/chroma.sqlite3 \
  /voiceagent/agent.py /services/arya-ai/server.py /supabase/core_tables.sql /sml/TRACKER.md \
  /docs/ops/PENDING.md /docs/agent-notes/backend-security.md /docs/security/THREAT_MODEL.md \
  /planning/tracker.md /Porfolio%20Analyser/server.py /README.md /.gitignore \
  /scripts/verify.sh /tests/conftest.py /package.json; do
  c=$(code "$p"); [ "$c" = 404 ] || { echo "EXPOSED $c $p"; fail=1; }
done
[ $fail = 0 ] && echo "OK: $base"
exit $fail
