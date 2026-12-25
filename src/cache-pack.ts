// Las fichas guardadas en D1 pesan unos 55 KB; comprimidas, unos 35 KB de media (medido el 11/12/2026).
// El cron borra las viejas. Plan de pago de Workers: D1 incluye 5 GB y 100.000 fichas son unos 3,5 GB.
// Si se vuelve al plan gratis (500 MB), bajar MAX_ROWS a 12000 ANTES: docs/crecimiento/plan-pago-cloudflare.md.

const PREFIX = "gz:";
const MAX_ROWS = 100000;
export const MAX_AGE_DAYS = 14;

export async function packPayload(json: string): Promise<string> {
  const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return PREFIX + btoa(bin);
}

/** Admite también las filas antiguas, sin comprimir. */
export async function unpackPayload(stored: string): Promise<string> {
  if (!stored.startsWith(PREFIX)) return stored;
  const bytes = Uint8Array.from(atob(stored.slice(PREFIX.length)), (c) => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).text();
}

export async function pruneCache(db: D1Database): Promise<void> {
  const cutoff = Math.floor(Date.now() / 1000) - MAX_AGE_DAYS * 86400;
  await db.prepare(`DELETE FROM rc_cache WHERE updated_at < ?`).bind(cutoff).run();
  await db
    .prepare(`DELETE FROM rc_cache WHERE rc IN (SELECT rc FROM rc_cache ORDER BY updated_at DESC LIMIT -1 OFFSET ?)`)
    .bind(MAX_ROWS)
    .run();
}
