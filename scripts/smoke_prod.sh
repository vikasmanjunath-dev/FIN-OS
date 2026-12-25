#!/usr/bin/env bash
# After a deploy: every core page and its shared files answer 200. Usage: smoke_prod.sh [base-url]
base="${1:-https://finos1.vercel.app}"; base="${base%/}"; fail=0
for p in / /login.html /manifest.json /sw.js \
  /html/home.html /html/dashboard.html /html/net-worth.html /html/tax.html /html/settings.html /html/privacy.html \
  /html/import-statement.html /html/life-goals-planner.html /html/financial-calendar.html /html/subscription-tracker.html \
  /html/download.html /js/finos-context.js /js/finos-actions.js /js/arya-sidebar-panel.js /css/base.css; do
  # Vercel may serve /x.html as /x, so follow redirects and judge the final answer.
  c=$(curl -sL -o /dev/null --max-time 20 -w '%{http_code}' "$base$p")
  [ "$c" = 200 ] || { echo "FAIL $c $p"; fail=1; }
done
[ $fail = 0 ] && echo "OK: $base"
exit $fail
