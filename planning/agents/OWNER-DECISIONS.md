# Decisions only the owner can make (default applies to planning, never to live actions)
| # | Question | Default |
|---|---|---|
| 1 | DONE 12-29: new local voice key generated (owner approved); old one in public history is now unused here | restart voice service |
| 2 | Supabase project host does not resolve: restore it or make a new one, then run profiles_rls.sql | restore first, RLS before any user |
| 3 | Commit the uncommitted tree now? | yes, commit before more agents write |
| 4 | F-038 MF overlap needs saved web holdings | leave skipped (privacy) |
| 5 | F-036 re-import diff on phone holdings? | later, after beta |
| 7 | Free disk space (99% full): test gate cannot run | before any release check |
| 8 | DECIDED 12-29 (owner): repo stays public, planning/ included | none |
| 6 | 30-minute keep-alive jobs for agents | not created |
