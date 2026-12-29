/* 家族の水族館: サーバーを使わず、合言葉（文字）を送り合う。中身は数と番号だけを読み取る */
import {FISH} from './data.js';
import {S,save,dkey} from './state.js';
export const MSG=['すてきな水族館だね！','その魚、ほしいな！','また見せてね！','がんばってるね！'];
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))),dec=s=>JSON.parse(decodeURIComponent(escape(atob(s))));
const num=(x,max)=>Math.max(0,Math.min(max,Math.floor(+x)||0)),str=x=>String(x??'').slice(0,20);
export function myCode(){const c={};for(const k of S.tanks.flatMap(t=>t.fish)){const i=FISH.findIndex(f=>f[0]===k);if(i>=0)c[i]=(c[i]||0)+1}
 return'FKA.'+enc({n:S.set.hall,d:S.set.name,g:S.guests||0,z:S.zukan.length,h:S.hall,f:Object.entries(c)})}
export const likeCode=m=>'FKB.'+enc({d:S.set.name,n:S.set.hall,m,t:dkey()});
export function readCode(text){const m=String(text).replace(/\s/g,'').match(/FK([AB])\.([A-Za-z0-9+/=]+)/);if(!m)return null;
 try{const o=dec(m[2]);if(m[1]==='B')return{like:true,d:str(o.d),n:str(o.n),m:num(o.m,MSG.length-1),t:str(o.t)};
  return{like:false,d:str(o.d),n:str(o.n),g:num(o.g,1e7),z:num(o.z,FISH.length),h:num(o.h,4),f:(Array.isArray(o.f)?o.f:[]).slice(0,200).map(([i,c])=>[FISH[num(i,1e4)]?.[0],num(c,99)]).filter(x=>x[0])}}catch(e){return null}}
/* いいねを受けとる。同じ人からは1日1回 */
export function takeLike(x){const id=x.d+'/'+x.n+'/'+x.t;S.likes||=[];if(S.likes.includes(id))return false;S.likes=[...S.likes,id].slice(-100);S.coins+=100;S.guests=(S.guests||0)+10;save();return true}
