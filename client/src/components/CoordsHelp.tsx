import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { tx, type Lang } from "../i18n";
import "../coords-help.css";

type Tab = "pc" | "movil" | "iphone";

/** Vídeos en public/video/. Si un archivo aún no existe, la pestaña muestra "Vídeo próximamente". */
const VIDEO: Record<Tab, string> = {
  pc: "/video/coordenadas-ordenador.mp4",
  movil: "/video/coordenadas-movil.mp4",
  iphone: "/video/coordenadas-iphone.mp4"
};

function defaultTab(): Tab {
  if (typeof navigator === "undefined") return "pc";
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iphone";
  if (/Android|Mobile/i.test(ua)) return "movil";
  return "pc";
}

const Steps: React.FC<{ lang: Lang; tab: Tab }> = ({ lang, tab }) => {
  if (tab === "pc") {
    return (
      <ol className="coords-steps">
        <li>{tx(lang, "Abre Google Maps y busca la zona.", "Open Google Maps and find the area.", "Öffnen Sie Google Maps und suchen Sie die Gegend.", "Avaa Google Maps ja etsi alue.")}</li>
        <li>{tx(lang, "Haz clic derecho sobre el tejado de la casa.", "Right-click on the roof of the house.", "Klicken Sie mit der rechten Maustaste auf das Dach des Hauses.", "Napsauta hiiren oikealla painikkeella talon kattoa.")}</li>
        <li>{tx(lang, "Arriba del menú salen dos números: son las coordenadas. Haz clic en ellos para copiarlos.", "Two numbers appear at the top of the menu: those are the coordinates. Click them to copy.", "Oben im Menü erscheinen zwei Zahlen: das sind die Koordinaten. Klicken Sie darauf, um sie zu kopieren.", "Valikon yläreunaan ilmestyy kaksi lukua: ne ovat koordinaatit. Kopioi napsauttamalla niitä.")}</li>
        <li>{tx(lang, "Pégalos en el buscador de Casa × Truth.", "Paste them into the Casa × Truth search box.", "Fügen Sie sie in das Suchfeld von Casa × Truth ein.", "Liitä ne Casa × Truthin hakukenttään.")}</li>
      </ol>
    );
  }
  if (tab === "movil") {
    return (
      <ol className="coords-steps">
        <li>{tx(lang, "En Google Maps, mantén el dedo sobre el tejado de la casa hasta que salga el pin rojo.", "In Google Maps, press and hold on the roof of the house until the red pin appears.", "Halten Sie in Google Maps den Finger auf das Dach, bis die rote Stecknadel erscheint.", "Pidä Google Mapsissa sormea talon katon päällä, kunnes punainen nasta ilmestyy.")}</li>
        <li>{tx(lang, "Las coordenadas aparecen en la barra de arriba o al deslizar la ficha hacia arriba. Tócalas para copiarlas.", "The coordinates show in the bar at the top or when you swipe the card up. Tap them to copy.", "Die Koordinaten erscheinen oben in der Leiste oder wenn Sie die Karte nach oben ziehen. Tippen Sie darauf, um sie zu kopieren.", "Koordinaatit näkyvät yläpalkissa tai kun vedät kortin ylös. Kopioi napauttamalla.")}</li>
        <li>{tx(lang, "Pégalas en el buscador de Casa × Truth.", "Paste them into the Casa × Truth search box.", "Fügen Sie sie in das Suchfeld von Casa × Truth ein.", "Liitä ne Casa × Truthin hakukenttään.")}</li>
      </ol>
    );
  }
  return (
    <ol className="coords-steps">
      <li>{tx(lang, "En Mapas, mantén el dedo sobre el tejado de la casa hasta que salga el pin rojo.", "In Maps, press and hold on the roof of the house until the red pin appears.", "Halten Sie in Karten den Finger auf das Dach, bis die rote Stecknadel erscheint.", "Pidä Kartoissa sormea talon katon päällä, kunnes punainen nasta ilmestyy.")}</li>
      <li>{tx(lang, "Desliza la ficha hacia arriba hasta ver la fila «Coordenadas».", "Swipe the card up until you see the \"Coordinates\" row.", "Ziehen Sie die Karte nach oben, bis die Zeile „Koordinaten“ erscheint.", "Vedä korttia ylös, kunnes näet ”Koordinaatit”-rivin.")}</li>
      <li>{tx(lang, "Mantén pulsadas las coordenadas y toca «Copiar».", "Press and hold the coordinates and tap \"Copy\".", "Halten Sie die Koordinaten gedrückt und tippen Sie auf „Kopieren“.", "Pidä koordinaatteja painettuna ja napauta ”Kopioi”.")}</li>
      <li>{tx(lang, "Pégalas en el buscador de Casa × Truth.", "Paste them into the Casa × Truth search box.", "Fügen Sie sie in das Suchfeld von Casa × Truth ein.", "Liitä ne Casa × Truthin hakukenttään.")}</li>
    </ol>
  );
};

const VideoSlot: React.FC<{ lang: Lang; tab: Tab }> = ({ lang, tab }) => {
  const [missing, setMissing] = useState(false);
  useEffect(() => setMissing(false), [tab]);
  if (missing) {
    return (
      <p className="coords-soon">
        {tx(lang, "Vídeo próximamente.", "Video coming soon.", "Video folgt in Kürze.", "Video tulossa pian.")}
      </p>
    );
  }
  return (
    <video key={tab} className={`coords-video${tab === "pc" ? "" : " is-vertical"}`} controls playsInline preload="metadata" onError={() => setMissing(true)}>
      <source src={`${VIDEO[tab]}#t=1`} type="video/mp4" onError={() => setMissing(true)} />
    </video>
  );
};

export const CoordsHelpLink: React.FC<{ lang: Lang; className?: string }> = ({ lang, className }) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>(defaultTab);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const tabs: Array<[Tab, string]> = [
    ["pc", tx(lang, "Ordenador", "Computer", "Computer", "Tietokone")],
    ["movil", tx(lang, "Móvil", "Mobile", "Handy", "Mobiili")],
    ["iphone", tx(lang, "iPhone (Mapas de Apple)", "iPhone (Apple Maps)", "iPhone (Apple Karten)", "iPhone (Applen Kartat)")]
  ];

  return (
    <>
      <button type="button" className={className || "link-btn"} onClick={() => setOpen(true)}>
        {tx(lang, "¿Cómo saco las coordenadas?", "How do I get the coordinates?", "Wie finde ich die Koordinaten?", "Miten löydän koordinaatit?")}
      </button>
      {open && (
        <div className="donate-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="donate-modal form-modal coords-modal" role="dialog" aria-modal="true" aria-labelledby="coords-title">
            <button type="button" className="donate-close" aria-label={tx(lang, "Cerrar", "Close", "Schließen", "Sulje")} onClick={() => setOpen(false)}>
              <X size={18} aria-hidden="true" />
            </button>
            <h2 id="coords-title">{tx(lang, "Cómo sacar las coordenadas de una casa", "How to get a house's coordinates", "So finden Sie die Koordinaten eines Hauses", "Miten saat talon koordinaatit")}</h2>
            <div className="coords-tabs" role="tablist">
              {tabs.map(([k, label]) => (
                <button key={k} type="button" role="tab" aria-selected={tab === k} className={`coords-tab ${tab === k ? "is-on" : ""}`} onClick={() => setTab(k)}>
                  {label}
                </button>
              ))}
            </div>
            <VideoSlot lang={lang} tab={tab} />
            <Steps lang={lang} tab={tab} />
            <p className="coords-example">
              {tx(lang, "Se ven así: ", "They look like this: ", "Sie sehen so aus: ", "Ne näyttävät tältä: ")}
              <code>39.4699, -0.3763</code>
            </p>
          </div>
        </div>
      )}
    </>
  );
};
