-- Distinguir visitantes reales de bots y de nosotros (sin guardar IP ni datos personales).
-- visitor_hash: hash SHA-256 truncado de IP + navegador + fecha UTC (la sal cambia cada dia, no es rastreable entre dias).
-- is_bot: 1 si el navegador declarado parece un rastreador o falta (heuristica por user-agent).
-- is_internal: 1 si la peticion llevaba el token VIP del propietario.
ALTER TABLE events ADD COLUMN visitor_hash TEXT;
ALTER TABLE events ADD COLUMN is_bot INTEGER NOT NULL DEFAULT 0;
ALTER TABLE events ADD COLUMN is_internal INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_events_day_visitor ON events(created_at, visitor_hash);
