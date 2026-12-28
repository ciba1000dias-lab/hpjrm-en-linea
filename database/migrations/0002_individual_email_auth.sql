-- Autenticación individual por correo y código personal permanente.
-- Los registros clínicos siguen deshabilitados hasta completar la verificación integral.
ALTER TABLE professionals ADD COLUMN email TEXT;
ALTER TABLE professionals ADD COLUMN auth_code_hash TEXT;
ALTER TABLE professionals ADD COLUMN pending_code_hash TEXT;
ALTER TABLE professionals ADD COLUMN email_verified_at TEXT;
ALTER TABLE professionals ADD COLUMN code_issued_at TEXT;
ALTER TABLE professionals ADD COLUMN failed_login_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE professionals ADD COLUMN locked_until TEXT;
ALTER TABLE professionals ADD COLUMN auth_version INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX IF NOT EXISTS idx_professionals_email ON professionals(lower(email)) WHERE email IS NOT NULL;

CREATE TABLE IF NOT EXISTS auth_challenges (
  id TEXT PRIMARY KEY,
  professional_id TEXT NOT NULL REFERENCES professionals(id),
  email TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('register','recovery')),
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  consumed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_auth_challenges_professional ON auth_challenges(professional_id,purpose,created_at DESC);

CREATE TABLE IF NOT EXISTS auth_sessions (
  id TEXT PRIMARY KEY,
  professional_id TEXT NOT NULL REFERENCES professionals(id),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_seen_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_auth_sessions_professional ON auth_sessions(professional_id,expires_at);

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  key_hash TEXT PRIMARY KEY,
  window_started_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  blocked_until TEXT
);

INSERT OR REPLACE INTO app_config(config_key,config_value,updated_at)
VALUES ('identity_mode','individual_email_verified_personal_code',strftime('%Y-%m-%dT%H:%M:%fZ','now'));
