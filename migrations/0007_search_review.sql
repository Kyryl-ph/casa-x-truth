-- Repaso diario del buscador (src/search-review.ts). El Worker también la crea si no existe.
CREATE TABLE IF NOT EXISTS search_review (
  day TEXT PRIMARY KEY,
  visitors INTEGER, visitors_fail INTEGER, visitors_still_bad INTEGER,
  fails INTEGER, distinct_q INTEGER, now_ficha INTEGER, now_ayuda INTEGER, now_nada INTEGER,
  still_bad_json TEXT, created_at INTEGER
);
