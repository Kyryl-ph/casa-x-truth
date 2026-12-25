export interface SimpleGeoJsonFeature {
  type: "Feature";
  properties: Record<string, string | number | boolean | null>;
  geometry: {
    type: "Polygon";
    coordinates: number[][][];
  };
}

export interface SimpleGeoJsonCollection {
  type: "FeatureCollection";
  features: SimpleGeoJsonFeature[];
}

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_KEY?: string;
  CF_ANALYTICS_TOKEN?: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET?: string;
  GIT_SHA?: string;
  GIT_BRANCH?: string;
  MAILER?: SendEmail;
  // Plan de pago de Workers (5 $/mes). Todo opcional: si falta un binding, la web sigue igual sin esa mejora.
  // Qué depende del plan y cómo volver al gratis: docs/crecimiento/plan-pago-cloudflare.md
  VIEWS?: AnalyticsEngineDataset;
  API_USAGE?: AnalyticsEngineDataset;
  JOBS?: Queue<JobMessage>;
  OG_JOBS?: Queue<JobMessage>;
  OG_KV?: KVNamespace;
  BROWSER?: Fetcher;
  DAILY?: Workflow;
}

/** Mensajes de las colas casaxtruth-jobs (refresco) y casaxtruth-og (imágenes). Un consumidor por cola, de uno en uno. */
export type JobMessage =
  | { kind: "refresh"; rc: string }
  | { kind: "og"; key: string; params: Record<string, string> };

export interface ModuleStatus {
  status: "ok" | "degraded" | "unavailable";
  source: string;
  sourceUrl?: string;
  updatedAt?: string;
  note?: string;
}

export interface FacadeOrientation {
  side: "Norte" | "Sur" | "Este" | "Oeste" | "Noreste" | "Sureste" | "Suroeste" | "Noroeste";
  sideEn: string;
  azimuthDeg: number;
  lengthMeters: number;
}

export interface FloodMatch {
  layer: string;
  period: "ZFP" | "T10" | "T100" | "T500" | "MarinaT500";
  zoneName?: string;
  riverOrArea?: string;
  study?: string;
}

export interface NoiseMatch {
  source: "aglomeracion" | "carretera" | "ferrocarril" | "aeropuerto";
  ldenDb?: number;
  lnDb?: number;
  emitter?: string;
}

export interface PropertyPayload {
  rc: string;
  isForal?: boolean;
  foralProvince?: string;
  address: string;
  municipality: string;
  province: string;
  provinceCode: string;
  ineCode: string;
  postalCode?: string;
  lat: number;
  lon: number;
  elevationM?: number;
  building: {
    status: ModuleStatus;
    footprintGeoJson?: SimpleGeoJsonCollection;
    partsGeoJson?: SimpleGeoJsonCollection;
    neighborsGeoJson?: SimpleGeoJsonCollection;
    floorsAboveGround?: number;
    floorsBelowGround?: number;
    builtYear?: number;
    dwellings?: number;
    footprintM2?: number;
    builtAreaM2?: number;
    useLabel?: string;
    facades: FacadeOrientation[];
    primaryFacade?: string;
    sunSummary: {
      dec21Hours: number;
      jun21Hours: number;
      equinoxHours: number;
    };
  };
  flood: {
    status: ModuleStatus;
    hasAlert: boolean;
    highestRisk: "ZFP" | "T10" | "T100" | "T500" | "MarinaT500" | "none";
    matches: FloodMatch[];
  };
  noise: {
    status: ModuleStatus;
    hasAlert: boolean;
    maxLdenDb?: number;
    maxLnDb?: number;
    matches: NoiseMatch[];
  };
  radon: {
    status: ModuleStatus;
    zone: 0 | 1 | 2;
    hasAlert: boolean;
  };
  seismicity: {
    status: ModuleStatus;
    abG: number;
    level: "baja" | "moderada" | "media" | "alta";
    hasAlert: boolean;
  };
  solarAndClimate: {
    status: ModuleStatus;
    annualKwhPerKwp?: number;
    recommendedKwp?: number;
    estimatedAnnualKwh?: number;
    monthlyKwhPerKwp?: number[];
    cteWinterZone?: string;
    cteSummerZone?: string;
    heatingRefKwhM2?: number;
    coolingRefKwhM2?: number;
    airQualityAqi?: number;
    pm25?: number;
    no2?: number;
    tempMeanAnnualC?: number;
    tempMeanJanC?: number;
    tempMeanJulC?: number;
    climateStation?: { name: string; distanceKm: number; altitudeM: number };
  };
  municipalityContext: {
    status: ModuleStatus;
    slug?: string;
    poblacion?: number | null;
    rentaNetaMedia?: number | null;
    paroPct?: number | null;
    zonaTensionada?: boolean;
    /** Solo una parte del municipio (unos barrios) está declarada. */
    zonaTensionadaParcial?: boolean;
    alquilerInfo?: string | null;
    iravPct?: number | null;
  };
  alertsCount: number;
  alertsSummary: Array<{
    key: "flood" | "radon" | "seismicity" | "noise" | "air";
    severity: "high" | "medium" | "ok" | "unknown";
    labelEs: string;
    labelEn: string;
  }>;
  benchmarks?: {
    provinceAvgSeismG: number;
    provinceMaxSeismG: number;
    spainAvgSeismG: number;
    provinceRadonTotal: number;
    provinceRadonZone2: number;
    spainRadonTotal: number;
    provinceAvgLat: number;
    spainSolarAvgKwh: number;
    cityHeatingRefKwhM2?: number;
    whoNightNoiseDb: number;
    whoDayNoiseDb: number;
    cityAvgNoiseDb: number;
    spainAvgBuiltYear?: number;
    cityAvgAqi?: number;
    spainAvgNetIncome?: number;
  };
  schemaVersion?: number;
  locked?: boolean;
  generatedAt: string;
}
