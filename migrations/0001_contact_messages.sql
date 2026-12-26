-- shipsite_contact_messages (backend-contract.md data_stores.inbox): one row per
-- stored contact message; /api/contact succeeds only when a row is stored.
-- One statement per file: QA's tool-smoke prepares each migration file as a
-- single statement, so a second statement in the same file is never applied.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (id TEXT PRIMARY KEY, path TEXT, payload TEXT, created_at TEXT);
