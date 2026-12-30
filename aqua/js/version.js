/* アプリの版。公開するたびに上げる（index.html と read/index.html の VER も同じにする） */
export const VER='2026.12.30-3';
/* サーバーにある版を読んで、くらべる。新しい版があれば true */
export function checkVer(el,url,btn){el.textContent=`${VER}（確かめています…）`;
 return fetch(url,{cache:'no-store'}).then(r=>r.ok?r.text():Promise.reject()).then(t=>{const v=t.match(/VER='([0-9.-]+)'/)?.[1];if(!v)throw 0;const old=v!==VER;el.textContent=old?`${VER}　新しい版 ${v} があります`:`${VER}　✓ 最新です`;if(btn)btn.hidden=!old;return old})
  .catch(()=>{el.textContent=`${VER}（最新かどうかは、つながっている時に確かめられます）`;return false})}
/* 読みこんだファイルを取り直してから、開き直す。記録は消えない */
export async function updateApp(){const L=[location.href.split('#')[0],...performance.getEntriesByType('resource').map(e=>e.name).filter(u=>u.startsWith(location.origin+'/')&&!u.includes('/api/'))];await Promise.all([...new Set(L)].map(u=>fetch(u,{cache:'reload'}).catch(()=>{})));location.reload()}
