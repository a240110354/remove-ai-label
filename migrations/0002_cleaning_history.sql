-- The paid cleaning history (backend-contract.md data_stores.cleaning_history):
-- one row per cleaned file of a signed-in Pro or Studio visitor, purged by the
-- Worker cron after the plan's retention (Pro 12 months, Studio 36 months).
-- Free keeps nothing. blocks_found and blocks_removed are JSON arrays of block
-- kinds; blocks_left is the count the re-check still finds
-- (blocks_removed.length + blocks_left = blocks_found.length).
CREATE TABLE IF NOT EXISTS cleaning_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  blocks_found TEXT NOT NULL,
  blocks_removed TEXT NOT NULL,
  blocks_left INTEGER NOT NULL,
  plan_tier TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_history_user_time ON cleaning_history (user_id, created_at);
