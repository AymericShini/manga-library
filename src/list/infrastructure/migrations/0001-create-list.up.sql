CREATE TABLE list (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  visibility TEXT NOT NULL CHECK (visibility IN ('Private', 'Public'))
);
