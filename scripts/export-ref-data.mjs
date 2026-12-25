// Copia las tablas de referencia de D1 (casi nunca cambian) a archivos del propio Worker,
// para que las fichas no gasten el limite diario de filas leidas de D1.
// Uso, despues de cambiar municipios_contexto, radon, sismicidad o cte_zonas en D1:
//   node scripts/export-ref-data.mjs   y despues commit y npm run deploy
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const query = (sql) => {
  const out = execSync(`npx wrangler d1 execute casaxtruth-db --remote --json --command "${sql}"`, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024
  });
  return JSON.parse(out.slice(out.indexOf("[")))[0].results;
};

const munis = query("SELECT * FROM municipios_contexto ORDER BY poblacion DESC");
const radon = query("SELECT muni_norm, prov_norm, municipio, provincia, zone FROM radon_municipios ORDER BY muni_norm, prov_norm");
const sism = query("SELECT muni_norm, prov_norm, municipio, provincia, ab_g, level FROM sismicidad_municipios ORDER BY muni_norm, prov_norm");
const cte = query("SELECT * FROM cte_zonas ORDER BY provincia_code");
if (!munis.length || radon.length < 1000 || sism.length < 1000 || !cte.length) throw new Error("Exportacion incompleta: no se escribe nada.");

mkdirSync("src/data/ref", { recursive: true });
mkdirSync("public/data", { recursive: true });
const rows = (list) => "[\n" + list.map((r) => JSON.stringify(r)).join(",\n") + "\n]\n";
writeFileSync("src/data/ref/municipios.json", rows(munis));
writeFileSync("src/data/ref/radon.json", rows(radon.map((r) => [r.muni_norm, r.prov_norm, r.municipio, r.provincia, r.zone])));
writeFileSync("src/data/ref/sismicidad.json", rows(sism.map((r) => [r.muni_norm, r.prov_norm, r.municipio, r.provincia, r.ab_g, r.level])));
writeFileSync("src/data/ref/cte.json", rows(cte));
// Lista ligera para la portada: es un archivo estatico, no cuenta como peticion al Worker.
writeFileSync(
  "public/data/municipios.json",
  rows(munis.map(({ slug, nombre, provincia, destacado_extranjero, publish_at }) => ({ slug, nombre, provincia, destacado_extranjero, publish_at })))
);
console.log(`municipios ${munis.length}, radon ${radon.length}, sismicidad ${sism.length}, cte ${cte.length}`);
