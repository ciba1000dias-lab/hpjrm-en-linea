PRAGMA foreign_keys = ON;

-- Memoria Clínica HPJRM. Schema inicial sin datos de pacientes.
-- Los identificadores internos son UUID; el código AAMMDD no es único
-- porque pueden existir gemelos nacidos el mismo día.

CREATE TABLE IF NOT EXISTS professionals (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  professional_role TEXT NOT NULL DEFAULT 'clinico',
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_professionals_active_name ON professionals(active, display_name);

CREATE TABLE IF NOT EXISTS patients (
  id TEXT PRIMARY KEY,
  hc_code TEXT NOT NULL,
  birth_date TEXT NOT NULL,
  full_name TEXT NOT NULL,
  sex TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived','deleted')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  created_by TEXT REFERENCES professionals(id),
  updated_by TEXT REFERENCES professionals(id)
);
CREATE INDEX IF NOT EXISTS idx_patients_hc_code ON patients(hc_code);
CREATE INDEX IF NOT EXISTS idx_patients_birth_date ON patients(birth_date);
CREATE INDEX IF NOT EXISTS idx_patients_full_name ON patients(full_name);

CREATE TABLE IF NOT EXISTS clinical_events (
  id TEXT PRIMARY KEY,
  patient_id TEXT NOT NULL REFERENCES patients(id),
  event_type TEXT NOT NULL,
  section TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  title TEXT NOT NULL,
  diagnosis TEXT,
  description TEXT NOT NULL,
  source TEXT NOT NULL,
  author_id TEXT NOT NULL REFERENCES professionals(id),
  supersedes_id TEXT REFERENCES clinical_events(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  voided_at TEXT,
  voided_by TEXT REFERENCES professionals(id),
  void_reason TEXT
);
CREATE INDEX IF NOT EXISTS idx_events_patient_date ON clinical_events(patient_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_author ON clinical_events(author_id, created_at DESC);

CREATE TABLE IF NOT EXISTS patient_facts (
  id TEXT PRIMARY KEY,
  patient_id TEXT NOT NULL REFERENCES patients(id),
  section TEXT NOT NULL,
  fact_key TEXT NOT NULL,
  fact_value TEXT NOT NULL,
  source TEXT NOT NULL,
  recorded_at TEXT NOT NULL,
  author_id TEXT NOT NULL REFERENCES professionals(id),
  supersedes_id TEXT REFERENCES patient_facts(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  voided_at TEXT,
  voided_by TEXT REFERENCES professionals(id),
  void_reason TEXT
);
CREATE INDEX IF NOT EXISTS idx_facts_patient_section ON patient_facts(patient_id, section, created_at DESC);

CREATE TABLE IF NOT EXISTS access_logs (
  id TEXT PRIMARY KEY,
  professional_id TEXT REFERENCES professionals(id),
  selected_name TEXT,
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id TEXT,
  outcome TEXT NOT NULL,
  access_method TEXT NOT NULL DEFAULT 'name_selection_unverified',
  ip_hash TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_access_logs_created ON access_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_access_logs_professional ON access_logs(professional_id, created_at DESC);

CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  actor_id TEXT REFERENCES professionals(id),
  actor_label TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  before_json TEXT,
  after_json TEXT,
  reason TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_log(entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at DESC);

CREATE TABLE IF NOT EXISTS app_config (
  config_key TEXT PRIMARY KEY,
  config_value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT OR IGNORE INTO app_config(config_key, config_value) VALUES
  ('clinical_access_enabled','false'),
  ('identity_mode','name_selection_unverified'),
  ('schema_version','1');

-- Access and audit history must be append-only.
CREATE TRIGGER IF NOT EXISTS access_logs_no_update
BEFORE UPDATE ON access_logs BEGIN SELECT RAISE(ABORT, 'access_logs are append-only'); END;
CREATE TRIGGER IF NOT EXISTS access_logs_no_delete
BEFORE DELETE ON access_logs BEGIN SELECT RAISE(ABORT, 'access_logs are append-only'); END;
CREATE TRIGGER IF NOT EXISTS audit_log_no_update
BEFORE UPDATE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit_log is append-only'); END;
CREATE TRIGGER IF NOT EXISTS audit_log_no_delete
BEFORE DELETE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit_log is append-only'); END;
CREATE TRIGGER IF NOT EXISTS clinical_events_no_update
BEFORE UPDATE ON clinical_events BEGIN SELECT RAISE(ABORT, 'clinical_events are append-only; create a superseding event'); END;
CREATE TRIGGER IF NOT EXISTS clinical_events_no_delete
BEFORE DELETE ON clinical_events BEGIN SELECT RAISE(ABORT, 'clinical_events cannot be deleted'); END;
CREATE TRIGGER IF NOT EXISTS patient_facts_no_update
BEFORE UPDATE ON patient_facts BEGIN SELECT RAISE(ABORT, 'patient_facts are append-only; create a superseding fact'); END;
CREATE TRIGGER IF NOT EXISTS patient_facts_no_delete
BEFORE DELETE ON patient_facts BEGIN SELECT RAISE(ABORT, 'patient_facts cannot be deleted'); END;
CREATE TRIGGER IF NOT EXISTS patients_no_hard_delete
BEFORE DELETE ON patients BEGIN SELECT RAISE(ABORT, 'patients must be soft-deleted'); END;
