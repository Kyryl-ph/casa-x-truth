// Fetch real verified data from comovaespana.es/mcp (CC BY 4.0) + CartoCiudad for 64 key Spanish municipalities
import fs from "node:fs";

const TARGETS = [
  // Grandes capitales y ciudades clave
  "Madrid", "Barcelona", "Valencia", "Sevilla", "Zaragoza", "Málaga", "Murcia", "Palma",
  "Las Palmas de Gran Canaria", "Bilbao", "Alicante", "Córdoba", "Valladolid", "Vigo",
  "Gijón", "A Coruña", "Vitoria-Gasteiz", "Granada", "Elche", "Oviedo", "Santa Cruz de Tenerife",
  "Pamplona", "Almería", "San Sebastián", "Santander", "Castellón de la Plana", "Burgos",
  "Albacete", "Salamanca", "Logroño", "Badajoz", "Huelva", "Lleida", "Tarragona", "León",
  "Cádiz", "Jaén", "Ourense", "Girona", "Lugo", "Cáceres", "Toledo", "Pontevedra", "Badalona",
  "Sabadell", "Hospitalet de Llobregat", "Móstoles", "Getafe",
  // Municipios foco inundabilidad (DANA / cuencas)
  "Paiporta", "Catarroja", "Torrent", "Alfafar", "Alzira", "Sueca", "Orihuela", "Lorca",
  // Costa con alta compra extranjera (EN / DE)
  "Torrevieja", "Benidorm", "Denia", "Jávea", "Marbella", "Fuengirola", "Estepona", "Mijas",
  "Eivissa", "Calvià", "Adeje", "Arona", "Sitges", "Salou"
];

async function mcpCall(name, args) {
  const r = await fetch("https://comovaespana.es/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
    signal: AbortSignal.timeout(15000)
  });
  const txt = await r.text();
  const m = txt.match(/data:\s*(\{.*\})/);
  if (!m) return null;
  const parsed = JSON.parse(m[1]);
  if (parsed.result?.isError) return null;
  return JSON.parse(parsed.result.content[0].text);
}

async function geocodeMuni(name) {
  const r = await fetch(
    `https://www.cartociudad.es/geocoder/api/geocoder/candidates?q=${encodeURIComponent(name + ", España")}&limit=5`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!r.ok) return null;
  const list = await r.json();
  const hit = list.find((x) => x.type === "municipio") || list[0];
  if (!hit) return null;
  const det = await fetch(
    `https://www.cartociudad.es/geocoder/api/geocoder/findJsonp?id=${encodeURIComponent(hit.id)}&type=${encodeURIComponent(hit.type)}`,
    { signal: AbortSignal.timeout(8000) }
  ).then((x) => x.text());
  const jm = det.match(/callback\((\{.*\})\)/);
  if (!jm) return null;
  const d = JSON.parse(jm[1]);
  return { lat: d.lat, lng: d.lng, muniCode: d.muniCode, provinceCode: d.provinceCode, province: d.province, ccaa: d.comunidadAutonoma };
}

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function run() {
  const params = await mcpCall("parametros_oficiales", {});
  const iravParam = params?.grupos?.flatMap((g) => g.parametros || []).find((p) => p.id === "irav");
  const iravPct = iravParam ? Number(iravParam.valor) : null;

  const out = [];
  for (let i = 0; i < TARGETS.length; i += 4) {
    const batch = TARGETS.slice(i, i + 4);
    const res = await Promise.all(
      batch.map(async (target) => {
        try {
          const [t, geo] = await Promise.all([
            mcpCall("consultar_territorio", { lugar: target, detalle: "todo" }).catch(() => null),
            geocodeMuni(target).catch(() => null)
          ]);
          if (!t || !t.lugar) {
            console.error("MISS MCP:", target);
            return null;
          }
          const datos = t.datos || [];
          const findInd = (id) => datos.find((d) => d.indicador === id);
          const popItem = findInd("poblacion");
          const rentaItem = findInd("renta-neta-media-persona") || datos.find((d) => /renta/i.test(d.indicador));
          const paroItem = findInd("tasa-paro") || findInd("paro-registrado");
          const compraItem = datos.find((d) => /precio.*vivienda|compraventa/i.test(d.indicador));

          const popNum = popItem?.valor ?? (popItem?.texto ? Number(popItem.texto.replace(/\./g, "").match(/\d+/)?.[0]) : null);
          const rentaNum = rentaItem?.valor ?? (rentaItem?.texto ? Number(rentaItem.texto.replace(/\./g, "").replace(",", ".").match(/[\d.]+/)?.[0]) : null);
          const paroPct = findInd("tasa-paro")?.valor ?? null;
          const precioM2 = compraItem?.valor ?? t.alquiler_anunciado?.segun_idealista_venta?.valor ?? null;
          const alqFotocasa = t.alquiler_anunciado?.segun_fotocasa?.texto || null;
          const alqIdealista = t.alquiler_anunciado?.segun_idealista?.texto || null;

          const row = {
            slug: slugify(target),
            ine_code: String(t.lugar.codigo_ine || geo?.muniCode || ""),
            nombre: t.lugar.nombre || target,
            provincia: t.lugar.provincia || geo?.province || "",
            ccaa: geo?.ccaa || "",
            lat: geo?.lat || null,
            lon: geo?.lng || null,
            poblacion: Number.isFinite(popNum) ? popNum : null,
            renta_neta_media: Number.isFinite(rentaNum) ? rentaNum : null,
            paro_pct: Number.isFinite(paroPct) ? paroPct : null,
            zona_tensionada: t.zona_tensionada?.declarada ? 1 : 0,
            precio_vivienda_m2: Number.isFinite(precioM2) ? precioM2 : null,
            alquiler_info: alqFotocasa || alqIdealista || null,
            irav_pct: iravPct,
            destacado_inundacion: ["Paiporta","Catarroja","Torrent","Alfafar","Alzira","Sueca","Orihuela","Valencia","Zaragoza","Murcia","Lorca","Girona","Palma","Málaga"].includes(target) ? 1 : 0,
            destacado_extranjero: ["Alicante","Torrevieja","Benidorm","Denia","Jávea","Orihuela","Málaga","Marbella","Fuengirola","Estepona","Mijas","Valencia","Palma","Calvià","Eivissa","Adeje","Arona","Las Palmas de Gran Canaria","Santa Cruz de Tenerife","Barcelona","Madrid","Sitges","Salou","Almería"].includes(target) ? 1 : 0,
            fuente_nota: "INE, Ministerio de Vivienda y Agenda Urbana y Fotocasa vía ¿Cómo va España? (CC BY 4.0) + IGN CartoCiudad",
            updated_at: "2026-10"
          };
          console.log("OK:", row.slug, row.ine_code, "pop:", row.poblacion, "zt:", row.zona_tensionada, "lat:", row.lat);
          return row;
        } catch (e) {
          console.error("ERR:", target, e.message);
          return null;
        }
      })
    );
    out.push(...res.filter(Boolean));
  }
  fs.writeFileSync("scripts/municipios-raw.json", JSON.stringify(out, null, 2));
  console.log("TOTAL SAVED:", out.length);
}
run();
