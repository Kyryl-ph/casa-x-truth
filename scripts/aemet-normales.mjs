// Descarga las normales climatologicas de AEMET OpenData de todas las estaciones.
// Uso: node scripts/aemet-normales.mjs <carpeta-salida>
// Clave en ~/.claude/secretos/aemet-api-key.txt. Limite de AEMET: 40 conexiones por minuto por usuario.
// Es reanudable: salta las estaciones ya guardadas en la carpeta.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const out = process.argv[2];
if (!out) throw new Error("Falta la carpeta de salida");
fs.mkdirSync(out, { recursive: true });
const key = fs.readFileSync(path.join(os.homedir(), ".claude", "secretos", "aemet-api-key.txt"), "utf8").trim();
const BASE = "https://opendata.aemet.es/opendata/api";
const PAUSA_MS = 1700; // unas 35 por minuto
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function aemet(url, intentos = 4) {
  for (let i = 0; i < intentos; i++) {
    const r = await fetch(url, { headers: { api_key: key } });
    if (r.status === 429) {
      console.log("429, espero 65 s");
      await sleep(65000);
      continue;
    }
    if (!r.ok) return { estado: r.status };
    return r.json();
  }
  return { estado: 429 };
}

async function datos(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("datos " + r.status);
  return JSON.parse(new TextDecoder("iso-8859-1").decode(await r.arrayBuffer()));
}

const invPath = path.join(out, "inventario.json");
if (!fs.existsSync(invPath)) {
  const j = await aemet(`${BASE}/valores/climatologicos/inventarioestaciones/todasestaciones`);
  fs.writeFileSync(invPath, JSON.stringify(await datos(j.datos)));
  await sleep(PAUSA_MS);
}
const inv = JSON.parse(fs.readFileSync(invPath, "utf8"));
let hechas = 0, vacias = 0, fallos = 0;
for (const est of inv) {
  const f = path.join(out, `${est.indicativo}.json`);
  if (fs.existsSync(f)) continue;
  try {
    const j = await aemet(`${BASE}/valores/climatologicos/normales/estacion/${encodeURIComponent(est.indicativo)}`);
    if (j.estado === 200 && j.datos) fs.writeFileSync(f, JSON.stringify(await datos(j.datos)));
    else if (j.estado === 404) { fs.writeFileSync(f, "[]"); vacias++; }
    else { fallos++; console.log("fallo", est.indicativo, j.estado); }
  } catch (e) {
    fallos++;
    console.log("error", est.indicativo, e.message);
  }
  hechas++;
  if (hechas % 50 === 0) console.log(`hechas ${hechas}, sin normales ${vacias}, fallos ${fallos}`);
  await sleep(PAUSA_MS);
}
console.log(`FIN. hechas ${hechas}, sin normales ${vacias}, fallos ${fallos}`);
