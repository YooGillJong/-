CREATE TABLE notes (
  id TEXT PRIMARY KEY NOT NULL,
  owner TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL,
  tags TEXT NOT NULL,
  body TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX notes_owner_updated ON notes (owner, updated_at);
--> statement-breakpoint
CREATE TABLE initialized (owner TEXT PRIMARY KEY NOT NULL);
