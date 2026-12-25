# Why git and browser tests hang on this machine (T-253, T-254)

## Cause
- The project is on the Desktop, which iCloud syncs with "Optimise Mac Storage". The disk was 98-99% full, so macOS moved file contents to the cloud (`dataless` flag).
- Reading such a file waits for a download. Git then fails with `Operation timed out`, `Operation canceled` or `mmap failed`, and a local web server can stall a page load.
- A killed git command leaves `.git/index.lock` behind.

## Count at the time of writing
5618 cloud-only files: 75 tracked by git, 5543 not tracked (ignored or new). Untracked ones have no copy in git.
By folder: voiceagent 5530, News1 24, assets 23, TradeJournal 9, calculators 9, services 7, js 4, .pytest_cache 3.

## Fix (owner)
1. Free at least 50 GB, or move the project out of Desktop and Documents (for example to `~/Developer`). Moving is the lasting fix; worktrees then need `git worktree repair`.
2. Finder: right-click the project folder, Keep Downloaded.
3. Remove `.git/index.lock` only when no git command is running: `lsof .git/index.lock` prints nothing.
4. Until then run git with `-c core.fsmonitor=false`.

## Check
`find . -flags dataless -not -path '*/node_modules/*' | wc -l` should print 0.
