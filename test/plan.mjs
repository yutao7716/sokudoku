// コースを組むアルゴリズムの試験（サーバーはいらない）: node test/plan.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const src = html.slice(html.indexOf("/* ===== コースを組む"), html.indexOf("/* ===== コースを組むおわり"));
const A = new Function(src + "return{EST,CAT,TIMES,plan,adjust,learn,modeOf,needOf,restsAt,catOf,KYU,kyuOf,kyuTalk,EXK,exName,exScore,exGrade,exOrder,weakOf,pickCheck,tallyTo,SKILL}")();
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
/* ふかよみ級 */
const sp = (...v) => v.map(([c, ok]) => ({ c, ok: !!ok })), three = c => sp([c, 1], [c, 1], [c, 1]);
assert.equal(A.kyuTalk([]).have, -1);
assert.match(A.kyuTalk(sp([400, 1], [420, 1])).text, /あと1回/);
let q = A.kyuTalk(three(320)); assert.equal(q.have, 1); assert.equal(q.star, 0); assert.match(q.text, /★1まで、あと30文字.*8級までは、あと130/);
q = A.kyuTalk(three(410), 1); assert.equal(q.star, 2); assert.match(q.text, /あと40文字\/分はやくなると、8級/);
q = A.kyuTalk(sp([500, 1], [900, 0], [520, 1], [900, 0], [510, 1])); assert.equal(q.have, -1, "中身がわからない速さは級にならない"); assert.match(q.text, /あと\d回/);
assert.equal(A.kyuTalk(three(200), 5).have, 5, "一度もらった級は下がらない");
assert.equal(A.kyuTalk(three(2400)).have, 9);
A.KYU.forEach((t, i) => i && assert.ok(t > A.KYU[i - 1]));
/* 級だめし */
const full = { k: { sa: 3, ko: 2, tsu: 4, ka: 3, ma: 2 }, w: true }; assert.equal(A.exScore(full), 100);
assert.deepEqual([[0, 1, 2, 3], [1, 0, 2, 3], [3, 2, 1, 0]].map(A.exOrder), [2, 1, 0]);
const part = (sec, score) => ({ chars: 2700, sec, score });
let g = A.exGrade([part(540, 90), part(540, 80)]); assert.equal(g.v, 300); assert.equal(A.exName(g.i), "6級"); assert.equal(g.pass, 2); assert.match(g.next, /あと50文字\/分.*5級.*2分35秒/);
g = A.exGrade([part(540, 70), part(540, 60)]); assert.equal(g.pass, 1); assert.match(g.next, /あと30点/);
g = A.exGrade([part(60, 50), part(60, 60)]); assert.equal(g.i, -1, "速くても点が低ければ級は出ない");
assert.equal(A.exName(A.exGrade([part(900, 100), part(900, 100)]).i), "8級"); assert.equal(A.EXK.length, 15); assert.equal(A.exName(14), "5だん");
/* 読み方の5分類: 教材がそろっているか */
const lit = (from, to) => html.slice(html.indexOf(from), html.indexOf(to, html.indexOf(from)));
const EXAM = new Function(lit("const EXAM={", "/* ===== 道具") + "return EXAM")(), LOW = new Function(lit("const LOW=", "const MID=") + "return LOW")(), MID = new Function(lit("const MID=", "const e2=") + "return MID")();
for (const L of Object.values(EXAM)) for (const x of L) {
  const n = { sa: 0, ko: 0, tsu: 2, ka: 0, ma: 0 }; x.q.forEach(q => { n[q[0]]++; assert.equal(new Set(q[2]).size, 4, q[1]); });
  assert.deepEqual(n, { sa: 3, ko: 2, tsu: 4, ka: 3, ma: 2 }, x.t); assert.ok(x.p.join("").replace(/\s/g, "").length >= 2000, x.t);
  /* 正しい答えだけが長いと、読まなくても当たる */
  const longest = x.q.filter(q => q[2].slice(1).every(o => o.replace(/\s/g, "").length < q[2][0].replace(/\s/g, "").length)).length;
  console.log(x.t, "正答だけが一番長い問題", longest, "/ 12"); assert.ok(longest <= 5, x.t);
}
for (const B of [LOW.check, MID.check]) for (const x of B) for (const [k, q, a] of [[x.k, x.q, x.a], x.r]) { assert.ok(A.SKILL[k], q); assert.equal(new Set(a).size, 5, q); }
/* 苦手の見つけ方 */
const z = (ok, n = 20) => Array.from({ length: n }, (_, i) => i < ok ? 1 : 0);
assert.equal(A.weakOf({}), null); assert.equal(A.weakOf({ sa: z(18), ka: z(1, 8), tsu: z(18) }), null, "数が足りないうちは決めない");
assert.equal(A.weakOf({ sa: z(18), ka: z(8), tsu: z(16) }), "ka"); assert.equal(A.weakOf({ sa: z(10), ka: z(10), tsu: z(10) }), null, "全部同じなら苦手とは言わない");
/* 分類ごとに正答率を決めた子に20回やらせて、苦手が見つかり、その問題がふえるか */
for (const [g, B] of [["low", LOW.check], ["mid", MID.check]]) for (const target of ["ka", "ma", "ko", "tsu", null]) {
  let found = 0, share = [0, 0];
  for (let kid = 0; kid < 40; kid++) { const sk = {}, cv = {}; let ck = [], hit = 0;
    for (let d = 0; d < 40; d++) { const Q = A.pickCheck({ items: B, ck, seen: cv, sk, rnd }); assert.equal(new Set(Q.map(x => x.i)).size, 7);
      for (const x of Q) { cv[x.i] = x.v; A.tallyTo(sk, x.k, rnd() < (x.k == target ? .3 : target ? .85 : .75)); if (d >= 20) { share[1]++; if (x.k == target) share[0]++; } }
      ck = [...ck, ...Q.map(x => x.i)].slice(-28); if (d >= 20 && (target ? A.weakOf(sk) == target : A.weakOf(sk))) hit++; }
    if (hit >= 10) found++; }
  if (!target) { console.log(g, `苦手のない子（全部75%）をまちがって苦手とした ${found}/40人`); assert.ok(found <= 6); continue; }
  console.log(g, A.SKILL[target], "が苦手な子", `見つかった ${found}/40人  出題 ${(share[0] / share[1] * 100).toFixed()}%`); assert.ok(found >= 30, g + target);
}
const p1 = A.plan({ stat: {}, log: log(1, 1, 1, 1, 1), sec: 900, sk: { sa: z(8), ka: z(18), tsu: z(18) }, rnd }); assert.equal(p1.weak, "sa"); assert.ok(p1.list.includes("check") && p1.f < 1);
console.log("すべて通りました");
