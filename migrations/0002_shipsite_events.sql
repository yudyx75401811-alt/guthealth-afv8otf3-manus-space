-- Site event record (POST /api/_site/events): one row per reported event.
-- Anonymous counts only: this site's runtimePrivacy mode is "aggregate", so
-- sid stays NULL here; the column exists for a future individual mode.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  sid TEXT,
  name TEXT NOT NULL,
  path TEXT,
  props TEXT,
  occurred_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at ON shipsite_events (occurred_at);
