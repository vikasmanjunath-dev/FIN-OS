-- Weekly money-action counts for signed-in people who switched the 'actions' consent on.
-- No amounts or text. Idempotent. Retention 13 months (run the delete monthly).
CREATE TABLE IF NOT EXISTS usage_weekly (
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  iso_week      text NOT NULL CHECK (iso_week ~ '^\d{4}-W\d{2}$'),
  platform      text NOT NULL CHECK (platform IN ('web', 'app')),
  actions       integer NOT NULL CHECK (actions BETWEEN 0 AND 10000),
  first_session boolean NOT NULL DEFAULT false,
  updated_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, iso_week, platform)
);

ALTER TABLE usage_weekly ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "usage_weekly_own" ON usage_weekly;
CREATE POLICY "usage_weekly_own" ON usage_weekly
  FOR ALL
  USING      (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Monthly: DELETE FROM usage_weekly WHERE updated_at < now() - interval '13 months';

-- Two browsers share one (user, week, platform) row: an update may raise a count, never lower it or undo "first session".
CREATE OR REPLACE FUNCTION usage_weekly_keep_max() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.actions       := greatest(NEW.actions, OLD.actions);
  NEW.first_session := NEW.first_session OR OLD.first_session;
  NEW.updated_at    := now();
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS usage_weekly_keep_max ON usage_weekly;
CREATE TRIGGER usage_weekly_keep_max BEFORE UPDATE ON usage_weekly
  FOR EACH ROW EXECUTE FUNCTION usage_weekly_keep_max();
