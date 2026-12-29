/* 水族館に来るお客さん。人と動物。来館者の数がふえると、来る種類がふえる */
import {THREE,mat,add,ball,cone,taper,live,bake} from './kit.js';
import {makeDirector,animate} from './director.js';
import {waterOf} from './data.js';
import {S} from './state.js';
import {season} from './season.js';
export const GUESTS=[['girl','女の子',0],['cat','ねこ',0],['boy','男の子',0],['dog','いぬ',30],['rabbit','うさぎ',30],['polar','しろくま',100],['fox','きつね',200],['enaga','シマエナガ',350],['penguin','ペンギン',500],['frog','カエル',700],['otter','ラッコ',900],['panda','パンダ',1200],['chick','ひよこ',1500],['koala','コアラ',1900],['robot','ロボ',2500]];
const human=(body,i)=>({body,skin:i%3,fur:0,hair:body==='girl'?'bob':'short',hairc:(i*3+1)%6,face:['round','round','smile'][i%3],outfit:['dress.y','tee.g','hoodie.r','stripe.b'][i%4],hat:['none','cap.b','ribbon.r'][i%3],glasses:'none',item:['balloon.r','none','plush.o'][i%3],back:i%3===2?'bag.g':'none'});
function enaga(){const g=new THREE.Group(),all=live(g),b=live(all),white=mat(0xfbfaf6,{roughness:.8}),dark=mat(0x3a302c,{roughness:.6}),pink=mat(0xc99a92,{roughness:.7}),black=mat(0x14141a,{roughness:.1});
 ball(.62,white,0,.82,0,b,[1,1,.94],40);
 for(const s of[-1,1]){ball(.07,black,s*.21,.97,.55,b,null,18);ball(.022,mat(0xffffff),s*.21+.025,.995,.612,b,null,8);ball(.1,mat(0xffd3d8,{roughness:.8}),s*.37,.82,.46,b,[1,.6,.4],14);
  ball(.3,dark,s*.55,.76,-.07,b,[.34,.9,1.15],24);ball(.18,pink,s*.57,.86,-.2,b,[.36,.8,1.1],18);
  taper([[s*.18,.24,.05],[s*.2,.02,.1]],[.035,.03],dark,b,4,6);for(const t of[-.09,0,.09])taper([[s*.2,.025,.1],[s*.2+t,.015,.23]],[.025,.012],dark,b,3,5)}
 cone(.065,.12,black,0,.86,.64,b,12).rotation.x=Math.PI/2;
 taper([[0,.62,-.5],[0,.7,-.85],[0,.86,-1.3]],[.11,.05],dark,b,12,10);bake(b);
 g.userData.hop=(t,walk)=>{all.position.y=walk?Math.abs(Math.sin(t*9))*.22:0;all.rotation.z=walk?0:Math.sin(t*1.6)*.07};return g}
/* キツネ: 頭を作りなおして、大きなとがった耳・白いほお・太いしっぽをつける */
function dressFox(g){const head=g.userData.head,h=live(head),o=mat(0xee8a2e,{roughness:.75}),w=mat(0xfff8ee,{roughness:.8}),d=mat(0x3a2418,{roughness:.6}),k=mat(0x17130f,{roughness:.1});
 [...head.children].forEach(c=>{if(c!==h)c.visible=false});
 ball(.5,o,0,0,0,h,[1.06,.92,.95],40);for(const s of[-1,1]){ball(.24,w,s*.2,-.16,.29,h,[1.15,.8,.85],24);ball(.062,k,s*.18,.04,.46,h,null,16);ball(.02,mat(0xffffff),s*.18+.022,.065,.515,h,null,8);
  const e=new THREE.Group();e.position.set(s*.32,.36,0);e.rotation.z=-s*.38;h.add(e);cone(.2,.46,o,0,.2,0,e,24);cone(.12,.3,w,0,.15,.085,e,18);cone(.085,.17,d,0,.37,0,e,18)}
 cone(.17,.34,w,0,-.13,.55,h,24).rotation.x=Math.PI/2;ball(.05,k,0,-.11,.73,h,null,14);bake(h);g.userData.face=null;
 const t=live(g,.12,.34,-.2);t.rotation.y=-.2;taper([[0,0,0],[.3,0,-.2],[.62,.2,-.2],[.72,.62,-.15]],u=>.08+.17*Math.sin(Math.min(1,u*.9)*Math.PI),o,t,24,18);ball(.13,w,.72,.66,-.15,t,[1,1.3,1],20);bake(t)}
/* 来る条件。来館者の人数と、下の条件の両方がそろうと来る */
const fish=()=>[...S.back,...S.tanks.flatMap(t=>t.fish)],deco=id=>S.decos.some(d=>d.id===id);
export const RULES={cat:['魚を10ぴき以上あつめる',()=>fish().length>=10],dog:['かざりを2つ以上おく',()=>S.decos.length>=2],rabbit:['水そうに水草を入れる',()=>S.tanks.some(t=>(t.decor||[]).includes('weed'))],
 polar:['水そうを2つ以上にする',()=>S.tanks.length>=2],fox:['秋か冬の季節、または木のさくをおく',()=>['autumn','winter'].includes(season())||deco('fence')],enaga:['木のベンチをおく',()=>deco('bench')],
 penguin:['冬の季節、またはペンギンの像をおく',()=>season()==='winter'||deco('statue')],frog:['川の水そうを作る',()=>S.tanks.some(t=>t.fish.length&&waterOf(t.fish[0])==='river')],otter:['川の魚を3びき以上あつめる',()=>fish().filter(k=>waterOf(k)==='river').length>=3],
 panda:['魚を20しゅるい以上あつめる',()=>new Set(fish()).size>=20],chick:['春の季節、またはふんすいをおく',()=>season()==='spring'||deco('fountain')],koala:['水族館を広くする',()=>S.hall>=2],robot:['かざりを5つ以上おく',()=>S.decos.length>=5]};
export const enough=g=>(S.guests||0)>=g[2],comes=g=>enough(g)&&(!RULES[g[0]]||RULES[g[0]][1]());
/* 特別なお客さん */
function special(kind){const g=makeDirector({...human('boy',0),body:{prof:'penguin',ghost:'rabbit'}[kind]||'boy',hair:'short',hairc:8,face:'smile',outfit:kind==='santa'?'tee.r':kind==='ghost'?'tee.p':'tee.b',hat:kind==='prof'?'captain.n':'none',glasses:kind==='prof'?'round.b':'none',item:kind==='ghost'?'balloon.p':'none',back:kind==='santa'?'bag.g':'none'});
 if(kind==='santa'){const h=live(g.userData.head),r=mat(0xd8343a,{roughness:.6}),w=mat(0xffffff,{roughness:.9});cone(.4,.62,r,0,.66,-.04,h,28).rotation.z=-.22;ball(.11,w,.14,.98,-.04,h,null,16);for(let i=0;i<18;i++){const a=i/18*Math.PI*2;ball(.09,w,Math.cos(a)*.39,.38,Math.sin(a)*.39-.04,h,null,10)}
  for(const[x,y,z,s]of[[0,-.34,.42,.17],[-.17,-.29,.4,.13],[.17,-.29,.4,.13],[0,-.47,.34,.13],[-.11,-.2,.49,.075],[.11,-.2,.49,.075]])ball(s,w,x,y,z,h,null,16);bake(h)}
 return g}
/* パンダ・コアラ: 頭を作りなおす */
function dressHead(g,kind){const head=g.userData.head,h=live(head),panda=kind==='panda',base=mat(panda?0xfbfaf5:0x9aa3ad,{roughness:.8}),dark=mat(panda?0x24232a:0x6f7883,{roughness:.7}),k=mat(0x14141a,{roughness:.1}),w=mat(0xffffff);
 [...head.children].forEach(c=>{if(c!==h)c.visible=false});g.userData.face=null;ball(.5,base,0,0,0,h,[1.06,.94,.95],40);
 for(const s of[-1,1]){ball(panda?.17:.24,dark,s*(panda?.36:.46),panda?.4:.3,0,h,[1,1,.6],22);if(!panda)ball(.14,mat(0xf3eee8),s*.46,.3,.11,h,[1,1,.4],18);
  if(panda){const e=ball(.14,dark,s*.19,0,.4,h,[.85,1.1,.45],20);e.rotation.z=s*.5}ball(.055,k,s*.18,.03,.49,h,null,16);ball(.019,w,s*.18+.02,.055,.537,h,null,8)}
 if(panda){ball(.055,k,0,-.12,.485,h,[1.3,.8,.8],14)}else ball(.11,mat(0x3a353c,{roughness:.4}),0,-.09,.47,h,[.9,1.25,.7],20);bake(h)}
function chick(){const g=new THREE.Group(),all=live(g),b=live(all),y=mat(0xffd93d,{roughness:.8}),o=mat(0xf28c28,{roughness:.6}),k=mat(0x14141a,{roughness:.1});
 ball(.52,y,0,.68,0,b,[1,1,.94],36);for(const s of[-1,1]){ball(.062,k,s*.17,.82,.46,b,null,16);ball(.02,mat(0xffffff),s*.17+.022,.842,.515,b,null,8);ball(.08,mat(0xffa9a0),s*.3,.68,.4,b,[1,.6,.4],12);ball(.22,y,s*.5,.62,-.04,b,[.4,.8,1.1],20);
  taper([[s*.14,.22,.04],[s*.16,.02,.1]],[.035,.03],o,b,4,6);for(const t of[-.09,0,.09])taper([[s*.16,.025,.1],[s*.16+t,.015,.23]],[.026,.012],o,b,3,5)}
 cone(.09,.16,o,0,.72,.54,b,14).rotation.x=Math.PI/2;taper([[0,1.17,0],[.05,1.33,0],[.14,1.34,0]],[.035,.01],y,b,6,6);bake(b);
 g.userData.hop=(t,walk)=>{all.position.y=walk?Math.abs(Math.sin(t*10))*.18:0;all.rotation.z=walk?Math.sin(t*10)*.08:Math.sin(t*2)*.06};return g}
export const STAFF={girl:'女の子',boy:'男の子',cat:'ねこ',dog:'いぬ',rabbit:'うさぎ',polar:'しろくま'},STAFF_PRICE=[1000,2000,3000,4000,5000,6000],staffMax=hall=>[1,2,4,6][hall-1]||1;
const keeper=kind=>makeDirector({...human(kind==='girl'?'girl':'boy',1),body:{polar:'bear'}[kind]||kind,fur:kind==='polar'?1:0,outfit:'staff.b',hat:'cap.b',item:'net.w',back:'none'});
export function makeGuest(kind,i){if(kind.startsWith('staff:'))return keeper(kind.slice(6));if(kind==='chick')return chick();if(kind==='santa'||kind==='ghost'||kind==='prof')return special(kind);if(kind==='enaga')return enaga();
 if(kind==='girl'||kind==='boy')return makeDirector(human(kind,i));
 const g=makeDirector({...human('boy',i),body:{polar:'bear',fox:'cat',panda:'bear',koala:'bear'}[kind]||kind,fur:kind==='polar'?1:kind==='panda'?2:0,hat:'none',item:'none',outfit:kind==='polar'?'tee.b':['tee.r','hoodie.g','stripe.y'][i%3],back:'none'});
 if(kind==='fox')dressFox(g);if(kind==='panda'||kind==='koala')dressHead(g,kind);
 return g}
export const moveGuest=(g,t,walk)=>g.userData.hop?g.userData.hop(t,walk):animate(g,t,walk);
