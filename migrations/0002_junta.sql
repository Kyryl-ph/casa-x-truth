CREATE TABLE IF NOT EXISTS junta_requests (
  id TEXT PRIMARY KEY,
  rc TEXT,
  address TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  units INTEGER,
  meeting_date TEXT,
  topic TEXT,
  lang TEXT DEFAULT 'es',
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_junta_created ON junta_requests(created_at);
