#!/usr/bin/env bash
# One local gate. Exit 0 only if every step passes.
cd "$(dirname "$0")/.." || exit 2
fail=0
run() { echo "== $*"; "$@" || { echo "FAIL: $*"; fail=1; }; }
run npm run check
run node --test tests/*.test.js sml/tests/js/*.test.js
run python3 -m pytest tests -q
exit $fail
