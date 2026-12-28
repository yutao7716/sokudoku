// サーバーの試験。`npm run dev` を FAMILY_KEY=testkey-abc で動かしてから `npm test`
import assert from "node:assert/strict";
import { weekStart, cleanEvent, cleanName } from "../src/util.js";
const U = process.env.URL || "http://localhost:8787";
const call = async (path, method = "GET", body, key = "testkey-abc", head = {}) => {
  const r = await fetch(U + "/api/" + path, { method, headers: { authorization: "Bearer " + encodeURIComponent(key), ...head }, body: body && JSON.stringify(body) });
  return { s: r.status, h: r.headers, j: r.status == 204 ? null : await r.json() };
};
// 週は日本時間の月曜0時から
assert.equal(new Date(weekStart(Date.parse("2026-12-28T00:00:00+09:00"))).toISOString(), "2026-12-27T15:00:00.000Z");
assert.equal(new Date(weekStart(Date.parse("2026-12-27T23:59:59+09:00"))).toISOString(), "2026-12-20T15:00:00.000Z");
const now = Date.now(), ev = o => ({ id: crypto.randomUUID(), t: now, game: "jump", m: 100, ...o });
assert.equal(cleanName(" <b>たこ</b> "), "bたこ/b"); assert.equal(cleanName("あいうえおかきくけ"), null); assert.equal(cleanName("  "), null);
for (const x of [{ m: 251 }, { m: -1 }, { m: 1.5 }, { game: "x" }, { game: "speed", c: 9999, ok: true }, { game: "bub", n: 20, sec: 0.5 }, { t: now - 40 * 864e5 }, { id: "'; DROP" }]) assert.equal(cleanEvent(ev(x), now), null, JSON.stringify(x));
assert.ok(cleanEvent(ev({ t: now + 9e9 }), now).t <= now);
// 公開されるファイル
assert.equal((await fetch(U + "/")).status, 200);
for (const f of ["src/index.js", "README.md", "package.json", "wrangler.jsonc", ".dev.vars", ".git/config", "node_modules/wrangler/package.json"]) assert.equal((await fetch(U + "/" + f)).status, 404, f);
// 合言葉
assert.equal((await call("health")).j.ready, true);
assert.equal((await call("state", "GET", null, "wrong")).s, 401);
assert.equal((await call("state", "GET", null, "testkey-abc", { origin: "https://evil.example" })).s, 403);
const pre = await fetch(U + "/api/state", { method: "OPTIONS", headers: { origin: "https://yutao7716.github.io" } });
assert.equal(pre.status, 204); assert.equal(pre.headers.get("access-control-allow-origin"), "https://yutao7716.github.io");
// 登録と記録
const a = (await call("members", "POST", { name: "試験A", icon: "たこ" })).j.id, b = (await call("members", "POST", { name: "試験B", icon: "かめ" })).j.id;
assert.equal((await call("members", "POST", { name: "試験A", icon: "かに" })).s, 409);
assert.equal((await call("members", "POST", { name: "", icon: "かに" })).s, 400);
const e = ev(); await call("events", "POST", { member: a, events: [e] });
let r = (await call("events", "POST", { member: a, events: [e, ev({ m: 50 }), ev({ m: 9999 })] })).j.members.find(p => p.id == a);
assert.equal(r.depth, 150); assert.equal(r.plays, 2); // 同じ記録は1回だけ、おかしい記録は数えない
const sp = [300, 320, 310, 400, 450, 420].map((c, k) => ev({ game: "speed", c, ok: true, t: now - 60e3 + k * 1e3 }));
r = (await call("events", "POST", { member: b, events: [...sp, ev({ game: "speed", c: 2900, ok: false }), ev({ game: "bub", n: 20, sec: 25.34 }), ev({ game: "bub", n: 10, sec: 5 })] })).j.members.find(p => p.id == b);
assert.equal(r.speed, 420); assert.equal(r.grow, Math.round((420 / 310 - 1) * 100)); assert.equal(r.bub, 25.3);
r = (await call("events", "POST", { member: a, events: [ev({ t: weekStart(now) - 1000, m: 77 })] })).j.members.find(p => p.id == a);
assert.equal(r.last, 77); assert.equal(r.depth, 150);
assert.equal((await call("events", "POST", { member: "none", events: [] })).s, 404);
assert.equal((await call("members/" + a, "PUT", { name: "試験C", icon: "かに" })).j.members.find(p => p.id == a).name, "試験C");
await call("members/" + a, "DELETE"); r = (await call("members/" + b, "DELETE")).j;
assert.ok(!r.members.some(p => [a, b].includes(p.id)));
// 合言葉を続けてまちがえると止まる
let last; for (let k = 0; k < 11; k++) last = (await call("state", "GET", null, "bad" + k)).s;
assert.equal(last, 429); assert.equal((await call("state")).s, 429);
console.log("すべて通りました");
