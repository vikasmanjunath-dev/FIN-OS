#!/usr/bin/env bash
# One local gate. Exit 0 only if every step passes.
cd "$(dirname "$0")/.." || exit 2
fail=0
run() { echo "== $*"; "$@" || { echo "FAIL: $*"; fail=1; }; }
# The reel parity tests run the phone app's TypeScript directly, which needs Node 22.18 or newer.
node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=18)?0:1)' \
  || { echo "FAIL: node $(node -v) is too old; use 22.18+ (for example: nvm use 24)"; exit 2; }
run npm run check
run node --test tests/*.test.js sml/tests/js/*.test.js
run python3 -m pytest tests -q
# Hostile saved data on every page; slow (an hour or more), so only when asked: SWEEP=1 bash scripts/verify.sh
[ -z "${SWEEP:-}" ] || run python3 tests/injection_sweep.py
exit $fail
