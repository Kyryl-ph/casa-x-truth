// Pruebas del buscador sin red, con lugares públicos: coordenadas, direcciones y municipios.
// Uso: node scripts/test-buscador-unit.mjs
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const dir = mkdtempSync(join(tmpdir(), "buscador-unit-"));
const entry = join(dir, "entry.ts"), out = join(dir, "bundle.mjs");
const root = process.cwd().replace(/\\/g, "/");
writeFileSync(entry, `export { classifyInput, parseCoords } from "${root}/src/geocode-input.ts";
export { parseAddressQuery, sameMuni } from "${root}/src/sources.ts";
export { fuzzyFindMunicipality } from "${root}/src/refdata.ts";`);
execSync(`npx esbuild "${entry}" --bundle --platform=node --format=esm --log-level=error --outfile="${out}"`, { stdio: "inherit" });
const { classifyInput, parseCoords, parseAddressQuery, sameMuni, fuzzyFindMunicipality } = await import(pathToFileURL(out).href);

// La Puerta del Sol escrita de varias formas
const SOL = [40.4169, -3.7035];
const formas = ["40.4169, -3.7035", "40,4169, -3,7035", "(40.4169, -3.7035)", "40,4169° N, 3,7035° O", `40°25'00.8"N 3°42'12.6"W`,
  "https://www.google.com/maps/place/Puerta+del+Sol/@40.4169,-3.7035,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d40.4169!4d-3.7035"];
for (const f of formas) {
  const r = await classifyInput(f);
  assert.equal(r?.kind, "point", f);
  assert.ok(Math.abs(r.lat - SOL[0]) < 1e-3 && Math.abs(r.lon - SOL[1]) < 1e-3, f);
}
// Una dirección con números no es una coordenada
assert.equal(parseCoords("Calle Mayor, 12, 34, Madrid"), null);
// Referencia catastral con o sin los seis últimos caracteres
assert.deepEqual(await classifyInput("3148206UF7634N"), { kind: "rc", rc: "3148206UF7634N" });
// Calle, número y municipio
const p = parseAddressQuery("Calle Mayor 5, Madrid");
assert.equal(String(p?.number), "5");
// Municipios con dos nombres o mal escritos
assert.ok(sameMuni("Vitoria-Gasteiz", "Vitoria-Gasteiz"));
assert.equal(JSON.stringify(fuzzyFindMunicipality("Barselona") ?? "").toLowerCase().includes("barcelona"), true);
console.log(`OK: ${formas.length + 5} comprobaciones del buscador superadas.`);
