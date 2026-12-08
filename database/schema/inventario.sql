CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, columns TEXT NOT NULL,
    demo INTEGER NOT NULL DEFAULT 0, auto_link INTEGER NOT NULL DEFAULT 0,
    folder TEXT NOT NULL DEFAULT 'inventario Q4', revision INTEGER NOT NULL DEFAULT 1,
    schema_version INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS records (
    id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id),
    data TEXT NOT NULL, sn_key TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,
    archived INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS records_key ON records(project_id, archived, sn_key);
CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id),
    original TEXT NOT NULL, ext TEXT NOT NULL, digest TEXT NOT NULL, mime TEXT NOT NULL,
    origin_path TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT 'queued', sn TEXT NOT NULL DEFAULT '',
    sn_key TEXT NOT NULL DEFAULT '', proposed TEXT NOT NULL DEFAULT '',
    candidates TEXT NOT NULL DEFAULT '[]', record_id TEXT REFERENCES records(id),
    source TEXT NOT NULL DEFAULT '', error TEXT NOT NULL DEFAULT '',
    archived INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 1,
    claim_id TEXT, claim_name TEXT, claim_until INTEGER,
    created INTEGER NOT NULL, updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS photos_pending ON photos(state, archived, created);
CREATE INDEX IF NOT EXISTS photos_record ON photos(project_id, record_id, archived);
CREATE INDEX IF NOT EXISTS photos_digest ON photos(project_id, digest);
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, project_id TEXT NOT NULL REFERENCES projects(id),
    actor TEXT NOT NULL, action TEXT NOT NULL, entity TEXT NOT NULL,
    entity_id TEXT, description TEXT NOT NULL, before TEXT, after TEXT,
    undone INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS events_project ON events(project_id, id DESC);
CREATE TABLE IF NOT EXISTS invites (
    id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id),
    name TEXT NOT NULL, digest TEXT NOT NULL UNIQUE, expires INTEGER NOT NULL,
    revoked INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS imports (
    id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id),
    actor_id TEXT NOT NULL, name TEXT NOT NULL, created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS excel_sources (
    id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id),
    name TEXT NOT NULL, sheet TEXT NOT NULL, serial_column INTEGER NOT NULL,
    row_map TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS excel_sources_project ON excel_sources(project_id);
CREATE TABLE IF NOT EXISTS import_batches (
    id TEXT PRIMARY KEY REFERENCES excel_sources(id), project_id TEXT NOT NULL REFERENCES projects(id),
    name TEXT NOT NULL, before_columns TEXT NOT NULL, after_columns TEXT NOT NULL,
    records TEXT NOT NULL, created INTEGER NOT NULL, reverted INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS import_batches_project ON import_batches(project_id, reverted);
CREATE TABLE IF NOT EXISTS loads (
    id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), actor_id TEXT NOT NULL,
    signature TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, total INTEGER NOT NULL,
    record_id TEXT REFERENCES records(id), keep_duplicates INTEGER NOT NULL,
    ignored INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, finished INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS loads_resume ON loads(project_id, actor_id, signature);
CREATE TABLE IF NOT EXISTS load_items (
    load_id TEXT NOT NULL REFERENCES loads(id), position INTEGER NOT NULL,
    outcome TEXT NOT NULL, message TEXT NOT NULL DEFAULT '', PRIMARY KEY(load_id,position)
);
CREATE TABLE IF NOT EXISTS views (
    id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id),
    actor_id TEXT NOT NULL, name TEXT NOT NULL, settings TEXT NOT NULL
);
