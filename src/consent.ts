// Compartido por el formulario (cliente) y el servidor, que guarda este texto exacto como prueba del consentimiento.
import { tx, type Lang } from "./langs";

/** Texto de la casilla de contacto: el cliente lo muestra igual y aqui se guarda como prueba del consentimiento. */
export function consentText(lang: Lang): string {
  return tx(
    lang,
    "Sí, podéis escribirme para pedirme opinión, contarme novedades y mejorar el servicio. Me puedo dar de baja cuando quiera.",
    "Yes, you may write to me to ask for feedback, share updates and improve the service. I can unsubscribe at any time.",
    "Ja, Sie dürfen mir schreiben, um nach meiner Meinung zu fragen, über Neuigkeiten zu informieren und den Dienst zu verbessern. Ich kann mich jederzeit abmelden.",
    "Kyllä, saatte kirjoittaa minulle palautteen pyytämiseksi, uutisista kertomiseksi ja palvelun parantamiseksi. Voin perua tilauksen milloin tahansa."
  );
}

/** Casilla de la suscripción a novedades (portada y popup). Se guarda tal cual como prueba del consentimiento. */
export function newsletterConsentText(lang: Lang): string {
  return tx(
    lang,
    "Sí, quiero recibir por email novedades y mejoras de Casa × Truth. Puedo darme de baja cuando quiera.",
    "Yes, I would like to receive updates and improvements about Casa × Truth by email. I can unsubscribe at any time.",
    "Ja, ich möchte per E-Mail über Neuigkeiten und Verbesserungen von Casa × Truth informiert werden. Ich kann mich jederzeit abmelden.",
    "Kyllä, haluan saada sähköpostitse tietoa Casa × Truthin uutisista ja parannuksista. Voin perua tilauksen milloin tahansa."
  );
}
