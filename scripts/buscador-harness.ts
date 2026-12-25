// Ejecuta el buscador real (resolveProperty) en Node, sin servidor, con una base de datos vacía.
// Lo usa scripts/test-buscador.mjs en modo "local" para probar antes de desplegar.
import { resolveProperty } from "../src/sources";
import type { Env } from "../src/types";

const stmt = {
  bind: () => stmt,
  first: async () => null,
  run: async () => ({ success: true, meta: {} }),
  all: async () => ({ results: [] })
};
const env = { DB: { prepare: () => stmt, batch: async () => [] } } as unknown as Env;

export async function probeLocal(q: string): Promise<{ status: number; body: Record<string, unknown> }> {
  try {
    const p = await resolveProperty({ q }, env, { askLinkConfirm: true });
    return { status: 200, body: p as unknown as Record<string, unknown> };
  } catch (e) {
    const err = e as Error & { code?: string; suggestions?: unknown[]; officialStreet?: string; near?: unknown };
    if (err.code === "address_not_found" || err.code === "link_unreadable" || err.code === "link_confirm" || err.code === "geocoder_unavailable") {
      return {
        status: err.code === "geocoder_unavailable" ? 503 : 404,
        body: { error: err.code, message: err.message, suggestions: err.suggestions || [], officialStreet: err.officialStreet || null, googleText: (err as { googleText?: string }).googleText || null, near: err.near || null }
      };
    }
    return { status: 500, body: { error: String(err?.message || e) } };
  }
}
