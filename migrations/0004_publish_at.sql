-- Publicación programada de fichas de municipio: sin fecha = publicada; con fecha = aparece ese día (hora de Madrid).
ALTER TABLE municipios_contexto ADD COLUMN publish_at TEXT;
