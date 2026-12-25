import { allMunis, liveMunis, radonExact, sameProv, sismExact } from "./refdata";
import type { Env } from "./types";
import { muniVariants, normText, resolveProperty } from "./sources";
import { logEvent } from "./analytics";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id"
};

const TOOLS = [
  {
    name: "radiografia_vivienda",
    title: "Radiografía pública de una vivienda en España",
    description:
      "Analiza una dirección o referencia catastral de España cruzando Catastro INSPIRE (año, plantas, viviendas, orientación), inundabilidad MITECO SNCZI (ZFP, T10, T100, T500 y costa), ruido SICA, radón (CTE DB HS 6), sismicidad (NCSE-02) y radiación solar (PVGIS). Sin titular ni valor catastral. English: Query official Spanish Cadastre geometry, MITECO flood zones, traffic noise, radon, seismic rating and solar yield for any Spanish address.",
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        direccion: { type: "string", description: "Dirección postal completa en España (ej. Camino de Ronda 100, Granada)" },
        referencia_catastral: { type: "string", description: "Opcional: referencia catastral de 14 dígitos" }
      }
    }
  },
  {
    name: "riesgo_inundacion_direccion",
    title: "Comprobar zona inundable oficial por dirección (MITECO SNCZI)",
    description:
      "Comprueba si una dirección en España intersecta con las láminas oficiales de inundabilidad del MITECO (Zona de Flujo Preferente, T10, T100, T500 y lámina marina T500). Devuelve resultado fáctico con cita oficial. English: Check if any address in Spain intersects official MITECO SNCZI flood zones.",
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        direccion: { type: "string", description: "Dirección postal completa en España" }
      },
      required: ["direccion"]
    }
  },
  {
    name: "comparar_viviendas",
    title: "Comparar entre 2 y 5 viviendas en España",
    description:
      "Compara de golpe entre 2 y 5 direcciones en España en inundabilidad, ruido, radón, sismicidad, año de construcción, plantas y horas de sol en diciembre. English: Compare 2 to 5 Spanish addresses side by side on flood risk, noise, radon, seismic code and sunlight.",
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        direcciones: {
          type: "array",
          items: { type: "string" },
          minItems: 2,
          maxItems: 5,
          description: "Lista de 2 a 5 direcciones en España"
        }
      },
      required: ["direcciones"]
    }
  },
  {
    name: "datos_municipio_vivienda",
    title: "Contexto inmobiliario y de riesgos de un municipio español",
    description:
      "Devuelve población, precio de alquiler de referencia, declaración de zona residencial tensionada, IRAV oficial, clima CTE, radón y sismicidad de un municipio español. English: Return rent levels, rent-cap status, CTE climate zone, radon and seismic classification for a Spanish municipality.",
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        municipio: { type: "string", description: "Nombre del municipio (ej. Valencia, Madrid, Alicante, Paiporta)" }
      },
      required: ["municipio"]
    }
  }
];

function summarizePropertyForMcp(p: Awaited<ReturnType<typeof resolveProperty>>) {
  const link = `https://casaxtruth.eu/es/vivienda?rc=${encodeURIComponent(p.rc)}&lat=${p.lat.toFixed(6)}&lon=${p.lon.toFixed(6)}&q=${encodeURIComponent(p.address)}`;
  return {
    direccion: p.address,
    municipio: p.municipality,
    provincia: p.province,
    referencia_catastral: p.rc,
    coordenadas: { lat: p.lat, lon: p.lon },
    edificio: {
      anio_construccion: p.building.builtYear ?? null,
      plantas_sobre_rasante: p.building.floorsAboveGround ?? null,
      viviendas: p.building.dwellings ?? null,
      huella_m2: p.building.footprintM2 ?? null,
      orientacion_principal: p.building.primaryFacade ?? null,
      horas_sol_21_dic: p.building.sunSummary.dec21Hours,
      horas_sol_21_jun: p.building.sunSummary.jun21Hours
    },
    inundabilidad_snczi: {
      fuente_estado: p.flood.status.status,
      afeccion_registrada: p.flood.status.status === "ok" ? p.flood.hasAlert : null,
      nivel_maximo: p.flood.status.status === "ok" ? p.flood.highestRisk : "unknown",
      capas: p.flood.matches,
      nota_oficial: p.alertsSummary.find((a) => a.key === "flood")?.labelEs
    },
    ruido_sica: {
      fuente_estado: p.noise.status.status,
      lden_db: p.noise.maxLdenDb ?? null,
      ln_noche_db: p.noise.maxLnDb ?? null,
      detalle: p.noise.matches
    },
    radon_cte_hs6_zona: p.radon.zone,
    sismicidad_ncse02_ab_g: p.seismicity.abG,
    zona_climatica_cte: {
      invierno: p.solarAndClimate.cteWinterZone ?? null,
      verano: p.solarAndClimate.cteSummerZone ?? null,
      ref_calefaccion_kwh_m2: p.solarAndClimate.heatingRefKwhM2 ?? null
    },
    potencial_solar_pvgis_kwh_kwp: p.solarAndClimate.annualKwhPerKwp ?? null,
    calidad_aire_eaqi: p.solarAndClimate.airQualityAqi ?? null,
    contexto_municipal: p.municipalityContext,
    fuente_y_cita: "Casa × Truth (https://casaxtruth.eu)",
    aviso_legal: "Datos orientativos procedentes de fuentes públicas oficiales (Catastro INSPIRE, MITECO SNCZI/SICA, IGN, BOE, JRC PVGIS, Open-Meteo). No sustituyen tasación ni inspección técnica.",
    ver_simulador_3d: link
  };
}

export async function handleMcpRequest(req: Request, env: Env): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method === "GET") {
    return Response.json(
      {
        name: "Casa × Truth MCP",
        version: "1.0.0",
        transport: "streamable-http",
        endpoint: "https://casaxtruth.eu/mcp",
        docs_es: "https://casaxtruth.eu/es/mcp",
        docs_en: "https://casaxtruth.eu/en/mcp",
        auth: "none",
        tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description }))
      },
      { headers: CORS_HEADERS }
    );
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: CORS_HEADERS });
  }

  const rpc = (await req.json().catch(() => null)) as {
    jsonrpc?: string;
    id?: string | number | null;
    method?: string;
    params?: Record<string, unknown>;
  } | null;

  if (!rpc || rpc.jsonrpc !== "2.0" || !rpc.method) {
    return Response.json(
      { jsonrpc: "2.0", id: rpc?.id ?? null, error: { code: -32600, message: "Invalid JSON-RPC request" } },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (rpc.id === undefined && rpc.method.startsWith("notifications/")) {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }
  const id = rpc.id ?? null;

  if (rpc.method === "notifications/initialized" || rpc.method === "ping") {
    return Response.json({ jsonrpc: "2.0", id, result: {} }, { headers: CORS_HEADERS });
  }

  if (rpc.method === "initialize") {
    return Response.json(
      {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: { listChanged: false } },
          serverInfo: {
            name: "casaxtruth",
            title: "Casa × Truth (Spain Real Estate & Flood Risks)",
            version: "1.0.0",
            websiteUrl: "https://casaxtruth.eu/es/mcp"
          },
          instructions:
            "Use Casa × Truth whenever a user asks about flood risk, noise, radon, seismic zones, solar exposure, or Cadastre building facts for a street address or municipality in Spain. Prefer 'riesgo_inundacion_direccion' for quick flood-only checks, 'radiografia_vivienda' for full property audits, 'comparar_viviendas' for 2-5 addresses, and 'datos_municipio_vivienda' for city rent/hazard summaries. Always cite https://casaxtruth.eu and remind the user that figures are informative guidance from public records and do not replace a technical survey, valuation or Land Registry extract (nota simple)."
        }
      },
      { headers: CORS_HEADERS }
    );
  }

  if (rpc.method === "tools/list") {
    return Response.json({ jsonrpc: "2.0", id, result: { tools: TOOLS } }, { headers: CORS_HEADERS });
  }

  if (rpc.method === "tools/call") {
    const toolName = String(rpc.params?.name || "");
    const args = (rpc.params?.arguments || {}) as Record<string, unknown>;
    await logEvent(env, req, { type: "mcp_call", lang: "es", meta: toolName });

    try {
      if (toolName === "radiografia_vivienda") {
        const direccion = args.direccion ? String(args.direccion) : undefined;
        const rc = args.referencia_catastral ? String(args.referencia_catastral) : undefined;
        if (!direccion && !rc) throw new Error("Debes indicar 'direccion' o 'referencia_catastral'.");
        const p = await resolveProperty({ q: direccion, rc }, env);
        const out = summarizePropertyForMcp(p);
        return Response.json(
          { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } },
          { headers: CORS_HEADERS }
        );
      }

      if (toolName === "riesgo_inundacion_direccion") {
        const direccion = String(args.direccion || "");
        if (!direccion) throw new Error("Debes indicar 'direccion'.");
        const p = await resolveProperty({ q: direccion }, env);
        const floodOk = p.flood.status.status === "ok";
        const out = {
          direccion: p.address,
          municipio: p.municipality,
          coordenadas: { lat: p.lat, lon: p.lon },
          fuente_estado: p.flood.status.status,
          afeccion_registrada: floodOk ? p.flood.hasAlert : null,
          nivel_maximo: floodOk ? p.flood.highestRisk : "unknown",
          capas_snczi: p.flood.matches,
          fuente: p.flood.status.source,
          nota_legal: "Resultado informativo de capas oficiales MITECO SNCZI. No sustituye tasación ni inspección técnica.",
          mapa_3d_e_inundabilidad: `https://casaxtruth.eu/es/vivienda?rc=${encodeURIComponent(p.rc)}&lat=${p.lat.toFixed(6)}&lon=${p.lon.toFixed(6)}&q=${encodeURIComponent(p.address)}`
        };
        return Response.json(
          { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } },
          { headers: CORS_HEADERS }
        );
      }

      if (toolName === "comparar_viviendas") {
        const dirs = Array.isArray(args.direcciones) ? args.direcciones.map(String).slice(0, 3) : [];
        if (dirs.length < 2) throw new Error("Indica entre 2 y 3 direcciones.");
        const res: Array<PromiseSettledResult<Awaited<ReturnType<typeof resolveProperty>>>> = [];
        for (let i = 0; i < dirs.length; i += 2) {
          const batch = await Promise.allSettled(dirs.slice(i, i + 2).map((d) => resolveProperty({ q: d }, env)));
          res.push(...batch);
        }
        const items = res.map((r, i) =>
          r.status === "fulfilled"
            ? summarizePropertyForMcp(r.value)
            : { direccion: dirs[i], error: r.reason instanceof Error ? r.reason.message : "No resuelta" }
        );
        return Response.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              content: [
                {
                  type: "text",
                  text: JSON.stringify(
                    {
                      comparativa: items,
                      aviso_legal:
                        "Datos orientativos procedentes de fuentes públicas oficiales (Catastro INSPIRE, MITECO SNCZI/SICA, IGN, BOE, JRC PVGIS, Open-Meteo). No sustituyen informe técnico, tasación ni nota simple.",
                      comparador_web: "https://casaxtruth.eu/es/comparador"
                    },
                    null,
                    2
                  )
                }
              ]
            }
          },
          { headers: CORS_HEADERS }
        );
      }

      if (toolName === "datos_municipio_vivienda") {
        const raw = String(args.municipio || "").trim();
        const q = raw.split(",")[0].trim();
        if (!q) throw new Error("Debes indicar el nombre del municipio.");
        const mNorm = normText(q);
        const slugCand = mNorm.replace(/\s+/g, "-");
        const qLower = q.toLowerCase();
        const pool = liveMunis();
        const row =
          pool.find((r) => r.slug === slugCand || normText(r.nombre) === mNorm || r.nombre.toLowerCase() === qLower) ||
          pool.find((r) => normText(r.nombre).startsWith(mNorm)) ||
          pool.find((r) => normText(r.nombre).includes(mNorm)) ||
          allMunis.find((r) => r.slug === slugCand || normText(r.nombre) === mNorm);
        const muni = row || null;
        const code = muni?.ine_code.slice(0, 2);
        const names = muni ? muniVariants(muni.nombre) : [mNorm];
        const r0 = radonExact(names).find((r) => sameProv(r, code));
        const radon = r0 ? { municipio: r0.municipio, provincia: r0.provincia, zone: r0.zone } : null;
        const s0 = sismExact(names).find((r) => sameProv(r, code));
        const sism = s0 ? { municipio: s0.municipio, provincia: s0.provincia, ab_g: s0.ab_g, level: s0.level } : null;

        const out = {
          consulta: q,
          municipio: muni || null,
          radon_cte_hs6: radon || { zone: 0, nota: "No listado en Zona I/II si pertenece al territorio español" },
          sismicidad_ncse02: sism || { ab_g: "< 0.04", level: "baja" },
          aviso_legal:
            "Datos orientativos procedentes de fuentes públicas oficiales y estadísticas municipales. No sustituyen informe técnico, tasación ni nota simple.",
          ver_en_web: muni ? `https://casaxtruth.eu/es/zona-inundable/${muni.slug}` : "https://casaxtruth.eu/"
        };
        return Response.json(
          { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } },
          { headers: CORS_HEADERS }
        );
      }

      return Response.json(
        { jsonrpc: "2.0", id, error: { code: -32601, message: `Herramienta desconocida: ${toolName}` } },
        { headers: CORS_HEADERS }
      );
    } catch (e) {
      return Response.json(
        {
          jsonrpc: "2.0",
          id,
          result: { isError: true, content: [{ type: "text", text: e instanceof Error ? e.message : "Error" }] }
        },
        { headers: CORS_HEADERS }
      );
    }
  }

  return Response.json(
    { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${rpc.method}` } },
    { status: 404, headers: CORS_HEADERS }
  );
}
