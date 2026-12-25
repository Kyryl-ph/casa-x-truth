/**
 * Personas que apoyan el proyecto, en el orden en que se muestran (nº 1, nº 2...).
 * tier: oro es el nivel más alto, luego plata y bronce.
 * example: true marca nombres de muestra; la portada les pone la etiqueta "Ejemplo".
 * Pendiente: Kyrylo pasa los nombres reales y el nivel de cada uno.
 */
export type SupporterTier = "oro" | "plata" | "bronce";

export interface Supporter {
  name: string;
  tier: SupporterTier;
  example?: boolean;
}

export const SUPPORTERS: Supporter[] = [
  { name: "Jose V", tier: "oro" },
  { name: "Vicent B", tier: "plata" },
  { name: "Julian P", tier: "bronce" }
];
