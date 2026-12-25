-- Fallos que reportan los visitantes desde el formulario "Reportar un fallo".
-- No se guarda la captura (solo se adjunta al correo a Kyrylo). notify_email solo existe si la persona
-- pidio aviso y se borra (NULL) en cuanto se le avisa. Los informes se conservan 12 meses.
CREATE TABLE IF NOT EXISTS bug_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at INTEGER NOT NULL,
  lang TEXT,
  url TEXT,
  query TEXT,
  address TEXT,
  rc TEXT,
  message TEXT NOT NULL,
  has_screenshot INTEGER NOT NULL DEFAULT 0,
  notify_email TEXT,
  resolved_at INTEGER,
  notified_at INTEGER
);
