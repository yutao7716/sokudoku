// 記録の確認と、週の計算
const GAMES = ["speed","jump","ring","trace","words","tri","sides","page","miss","rule","cards","bub","check","ox","more","face","four","order","amida","maze","plate","sym","str","word","color","find","odd","none", "cube", "block", "diff", "hidden", "calc", "kuku", "dots", "seq"];
export const ICONS = ["たこ","かに","かめ","くらげ","くじら","ひとで","さかな","ぺんぎん"];
const JST = 9 * 3600e3;
export const DAY = 864e5;

/** 月曜0時（日本時間）からの週の始まり */
export function weekStart(now) {
  const d = new Date(now + JST), day = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - day * DAY - JST;
}
export function cleanName(v) {
  if (typeof v !== "string") return null;
  const s = v.normalize("NFC").replace(/[\p{C}<>&"'`]/gu, "").trim();
  return s && [...s].length <= 8 ? s : null;
}
/** 端末から来た記録を確かめる。おかしいものは null */
export function cleanEvent(e, now) {
  if (!e || typeof e.id !== "string" || !/^[\w-]{8,40}$/.test(e.id) || !GAMES.includes(e.game)) return null;
  if (!Number.isInteger(e.m) || e.m < 0 || e.m > 250 || !Number.isFinite(e.t)) return null;
  const t = Math.min(now, Math.round(e.t));
  if (t < now - 30 * DAY) return null;
  const o = { id: e.id, game: e.game, m: e.m, t, c: null, ok: null, n: null, sec: null };
  if (e.game === "speed") {
    if (!Number.isInteger(e.c) || e.c < 1 || e.c > 3000) return null;
    o.c = e.c; o.ok = e.ok ? 1 : 0;
  }
  if (e.game === "bub") {
    if (![10, 20, 30].includes(e.n) || !Number.isFinite(e.sec) || e.sec < e.n * 0.15 || e.sec > 3600) return null;
    o.n = e.n; o.sec = Math.round(e.sec * 10) / 10;
  }
  return o;
}
