CREATE TABLE spot_quotes (
  asset_id TEXT PRIMARY KEY,
  price REAL NOT NULL CHECK (price > 0),
  time TEXT NOT NULL
);
