/* 日づけで決まるイベント。魚とり大会（土曜）・お客さんの誕生日・特別なお客さん */
import {FISH,F,DECOS,APPEAR,SEASON_KIND,kindOf,waterOf} from './data.js';
import {season} from './season.js';
import {GUESTS,comes} from './visitors.js';
import {S,now,dkey,depthMax,save,gain} from './state.js';
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const BDAY=[['cat','ねこ'],['dog','いぬ'],['rabbit','うさぎ'],['polar','しろくま'],['fox','きつね'],['enaga','シマエナガ'],['penguin','ペンギン'],['frog','カエル'],['otter','ラッコ'],['panda','パンダ'],['chick','ひよこ'],['koala','コアラ'],['robot','ロボ']];
const SPECIAL={santa:['サンタさん','メリークリスマス！ がんばる館長さんに、プレゼントじゃ。'],ghost:['おばけさん','ハロウィンだよ。おかしのかわりに、かざりをあげる！'],prof:['ペンギンはかせ','旅のとちゅうで立ちよりました。おみやげをどうぞ。']};
export function events(){const d=now(),k=dkey(),h=hash(k),m=d.getMonth()+1,day=d.getDate(),f=S.evForce||{};
 if(S.ev?.date!==k)S.ev={date:k,gift:false,bday:false};
 const special=f.santa||(m===12&&day>=20&&day<=25)?'santa':(m===10&&day>=25)?'ghost':f.prof||h%7===3?'prof':null;
 let birthday=null;if(f.bday||h%4===0){const pool=FISH.filter(x=>!x[0].includes('@')&&x[2]<=depthMax()),can=BDAY.filter(b=>comes(GUESTS.find(g=>g[0]===b[0]))),[kind,name]=can.length?can[(h>>>3)%can.length]:[];if(kind)birthday={kind,name,fish:pool[(h>>>5)%pool.length][0]}}
 return{contest:!!f.contest||d.getDay()===6,special,birthday}}
/* 続けている日数。きのうも今日もやっていなければ 0 */
export const streak=()=>{const d=now(),y=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1);return S.streak&&(S.streak.last===dkey()||S.streak.last===dkey(y))?S.streak.n:0};
const lucky=kind=>kind==='c'||kind==='g'?1+Math.min(14,streak())*.1+(S.staff||[]).length*.1:1;
export const appearRate=kind=>lucky(kind)*baseRate(kind);
const baseRate=kind=>SEASON_KIND[kind]?(SEASON_KIND[kind][0]===season()?.6:0):events().contest?{'':1,k:.7,c:.6,g:.4}[kind]:APPEAR[kind];
export const specialName=id=>SPECIAL[id][0],specialMsg=id=>SPECIAL[id][1];
export const hasFish=k=>S.back.includes(k)||S.tanks.some(t=>t.fish.includes(k));
/* プレゼント: まだ持っていないかざりを1つ。ぜんぶあればコイン */
export function takeGift(){const e=events();if(!e.special||S.ev.gift)return null;S.ev.gift=true;const have=S.own.deco||[],x=DECOS.find(d=>!have.includes(d[0]));if(x)gain('deco',x[0]);const coins=x?200:700;S.coins+=coins;save();return{deco:x?x[1]:null,coins}}
export function showBirthday(){const e=events();if(!e.birthday||S.ev.bday||!hasFish(e.birthday.fish))return 0;S.ev.bday=true;S.coins+=300;S.guests=(S.guests||0)+20;save();return 300}
export const birthdayFishName=k=>F[k][1];

/* なかよし度: 練習した日に会えたお客さんと、1日に1つ仲よくなる。ふしめで手紙が届く */
export const FRIEND={cat:'ねこ',dog:'いぬ',rabbit:'うさぎ',polar:'しろくま',fox:'きつね',enaga:'シマエナガ',girl:'女の子',boy:'男の子',penguin:'ペンギン',frog:'カエル',otter:'ラッコ',panda:'パンダ',chick:'ひよこ',koala:'コアラ',robot:'ロボ'};
const LETTER=[[3,'また来ちゃった。この水族館、大すきだよ。',100,false],[7,'いつもありがとう。かざりをおくるね。',0,true],[14,'ぼくたち、もう大のなかよしだね！',500,false]];
export const hearts=n=>'♥'.repeat(LETTER.filter(l=>n>=l[0]).length)+'♡'.repeat(LETTER.filter(l=>n<l[0]).length);
export function meetFriends(kinds){if(!S.today.sec)return[];S.friends||={};const out=[],k=dkey();
 for(const kind of kinds){if(!FRIEND[kind])continue;const f=S.friends[kind]||={n:0,day:''};if(f.day===k)continue;f.day=k;f.n++;const l=LETTER.find(x=>x[0]===f.n);if(!l)continue;
  let deco=null;if(l[3]){const have=S.own.deco||[],x=DECOS.find(d=>!have.includes(d[0]));if(x){gain('deco',x[0]);deco=x[1]}}const coins=l[2]||(l[3]&&!deco?300:0);S.coins+=coins;out.push({name:FRIEND[kind],text:l[1],coins,deco})}
 save();return out}

/* お客さんのお願い: 見たい魚を探して水そうに入れると、お礼がもらえる。1日1つまで */
export function wish(){const k=dkey(),w=S.wish;
 if(w&&!w.done&&(hasFish(w.key)||appearRate(kindOf(w.key))>0))return w;if(w?.done&&w.day===k)return w;
 const river=S.tanks.some(t=>t.fish.length&&waterOf(t.fish[0])==='river'),pool=FISH.filter(f=>f[2]<=depthMax()&&!hasFish(f[0])&&appearRate(kindOf(f[0]))>0&&kindOf(f[0])!=='g'&&(river||waterOf(f[0])==='sea')),who=GUESTS.filter(comes);
 if(!pool.length||!who.length)return S.wish=null;const h=hash(k+S.zukan.length),g=who[h%who.length];S.wish={day:k,name:g[1],key:pool[(h>>>4)%pool.length][0],done:false};save();return S.wish}
export const wishReady=w=>!!w&&!w.done&&S.tanks.some(t=>t.fish.includes(w.key));
export function thankWish(){const w=wish();if(!wishReady(w))return 0;w.done=true;w.day=dkey();S.coins+=300;S.guests=(S.guests||0)+30;save();return 300}
