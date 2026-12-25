// Despliegue seguro de casaxtruth.eu.
// Se niega a desplegar si el commit que hay en produccion no esta incluido en HEAD:
// asi ninguna sesion puede pisar trabajo ya publicado desde una rama vieja.
// Uso: node scripts/deploy.mjs            (despliega)
//      node scripts/deploy.mjs --check    (solo comprueba, no despliega)
//      node scripts/deploy.mjs --sin-buscador  (salta la batería del buscador: solo si una fuente oficial está caída y es urgente)
import { execSync } from "node:child_process";

const sh = (cmd, opts = {}) => execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...opts }).trim();
const run = (cmd) => execSync(cmd, { stdio: "inherit" });
const checkOnly = process.argv.includes("--check");
const SITE = "https://casaxtruth.eu";

async function liveVersion() {
  try {
    const r = await fetch(`${SITE}/api/version`, { headers: { "Cache-Control": "no-cache" } });
    if (!r.ok) return { sha: "unknown", branch: "unknown" };
    return await r.json();
  } catch {
    return { sha: "unknown", branch: "unknown" };
  }
}

const dirty = sh("git status --porcelain");
if (dirty && !checkOnly) {
  console.error("ABORTADO: hay cambios sin commit. Haz commit antes de desplegar.\n" + dirty);
  process.exit(1);
}

const head = sh("git rev-parse HEAD");
const branch = sh("git rev-parse --abbrev-ref HEAD");
try { sh("git fetch -q origin"); } catch { /* sin red a GitHub: seguimos con lo local */ }

const live = await liveVersion();
console.log(`Produccion: ${live.sha} (${live.branch})`);
console.log(`Local:      ${head} (${branch})`);

if (live.sha && live.sha !== "unknown") {
  let included = true;
  try { sh(`git merge-base --is-ancestor ${live.sha} HEAD`); } catch { included = false; }
  if (!included) {
    console.error(
      `ABORTADO: el commit en produccion (${live.sha}, rama ${live.branch}) no esta en tu rama.\n` +
      `Desplegar ahora borraria trabajo publicado. Fusiona primero: git fetch && git merge ${live.sha}`
    );
    process.exit(2);
  }
} else {
  console.warn("Aviso: produccion no informa de su commit (version antigua). Se despliega igualmente.");
}

if (checkOnly) {
  console.log("CHECK OK: se puede desplegar sin perder nada.");
  process.exit(0);
}

run("npm run typecheck");
run("npm run build");
run("node scripts/lint-copy.mjs");
// Batería del buscador (scripts/buscador-casos.json) con el código local: si una búsqueda que funcionaba deja de hacerlo, no se publica.
if (!process.argv.includes("--sin-buscador")) {
  try {
    run("node scripts/test-buscador.mjs local");
  } catch {
    console.error("ABORTADO: la batería del buscador empeora. Revisa la salida de arriba (o usa --sin-buscador si es una fuente oficial caída).");
    process.exit(4);
  }
}
run(`npx wrangler deploy --var GIT_SHA:${head} --var GIT_BRANCH:${branch}`);

// Verificacion en vivo
let ok = false;
for (let i = 0; i < 10 && !ok; i++) {
  await new Promise((r) => setTimeout(r, 3000));
  const v = await liveVersion();
  ok = v.sha === head;
}
if (!ok) {
  console.error("ATENCION: desplegado, pero /api/version aun no devuelve el commit nuevo.");
  process.exit(3);
}
console.log(`DESPLEGADO Y VERIFICADO: ${head}`);
if (!process.argv.includes("--sin-buscador")) {
  try { run(`node scripts/test-buscador.mjs ${SITE}`); } catch { console.warn("ATENCION: la batería del buscador falla en producción. Revisa la salida de arriba."); }
}
try { run(`git push -q origin ${branch}`); } catch { console.warn("No se pudo hacer push de la rama."); }
