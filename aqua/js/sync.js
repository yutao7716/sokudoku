// 記録の保存（おうちの人が「よてい」で作ったコードでつないだ端末だけ）。
// 記録はまず端末の中（localStorage）に保存され、ネットにつながったときにサーバーへ送る。
// つないでいない端末では、何も読み書きしない。
(function () {
  'use strict';
  // ふかよみ号の記録。家族ランキングの合言葉(fukayomi-aqua-family)は送らない。
  const C = {
    app: 'aqua', prefix: 'aqsync_', gate: true, // eitango と同じサイトなので、名前を分ける
    record: /^fukayomi-aqua(-read(:[\w-]+)?)?$/,
    setting: /^$/,
    special(k, b, l, r, same) {
      if (!l || !r || typeof l !== 'object' || typeof r !== 'object' || same(l, r) || same(l, b) || same(r, b)) return undefined;
      if (k === 'fukayomi-aqua') {
        // 水族館は ばらばらに合わせると食いちがうので、進んでいるほうを丸ごと使い、図鑑だけ足し合わせる
        const score = (x) => [x.total || 0, (x.zukan || []).length, x.xp || 0];
        const a = score(l), c = score(r), i = a.findIndex((v, j) => v !== c[j]);
        const [ahead, other] = i >= 0 && c[i] > a[i] ? [r, l] : [l, r];
        const both = (key) => [...new Set([...(ahead[key] || []), ...(other[key] || [])])];
        return { ...ahead, zukan: both('zukan'), back: both('back') };
      }
      // この端末でまだ練習していなければ、サーバーのきろくをそのまま使う
      return b === undefined && !l.log?.length && r.log?.length ? r : undefined;
    },
    summarize(data, parse) {
      let reads = 0, fish = 0;
      for (const [k, v] of Object.entries(data)) {
        const d = parse(v) || {};
        if (k === 'fukayomi-aqua') fish = d.zukan?.length || 0;
        else reads += d.log?.length || 0;
      }
      return { learned: reads, stars: fish };
    },
    count: (s) => `速読の記録 ${s.learned} 回・生き物 ${s.stars} しゅるい`,
  };
  const P = C.prefix; // 同じサイトの ほかのアプリと まざらない名前
  const CFG = P + 'cfg', BASE = P + 'base', OWNER = P + 'owner', FIRST = P + 'first', LAST = P + 'last', REOPEN = P + 'reopen';

  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const drop = (k) => { try { localStorage.removeItem(k); } catch (e) {} };

  function collect() {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (C.record.test(k)) out[k] = localStorage.getItem(k);
    }
    return out;
  }

  const parse = (s) => { if (s === undefined) return undefined; try { return JSON.parse(s); } catch (e) { return s; } };
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const stable = (x) => Array.isArray(x) ? '[' + x.map(stable).join(',') + ']'
    : isObj(x) ? '{' + Object.keys(x).sort().map((k) => JSON.stringify(k) + ':' + stable(x[k])).join(',') + '}'
      : String(JSON.stringify(x));
  const same = (a, b) => stable(a) === stable(b);
  const sameData = (a, b) => same(Object.fromEntries(Object.entries(a).map(([k, v]) => [k, parse(v)])), Object.fromEntries(Object.entries(b).map(([k, v]) => [k, parse(v)])));

  // 一覧: 片方で消したものは消し、片方で増やしたものは残す
  function mergeList(b, l, r) {
    const id = (x) => isObj(x) && 'id' in x ? 'id:' + x.id : stable(x);
    const B = new Set(b.map(id)), L = new Set(l.map(id)), R = new Set(r.map(id));
    const out = [...l.filter((x) => !(B.has(id(x)) && !R.has(id(x)))), ...r.filter((x) => !L.has(id(x)) && !B.has(id(x)))];
    if (out.length && out.every((x) => isObj(x) && typeof x.d === 'number')) out.sort((x, y) => x.d - y.d);
    return out;
  }

  // 前に合わせた内容(b)、この端末(l)、サーバー(r)の3つを合わせる。
  // 片方だけが変わっていればそちら。両方変わっていたら、記録は足し合わせ、数は大きいほう。
  function mergeValue(b, l, r) {
    if (same(l, r)) return l;
    if (same(l, b)) return r;
    if (same(r, b)) return l;
    if (l === undefined || l === null) return r;
    if (r === undefined || r === null) return l;
    if (isObj(l) && isObj(r)) {
      const out = {};
      for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) {
        const v = mergeValue(isObj(b) ? b[k] : undefined, l[k], r[k]);
        if (v !== undefined) out[k] = v;
      }
      return out;
    }
    if (Array.isArray(l) && Array.isArray(r)) return mergeList(Array.isArray(b) ? b : [], l, r);
    if (typeof l === 'number' && typeof r === 'number') return Math.max(l, r);
    return l;
  }

  function merge(base, local, remote) {
    const out = {};
    for (const k of new Set([...Object.keys(local), ...Object.keys(remote)])) {
      if (!C.record.test(k)) continue;
      const b = parse(base[k]), l = parse(local[k]), r = parse(remote[k]);
      let v = C.special ? C.special(k, b, l, r, same) : undefined;
      if (v === undefined) {
        // 好みの設定は、食いちがったら この端末のほうを使う
        v = C.setting.test(k) && l !== undefined && !same(l, b) && !(isObj(l) || Array.isArray(l)) ? l : mergeValue(b, l, r);
      }
      if (v === undefined) continue;
      out[k] = local[k] !== undefined && same(v, l) ? local[k] : remote[k] !== undefined && same(v, r) ? remote[k] : JSON.stringify(v);
    }
    return out;
  }

  function apply(next) {
    const now = collect();
    for (const [k, v] of Object.entries(next)) if (now[k] !== v) localStorage.setItem(k, v);
    for (const k of Object.keys(now)) if (!(k in next)) localStorage.removeItem(k);
  }

  const summarize = (data) => C.summarize(data, parse);

  async function api(cfg, method, query, body) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 8000);
    try {
      // 読みこみは毎回ちがうアドレスにする（前の版のキャッシュが返さないように）
      const fresh = method === 'GET' ? '&_=' + Date.now() : '';
      const res = await fetch(cfg.u + '/api/sync?app=' + C.app + query + fresh, {
        method, cache: 'no-store', signal: ctl.signal,
        headers: { authorization: 'Bearer ' + cfg.t, ...(body ? { 'content-type': 'application/json' } : {}) },
        body: body && JSON.stringify(body),
      });
      if (!res.ok) throw new Error(String(res.status));
      return await res.json();
    } finally { clearTimeout(timer); }
  }

  function saved(cfg, data, rev, at) {
    if (read(CFG)?.t !== cfg.t) return; // 途中でつながりを切った
    if (!write(BASE, data)) drop(BASE);
    write(CFG, { ...cfg, rev, at: at || Date.now() });
  }

  let running = null;
  // canApply(): サーバーの内容を この端末に 書きこんでよいか（アプリが記録を使う前か、読みなおす直前だけ）
  function sync(canApply) {
    const cfg = read(CFG);
    if (!cfg) return Promise.resolve('off');
    if (running) return running;
    running = (async () => {
      const base = read(BASE);
      const r = await api(cfg, 'GET', base ? '&rev=' + (cfg.rev || 0) : '');
      const local = collect();
      if (!('data' in r)) { // サーバーは前のまま
        if (sameData(local, base)) return 'ok';
        const p = await api(cfg, 'PUT', '', { baseRev: r.rev, data: local, summary: summarize(local) });
        saved(cfg, local, p.rev, p.updatedAt);
        return 'ok';
      }
      const remote = r.data || {};
      const next = merge(base || {}, local, remote);
      let applied = false;
      if (!sameData(next, local)) {
        if (!canApply()) return 'later';
        write(LAST, local);
        apply(next);
        applied = true;
      }
      if (!sameData(next, remote)) {
        const p = await api(cfg, 'PUT', '', { baseRev: r.rev, data: next, summary: summarize(next) });
        saved(cfg, next, p.rev, p.updatedAt);
      } else saved(cfg, next, r.rev, r.updatedAt);
      return applied ? 'applied' : 'ok';
    })().catch(() => 'offline').finally(() => { running = null; });
    return running;
  }

  let touched = false;
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { touched = true; }, { capture: true, once: true });

  // アプリを開いたとき。
  // C.gate: アプリはこの完了を待ってから記録を読みこむ（長くは待たない）。
  // それ以外: まだ何も操作していないうちに届いたら、書きこんで開きなおす。
  async function startup() {
    let open = true;
    const result = sync(() => open && (C.gate || !touched));
    if (C.gate) {
      await Promise.race([result, new Promise((r) => setTimeout(r, 5000))]);
      open = false;
    } else {
      setTimeout(() => { open = false; }, 8000);
      if (await result === 'applied') { location.reload(); await new Promise(() => {}); }
    }
  }

  const push = () => sync(() => false).then(paint);
  // ほかの画面で学習した分があれば、開きなおして読みこむ
  async function resume() {
    const result = await sync(() => false);
    if (result === 'later' && !document.hidden) location.reload();
    else paint();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) push(); else resume(); });
  addEventListener('online', push);
  setInterval(() => { if (!document.hidden) push(); }, 30000);

  /* ===== おうちの人の画面 ===== */
  let box = null, notice = '', pending = null;
  const when = (t) => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

  function decode(text) {
    const m = String(text).replace(/\s/g, '').match(/^YOTEI1\.([A-Za-z0-9+/=]+)$/);
    if (!m) return null;
    try {
      const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))));
      const ok = /^(https:\/\/[a-z0-9.-]+|http:\/\/127\.0\.0\.1:\d+)$/.test(o.u) && /^[0-9a-f]{48}$/.test(o.t) && /^[a-z0-9]{1,12}$/.test(o.c);
      return ok ? { u: o.u, t: o.t, c: o.c, n: String(o.n).slice(0, 12) } : null;
    } catch (e) { return null; }
  }

  function el(tag, props, ...kids) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids.filter(Boolean));
    return node;
  }
  const button = (label, onclick, main) => el('button', { type: 'button', textContent: label, onclick, className: main ? 'ys-main' : '' });
  const line = (text, cls) => el('p', { textContent: text, className: cls || '' });

  async function check(text) {
    const link = decode(text);
    if (!link) { notice = 'コードが読めません。もう一度コピーして、はりつけてください。'; return paint(); }
    notice = 'たしかめています。'; paint();
    try {
      const r = await api(link, 'GET', '');
      pending = { link, server: r.rev ? r.summary : null, at: r.updatedAt };
      notice = '';
    } catch (e) {
      notice = e.message === '401' ? 'このコードは使えません。「よてい」で作りなおしてください。'
        : e.message === '403' ? 'このコードは、英単語だけのものです。「よてい」で新しいコードを作ってください。'
          : 'つながりません。Wi-Fiを確かめて、もう一度ためしてください。';
    }
    paint();
  }

  async function connect() {
    const { link } = pending;
    const owner = read(OWNER);
    if (owner && owner.c !== link.c && !confirm(`この端末の記録は、前に「${owner.n}」につないでいます。\n「${link.n}」につなぐと、この端末の記録が「${link.n}」の記録にまざります。続けますか？`)) return;
    notice = '控えを取っています。'; paint();
    const local = collect();
    try {
      // 先に、いまの端末の記録をそのままサーバーに控える。できなければ、何も変えない
      if (Object.keys(local).length) await api(link, 'POST', '', { data: local, summary: summarize(local) });
    } catch (e) {
      notice = '控えが取れなかったので、つないでいません。記録はそのままです。';
      return paint();
    }
    if (!read(FIRST)) write(FIRST, local);
    if (!write(CFG, { ...link, rev: 0 })) { notice = '端末に保存できないので、つないでいません。'; return paint(); }
    write(OWNER, { c: link.c, n: link.n });
    drop(BASE);
    pending = null;
    // 記録の書きこみは、開きなおした直後（アプリが記録を読む前）にする
    try { sessionStorage.setItem(REOPEN, '1'); } catch (e) {}
    location.reload();
  }

  async function saveNow() {
    notice = '保存しています。'; paint();
    const result = await sync(() => false);
    if (result === 'later') { try { sessionStorage.setItem(REOPEN, '1'); } catch (e) {} return location.reload(); }
    notice = result === 'ok' ? '保存しました。' : 'つながりません。記録は端末に残っています。';
    paint();
  }

  function disconnect() {
    if (!confirm('この端末のつながりを切りますか？\n端末の記録も、サーバーの記録も消えません。')) return;
    drop(CFG); drop(BASE); notice = 'つながりを切りました。'; paint();
  }

  function paint() {
    if (!box) return;
    const cfg = read(CFG);
    const panel = box.querySelector('.ys-panel');
    const typed = panel.querySelector('textarea')?.value || '';
    panel.replaceChildren(el('h2', { textContent: '☁️ 記録の保存（おうちの人）' }), line('この端末の記録: ' + C.count(summarize(collect()))));
    if (pending) {
      panel.append(
        line(`「${pending.link.n}」の記録としてつなぎます。`, 'ys-big'),
        line(pending.server ? `サーバーにある記録: ${C.count(pending.server)}（${when(pending.at)}）。この端末の記録と合わせます。` : 'サーバーには、まだ記録がありません。'),
        line('お子さんと端末が合っているか、確かめてください。'),
        button('つなぐ', connect, true), button('やめる', () => { pending = null; notice = ''; paint(); }));
    } else if (cfg) {
      panel.append(
        line(`「${cfg.n}」の記録を保存しています。`, 'ys-big'),
        line(cfg.at ? `最後に保存: ${when(cfg.at)}` : 'まだ保存できていません。つながったときに送ります。'),
        button('今すぐ保存', saveNow, true),
        button('つながりを切る', disconnect));
    } else {
      const input = el('textarea', { rows: 3, placeholder: 'YOTEI1.…', value: typed });
      panel.append(line('「よてい」の「おうちの人」で作った「つなぐコード」を、ここにはりつけます。'), input, button('コードを確かめる', () => check(input.value), true));
    }
    if (notice) panel.append(line(notice, 'ys-note'));
    panel.append(button('閉じる', () => { box.remove(); box = null; pending = null; notice = ''; }));
  }

  function open() {
    if (box) return;
    // <dialog> の上にも出るように、dialog で開く
    box = el('dialog', { id: 'yoteisync' });
    box.setAttribute('data-noruby', '');
    box.innerHTML = `<style>
#yoteisync{border:0;padding:0;border-radius:20px;width:min(440px,92vw);max-height:90vh;background:#fff;color:#2d3436;font-family:system-ui,sans-serif;text-align:left}
#yoteisync::backdrop{background:rgba(45,52,54,.55)}
#yoteisync .ys-panel{box-sizing:border-box;padding:20px;font-size:15px;line-height:1.7}
#yoteisync h2{font-size:18px;margin:0 0 8px;color:inherit}
#yoteisync p{margin:6px 0}
#yoteisync .ys-big{font-weight:700;font-size:17px}
#yoteisync .ys-note{color:#b03a37;font-weight:700}
#yoteisync textarea{box-sizing:border-box;width:100%;font-size:14px;padding:10px;border:2px solid #c9cee9;border-radius:12px;background:#fff;color:#2d3436;user-select:text;-webkit-user-select:text}
#yoteisync button{display:block;width:100%;min-height:48px;margin-top:8px;border:1px solid #c9cee9;border-radius:50px;background:#fff;color:#2d3436;font-size:16px;font-family:inherit;cursor:pointer}
#yoteisync button.ys-main{background:#33658a;border-color:#33658a;color:#fff;font-weight:700}
</style><div class="ys-panel"></div>`;
    box.addEventListener('close', () => { box?.remove(); box = null; pending = null; notice = ''; });
    for (const type of ['keydown', 'keyup', 'pointerdown', 'click']) box.addEventListener(type, (e) => e.stopPropagation()); // ゲームの操作と まざらないように
    document.body.appendChild(box);
    box.showModal();
    paint();
  }

  // 「記録の保存」ボタン（data-yotei-sync）
  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('[data-yotei-sync]')) return;
    e.preventDefault();
    open();
  }, true);

  // 開きなおしたあとは、結果を見せる
  function showResult() {
    let again = false;
    try { again = sessionStorage.getItem(REOPEN) === '1'; sessionStorage.removeItem(REOPEN); } catch (e) {}
    if (!again) return;
    const show = async () => {
      open();
      notice = 'たしかめています。'; paint();
      const result = await sync(() => false);
      notice = result === 'ok' ? 'つないで、保存しました。' : 'つなぎました。記録は、つながったときに送ります。';
      paint();
    };
    if (document.body) show(); else addEventListener('DOMContentLoaded', show);
  }

  const started = startup();
  started.then(showResult, showResult);
  window.YoteiSync = { startup: () => started, open, _merge: merge, _summarize: summarize };
})();
