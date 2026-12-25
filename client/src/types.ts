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

export interface FacadeOrientation {
  side: string;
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
  source: string;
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
    status: { status: string; source: string; note?: string; updatedAt?: string };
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
    status: { status: string; source: string; note?: string; updatedAt?: string };
    hasAlert: boolean;
    highestRisk: string;
    matches: FloodMatch[];
  };
  noise: {
    status: { status: string; source: string; note?: string; updatedAt?: string };
    hasAlert: boolean;
    maxLdenDb?: number;
    maxLnDb?: number;
    matches: NoiseMatch[];
  };
  radon: {
    status: { status: string; source: string; updatedAt?: string };
    zone: 0 | 1 | 2;
    hasAlert: boolean;
  };
  seismicity: {
    status: { status: string; source: string; updatedAt?: string };
    abG: number;
    level: string;
    hasAlert: boolean;
  };
  solarAndClimate: {
    status: { status: string; source: string; updatedAt?: string };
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
    status: { status: string; source: string; updatedAt?: string };
    slug?: string;
    poblacion?: number | null;
    rentaNetaMedia?: number | null;
    paroPct?: number | null;
    zonaTensionada?: boolean;
    zonaTensionadaParcial?: boolean;
    alquilerInfo?: string | null;
    iravPct?: number | null;
  };
  alertsCount: number;
  alertsSummary: Array<{
    key: string;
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

export interface TrialSession {
  token: string;
  email: string;
  daysLeft: number;
  quotaUsed: number;
  quotaLimit: number;
}
