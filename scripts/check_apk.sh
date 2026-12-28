#!/usr/bin/env bash
# The checksum printed on html/download.html must be the one GitHub holds for that release file. Downloads nothing.
# Needs the gh CLI, signed in. Exit 0 = match.
cd "$(dirname "$0")/.." || exit 2
url=$(grep -oE 'https://github.com/[^"]+/releases/download/[^"]+\.apk' html/download.html | head -1)
shown=$(grep -oE '[0-9a-f]{64}' html/download.html | head -1)
[[ $url =~ github\.com/([^/]+/[^/]+)/releases/download/([^/]+)/([^/]+)$ ]] || { echo "no release link on the page"; exit 2; }
repo=${BASH_REMATCH[1]} tag=${BASH_REMATCH[2]} name=${BASH_REMATCH[3]}
held=$(gh api "repos/$repo/releases/tags/$tag" --jq ".assets[] | select(.name==\"$name\") | .digest") || exit 2
[ -n "$shown" ] && [ "sha256:$shown" = "$held" ] && { echo "OK: $name"; exit 0; }
echo "MISMATCH for $name: page ${shown:-none}, GitHub ${held:-none}"; exit 1
