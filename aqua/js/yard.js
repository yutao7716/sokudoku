/* 水族館の外: エントランス、イルカプール、ペンギン広場、ふれあいプール、売店、桟橋、季節の庭、宝箱 */
import {THREE,V3,mat,metal,glow,add,ball,box,cyl,cone,cap,tor,lathe,taper,shape,starPts,tex,mix,bake,live,rng} from './kit.js';
import {decoThumb} from './hall.js';
import {makeCreature,freeCreature} from './creatures.js';
import {makeSub} from './sea.js';
const PI=Math.PI,white=()=>mat(0xfbf7ee,{roughness:.6});
export const YW=40,YD=28;
/* 外の施設 [id, 名前, ねだん, 必要なランク, 説明] */
export const FAC=[['pool','イルカプール',3000,3,'練習した日に、イルカショーを開けます'],['penguin','ペンギン・アザラシ広場',2500,5,'お散歩パレードと、えさやり'],['touch','ふれあいプール',1500,2,'海の生き物にさわって、豆知識を集めます'],['stall','売店',2000,1,'練習した日に、売り上げがもらえます']];
/* エントランスのかざり。置く場所は決まっている */
export const YDECO=[['bed','花だん',300,1],['flag','はた',400,1],['sign','かんばん',600,1],['arch','花のアーチ',800,1],['photo','きねん写真の場所',1000,2],['statue','ペンギンの像',1200,3],['fishst','魚の像',1000,2],['fount','ふんすい',1500,4],['light','イルミネーション',1800,5]];
export const YALL=[...FAC,...YDECO];
/* さわれる場所。x, z, 当たりの半径、ふきだしの高さ */
export const SPOTS={door:[0,.8,2,3.6],pool:[-12,9,5.4,3.4],penguin:[12.5,8,4,2.6],touch:[11,19,3,2],stall:[5.5,21.5,2.4,3.6],pier:[-11,22,3.4,2.6],photo:[-7,19,1.8,2.8],box:[3.6,4,1,1.6]};
/* 歩けない所 [x1,z1,x2,z2] */
const BLOCK={pool:[-17.6,3.4,-6.4,14.6],penguin:[8.6,4.6,16.4,11.4],touch:[8.6,17.2,13.4,20.8],stall:[3.6,20.2,7.4,22.8],fishst:[-6.4,4.6,-4.6,6.2],water:[-20,23,-6,28],fount:[-1.9,11.6,1.9,15.4],statue:[4.7,4.6,6.5,6.2]};
export function yardPush(have,p){p.x=Math.max(-YW/2+.7,Math.min(YW/2-.7,p.x));p.z=Math.max(1,Math.min(YD-.6,p.z));
 for(const[k,a]of Object.entries(BLOCK))if((k==='water'||have.includes(k))&&p.x>a[0]&&p.x<a[2]&&p.z>a[1]&&p.z<a[3]){const e=[p.x-a[0],a[2]-p.x,p.z-a[1],a[3]-p.z];if(k==='water'){e[0]=e[3]=1e9}const i=e.indexOf(Math.min(...e));if(i===0)p.x=a[0];else if(i===1)p.x=a[2];else if(i===2)p.z=a[1];else p.z=a[3]}return p}

const text=(t,w=512,h=128,bg='#17395a',fg='#fff')=>tex(w,h,x=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle='#f0bd43';x.lineWidth=10;x.strokeRect(8,8,w-16,h-16);x.fillStyle=fg;let f=h*.55;x.textAlign='center';x.textBaseline='middle';do{x.font=`bold ${f}px sans-serif`;f-=3}while(x.measureText(t).width>w-40);x.fillText(t,w/2,h/2+3)});
const board=(t,w,h,p,x,y,z)=>{const m=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:text(t,Math.round(w*128),Math.round(h*128))}),x,y,z,p);m.castShadow=false;return m};
const flower=(p,x,y,z,c,s=1)=>{for(let i=0;i<5;i++){const a=i/5*PI*2;ball(.09*s,mat(c),x+Math.cos(a)*.1*s,y,z+Math.sin(a)*.1*s,p,[1,.6,1],8)}ball(.07*s,mat(0xffd23f),x,y+.03,z,p,null,8)};

export function seal(){const g=new THREE.Group(),b=live(g),k=mat(0xaab6c2,{roughness:.6}),w=mat(0xdfe6ec,{roughness:.7}),e=mat(0x14141a,{roughness:.1});
 ball(.34,k,0,.3,-.15,b,[1,.85,1.9],22);ball(.3,k,0,.55,.4,b,null,20);ball(.16,w,0,.47,.64,b,[1.3,.9,.8],14);ball(.05,e,0,.53,.78,b,null,8);
 for(const s of[-1,1]){ball(.042,e,s*.12,.64,.66,b,null,8);ball(.2,k,s*.36,.12,.12,b,[1.3,.25,.7],10).rotation.y=s*.5;ball(.16,k,s*.14,.12,-.86,b,[.8,.25,1.4],10).rotation.y=s*.5;for(const q of[0,1])taper([[s*.08,.47-q*.05,.76],[s*.3,.5-q*.1,.74]],[.006,.003],w,b,3,4)}bake(b);
 g.userData.nod=t=>{b.position.y=Math.abs(Math.sin(t*1.3))*.05;b.rotation.x=Math.sin(t*1.3)*.07};return g}
export function penguin(){const g=new THREE.Group(),b=live(g),k=mat(0x27354f,{roughness:.7}),w=white(),o=mat(0xffa22b),e=mat(0x14141a,{roughness:.1});
 ball(.38,k,0,.55,0,b,[1,1.35,.95],24);ball(.32,w,0,.5,.12,b,[.95,1.3,.85],20);ball(.3,k,0,1.12,0,b,null,22);ball(.19,w,0,1.08,.14,b,[1.3,1,.9],18);
 for(const s of[-1,1]){ball(.038,e,s*.1,1.15,.3,b,null,10);ball(.3,k,s*.38,.6,0,b,[.22,.9,.55],14).rotation.z=s*.35;ball(.13,o,s*.15,.06,.14,b,[1,.45,1.4],12)}cone(.07,.18,o,0,1.06,.36,b,10).rotation.x=PI/2;bake(b);
 g.userData.waddle=(t,walk)=>{b.rotation.z=walk?Math.sin(t*9)*.16:Math.sin(t*1.7)*.04;b.position.y=walk?Math.abs(Math.sin(t*9))*.06:0};return g}

/* 1つ分の模型（お店の絵にも使う） */
export function yardModel(id,opt={}){const g=new THREE.Group(),b=live(g),wood=mat(0xb07a48,{roughness:.6}),gold=metal(0xf0bd43),stone=mat(0xd6dde2,{roughness:.8});
 const deco=(k,x=0,z=0,s=1)=>{const o=decoThumb(k);o.position.set(x,0,z);o.scale.setScalar(s);g.add(o);return o};
 if(id==='bed')for(const s of[-1,1]){box(2.6,.35,1,wood,s*3.4,.18,0,b,.08);box(2.4,.1,.8,mat(0x6b4a30),s*3.4,.36,0,b,.02);for(let i=0;i<9;i++){const x=s*3.4-1+i*.25,z=(i%2?.18:-.18);cyl(.02,.02,.28,mat(0x3fae6a),x,.5,z,b,6);flower(b,x,.66,z,[0xff6f91,0xffffff,0xffa04d,0xb77bff][i%4])}}
 if(id==='flag')for(const s of[-1,1])for(let i=0;i<2;i++){const x=s*(4.3+i*1.1);cyl(.05,.07,3.4,metal(0xd5dde4),x,1.7,0,b,10);ball(.1,gold,x,3.45,0,b,null,10);shape([[0,0],[1,-.3],[0,-.75]],.03,mat([0xe5533f,0x3b82d6,0xf2bd2e,0x3fae6a][i*2+(s>0?1:0)],{side:2}),x+.04,3.3,0,b,.005)}
 if(id==='sign'){for(const s of[-1,1])cyl(.11,.13,1.5,wood,s*1.7,.75,0,b,12);box(4.2,1.25,.18,wood,0,1.95,0,b,.08);board(opt.name||'すいぞくかん',3.9,1,b,0,1.95,.1);ball(.22,mat(0x3fb4d8),-2.1,2.75,0,b,[1.6,.9,.6],14);cone(.14,.3,mat(0x3fb4d8),-2.55,2.75,0,b,8).rotation.z=-PI/2;ball(.04,mat(0x14141a),-1.9,2.8,.13,b,null,8)}
 if(id==='arch')deco('arch',0,0,1.15);
 if(id==='photo'){cyl(1.5,1.6,.16,mat(0xffe1a8),0,.08,0,b,40);for(const s of[-1,1])cyl(.08,.08,2.4,white(),s*1.2,1.3,-.5,b,10);tor(1.2,.11,mat(0xff8fb8),0,2.5,-.5,b,PI,36);for(let i=0;i<9;i++){const a=i/8*PI;flower(b,Math.cos(a)*1.2,2.5+Math.sin(a)*1.2,-.4,[0xffffff,0xffd23f,0x7fd6ff][i%3],1.1)}board('きねん写真',1.8,.45,b,0,3.05,-.35)}
 if(id==='statue')deco('statue');
 if(id==='fishst'){cyl(.8,.9,.35,stone,0,.18,0,b,32);cyl(.35,.5,.7,stone,0,.68,0,b,20);const f=new THREE.Group();f.position.set(0,1.65,0);f.rotation.z=.45;b.add(f);ball(.45,gold,0,0,0,f,[1.6,1,.6],28);shape([[0,0],[-.5,.45],[-.28,0],[-.5,-.45]],.12,gold,-.62,0,-.06,f,.03);shape([[-.2,0],[0,.4],[.3,0]],.08,gold,0,.36,-.04,f,.02);for(const s of[-1,1]){ball(.08,white(),.42,.1,s*.24,f,null,10);ball(.045,mat(0x14141a),.45,.1,s*.3,f,null,8)}}
 if(id==='fount')deco('fountain',0,0,1.25);
 if(id==='light'){const cs=[0xff6f91,0xffe066,0x7ff0ff,0x9dff8a];for(const s of[-1,1]){cyl(.06,.08,3,metal(0x8897a5),s*3,1.5,0,b,8)}for(let r=0;r<2;r++)for(let i=0;i<=20;i++){const t=i/20,x=-3+6*t;ball(.09,glow(cs[(i+r)%4]),x,3-r*.5-Math.sin(t*PI)*.6,0,b,null,8)}}
 if(id==='pool'){const R=5,wall=mat(0x4fb6d6,{roughness:.35,side:2});add(new THREE.CylinderGeometry(R,R+.15,1.35,56,1,true),wall,0,.68,0,b);tor(R+.02,.16,white(),0,1.36,0,b,PI*2,56).rotation.x=PI/2;tor(R+.1,.09,mat(0x2b7fb0),0,.2,0,b,PI*2,56).rotation.x=PI/2;cyl(R-.05,R-.05,.06,mat(0x1d6f9e,{roughness:.3}),0,.06,0,b,56);
  const w=add(new THREE.CircleGeometry(R-.04,56),mat(0x57d3ee,{transparent:true,opacity:.55,roughness:.05,depthWrite:false}),0,1.16,0,b,-PI/2);w.castShadow=false;
  for(let r=0;r<3;r++)for(let i=0;i<11;i++){const a=PI*1.05+i/10*PI*.9,d=R+1.1+r*.75;box(1.25,.22,.6,mat(r%2?0xf2bd2e:0xe5533f),Math.cos(a)*d,.45+r*.5,Math.sin(a)*d,b,.05).rotation.y=-a-PI/2;box(.2,.45+r*.5,.2,stone,Math.cos(a)*d,(.45+r*.5)/2,Math.sin(a)*d,b,.02)}
  board('イルカのプール',3.4,.7,b,0,.75,R+.22)}
 if(id==='penguin'){box(7.4,.3,6,mat(0xe9f6fb,{roughness:.5}),0,.15,0,b,.1);box(3,.34,2.2,mat(0x63c7e8,{roughness:.1}),.9,.17,.8,b,.05);for(const[x,z,h]of[[-2.6,-1.8,1.5],[-1.4,-2.2,.9],[2.6,-2,1.1]]){ball(h*.7,mat(0xf4fbff),x,.3,z,b,[1,h,1],7)}for(let i=0;i<=14;i++){const x=-3.7+i*.53;box(.1,.65,.1,wood,x,.62,3,b,.02)}box(7.5,.1,.08,wood,0,.88,3,b,.02);board('ペンギン・アザラシ広場',3.8,.55,b,0,1.3,3.06)}
 if(id==='touch'){box(4.6,.85,3.2,stone,0,.43,0,b,.14);box(4.1,.1,2.7,mat(0xf2deb0),0,.86,0,b,.02);const w=add(new THREE.PlaneGeometry(4.1,2.7),mat(0x6fdcf0,{transparent:true,opacity:.35,roughness:.05,depthWrite:false}),0,1.02,0,b,-PI/2);w.castShadow=false;
  for(const[x,z,c,r]of[[-1.3,-.5,0xff7b4a,.4],[.9,.6,0xe0364a,.32],[-.2,.8,0x5b8fe0,.25]]){const s=shape(starPts(r,r*.45),.08,mat(c),x,.93,z,b,.04);s.rotation.x=-PI/2}for(const[x,z]of[[1.3,-.6],[-1.4,.7]])cap(.14,.5,mat(0x5a3a2e),x,1,z,b,10).rotation.z=PI/2;for(const[x,z,c]of[[.2,-.6,0xffc4cf],[.5,-.3,0xfff0c2],[-.6,.1,0xd8c4ff]])cone(.2,.26,mat(c),x,1,z,b,9).rotation.z=1.3;board('ふれあいプール',2.6,.5,b,0,.45,1.62)}
 if(id==='stall'){box(3.4,1.1,1.2,wood,0,.55,0,b,.08);box(3.6,.12,1.45,white(),0,1.16,0,b,.04);for(const s of[-1,1])cyl(.07,.07,2.6,white(),s*1.65,1.3,-.55,b,10);for(let i=0;i<8;i++){const x=-1.64+i*.47,m=mat(i%2?0xffffff:0xe5533f);box(.47,.1,1.7,m,x,2.7,0,b,.02).rotation.x=.22;ball(.235,m,x,2.5,.83,b,[1,.8,.3],10)}
  for(const[x,c]of[[-1.1,0xff8fb8],[-.7,0xfff0c2],[-.3,0x8fe0c0]]){cone(.13,.34,mat(0xd9a066),x,1.4,.3,b,10).rotation.x=PI;ball(.15,mat(c),x,1.66,.3,b,null,14)}for(const[x,c]of[[.5,0x6cc9ef],[1.2,0xff8a3c]]){ball(.24,mat(c),x,1.45,.2,b,[1.4,1,.9],16);cone(.12,.2,mat(c),x-.42,1.45,.2,b,8).rotation.z=-PI/2;ball(.035,mat(0x14141a),x+.22,1.52,.4,b,null,8)}board('ばいてん',1.8,.5,b,0,3.15,.1)}
 bake(b);return g}

function tree(p,x,z,sn,s=1){const t=new THREE.Group();t.position.set(x,0,z);t.scale.setScalar(s);p.add(t);cyl(.18,.28,1.6,mat(0x8a5a36),0,.8,0,t,10);
 const col={spring:[0xffb7cf,0xffd0e0],summer:[0x4fae5a,0x6cc46a],autumn:[0xe8742c,0xd9a520],winter:[0x4a8a6a,0x5f9d7a]}[sn];
 for(const[a,b,c,r]of[[0,2.3,0,1],[-.7,1.95,.2,.65],[.7,2,-.1,.7],[.1,2.95,.1,.62]]){ball(r,mat(col[(a>0)|0]),a,b,c,t,null,14);if(sn==='winter')ball(r*.78,mat(0xffffff,{roughness:.9}),a,b+r*.42,c,t,[1,.55,1],12)}}
function season3(g,sn){const R=rng(11),m=live(g);
 for(const[x,z,s]of[[-18,2.5,1.2],[18,2.5,1.2],[-18,17,1],[18.3,14,1.1],[18,24,1],[15,26,.9],[0,26.4,.85],[-3,26.6,.7],[9,26.3,.8]])tree(m,x,z,sn,s);
 if(sn==='spring')for(let i=0;i<90;i++)flower(m,R(-7,17),.08,R(23.6,27),[0xff8fb8,0xffffff,0xffd23f][i%3],.8);
 if(sn==='summer'){for(const x of[-8,8]){cyl(.07,.09,3.6,mat(0x6b4a30),x,1.8,16.5,m,8)}for(let i=0;i<=12;i++){const x=-8+i*16/12,y=3.5-Math.sin(i/12*PI)*.6;ball(.24,mat(i%2?0xff5a4a:0xfff0c2,{emissive:i%2?0x8a1a10:0x8a7030}),x,y,16.5,m,[1,1.25,1],12)}for(let i=0;i<14;i++){const x=R(-6,16),z=R(24,27);cyl(.03,.04,.9,mat(0x3fae6a),x,.45,z,m,6);ball(.18,mat(0x6b4129),x,.95,z,m,[1,1,.5],10);for(let k=0;k<9;k++){const a=k/9*PI*2;ball(.1,mat(0xffd23f),x+Math.cos(a)*.24,.95+Math.sin(a)*.24,z,m,[1,1,.4],8)}}}
 if(sn==='autumn'){for(const[x,z,s]of[[-7,7,.6],[7.6,16,.45],[8.4,15.4,.3],[-15,18,.5],[14,23,.55]]){for(let i=0;i<6;i++){const a=i/6*PI*2;ball(s*.6,mat(0xf28c28),x+Math.sin(a)*s*.35,s*.7,z+Math.cos(a)*s*.35,m,[1,1.15,1],12)}cyl(s*.1,s*.14,s*.4,mat(0x3f8a4a),x,s*1.4,z,m,6);for(const q of[-1,1])cone(s*.14,s*.22,mat(0x2a1a0e),x+q*s*.3,s*.85,z+s*.92,m,3)}for(let i=0;i<120;i++)ball(.11,mat([0xe8742c,0xd9a520,0xb8402a][i%3]),R(-18,18),.03,R(2,27),m,[1.3,.2,1],6)}
 if(sn==='winter'){const x=8,z=15.4;cyl(.2,.25,.6,mat(0x8a5a36),x,.3,z,m,8);for(let i=0;i<3;i++){cone(1.3-i*.32,1.3,mat(0x2f7a52),x,1.1+i*.72,z,m,18);tor(1.05-i*.3,.06,mat(0xffffff),x,.62+i*.72,z,m,PI*2,28).rotation.x=PI/2}shape(starPts(.32,.14),.1,mat(0xf5c542,{emissive:0x8a6a10}),x,3.45,z-.05,m,.02);for(let i=0;i<16;i++){const a=i*2.4,y=.8+i*.14,r=1.2-y*.33;ball(.09,glow([0xff6f91,0xffe066,0x7ff0ff][i%3]),x+Math.sin(a)*r,y,z+Math.cos(a)*r,m,null,8)}
  for(const[a,c]of[[-5,2.4],[15,15]]){ball(.6,white(),a,.55,c,m,null,18);ball(.42,white(),a,1.35,c,m,null,18);for(const q of[-1,1])ball(.06,mat(0x23262e),a+q*.14,1.46,c+.38,m,null,8);cone(.07,.3,mat(0xf28c28),a,1.34,c+.52,m,8).rotation.x=PI/2;cyl(.28,.3,.34,mat(0xe5533f),a,1.85,c,m,14)}}
 bake(m)}

/* 建物の正面 */
function facade(g,name){const s=live(g),wall=mat(0xf6e7c8,{roughness:.8}),blue=mat(0x2f7fa8),trim=white(),gold=metal(0xf0bd43);
 for(const q of[-1,1]){box(10,6,.8,wall,q*7,3,-.4,s,.06);box(10.4,.5,1.2,blue,q*7,6.2,-.4,s,.08);for(let i=0;i<3;i++){const x=q*(4+i*3);const c=add(new THREE.CircleGeometry(.85,32),mat(0x46b4de,{emissive:0x1b6a8a}),x,3.4,.03,s);c.castShadow=false;tor(.9,.14,gold,x,3.4,.05,s);for(const[a,b]of[[-.25,.2],[.3,-.2]])ball(.2,mat(0xffa04d),x+a,3.4+b,.07,s,[1.5,.8,.2],10)}box(10,.5,.9,blue,q*7,.25,-.38,s,.05)}
 box(4.4,2.6,.9,wall,0,5.6,-.45,s,.1);ball(2.4,blue,0,6.8,-.5,s,[1,.72,.4],30);for(const q of[-1,1])box(.5,4.6,1,trim,q*1.95,2.3,-.3,s,.08);
 for(const q of[-1,1]){box(1.55,3.9,.14,mat(0x8f5c3a),q*.8,1.95,-.2,s,.06);const c=add(new THREE.CircleGeometry(.4,24),mat(0xbfeeff,{emissive:0x2a6a8a}),q*.8,2.7,-.1,s);tor(.43,.06,gold,q*.8,2.7,-.1,s);ball(.08,gold,q*.2,1.9,-.05,s,null,10)}
 box(4.6,.25,1.6,trim,0,4.3,.1,s,.06);bake(s);board(name,4.2,1,g,0,5.2,.05)}

export function buildYard(S,sn){const g=new THREE.Group(),have=S.yard.have,m=live(g),R=rng(5);
 const grass=sn==='winter'?0xe8f1f5:sn==='autumn'?0xc7b45a:0x8fcc68,gt=tex(256,256,(x,w)=>{x.fillStyle='#'+grass.toString(16).padStart(6,'0');x.fillRect(0,0,w,w);const q=rng(3);for(let i=0;i<900;i++){x.fillStyle=i%2?"rgba(255,255,255,.12)":"rgba(30,70,20,.07)";x.fillRect(q(0,253),q(0,251),3,5)}},[10,8]);
 const fl=add(new THREE.PlaneGeometry(YW+24,YD+16),mat(0xffffff,{map:gt,roughness:1}),0,0,YD/2,g,-PI/2);fl.castShadow=false;
 const pt=tex(128,128,x=>{x.fillStyle='#e6d3b0';x.fillRect(0,0,128,128);x.strokeStyle='#cbb68f';x.lineWidth=3;for(let j=0;j<4;j++)for(let i=0;i<4;i++)x.strokeRect(i*32+(j%2)*16,j*32,32,32)},[1,1]);
 const path=(x,z,w,d,y=.015)=>{const t=pt.clone();t.needsUpdate=true;t.repeat.set(w/2.5,d/2.5);const p=add(new THREE.PlaneGeometry(w,d),mat(0xffffff,{map:t,roughness:.9}),x,y,z,g,-PI/2);p.castShadow=false};
 path(0,10,7,20);path(0,9,13,2.4,.02);path(0,19,26,2.6,.025);path(-12,23,3,6,.03);path(12,13.5,3,9,.03);
 for(let i=0;i<=40;i++){const x=-YW/2+i;box(.14,.8,.14,white(),x,.4,YD+.3,m,.03)}box(YW,.1,.1,white(),0,.6,YD+.3,m,.02);
 for(const q of[-1,1]){for(let i=0;i<=YD;i++)box(.14,.8,.14,white(),q*(YW/2+.3),.4,i,m,.03);box(.1,.1,YD,white(),q*(YW/2+.3),.6,YD/2,m,.02)}
 /* 桟橋と海 */
 const sea=add(new THREE.PlaneGeometry(16,6),mat(0x3fb4d8,{roughness:.15,envMapIntensity:.8}),-13,.04,25.5,g,-PI/2);sea.castShadow=false;
 for(let i=0;i<9;i++)box(2.6,.14,.55,mat(i%2?0xb07a48:0x9a6a3e),-12,.22,21.6+i*.6,m,.03);for(const q of[-1,1])for(const z of[22.6,26.2])cyl(.16,.16,1,mat(0x6b4a30),-12+q*1.4,.45,z,m,10);tor(.4,.12,mat(0xe5533f),-10.4,.9,22.6,m).rotation.y=.4;
 board('たんけん船のりば',2.8,.55,g,-12,1.9,21.2);for(const q of[-1,1])cyl(.06,.06,1.7,mat(0x6b4a30),-12+q*1.2,.85,21.18,m,8);
 bake(m);facade(g,S.set.hall);season3(g,sn);
 const sub=makeSub(1);sub.g.scale.setScalar(.55);sub.g.position.set(-15.4,.6,25.2);g.add(sub.g);
 /* 施設。まだない所は、立てふだ */
 for(const[id,name,price]of FAC){const[x,z]=SPOTS[id];if(have.includes(id)){const o=yardModel(id);o.position.set(x,0,id==='penguin'?8:z);if(id==='touch')o.position.z=19;g.add(o)}else{const s=new THREE.Group();s.position.set(x,0,z);g.add(s);const q=live(s);cyl(.1,.1,1.2,mat(0x8a5a36),0,.6,0,q,8);box(2.6,1.1,.16,mat(0xb07a48),0,1.55,0,q,.06);bake(q);board(name+'（予定地）',2.4,.85,s,0,1.55,.1);for(let i=0;i<12;i++){const a=i/12*PI*2;cyl(.05,.05,.35,mat(0xf2bd2e),x+Math.cos(a)*2.4,.18,z+Math.sin(a)*1.6,g,8)}}}
 const AT={bed:[0,4.6],flag:[0,8],sign:[5,13],arch:[0,17],photo:SPOTS.photo,statue:[5.6,5.4],fishst:[-5.5,5.4],fount:[0,13.5],light:[0,21]};
 for(const[id]of YDECO)if(have.includes(id)){const o=yardModel(id,{name:S.set.hall});o.position.set(AT[id][0],0,AT[id][1]);g.add(o)}
 /* 宝箱 */
 const chest=new THREE.Group();chest.position.set(SPOTS.box[0],0,SPOTS.box[1]);g.add(chest);{const q=live(chest),w=mat(0x9a5a30),gd=metal(0xf0bd43);box(1.1,.6,.75,w,0,.3,0,q,.06);const lid=add(new THREE.CylinderGeometry(.375,.375,1.1,24,1,false,0,PI),w,0,.6,0,q,0,0,PI/2);for(const s of[-.36,.36]){box(.12,.62,.79,gd,s,.3,0,q,.02);tor(.385,.045,gd,s,.6,0,q,PI,24).rotation.y=PI/2}box(.2,.22,.06,gd,0,.5,.4,q,.02);bake(q)}
 /* ペンギン */
 const pens=[];if(have.includes('penguin'))for(let i=0;i<5;i++){const p=penguin();p.scale.setScalar(.95-(i%3)*.08);g.add(p);pens.push(p)}
 const seals=[];if(have.includes('penguin'))for(const[x,z,r]of[[14.6,8.4,-.9],[15.2,10,-.3]]){const s=seal();s.position.set(x,.3,z);s.rotation.y=r;g.add(s);seals.push(s)}
 /* イルカ */
 let dol=null;const hoop=new THREE.Group(),toy=new THREE.Group();if(have.includes('pool')){dol=makeCreature('animatedfish__Dolphin',2.6);g.add(dol.g);const q=live(hoop);tor(1.25,.12,mat(0xff5a4a),0,0,0,q,PI*2,40).rotation.y=PI/2;bake(q);ball(.42,mat(0xf2bd2e),0,0,0,toy);for(const c of[0,PI/2])tor(.425,.05,mat(0xe5533f),0,0,0,toy).rotation.y=c;hoop.visible=toy.visible=false;g.add(hoop,toy)}
 const spr=[...Array(36)].map(()=>{const s=ball(.1,mat(0xdff7ff,{transparent:true,opacity:.85}),0,-9,0,g,null,6);s.castShadow=false;s.userData={v:V3(),t:0};return s});
 const splash=(x,y,z,n=14)=>{for(const s of spr){if(n<=0)break;if(s.userData.t>0)continue;n--;s.userData.t=.9;s.position.set(x,y,z);s.userData.v.set((Math.random()-.5)*4,2+Math.random()*4,(Math.random()-.5)*4)}};
 let show=null;const[px,pz]=SPOTS.pool;
 /* ジャンプ1回: u は 0〜1 で、0.5 がいちばん高い */
 const jump=(u,trick)=>{const x=px-3.6+7.2*u,y=.8+Math.sin(u*PI)*3.4;dol.g.position.set(x,y,pz+1);dol.turn.rotation.y=PI/2;dol.turn.rotation.x=0;dol.g.rotation.z=Math.cos(u*PI)*.85;hoop.visible=trick==='ring';if(trick==='ring')hoop.position.set(px,4.2,pz+1);toy.visible=trick==='ball';if(trick==='ball'){const k=u>.5?(u-.5)*2:0;toy.position.set(px+1.2+k*3,5+Math.sin(k*PI)*2-k*3,pz+1)}};
 return{g,sub,pens,seals,dol,splash,setShow(v){show=v;if(!v){hoop.visible=toy.visible=false;if(dol)dol.g.rotation.z=0}},jump,
  update(T,dt){chest.visible=chest.userData.on!==false;sub.g.position.y=.6+Math.sin(T*1.6)*.08;sub.g.rotation.z=Math.sin(T*1.1)*.03;sub.prop.rotation.x+=dt*2;
   pens.forEach((p,i)=>{const[x,z]=SPOTS.penguin,a=T*.35+i*.62,nx=x+Math.cos(a)*2.6,nz=8+Math.sin(a)*1.9;p.position.set(nx,.3,nz);p.rotation.y=Math.atan2(-Math.sin(a)*2.6,Math.cos(a)*1.9);p.userData.waddle(T+i,true)});
   seals.forEach((s,i)=>s.userData.nod(T+i*2));
   if(dol){dol.update(dt,T);if(!show){const a=T*.55,lap=(T%9);const up=lap<1.2?Math.sin(lap/1.2*PI):0;dol.g.position.set(px+Math.cos(a)*3,.75+up*1.6,pz+Math.sin(a)*3);dol.turn.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a));dol.g.rotation.z=0;if(up>0&&up<.2&&Math.random()<dt*20)splash(dol.g.position.x,1.2,dol.g.position.z,5)}}
   for(const s of spr){const u=s.userData;if(u.t<=0)continue;u.t-=dt;u.v.y-=12*dt;s.position.addScaledVector(u.v,dt);if(u.t<=0||s.position.y<.2){u.t=0;s.position.y=-9}}},
  chest,free(){if(dol)freeCreature(dol);g.traverse(o=>{if(o.isMesh&&!(dol&&dol.g.getObjectById(o.id)))o.geometry.dispose()})}}}
