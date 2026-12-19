-- Weekly data in PostgreSQL: one row per run of the weekly job, plus the coins it covered.
-- Applied by scripts/migrate.ts, which records each file in schema_migrations and runs it in a transaction.

-- Every coin the job has ever covered. Upserted each run, so names and links stay current.
CREATE TABLE coins (
  coingecko_id   text        PRIMARY KEY,
  slug           text        NOT NULL,
  name           text        NOT NULL,
  ticker         text        NOT NULL,
  category       text,
  github         text,
  blog_feed      text,
  first_seen_at  timestamptz NOT NULL DEFAULT now(),
  last_seen_at   timestamptz NOT NULL DEFAULT now()
);

-- One row per successful weekly run. Highlights, latest updates and events keep the shape the site already reads,
-- as JSONB, so a run can be read back in one query and old weeks stay available for history.
CREATE TABLE weekly_runs (
  id            bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  generated_at  timestamptz NOT NULL UNIQUE,
  duration_ms   integer     NOT NULL CHECK (duration_ms >= 0),
  coin_count    integer     NOT NULL CHECK (coin_count >= 0),
  highlights    jsonb       NOT NULL,
  latest        jsonb       NOT NULL,
  events        jsonb       NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Pages look coins up by slug. Not unique: a slug can move to a new coin after the old one drops out of coverage.
CREATE INDEX coins_slug_idx ON coins (slug);

-- The site always asks for the newest run.
CREATE INDEX weekly_runs_generated_at_idx ON weekly_runs (generated_at DESC);

-- Which coins each run covered, and their market-cap position that week (1 = largest),
-- so coverage and ranks can be compared week to week.
CREATE TABLE weekly_run_coins (
  run_id        bigint  NOT NULL REFERENCES weekly_runs (id) ON DELETE CASCADE,
  coingecko_id  text    NOT NULL REFERENCES coins (coingecko_id),
  position      integer NOT NULL CHECK (position >= 1),
  PRIMARY KEY (run_id, coingecko_id),
  UNIQUE (run_id, position)
);

CREATE INDEX weekly_run_coins_coin_idx ON weekly_run_coins (coingecko_id);
