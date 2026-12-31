-- Data collected from outside services, saved so that a page view reads it here instead of calling them.
-- One row per item: "markets" (prices), "category:<id>", "profile:<coin>" and "inputs:<coin>" (score inputs).
CREATE TABLE saved_data (
  key       text        PRIMARY KEY,
  data      jsonb       NOT NULL,
  saved_at  timestamptz NOT NULL DEFAULT now()
);
