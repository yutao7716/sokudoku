// ふかよみ号の家族ランキング。合言葉 (FAMILY_KEY) を知っている端末だけが読み書きできる
import { DurableObject } from "cloudflare:workers";
import { DAY, ICONS, weekStart, cleanName, cleanEvent } from "./util.js";

const ORIGINS = ["https://yutao7716.github.io"];
const MAX_MEMBERS = 12, MAX_FAILS = 10, LOCK = 10 * 60e3;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const err = (code, status) => json({ error: code }, status);
const digest = async s => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null };

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get("origin");
    const cors = ORIGINS.includes(origin) ? { "access-control-allow-origin": origin, "access-control-allow-headers": "authorization,content-type", "access-control-allow-methods": "GET,POST,PUT,DELETE", "access-control-max-age": "86400", vary: "origin" } : {};
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (origin && origin !== url.origin && !ORIGINS.includes(origin)) return err("origin", 403);
    let res;
    if (url.pathname === "/api/health") res = json({ app: "fukayomi", ready: (env.FAMILY_KEY || "").length >= 8 });
    else if ((env.FAMILY_KEY || "").length < 8) res = err("setup", 503);
    else if (Number(req.headers.get("content-length") || 0) > 65536) res = err("size", 413);
    else res = await env.RANKING.get(env.RANKING.idFromName("family")).fetch(req);
    res = new Response(res.body, res);
    for (const k in cors) res.headers.set(k, cors[k]);
    return res;
  }
};

export class Ranking extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY,name TEXT NOT NULL,icon TEXT NOT NULL,created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY,member TEXT NOT NULL,t INTEGER NOT NULL,game TEXT NOT NULL,m INTEGER NOT NULL,c INTEGER,ok INTEGER,n INTEGER,sec REAL);
      CREATE INDEX IF NOT EXISTS ev ON events(member,t);
      CREATE TABLE IF NOT EXISTS fails(ip TEXT PRIMARY KEY,n INTEGER NOT NULL,t INTEGER NOT NULL);`);
  }
  async allowed(req, now) {
    const ip = req.headers.get("cf-connecting-ip") || "local";
    this.sql.exec("DELETE FROM fails WHERE t<?", now - LOCK);
    const f = this.sql.exec("SELECT n FROM fails WHERE ip=?", ip).toArray()[0];
    if (f && f.n >= MAX_FAILS) return "locked";
    let key = "";
    try { key = decodeURIComponent((req.headers.get("authorization") || "").replace(/^Bearer /, "")).normalize("NFC").trim() } catch {}
    const [a, b] = await Promise.all([digest(key), digest(this.env.FAMILY_KEY.normalize("NFC").trim())]);
    if (crypto.subtle.timingSafeEqual(a, b)) { if (f) this.sql.exec("DELETE FROM fails WHERE ip=?", ip); return null }
    this.sql.exec("INSERT INTO fails VALUES(?,1,?) ON CONFLICT(ip) DO UPDATE SET n=n+1,t=excluded.t", ip, now);
    return "key";
  }
  async fetch(req) {
    const now = Date.now(), bad = await this.allowed(req, now);
    if (bad) return err(bad, bad === "locked" ? 429 : 401);
    const path = new URL(req.url).pathname.split("/").slice(2), m = req.method;
    let body = null;
    if (m === "POST" || m === "PUT") { try { body = await req.json() } catch { return err("json", 400) } if (!body || typeof body !== "object") return err("json", 400) }
    const has = id => this.sql.exec("SELECT 1 FROM members WHERE id=?", id).toArray().length > 0;
    if (path[0] === "state" && m === "GET") return json(this.state(now));
    if (path[0] === "members") {
      if (m === "DELETE" && has(path[1])) {
        this.sql.exec("DELETE FROM events WHERE member=?", path[1]); this.sql.exec("DELETE FROM members WHERE id=?", path[1]);
        return json(this.state(now));
      }
      const name = cleanName(body?.name), icon = ICONS.includes(body?.icon) ? body.icon : null;
      if (!name || !icon) return err("name", 400);
      if (this.sql.exec("SELECT 1 FROM members WHERE name=? AND id<>?", name, path[1] || "").toArray().length) return err("same", 409);
      if (m === "PUT" && has(path[1])) { this.sql.exec("UPDATE members SET name=?,icon=? WHERE id=?", name, icon, path[1]); return json(this.state(now)) }
      if (m === "POST" && !path[1]) {
        if (this.sql.exec("SELECT COUNT(*) AS n FROM members").one().n >= MAX_MEMBERS) return err("full", 409);
        const id = crypto.randomUUID(); this.sql.exec("INSERT INTO members VALUES(?,?,?,?)", id, name, icon, now);
        return json({ ...this.state(now), id });
      }
    }
    if (path[0] === "events" && m === "POST") {
      if (!has(body.member)) return err("member", 404);
      if (!Array.isArray(body.events) || body.events.length > 100) return err("events", 400);
      for (const x of body.events) { const e = cleanEvent(x, now); if (e) this.sql.exec("INSERT OR IGNORE INTO events VALUES(?,?,?,?,?,?,?,?,?)", e.id, body.member, e.t, e.game, e.m, e.c, e.ok, e.n, e.sec) }
      return json(this.state(now));
    }
    return err("notfound", 404);
  }
  state(now) {
    const w = weekStart(now), sum = (id, a, b) => this.sql.exec("SELECT COALESCE(SUM(m),0) AS m,COUNT(*) AS n FROM events WHERE member=? AND t>=? AND t<?", id, a, b).one();
    const members = this.sql.exec("SELECT id,name,icon FROM members ORDER BY created").toArray().map(p => {
      const a = sum(p.id, w, w + 7 * DAY), last = sum(p.id, w - 7 * DAY, w);
      const c = this.sql.exec("SELECT c FROM events WHERE member=? AND game='speed' AND ok=1 ORDER BY t", p.id).toArray().map(r => r.c);
      const first = median(c.slice(0, 3)), speed = median(c.slice(-3));
      const bub = this.sql.exec("SELECT MIN(sec) AS s FROM events WHERE member=? AND game='bub' AND n=20", p.id).one().s;
      return { ...p, depth: a.m, plays: a.n, last: last.m, speed, grow: c.length >= 4 ? Math.round((speed / first - 1) * 100) : null, bub };
    });
    return { week: w, members };
  }
}
