-- Casa x Truth (casaxtruth.eu) D1 Schema

CREATE TABLE IF NOT EXISTS rc_cache (
  rc TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  token TEXT UNIQUE NOT NULL,
  city_interest TEXT,
  intent_type TEXT,
  would_pay TEXT,
  lang TEXT DEFAULT 'es',
  created_at INTEGER NOT NULL,
  trial_ends_at INTEGER NOT NULL,
  source_utm TEXT
);

CREATE TABLE IF NOT EXISTS saved_properties (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  rc TEXT NOT NULL,
  address TEXT NOT NULL,
  lat REAL,
  lon REAL,
  summary_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE(user_id, rc)
);

CREATE INDEX IF NOT EXISTS idx_saved_user ON saved_properties(user_id);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  rc TEXT,
  lang TEXT,
  meta_json TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_events_type_time ON events(event_type, created_at);

CREATE TABLE IF NOT EXISTS source_health (
  source TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  latency_ms INTEGER,
  detail TEXT,
  consecutive_failures INTEGER DEFAULT 0,
  checked_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS cte_zonas (
  provincia_code TEXT PRIMARY KEY,
  provincia TEXT NOT NULL,
  zona_invierno TEXT NOT NULL,
  zona_verano TEXT NOT NULL,
  heating_kwh_m2_ref REAL NOT NULL,
  cooling_kwh_m2_ref REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS radon_municipios (
  muni_norm TEXT NOT NULL,
  prov_norm TEXT NOT NULL,
  municipio TEXT NOT NULL,
  provincia TEXT NOT NULL,
  zone INTEGER NOT NULL,
  PRIMARY KEY (muni_norm, prov_norm)
);

CREATE INDEX IF NOT EXISTS idx_radon_muni ON radon_municipios(muni_norm);

CREATE TABLE IF NOT EXISTS sismicidad_municipios (
  muni_norm TEXT NOT NULL,
  prov_norm TEXT NOT NULL,
  municipio TEXT NOT NULL,
  provincia TEXT NOT NULL,
  ab_g REAL NOT NULL,
  level TEXT NOT NULL,
  PRIMARY KEY (muni_norm, prov_norm)
);

CREATE INDEX IF NOT EXISTS idx_sism_muni ON sismicidad_municipios(muni_norm);

CREATE TABLE IF NOT EXISTS municipios_contexto (
  slug TEXT PRIMARY KEY,
  ine_code TEXT NOT NULL,
  nombre TEXT NOT NULL,
  provincia TEXT NOT NULL,
  ccaa TEXT NOT NULL,
  lat REAL NOT NULL,
  lon REAL NOT NULL,
  poblacion INTEGER,
  renta_neta_media REAL,
  paro_pct REAL,
  zona_tensionada INTEGER DEFAULT 0,
  precio_vivienda_m2 REAL,
  alquiler_info TEXT,
  irav_pct REAL,
  destacado_inundacion INTEGER DEFAULT 0,
  destacado_extranjero INTEGER DEFAULT 0,
  fuente_nota TEXT,
  updated_at TEXT
);
