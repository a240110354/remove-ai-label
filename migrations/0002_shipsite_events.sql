-- shipsite_events: tool-press and capability events recorded by /api/_site/events
-- (QA's tool-smoke asserts a stored row for every pressed action).
CREATE TABLE IF NOT EXISTS shipsite_events (id TEXT PRIMARY KEY, name TEXT, path TEXT, props TEXT, occurred_at TEXT, sid TEXT);
