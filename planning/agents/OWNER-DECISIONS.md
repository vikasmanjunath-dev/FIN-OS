# Decisions only the owner can make (default applies to planning, never to live actions)
| # | Question | Default |
|---|---|---|
| 1 | New voice key, commit, redeploy (16 paths live) — by 01-06 (D-109) | none: must be you |
| 2 | Run supabase/profiles_rls.sql (public key reads 13 rows) | none: must be you |
| 3 | Commit the uncommitted tree now? | yes, commit before more agents write |
| 4 | F-038 MF overlap needs saved web holdings | leave skipped (privacy) |
| 5 | F-036 re-import diff on phone holdings? | later, after beta |
| 7 | Free disk space (99% full): test gate cannot run | before any release check |
| 6 | 30-minute keep-alive jobs for agents | not created |
