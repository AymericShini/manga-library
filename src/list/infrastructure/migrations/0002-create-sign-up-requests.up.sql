CREATE TABLE sign_up_request (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL,
  email_key TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  note TEXT,
  sent_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Pending'))
);
