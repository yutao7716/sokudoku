/* 保存するもの。前の版(v1)のデータも読みこめる */
import {CAT,F,HALL,item} from './data.js';
import {AREA,arrange} from './layout.js';
import {newToday,rankOf,levelOf,maxDepth,seaTime,rankDepth} from './rules.js';
const KEY='fukayomi-aqua';
const LOOK={body:'boy',skin:0,fur:0,hair:'short',hairc:1,face:'round',outfit:'tee.b',hat:'none',glasses:'none',item:'none',item2:'none',back:'none'};
export const YARD=()=>({have:[],show:'',shows:0,box:'',stall:'',feed:'',letter:'',letters:0,tide:[]});
export const START=()=>({v:2,coins:300,nets:1,xp:0,total:0,day:0,today:newToday(''),zukan:[],back:[],hall:1,tanks:[{size:1,shape:'box',fish:[],decor:[]}],own:{},look:{...LOOK},decos:[],doors:null,gate:'wood',floor:'wood',wall:'blue',lv:{kyu:-1,exam:-1},testLv:null,hist:[],best:0,met:0,guests:0,intro:false,set:{ruby:true,snd:true,fs:0,name:'館長',hall:'わたしの水族館'},yard:YARD()});
const C={blue:'b',red:'r',green:'g',yellow:'y',pink:'p',purple:'p',navy:'b',white:'b'};
const MAP={outfit:(x,c)=>({shirt:'tee.'+c,skirt:'dress.'+c,dress:'dress.'+c,staff:'staff.'+c,director:'director.n',diver:'diver.'+c,tux:'tux.k',wizard:'wizard.p'}[x]),
 hat:(x,c)=>({cap:'cap.'+c,straw:'straw.r',captain:'captain.w',ribbon:'ribbon.r',ears:'ears.k',wizard:'wizard.p',star:'star.o',crown:'crown.g'}[x]),
 glasses:x=>({round:'round.b',square:'square.r',sun:'sun.k',goggle:'goggle.b'}[x]),
 item:x=>({book:'book.r',lens:'lens.g',net:'net.w',balloon:'balloon.r',plush:'plush.b',wand:'wand.y',trophy:'trophy.g'}[x]),
 back:x=>({bag:'bag.y',tank:'tank.y',cape:'cape.r',wing:'wing.w'}[x]),body:x=>x,hair:x=>x};
export function migrate(d){const S=START(),o=d.look||{},c=C[o.color]||'b',own=d.own||{};
 Object.assign(S,{coins:(d.coins||0)+200*((own.color||[]).length+(own.hairc||[]).length),nets:d.nets||0,xp:(d.study||0)*150,total:d.study||0,day:d.day||0,zukan:(d.zukan||[]).filter(k=>F[k]),back:(d.back||[]).filter(k=>F[k]),hall:Math.min(4,d.hall||1),decos:[...new Set(d.deco||[])].map(id=>({id})),floor:d.floor||'wood',wall:d.wall||'blue',intro:false});
 if(d.tanks?.length)S.tanks=d.tanks.filter(Boolean).map(t=>({size:t.size||1,shape:'box',fish:(t.fish||[]).filter(k=>F[k]),decor:t.decor||[]}));
 for(const k of['deco','floor','wall','tdeco'])if(own[k])S.own[k]=[...own[k]];
 for(const k in MAP){const a=(own[k]||[]).map(x=>MAP[k](x,c)).filter(Boolean);if(a.length)S.own[k]=[...new Set(a)];const v=o[k]&&o[k]!=='none'?MAP[k](o[k],c):null;if(v)S.look[k]=v}
 S.look.skin={s1:0,s2:1,s3:3}[o.skin]??0;S.look.hairc={brown:1,black:0,gold:3,pink:5,aqua:6,purple:7}[o.hairc]??1;return S}
export let S=START();
export function load(){try{const d=JSON.parse(localStorage.getItem(KEY));
  if(d?.v===2){const b=START();S={...b,...d,look:{...b.look,...d.look},lv:{...b.lv,...d.lv},set:{...b.set,...d.set},today:{...b.today,...d.today},yard:{...b.yard,...d.yard}}}
  else if(d?.v===1)S=migrate(d);
  else{const old=JSON.parse(localStorage.getItem('fukayomi-3d-proto')||'[]');if(Array.isArray(old))S.zukan=old.filter(k=>F[k])}}catch(e){}
 for(const k of Object.keys(CAT))S.look[k]=item(k,S.look[k])[0];S.look.item2=item('item',S.look.item2)[0];S.hall=HALL[S.hall]?S.hall:1;fix();newDay()}
/* 場所がまだない物は、おまかせで置く */
const fix=()=>{S.gate||='wood';S.decos||=[];if(!S.doors||S.tanks.some(t=>t.x==null)||S.decos.some(d=>d.x==null))arrange(S,'row')};
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
export function reset(){S=START();try{localStorage.removeItem('fukayomi-3d-proto')}catch(e){}fix();newDay();save()}
export const now=()=>new Date(Date.now()+S.day*864e5);
export const dkey=(d=now())=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
export function newDay(){const k=dkey();if(S.today.date===k)return false;const t=S.today;if(t.date&&(t.sec||t.caught.length))S.hist=[...S.hist,{d:t.date,s:Math.round(t.sec),c:t.caught.length}].slice(-60);S.today=newToday(k);save();return true}
export const rank=()=>rankOf(S.xp);
export const level=()=>S.testLv??levelOf(S.lv.kyu,S.lv.exam);
export const depthMax=()=>Math.max(maxDepth(level()),rankDepth(rank().rank));
export const diveSec=()=>seaTime(rank().rank);
export const owned=(c,id)=>item(c,id)[2]===0||(S.own[c]||[]).includes(id);
export const has=(kind,list,id)=>list.find(x=>x[0]===id)?.[2]===0||(S.own[kind]||[]).includes(id);
export const gain=(k,id)=>(S.own[k]||=[]).push(id);
