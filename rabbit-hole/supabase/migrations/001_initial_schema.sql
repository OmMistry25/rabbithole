-- supabase/migrations/001_initial_schema.sql

-- Sessions table: one row per rabbit hole dive
CREATE TABLE sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mode        TEXT NOT NULL CHECK (mode IN ('spiral','web','socratic','mirror','friction')),
  raw_input   TEXT NOT NULL,
  depth       INTEGER NOT NULL DEFAULT 0,
  started_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at    TIMESTAMPTZ
);

-- Exchanges table: one row per question/response pair within a session
CREATE TABLE exchanges (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id       UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  depth            INTEGER NOT NULL,
  user_input       TEXT NOT NULL,
  claude_response  TEXT NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE sessions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchanges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users see own sessions"  ON sessions  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "users see own exchanges" ON exchanges FOR ALL USING (auth.uid() = user_id);

CREATE INDEX idx_sessions_user_id   ON sessions(user_id);
CREATE INDEX idx_exchanges_session  ON exchanges(session_id);
