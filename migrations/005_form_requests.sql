CREATE TABLE form_requests (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL UNIQUE,
  method TEXT NOT NULL,
  origin TEXT,
  status INTEGER NOT NULL CHECK (status BETWEEN 100 AND 599),
  outcome TEXT NOT NULL,
  duration_ms REAL NOT NULL CHECK (duration_ms >= 0),
  created_at TEXT NOT NULL
);

CREATE INDEX form_requests_form_created
  ON form_requests(form_id, created_at DESC, id DESC);
