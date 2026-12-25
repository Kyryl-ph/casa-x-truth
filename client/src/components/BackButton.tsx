import React from "react";
import { ArrowLeft } from "lucide-react";
import { tx } from "../i18n";
import type { Lang } from "../i18n";

// Vuelve a la ventana anterior de la propia web (si se llegó navegando dentro de ella).
// Si se abrió la página directamente y hay `fallback`, lleva ahí; si no, no se muestra.
export const BackButton: React.FC<{
  lang: Lang;
  label?: string;
  fallback?: string;
  onNavigate: (path: string) => void;
}> = ({ lang, label, fallback, onNavigate }) => {
  const inApp = typeof window !== "undefined" && !!(window.history.state && (window.history.state as { inApp?: boolean }).inApp);
  if (!inApp && !fallback) return null;
  return (
    <button
      type="button"
      className="back-btn"
      onClick={() => {
        if (inApp) window.history.back();
        else if (fallback) onNavigate(fallback);
      }}
    >
      <ArrowLeft size={15} aria-hidden="true" />
      <span>{label || tx(lang, "Volver", "Back", "Zurück", "Takaisin")}</span>
    </button>
  );
};
