CREATE INDEX IF NOT EXISTS idx_rc_cache_updated ON rc_cache(updated_at);
CREATE INDEX IF NOT EXISTS idx_events_unlock ON events(event_type, meta_json, rc);
