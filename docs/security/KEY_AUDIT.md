# Keys shipped to the browser (T-012, 2026-12-23)
Scope: `js/*.js`, `html/*.html`. Patterns: JWT, `sk-`, `AIza`, `sb_secret_`. Other folders and git history not scanned.

| Key | Where | Publishable | Condition |
|---|---|---|---|
| Supabase JWT, role `anon` | 17 files | Yes, by design | only with RLS on every table. **Today `profiles` leaks 13 rows** |

No `service_role`, `sk-`, Google or `sb_secret_` key matched.

Follow-up: one home for the anon key (`js/supabase-config.js`); 16 copies make rotation error-prone.
