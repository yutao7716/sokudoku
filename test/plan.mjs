// コースを組むアルゴリズムの試験（サーバーはいらない）: node test/plan.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const src = html.slice(html.indexOf("/* ===== コースを組む"), html.indexOf("/* ===== コースを組むおわり"));
const A = new Function(src + "return{EST,CAT,TIMES,plan,adjust,learn,modeOf,needOf,restsAt,catOf}")();
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const log = (...v) => v.map(ok => ({ ok: !!ok }));
assert.equal(A.modeOf([]), "mid"); assert.equal(A.modeOf(log(1, 1, 1, 1, 0)), "up"); assert.equal(A.modeOf(log(1, 0, 0, 1, 0)), "und");

/* 子どもの像ごとに、実際にかかる時間の倍率と正答率をきめて、何日も続けて練習させる */
const kids = { 速い子: [0.75, 0.95], ふつう: [1, 0.7], ゆっくりで苦手: [1.35, 0.4] };
for (const [name, [pace, acc]] of Object.entries(kids)) for (const min of A.TIMES) {
  const stat = {}, history = [], seen = new Set(), errs = []; let now = Date.parse("2027-01-01");
  for (let day = 0; day < 20; day++, now += 864e5) {
    const p = A.plan({ stat, log: history, sec: min * 60, now, rnd });
    assert.equal(p.list[0], "speed");
    assert.equal(p.list.filter(x => x == "speed").length, min >= 10 ? 2 : 1);
    p.list.forEach((x, i) => assert.notEqual(x, p.list[i + 1], "同じ練習が続く " + p.list));
    let list = p.list, spent = 0, since = 0;
    for (let k = 0; k < list.length; ) {
      const id = list[k], dur = A.EST[id] * pace * (0.9 + 0.2 * rnd()), ok = rnd() < acc;
      A.learn(stat, id, dur, ["trace", "sides", "page"].includes(id) ? null : ok ? 1 : 0.3, now);
      if (id == "speed") history.push({ ok });
      spent += dur; since += dur; seen.add(id); k++;
      ({ list } = A.adjust({ list, done: k, spent, since, sec: min * 60, stat, miss: k == 1 && !ok, now, rnd }));
      if (since >= 270 && k < list.length && A.needOf(list.slice(k), stat) > 60) { since = 0; spent += 20; }
      assert.ok(k < 60);
    }
    if (day >= 5) errs.push(spent - min * 60);
  }
  const mean = errs.reduce((a, b) => a + b) / errs.length, worst = Math.max(...errs.map(Math.abs));
  console.log(`${name}\t${min}分  ずれ 平均 ${mean.toFixed(0)}秒 / 最大 ${worst.toFixed(0)}秒  使った練習 ${seen.size}種類`);
  assert.ok(Math.abs(mean) <= 60, "平均のずれが大きい"); assert.ok(worst <= 150, "ずれが大きい日がある");
  if (min >= 10) assert.ok(seen.size >= 15, "出てこない練習がある");
}
/* 中身の問題のできで、時間の分け方が変わる */
const share = (mode, cats) => { let n = 0, t = 0; const l = log(...(mode == "up" ? [1, 1, 1, 1, 1] : [0, 0, 0, 1, 0]));
  for (let i = 0; i < 50; i++) for (const id of A.plan({ stat: {}, log: l, sec: 900, rnd }).list) if (id != "speed") { t += A.EST[id]; if (cats.includes(A.catOf(id))) n += A.EST[id]; }
  return n / t; };
const a = share("up", ["see", "read"]), b = share("und", ["see", "read"]), c = share("up", ["und"]), d = share("und", ["und"]);
console.log(`見る・読む ${(a * 100).toFixed()}% → ${(b * 100).toFixed()}%、中身 ${(c * 100).toFixed()}% → ${(d * 100).toFixed()}%（よく読める → 苦手）`);
assert.ok(a > b + 0.1 && d > c + 0.1);
console.log("すべて通りました");
