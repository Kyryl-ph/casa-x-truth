// Publicación programada. Una página con `publishAt` (AAAA-MM-DD, hora de Madrid) no existe antes de esa fecha:
// la ruta da 404 y no sale en sitemap, llms.txt, hreflang ni enlaces internos. El cron diario del Worker
// avisa por IndexNow de las URLs que se publican ese día (ver `notifyScheduledToday`).

export const INDEXNOW_KEY = "YOUR_ID";

/** Fecha de hoy en Madrid, AAAA-MM-DD. */
export function todayMadrid(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Sin fecha o con fecha ya alcanzada: publicada. */
export function isLive(publishAt?: string, now: Date = new Date()): boolean {
  if (!publishAt) return true;
  return publishAt <= todayMadrid(now);
}

export interface ScheduledUrl {
  url: string;
  publishAt: string;
}

/** Envía a IndexNow las URLs cuya fecha de publicación es hoy. Devuelve las enviadas. */
export async function notifyScheduledToday(all: ScheduledUrl[], now: Date = new Date()): Promise<string[]> {
  const today = todayMadrid(now);
  const urlList = all.filter((s) => s.publishAt === today).map((s) => s.url);
  if (!urlList.length) return [];
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: "casaxtruth.eu",
      key: INDEXNOW_KEY,
      keyLocation: `https://casaxtruth.eu/${INDEXNOW_KEY}.txt`,
      urlList
    })
  });
  console.log(`IndexNow programado ${today}: ${urlList.length} URLs -> HTTP ${r.status}`);
  return urlList;
}
