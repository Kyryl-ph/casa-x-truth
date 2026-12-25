declare module "pbf" {
  export default class Protobuf {
    constructor(buf: Uint8Array | ArrayBuffer);
  }
}

declare module "@mapbox/vector-tile" {
  export interface VectorTileFeatureLike {
    type: number;
    properties: Record<string, unknown>;
    toGeoJSON(
      x: number,
      y: number,
      z: number
    ): {
      type: "Feature";
      properties: Record<string, unknown>;
      geometry: {
        type: string;
        coordinates: unknown;
      };
    };
  }

  export interface VectorTileLayerLike {
    length: number;
    feature(i: number): VectorTileFeatureLike;
  }

  export class VectorTile {
    constructor(pbf: unknown, end?: number);
    layers: Record<string, VectorTileLayerLike | undefined>;
  }
}
