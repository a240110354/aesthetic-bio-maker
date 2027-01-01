-- Aesthetic Bio Maker: initial schema, exactly as the backend contract declares.
-- Preview and production each get their own D1 database bound as DB; QA data
-- stays isolated from real messages. Add-only: later tables/columns go in new
-- migrations, never by rewriting this one after it has been applied.

-- Contact inbox (owner reads it from the Studio inbox).
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  ip_hash TEXT,
  user_agent TEXT
);
CREATE INDEX IF NOT EXISTS idx_contact_created ON shipsite_contact_messages(created_at);

-- The measurement kit's anonymous counts (aggregate mode: sid stays empty).
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT,
  occurred_at TEXT NOT NULL,
  sid TEXT
);
CREATE INDEX IF NOT EXISTS idx_events_occurred ON shipsite_events(occurred_at);

-- Only active when the Google bridge bindings are bound; the product flow
-- never creates sessions.
CREATE TABLE IF NOT EXISTS auth_sessions (
  session_id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON auth_sessions(expires_at);
