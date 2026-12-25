#!/usr/bin/env bash
# Release gate (planning/goals.md K-2). Exit 0 = go. Usage: go_no_go.sh [base-url]
cd "$(dirname "$0")/.." || exit 2
fail=0
run() { echo "== $*"; "$@" || { echo "NO-GO: $*"; fail=1; }; }
run scripts/verify.sh
run scripts/probe_exposure.sh "$@"
run python3 scripts/probe_rls.py
[ $fail = 0 ] && echo GO || echo NO-GO
exit $fail
