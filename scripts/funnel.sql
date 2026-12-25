-- Run in the Supabase SQL editor (bypasses RLS). Rows: step, users, pct_of_signed_up (T-315 opt-in rate, T-503 funnel).
-- usage_weekly only holds people who switched counting on, so every step after "signed_up" is a floor.
WITH per_user AS (
  SELECT user_id,
         bool_or(first_session) AS first_session,
         sum(actions) AS actions,
         min(to_date(iso_week, 'IYYY-"W"IW')) AS start
  FROM usage_weekly GROUP BY user_id
), returned AS (
  SELECT DISTINCT p.user_id
  FROM per_user p JOIN usage_weekly w ON w.user_id = p.user_id
   AND to_date(w.iso_week, 'IYYY-"W"IW') = p.start + 28 AND w.actions > 0
), steps(n, step, users) AS (
  SELECT 1, 'signed_up', count(*) FROM auth.users
  UNION ALL SELECT 2, 'counting_on', count(*) FROM per_user
  UNION ALL SELECT 3, 'acted', count(*) FROM per_user WHERE actions > 0
  UNION ALL SELECT 4, 'acted_first_session', count(*) FROM per_user WHERE first_session
  UNION ALL SELECT 5, 'active_in_week_4', count(*) FROM returned
)
SELECT step, users, round(100.0 * users / nullif(max(users) FILTER (WHERE n = 1) OVER (), 0), 1) AS pct_of_signed_up
FROM steps ORDER BY n;
