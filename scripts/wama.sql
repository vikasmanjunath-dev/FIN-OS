-- Run in the Supabase SQL editor (bypasses RLS). Opted-in users only, so these are floors.
WITH w AS (
  SELECT user_id, iso_week, to_date(iso_week, 'IYYY-"W"IW') AS monday,
         sum(actions) AS actions, bool_or(first_session) AS first_session
  FROM usage_weekly GROUP BY user_id, iso_week
), cohort AS (
  SELECT user_id, min(monday) AS start, bool_or(first_session) AS acted_first FROM w GROUP BY user_id
)
SELECT 'wama' AS metric, iso_week AS period, count(*)::numeric AS value FROM w WHERE actions > 0 GROUP BY iso_week
UNION ALL
SELECT 'activation_pct', 'all', round(100.0 * count(*) FILTER (WHERE acted_first) / nullif(count(*), 0), 1) FROM cohort
UNION ALL
SELECT 'w4_retention_pct', to_char(c.start, 'IYYY-"W"IW'),
       round(100.0 * count(w.user_id) / nullif(count(*), 0), 1)
FROM cohort c LEFT JOIN w ON w.user_id = c.user_id AND w.monday = c.start + 28 AND w.actions > 0
WHERE c.start + 35 <= current_date GROUP BY c.start      -- only once week 4 is over
ORDER BY 1, 2;
