#!/usr/bin/env bash
# Encrypted Supabase dump (public schema). The plaintext never touches disk. Needs libpq env vars (PGHOST, PGUSER, PGPASSWORD,
# PGDATABASE) from the Supabase "Connect" panel, and BACKUP_PASSPHRASE. Usage: scripts/backup_db.sh [out-dir]
set -euo pipefail
: "${PGHOST:?set PGHOST}" "${PGUSER:?set PGUSER}" "${PGPASSWORD:?set PGPASSWORD}" "${BACKUP_PASSPHRASE:?set BACKUP_PASSPHRASE}"
out_dir="${1:-$HOME/finos-backups}"
repo="$(cd "$(dirname "$0")/.." && pwd -P)"
umask 077
mkdir -p "$out_dir"
case "$(cd "$out_dir" && pwd -P)/" in "$repo"/*) echo "refusing to write a dump inside the repository" >&2; exit 2 ;; esac
out="$out_dir/finos-$(date +%Y%m%d-%H%M%S).sql.enc"
trap 'rm -f "$out.part"' EXIT
pg_dump --schema=public --no-owner | openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass env:BACKUP_PASSPHRASE -out "$out.part"
mv "$out.part" "$out"
(cd "$out_dir" && shasum -a 256 "$(basename "$out")" > "$(basename "$out").sha256")        # catches a damaged copy before a restore
echo "$out"
# Restore drill (into a scratch database, never production):
#   Use a NEW SUPABASE PROJECT as the scratch database. A plain PostgreSQL has no auth schema: the rows come back, but the
#   row security policies are lost with errors that psql only prints (tests/test_backup_restore_pg.py).
#   The dump holds the public schema only: sign-in accounts (auth.users) are not in it.
#   (cd ~/finos-backups && shasum -a 256 -c FILE.sha256)                      # must print OK
#   openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass env:BACKUP_PASSPHRASE -in FILE | psql "$SCRATCH_DB_URL"
#   then compare: select count(*) from <table>;  for each public table
