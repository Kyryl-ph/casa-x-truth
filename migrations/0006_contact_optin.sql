-- Personas que, al pedir una ficha por email, marcan la casilla para que les escribamos (opinión, novedades, mejoras).
-- Base legal: consentimiento. Se guarda el texto exacto que aceptaron. Baja con unsub_token (enlace en cada correo).
CREATE TABLE IF NOT EXISTS contact_optin (
  email TEXT PRIMARY KEY,
  lang TEXT,
  source TEXT,
  rc TEXT,
  municipality TEXT,
  consent_text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  unsub_token TEXT NOT NULL,
  unsubscribed_at INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_contact_optin_token ON contact_optin(unsub_token);
