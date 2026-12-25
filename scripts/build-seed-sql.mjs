import fs from "node:fs";

const esc = (s) => (s === null || s === undefined ? "NULL" : `'${String(s).replace(/'/g, "''")}'`);
const num = (n) => (n === null || n === undefined || !Number.isFinite(Number(n)) ? "NULL" : String(Number(n)));

const cte = JSON.parse(fs.readFileSync("scripts/cte-zonas.json", "utf8"));
const munis = JSON.parse(fs.readFileSync("scripts/municipios-raw.json", "utf8"));
const radon = JSON.parse(fs.readFileSync("scripts/radon-official.json", "utf8"));
const sism = JSON.parse(fs.readFileSync("scripts/sismicidad-official.json", "utf8"));

fs.mkdirSync("tmp/seed", { recursive: true });

// 1. CTE + Municipios contexto
const sql0 = [];
for (const r of cte) {
  sql0.push(
    `INSERT OR REPLACE INTO cte_zonas (provincia_code, provincia, zona_invierno, zona_verano, heating_kwh_m2_ref, cooling_kwh_m2_ref) VALUES (${esc(r.provincia_code)}, ${esc(r.provincia)}, ${esc(r.zona_invierno)}, ${esc(r.zona_verano)}, ${num(r.heating_kwh_m2_ref)}, ${num(r.cooling_kwh_m2_ref)});`
  );
}
for (const m of munis) {
  sql0.push(
    `INSERT OR REPLACE INTO municipios_contexto (slug, ine_code, nombre, provincia, ccaa, lat, lon, poblacion, renta_neta_media, paro_pct, zona_tensionada, precio_vivienda_m2, alquiler_info, irav_pct, destacado_inundacion, destacado_extranjero, fuente_nota, updated_at) VALUES (${esc(m.slug)}, ${esc(m.ine_code)}, ${esc(m.nombre)}, ${esc(m.provincia)}, ${esc(m.ccaa)}, ${num(m.lat)}, ${num(m.lon)}, ${num(m.poblacion)}, ${num(m.renta_neta_media)}, ${num(m.paro_pct)}, ${num(m.zona_tensionada)}, ${num(m.precio_vivienda_m2)}, ${esc(m.alquiler_info)}, ${num(m.irav_pct)}, ${num(m.destacado_inundacion)}, ${num(m.destacado_extranjero)}, ${esc(m.fuente_nota)}, ${esc(m.updated_at)});`
  );
}
fs.writeFileSync("tmp/seed/01_cte_municipios.sql", sql0.join("\n"));

function writeBatches(prefix, rows, buildStmt, batchSize = 350) {
  let idx = 1;
  for (let i = 0; i < rows.length; i += batchSize) {
    const slice = rows.slice(i, i + batchSize).map(buildStmt).join("\n");
    fs.writeFileSync(`tmp/seed/${prefix}_${String(idx).padStart(2, "0")}.sql`, slice);
    idx++;
  }
}

writeBatches(
  "02_radon",
  radon,
  (r) =>
    `INSERT OR REPLACE INTO radon_municipios (muni_norm, prov_norm, municipio, provincia, zone) VALUES (${esc(r.muni_norm)}, ${esc(r.prov_norm)}, ${esc(r.municipio)}, ${esc(r.provincia)}, ${num(r.zone)});`
);

writeBatches(
  "03_sism",
  sism,
  (s) =>
    `INSERT OR REPLACE INTO sismicidad_municipios (muni_norm, prov_norm, municipio, provincia, ab_g, level) VALUES (${esc(s.muni_norm)}, ${esc(s.prov_norm)}, ${esc(s.municipio)}, ${esc(s.provincia)}, ${num(s.ab_g)}, ${esc(s.level)});`
);

console.log("Generated seed files:", fs.readdirSync("tmp/seed"));
