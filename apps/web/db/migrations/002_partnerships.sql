-- Partnerships between covered projects and governments, financial institutions or large companies, found in the
-- projects' official posts by the weekly job. Kept from week to week; a newer post about the same partnership
-- updates its row (its status may move from announced to live).
CREATE TABLE partnerships (
  key            text        PRIMARY KEY,  -- coingecko id + normalised organisation name
  slug           text        NOT NULL,
  coingecko_id   text        NOT NULL,
  project_name   text        NOT NULL,
  partner        text        NOT NULL,
  partner_type   text        NOT NULL CHECK (partner_type IN ('government', 'financial', 'enterprise', 'other')),
  status         text        NOT NULL CHECK (status IN ('announced', 'live', 'in use')),
  summary        text        NOT NULL,
  evidence       text        NOT NULL,     -- exact words from the source
  source_title   text        NOT NULL,
  source_url     text        NOT NULL,
  source_date    timestamptz NOT NULL,
  first_seen_at  timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

-- Project pages ask for one project's partnerships, newest first.
CREATE INDEX partnerships_coingecko_id_idx ON partnerships (coingecko_id, source_date DESC);
