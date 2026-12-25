// Same guide in German and Finnish, keyed by its Spanish slug. Shared by the Worker and the client.
import type { Lang } from "./langs";

export const GUIDE_DE_FI_SLUGS: Record<string, { de: string; fi: string }> = {
  "/es/guias/como-saber-si-una-casa-esta-en-zona-inundable": { de: "/de/ratgeber/hochwasserzone-haus-pruefen-spanien", fi: "/fi/oppaat/onko-talo-tulva-alueella-espanja" },
  "/es/guias/como-saber-si-una-calle-es-ruidosa": { de: "/de/ratgeber/wie-laut-ist-die-strasse", fi: "/fi/oppaat/onko-katu-meluisa" },
  "/es/guias/mejor-orientacion-piso-sol-invierno": { de: "/de/ratgeber/wohnungsausrichtung-sonne-winter", fi: "/fi/oppaat/asunnon-ilmansuunta-talviaurinko" },
  "/es/guias/mapa-gas-radon-espana-viviendas": { de: "/de/ratgeber/radon-karte-spanien-wohnungen", fi: "/fi/oppaat/radon-kartta-espanja-asunnot" },
  "/es/guias/foto-aerea-1956-vuelo-americano-terreno": { de: "/de/ratgeber/luftbild-1956-amerikanischer-bildflug", fi: "/fi/oppaat/ilmakuva-1956-amerikkalainen-kuvauslento" },
  "/es/guias/que-comprobar-antes-de-firmar-arras": { de: "/de/ratgeber/kaufvertrag-spanien-checkliste-anzahlung", fi: "/fi/oppaat/ennen-kaupan-allekirjoitusta-espanja" },
  "/es/guias/marea-extrema-costera-500-anos": { de: "/de/ratgeber/extreme-sturmflut-500-jahre", fi: "/fi/oppaat/rannikon-myrskytulva-500-vuotta" },
  "/es/guias/inundacion-excepcional-500-anos": { de: "/de/ratgeber/aussergewoehnliches-hochwasser-500-jahre", fi: "/fi/oppaat/poikkeuksellinen-tulva-500-vuotta" },
  "/es/guias/inundacion-importante-100-anos": { de: "/de/ratgeber/grosses-hochwasser-100-jahre", fi: "/fi/oppaat/suuri-tulva-100-vuotta" },
  "/es/guias/inundacion-frecuente-10-anos": { de: "/de/ratgeber/haeufiges-hochwasser-10-jahre", fi: "/fi/oppaat/yleinen-tulva-10-vuotta" },
  "/es/guias/paso-rapido-del-agua-flujo-preferente": { de: "/de/ratgeber/schnelle-stroemung-abflusszone", fi: "/fi/oppaat/nopea-virtaus-virtausvyohyke" },
  "/es/guias/riesgo-sismico-terreno-viviendas-espana": { de: "/de/ratgeber/erdbebenrisiko-baugrund-spanien", fi: "/fi/oppaat/maanjaristysriski-espanja-asunnot" },
  "/es/guias/calidad-del-aire-viviendas-indice-europeo": { de: "/de/ratgeber/luftqualitaet-index-spanien", fi: "/fi/oppaat/ilmanlaatu-indeksi-espanja" }
};

/** Guide URL in the requested language; `en` is the English slug when the guide has one. */
export function guideUrl(lang: Lang, esSlug: string, enSlug: string): string {
  const df = GUIDE_DE_FI_SLUGS[esSlug];
  if (lang === "es") return esSlug;
  if (lang === "de") return df ? df.de : enSlug;
  if (lang === "fi") return df ? df.fi : enSlug;
  return enSlug;
}
