-- Contact messages (POST /api/_site/contact) — the only user-entered data the
-- site stores. No symptom or health-record content beyond what the visitor
-- chooses to type into the message box; see /yinsi/.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  page TEXT,
  message TEXT NOT NULL,
  reply_email TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON shipsite_contact_messages (created_at);

-- Rate limiting only: SHA-256 hash of the visitor IP, no plaintext IP kept.
CREATE TABLE IF NOT EXISTS shipsite_contact_rate (
  ip_hash TEXT PRIMARY KEY,
  window_start TEXT NOT NULL,
  count INTEGER NOT NULL
);
