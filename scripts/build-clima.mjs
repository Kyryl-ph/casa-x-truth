// Genera src/data/ref/clima.json a partir de las normales de AEMET descargadas con scripts/aemet-normales.mjs.
// Uso: node scripts/build-clima.mjs <carpeta-con-normales>
// Solo entran estaciones con la temperatura media de los 12 meses y la media anual.
// Fuente: AEMET OpenData, normales climatologicas. Reutilizacion permitida citando a AEMET (https://www.aemet.es/es/nota_legal).
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("Falta la carpeta con las normales");
const inv = JSON.parse(fs.readFileSync(path.join(dir, "inventario.json"), "utf8"));

// "392851N" -> grados decimales; "002158W" -> negativo
function coord(s) {
  const m = /^(\d+)([NSEW])$/.exec(String(s).trim());
  if (!m) return null;
  const d = m[1];
  const sec = parseInt(d.slice(-2), 10);
  const min = parseInt(d.slice(-4, -2), 10);
  const deg = parseInt(d.slice(0, -4), 10);
  const v = deg + min / 60 + sec / 3600;
  return m[2] === "S" || m[2] === "W" ? -v : v;
}
const num = (x) => {
  if (x === "" || x == null) return null;
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
};

const out = [];
let sinFichero = 0, incompletas = 0, sinCoord = 0;
for (const est of inv) {
  const f = path.join(dir, `${est.indicativo}.json`);
  if (!fs.existsSync(f)) { sinFichero++; continue; }
  const rows = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!Array.isArray(rows) || rows.length === 0) { incompletas++; continue; }
  const byMes = new Map(rows.map((r) => [r.mes, r]));
  const tm = [];
  let ok = true;
  for (let m = 1; m <= 12; m++) {
    const v = num(byMes.get(String(m).padStart(2, "0"))?.tm_mes_md);
    if (v == null) { ok = false; break; }
    tm.push(v);
  }
  const anual = num(byMes.get("13")?.tm_mes_md);
  if (!ok || anual == null) { incompletas++; continue; }
  const lat = coord(est.latitud), lon = coord(est.longitud);
  const alt = num(est.altitud);
  if (lat == null || lon == null || alt == null) { sinCoord++; continue; }
  out.push({
    id: est.indicativo,
    n: est.nombre,
    p: est.provincia,
    lat: Math.round(lat * 10000) / 10000,
    lon: Math.round(lon * 10000) / 10000,
    alt,
    ann: anual,
    ene: tm[0],
    jul: tm[6]
  });
}
fs.writeFileSync("src/data/ref/clima.json", JSON.stringify(out));
console.log(`estaciones validas ${out.length} de ${inv.length} (sin fichero ${sinFichero}, incompletas o sin normales ${incompletas}, sin coordenadas ${sinCoord})`);
