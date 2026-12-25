// Pasa la batería del buscador (scripts/buscador-casos.json) contra una web en marcha.
// Uso: node scripts/test-buscador.mjs local                 (código de esta carpeta, sin servidor: antes de desplegar)
//      node scripts/test-buscador.mjs https://casaxtruth.eu  (producción)
//      añade --json salida.json para guardar el detalle
// Sale con código 1 si un caso "ficha" no abre ficha o un caso "ayuda" se queda sin sugerencias ni mapa.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const base = (process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "https://casaxtruth.eu").replace(/\/$/, "");
const jsonOut = process.argv.includes("--json") ? process.argv[process.argv.indexOf("--json") + 1] : null;
const { casos } = JSON.parse(readFileSync(new URL("./buscador-casos.json", import.meta.url), "utf8"));

let probeLocal = null;
if (base === "local") {
  const out = join(mkdtempSync(join(tmpdir(), "buscador-")), "harness.mjs");
  const entry = fileURLToPath(new URL("./buscador-harness.ts", import.meta.url));
  execSync(`npx esbuild "${entry}" --bundle --platform=node --format=esm --log-level=error --outfile="${out}"`, { stdio: "inherit" });
  ({ probeLocal } = await import(pathToFileURL(out).href));
}

async function probe(q) {
  const t0 = Date.now();
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      let r;
      let d;
      if (probeLocal) {
        const res = await probeLocal(q);
        r = { status: res.status, ok: res.status === 200 };
        d = res.body;
      } else {
        r = await fetch(`${base}/api/property?${new URLSearchParams({ q, lang: "es" })}`, { signal: AbortSignal.timeout(45000), headers: { "User-Agent": "casaxtruth-test-buscador bot" } });
        d = await r.json().catch(() => ({}));
      }
      if (r.status === 503 && attempt === 0) continue;
      if (r.ok && d.rc !== undefined) return { res: "ficha", detail: `${d.address || ""} | ${d.rc || ""}`, ms: Date.now() - t0 };
      const nSug = Array.isArray(d.suggestions) ? d.suggestions.length : 0;
      if (d.near || nSug) {
        return { res: "ayuda", detail: `${d.near ? `mapa: ${d.near.label}` : ""}${nSug ? ` sug: ${d.suggestions.slice(0, 2).map((s) => s.label).join(" / ")}` : ""}`, ms: Date.now() - t0 };
      }
      return { res: "nada", detail: `${r.status} ${d.error || ""}`, ms: Date.now() - t0 };
    } catch (e) {
      if (attempt === 1) return { res: "nada", detail: `error ${e.message}`, ms: Date.now() - t0 };
    }
  }
  return { res: "nada", detail: "503", ms: Date.now() - t0 };
}

const rank = { ficha: 2, ayuda: 1, nada: 0 };
const results = [];
const queue = casos.map((c, i) => ({ ...c, i }));
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (queue.length) {
      const c = queue.shift();
      const p = await probe(c.q);
      const need = c.espera === "ficha" ? 2 : c.espera === "ayuda" ? 1 : 0;
      results[c.i] = { ...c, ...p, ok: rank[p.res] >= need };
    }
  })
);

const pad = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s.padEnd(n));
for (const r of results) {
  console.log(`${r.ok ? "OK  " : "FALLA"} ${pad(r.espera, 5)} -> ${pad(r.res, 5)} ${String(r.ms).padStart(6)} ms  ${pad(r.q, 58)} ${r.detail}`);
}
const tot = results.length;
const count = (k) => results.filter((r) => r.res === k).length;
const bad = results.filter((r) => !r.ok);
console.log(`\n${base}: ficha ${count("ficha")}/${tot}, ayuda ${count("ayuda")}, nada ${count("nada")}. Incumplen lo esperado: ${bad.length}.`);
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results, null, 1));
process.exit(bad.length ? 1 : 0);
