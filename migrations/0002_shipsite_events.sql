-- Anonymous, aggregate event record (POST /api/_site/events) — the plan's
-- measurement (prd.md §5): page_view, task_start, task_complete, export,
-- red_flag_alert. props holds a few short values only (a tool id, a count, a
-- format) — never what the visitor typed (P26, /yinsi/). The Worker prunes
-- rows older than 90 days.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT,
  occurred_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at
  ON shipsite_events (occurred_at);

-- Rate limiting only: QA's x-shipsite-qa-visit id when present, else a
-- SHA-256 hash of the visitor IP; no plaintext IP is kept.
CREATE TABLE IF NOT EXISTS shipsite_event_rate (
  visitor_key TEXT PRIMARY KEY,
  window_start TEXT NOT NULL,
  count INTEGER NOT NULL
);
