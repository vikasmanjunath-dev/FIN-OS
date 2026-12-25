#!/bin/sh
# Usage: deploy/set-api-domain.sh api.example.com
# Points the site at the hosted gateway: adds it to the CSP connect-src in vercel.json and sets the default gateway in js/finos-api.js.
set -eu
D="${1:?usage: $0 api.example.com}"
case "$D" in *[!A-Za-z0-9.-]*|"") echo "invalid host name" >&2; exit 1;; esac
cd "$(dirname "$0")/.."
U="https://$D"
grep -q "connect-src 'self' $U" vercel.json || sed -i.bak "s#connect-src 'self'#connect-src 'self' $U#g" vercel.json
sed -i.bak "s#^  const DEFAULT_GATEWAY = .*#  const DEFAULT_GATEWAY = '$U';#" js/finos-api.js
rm -f vercel.json.bak js/finos-api.js.bak
echo "Set gateway $U in vercel.json (CSP) and js/finos-api.js. Review with git diff, then commit and push."
