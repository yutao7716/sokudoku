/* 館長。姿・顔・髪・服・小物を組み合わせて作る */
import {THREE,V3,mat,metal,add,ball,box,cyl,cone,cap,tor,lathe,taper,shape,starPts,tex,css,mix,bake,live} from './kit.js';
import {item,SKIN,HAIRC,FURC} from './data.js';
import {OUTFITS,HOODS,HATS,FACES,HANDS,costume,costumeHat,faceGear,handThing} from './wardrobe.js';
const PI=Math.PI,kind=id=>id.split('.')[0];
/* ふくの体の太さ。飾りを体の表面にぴったり置くために使う */
const TOR=[[.2,.70],[.31,.72],[.365,.80],[.375,.95],[.36,1.1],[.335,1.25],[.27,1.38],[.15,1.47],[.1,1.5]];
const tr=y=>{for(let i=1;i<TOR.length;i++)if(y<=TOR[i][1]){const[a,b]=[TOR[i-1],TOR[i]];return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])}return .1};
const FZ=.84;
const on=(o,y,a=0,out=.01)=>{const r=tr(y)+out;o.position.set(Math.sin(a)*r,y,Math.cos(a)*r*FZ);o.rotation.y=a;return o};
const T={};
const cloth=(c,stripe)=>{const k='c'+c+(stripe||'');T[k]||=tex(128,128,(x,w,h)=>{x.fillStyle=css(c);x.fillRect(0,0,w,h);
  if(stripe){x.fillStyle='#fffaf0';for(let i=0;i<4;i++)x.fillRect(0,i*32,w,15)}
  for(let i=0;i<w;i+=4){x.fillStyle=i%8?'rgba(255,255,255,.05)':'rgba(0,0,0,.06)';x.fillRect(i,0,2,h);x.fillRect(0,i,w,2)}},stripe?[1,2]:[5,5]);
 return mat(0xffffff,{map:T[k],roughness:.86})};

/* ===== 顔 ===== 目・まゆ・口を絵にして、頭の表面にはる。まばたき用の絵も作る */
function faceTex(style,animal,shut,light){const DOT=style==='round'&&animal!=='robot';const k='f'+style+animal+shut+light;return T[k]||=tex(512,384,(x)=>{
 const L=light?'#e9fbff':'#2a2430',ink=animal==='robot'?'#7df3ff':L;x.lineCap='round';x.lineJoin='round';
 const ey=animal==='frog'?-60:184,dx=animal==='penguin'||animal==='robot'?88:94;
 for(const s of[-1,1]){const cx=256+s*dx;
  if(animal!=='frog'){
  const closed=shut||style==='smile'||(style==='wink'&&s>0);
  if(animal==='robot'){x.fillStyle=ink;x.shadowColor=ink;x.shadowBlur=18;x.beginPath();if(closed)x.roundRect(cx-34,ey-5,68,12,6);else x.roundRect(cx-24,ey-34,48,68,18);x.fill();x.shadowBlur=0;continue}
  if(DOT&&!closed){x.fillStyle=ink;x.beginPath();x.ellipse(cx,ey+8,20,29,0,0,PI*2);x.fill();x.fillStyle='#fff';x.beginPath();x.ellipse(cx-6,ey-3,7,9,0,0,PI*2);x.fill()}
  else if(closed){x.strokeStyle=ink;x.lineWidth=11;x.beginPath();x.arc(cx,ey+(shut&&style!=='smile'?-14:16),32,shut&&style!=='smile'?.18*PI:1.15*PI,shut&&style!=='smile'?.82*PI:1.85*PI);x.stroke()}
  else{const h=style==='sleepy'?34:style==='cool'?38:46,w=style==='star'?42:36;
   x.save();x.beginPath();x.ellipse(cx,ey,w,h,0,0,PI*2);x.fillStyle='#fff';x.fill();x.clip();
   const g=x.createLinearGradient(0,ey-h,0,ey+h);g.addColorStop(0,'#1c1622');g.addColorStop(.55,style==='star'?'#3b4fb8':'#4a3326');g.addColorStop(1,style==='star'?'#8fb4ff':'#a87344');x.fillStyle=g;x.beginPath();x.ellipse(cx,ey+2,w-3,h-1,0,0,PI*2);x.fill();
   x.fillStyle='#120e16';x.beginPath();x.ellipse(cx,ey,w*.42,h*.46,0,0,PI*2);x.fill();
   x.fillStyle='#fff';x.beginPath();x.ellipse(cx-w*.3,ey-h*.38,w*.32,h*.27,-.4,0,PI*2);x.fill();x.beginPath();x.arc(cx+w*.36,ey+h*.38,w*.15,0,PI*2);x.fill();
   if(style==='star'){x.fillStyle='#fff4b0';x.beginPath();starPts(17,7).forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](cx+8+a,ey+6-b));x.fill()}
   if(style==='sleepy'){x.fillStyle='rgba(60,40,50,.18)';x.fillRect(cx-60,ey-h,120,h*.7)}
   x.restore();
   x.strokeStyle=ink;x.lineWidth=9;x.beginPath();
   if(style==='cool'){x.moveTo(cx-s*36,ey-20);x.quadraticCurveTo(cx,ey-46,cx+s*42,ey-36)}else if(style==='sleepy'){x.moveTo(cx-40,ey-12);x.quadraticCurveTo(cx,ey-26,cx+40,ey-12)}else x.ellipse(cx,ey,w+1,h+1,0,1.12*PI,1.88*PI);x.stroke();}}
  /* まゆ */
  if(!animal&&!DOT){x.strokeStyle='#5a4034';x.lineWidth=9;x.beginPath();const by=ey-70;if(style==='cool'){x.moveTo(cx-s*30,by+18);x.lineTo(cx+s*30,by-2)}else{x.moveTo(cx-28,by+6);x.quadraticCurveTo(cx,by-10,cx+28,by+6)}x.stroke()}
  /* ほお */
  if(DOT){x.fillStyle='rgba(255,130,120,.55)';x.beginPath();x.ellipse(256+s*148,animal==='frog'?212:250,32,19,0,0,PI*2);x.fill()}
  else if(animal!=='robot'){const by=animal==='frog'?212:256,g=x.createRadialGradient(256+s*150,by,2,256+s*150,by,40);g.addColorStop(0,'rgba(255,110,110,.5)');g.addColorStop(1,'rgba(255,110,110,0)');x.fillStyle=g;x.fillRect(256+s*150-42,by-42,84,84)}}
 /* 口 */
 x.strokeStyle=animal==='robot'?ink:'#7a2f35';x.lineWidth=8;
 if(animal==='robot'){x.beginPath();x.moveTo(214,278);x.quadraticCurveTo(256,304,298,278);x.stroke()}
 else if(!animal){if(style==='smile'||style==='star'){x.fillStyle='#a63c46';x.beginPath();x.moveTo(218,276);x.quadraticCurveTo(256,286,294,276);x.quadraticCurveTo(288,328,256,328);x.quadraticCurveTo(224,328,218,276);x.fill();x.fillStyle='#ff9c9c';x.beginPath();x.ellipse(256,317,19,10,0,0,PI*2);x.fill();x.fillStyle='#fff';x.fillRect(232,281,48,8)}
  else{x.beginPath();if(style==='cool'){x.moveTo(232,290);x.quadraticCurveTo(262,300,288,280)}else{x.moveTo(228,280);x.quadraticCurveTo(256,308,284,280)}x.stroke()}}
 else if(animal==='frog'){x.lineWidth=9;x.beginPath();x.moveTo(130,190);x.quadraticCurveTo(256,280,382,190);x.stroke()}
 })}
const faceMat=(...a)=>{const t=faceTex(...a);return mat(0xffffff,{map:t,transparent:true,roughness:1,envMapIntensity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})};

/* ===== 手と足 ===== */
function hand(m,p,s,paw){const h=live(p,0,-.54,0);if(paw){ball(.14,m,0,-.05,0,h,paw==='wing'?[.55,1.5,.9]:[1,1.05,.95]);return h}ball(.115,m,0,-.02,0,h,[.92,1.05,.8]);
 for(let i=0;i<3;i++)cap(.036,.075,m,(i-1)*.062,-.125-(i==1?.012:0),.01,h,8).rotation.x=-.18;
 const t=cap(.036,.07,m,-s*.1,-.03,.05,h,8);t.rotation.set(-.5,0,-s*.7);return h}
function shoe(p,c,boot){const m=mat(c,{roughness:.45}),sole=mat(0xf4efe4);
 box(.27,.06,.42,sole,0,-.655,.06,p,.03);ball(.15,m,0,-.58,.14,p,[.88,.62,1.05]);ball(.145,m,0,-.575,-.02,p,[.9,.72,.95]);
 if(boot){cyl(.145,.14,.26,m,0,-.44,-.01,p,20);tor(.147,.022,sole,0,-.31,-.01,p).rotation.x=PI/2}
 else{for(let i=0;i<3;i++)box(.13,.017,.022,sole,0,-.5-i*.018,.07+i*.045,p,.008);tor(.118,.02,mat(mix(c,0xffffff,.35)),0,-.47,-.02,p).rotation.x=PI/2}}

export function makeDirector(L){
 const g=new THREE.Group(),body=L.body,human=body==='boy'||body==='girl',animal=human?'':body;
 const skinC=human?SKIN[L.skin]||SKIN[0]:(FURC[body]||[0xffffff])[L.fur|0]||FURC[body][0];
 const robot=body==='robot',fur=robot?metal(skinC,.38):mat(skinC,{roughness:human?.9:.97});
 const furD=robot?metal(mix(skinC,0x22303c,.45),.4):mat(mix(skinC,0x2a1c18,.3),{roughness:.9}),furL=mat(mix(skinC,0xffffff,.72),{roughness:.9});
 const O=item('outfit',L.outfit),ok=kind(O[0]),oc=O[4],C=cloth(oc,ok==='stripe'),dk=mat(mix(oc,0x000000,.28),{roughness:.85}),lt=mat(mix(oc,0xffffff,.55),{roughness:.85});
 const white=mat(0xfffaf2,{roughness:.8}),gold=metal(0xf0bd43),ink=mat(0x23262e,{roughness:.35}),leather=mat(0x6b4129,{roughness:.55}),slots={};
 const out=slots.outfit=live(g);
 /* あし */
 const dress=OUTFITS.includes(ok),pant=dress?(ok==='happi'?0xf4efe2:ok==='astro'?0xf1f4f8:ok==='santa'?oc:ok==='pirate'?0x3a3f55:ok==='pumpkin'?0x3fae6a:ok==='prince'?0xf4efe2:oc):ok==='tux'?0x1d2230:ok==='director'?mix(oc,0x0c1424,.35):ok==='diver'?oc:ok==='staff'?oc:ok==='armor'?0x8b4a4a:0x3d5277,bare=ok==='dress'||ok==='princess';
 const legs=[-1,1].map(s=>{const p=live(g,s*.17,.74,0),lm=bare?fur:cloth(pant);p.userData.slot='outfit';
  const bt=ok==='staff'||ok==='armor'||ok==='director';taper([[0,.06,0],[0,-.22,0],[0,bt?-.4:-.5,0]],t=>.17-(bt?.055:.045)*t,lm,p,6,20);
  if(bare){cyl(.128,.122,.2,white,0,-.4,0,p,20);tor(.128,.016,C,0,-.32,0,p).rotation.x=PI/2}
  else if(bt);else if(ok!=='diver'){tor(.127,.024,mat(mix(pant,0xffffff,.18)),0,-.47,0,p).rotation.x=PI/2;box(.012,.42,.012,mat(mix(pant,0xffffff,.22)),s*.155,-.22,0,p,.004)}
  else for(const y of[-.12,-.42])tor(.15-(-y)*.06,.018,ink,0,y,0,p).rotation.x=PI/2;
  shoe(p,ok==='director'||ok==='tux'?0x20232b:ok==='staff'?0xf2c53a:ok==='diver'?0x222831:ok==='wizard'?0x5a3a86:ok==='armor'?0xe77a6a:ok==='dress'?0xc9465b:0xe4573f,ok==='staff'||ok==='armor'||ok==='director');
  if(ok==='armor'){ball(.13,mat(oc),0,-.2,.08,p,[1,.8,.6]);}
  bake(p);return p});
 /* どうたい */
 const torso=(m,pts=TOR)=>{const o=lathe(pts,m,out);o.scale.z=FZ;return o};
 const band=(y,m,t=.02,k=0)=>{const o=tor(tr(y)+k,t,m,0,y,0,out);o.rotation.x=PI/2;o.scale.y=FZ;return o};
 const put=(o,y,a,k)=>{out.add(o);return on(o,y,a,k)};
 const btn=(y,a,m=gold,r=.028)=>{const b=ball(r,m,0,0,0,out,[1,1,.5],10);on(b,y,a,.012)};
 const skirt=(m,y0,y1,r0,r1,pleat=0,n=0)=>{const geo=new THREE.CylinderGeometry(r0,r1,y0-y1,64,5,true),a=geo.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),t=.5-a.getY(i)/(y0-y1),k=1+pleat*t*Math.cos(Math.atan2(x,z)*n);a.setX(i,x*k);a.setZ(i,z*k*FZ)}geo.computeVertexNormals();m=m.clone();m.side=2;return add(geo,m,0,(y0+y1)/2,0,out)};
 const fish=(m,y,a,s=1)=>{const f=new THREE.Group();const b=ball(.05*s,m,0,0,0,f,[1.35,.9,.35],12);cone(.04*s,.06*s,m,-.085*s,0,0,f,4).rotation.z=-PI/2;ball(.009*s,ink,.035*s,.012*s,.018*s,f,null,6);put(f,y,a,.012)};
 const collar=(m,w=.02)=>{for(const s of[-1,1]){const c=shape([[0,0],[s*.16,.05],[s*.15,-.05],[s*.03,-.11]],.012,m,s*.015,1.43,.17,out,w/3);c.rotation.x=-.42;c.rotation.y=s*.3}};
 if(ok==='tee'||ok==='stripe'){torso(C);band(.78,dk,.018);const c=tor(.155,.03,dk,0,1.455,.01,out);c.rotation.x=PI/2;if(ok==='tee')fish(white,1.12,0,1.9);else{box(.15,.15,.02,dk,0,0,0,put(new THREE.Group(),1.18,.42),.02);}}
 if(ok==='hoodie'){torso(C);band(.79,dk,.035);const h=tor(.24,.085,C,0,1.42,-.06,out,PI*2);h.rotation.x=PI/2-.35;h.scale.z=1;const k=put(new THREE.Group(),.95,0,.012);shape([[-.17,-.09],[.17,-.09],[.17,-.01],[.1,.09],[-.1,.09],[-.17,-.01]],.02,dk,0,0,0,k,.012);for(const s of[-1,1]){taper([[s*.07,1.42,.2],[s*.08,1.32,.3],[s*.07,1.2,.31]],[.012,.012],white,out,8,6);ball(.02,gold,s*.07,1.19,.312,out,null,8)}fish(white,1.18,0,1.1)}
 if(ok==='dress'){torso(C);skirt(C,.98,.5,.335,.6,.07,14);skirt(white,.55,.465,.565,.6,.08,14);band(.97,lt,.03);collar(white);const b=new THREE.Group();for(const s of[-1,1])ball(.055,lt,s*.06,0,0,b,[1.25,.8,.5],12);ball(.028,gold,0,0,.02,b,null,10);put(b,1.33,0,.03);for(let i=0;i<3;i++)btn(1.24-i*.09,0,white,.02)}
 if(ok==='staff'){torso(white);const pts=TOR.filter(q=>q[1]<1.12).map(q=>[q[0]+.014,q[1]]);const o=lathe(pts,C,out);o.scale.z=FZ;const bib=put(new THREE.Group(),1.17,0,.02);box(.34,.24,.03,C,0,0,-.01,bib,.03);const pk=put(new THREE.Group(),1.0,0,.035);box(.24,.15,.02,dk,0,0,0,pk,.02);box(.24,.02,.03,lt,0,.075,0,pk,.008);
  for(const s of[-1,1]){taper([[s*.14,1.27,.29],[s*.2,1.41,.14],[s*.19,1.42,-.1],[s*.1,1.2,-.3],[s*.07,1.05,-.32]],[.032,.032],C,out,14,8,.8);const b=ball(.032,gold,s*.14,1.26,.315,out,[1,1,.5],10)}fish(white,1.17,0,1.3);const c=tor(.155,.026,white,0,1.455,.01,out);c.rotation.x=PI/2;box(.018,.13,.018,ink,.07,1.06,.36,out,.005);box(.018,.13,.018,mat(0xe5533f),.035,1.06,.365,out,.005)}
 if(ok==='director'){torso(C);skirt(C,.86,.6,.372,.45);band(.62,gold,.014,.085);collar(mat(mix(oc,oc>0x888888?0x20304f:0xffffff,.12)));const v=shape([[-.085,.1],[.085,.1],[0,-.13]],.01,white,0,1.36,.255,out,.004);v.rotation.x=-.32;const tie=shape([[-.022,.06],[.022,.06],[.035,-.1],[0,-.14],[-.035,-.1]],.012,mat(0xc33a3f),0,1.34,.278,out,.004);tie.rotation.x=-.3;
  for(let i=0;i<4;i++)for(const s of[-1,1])btn(1.2-i*.1,s*.3);band(.84,leather,.03,.012);const bk=put(new THREE.Group(),.84,0,.04);box(.11,.08,.02,gold,0,0,0,bk,.012);box(.06,.035,.025,leather,0,0,0,bk,.005);
  for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.36,1.4,0);e.rotation.z=-s*.28;out.add(e);box(.2,.045,.2,gold,0,0,0,e,.02);for(let i=0;i<7;i++)cyl(.012,.014,.09,gold,s*.09,-.055,-.085+i*.028,e,6)}
  const md=put(new THREE.Group(),1.2,-.62,.02);box(.05,.07,.01,mat(0x4b8fd6),0,.03,0,md,.004);box(.017,.07,.013,white,0,.03,0,md,.003);shape(starPts(.045,.02),.01,gold,0,-.035,0,md,.004);fish(gold,1.21,.66,.85);
  taper([[-.3,1.36,.1],[-.27,1.18,.29],[-.12,1.24,.32],[-.07,1.3,.3]],[.014,.014],gold,out,14,6)}
 if(ok==='diver'){torso(C);const p=new THREE.Group();lathe(TOR.filter(q=>q[1]>1.2).map(q=>[q[0]+.008,q[1]]),ink,out).scale.z=FZ;band(.88,ink,.04,.01);for(const a of[-.9,-.45,.45,.9])box(.08,.1,.05,metal(0x8a97a5),0,0,0,put(new THREE.Group(),.88,a,.045),.015);box(.09,.08,.03,gold,0,0,0,put(new THREE.Group(),.88,0,.045),.01);box(.022,.42,.02,metal(0xd5dde4),0,0,0,put(new THREE.Group(),1.13,0,.006),.005);taper([[.12,1.46,-.1],[.32,1.38,.12],[.27,1.2,.27],[.16,1.08,.35]],[.026,.026],ink,out,14,8);const w=put(new THREE.Group(),1.06,.45,.03);cyl(.06,.06,.03,metal(0xd5dde4),0,0,0,w).rotation.x=PI/2;cyl(.048,.048,.034,white,0,0,.002,w).rotation.x=PI/2;box(.006,.036,.01,mat(0xe5533f),.008,.01,.02,w,.002)}
 if(ok==='tux'){torso(C);const v=shape([[-.13,.2],[.13,.2],[.09,-.2],[-.09,-.2]],.01,white,0,1.2,.3,out,.004);v.rotation.x=-.1;for(const s of[-1,1]){const l=shape([[0,.22],[s*.1,.2],[s*.13,.06],[s*.09,.04],[s*.02,-.22]],.018,mat(0x0f1220,{roughness:.25}),s*.09,1.2,.31,out,.006);l.rotation.x=-.12;l.rotation.y=s*.28;const b=ball(.05,mat(0xc8313e),s*.055,1.41,.225,out,[1.2,.85,.5],10);shape([[0,0],[s*.2,0],[s*.13,-.42],[s*.03,-.5]],.02,C,0,.84,-.34,out,.01)}ball(.026,mat(0xa02430),0,1.41,.245,out,null,8);for(let i=0;i<3;i++)btn(1.25-i*.09,0,ink,.017);const f=put(new THREE.Group(),1.27,-.6,.03);for(let i=0;i<5;i++)ball(.022,mat(0xffffff),Math.cos(i*1.26)*.025,Math.sin(i*1.26)*.025,0,f,null,8);ball(.016,gold,0,0,.016,f,null,8)}
 if(ok==='wizard'){torso(C);skirt(C,1.02,.2,.34,.62,.025,9);const o=tor(.622,.032,gold,0,.215,0,out);o.rotation.x=PI/2;o.scale.y=FZ;band(.97,gold,.03,.02);taper([[.05,.96,.33],[.09,.8,.42],[.07,.62,.47]],[.026,.018],gold,out,8,8);for(let i=0;i<9;i++){const y=.35+(i%3)*.17,a=-1.1+i*.29,r=.6-(y-.2)*.33,s=shape(starPts(.042,.018),.008,gold,Math.sin(a)*r,y,Math.cos(a)*r*FZ+.012,out,.003);s.rotation.y=a}const c=cyl(.2,.31,.14,mat(mix(oc,0xffffff,.2)),0,1.42,0,out,30);c.scale.z=FZ;ball(.045,mat(0x59d6e8,{emissive:0x1b7f92}),0,1.38,.27,out,[1,1,.6],12);tor(.05,.012,gold,0,1.38,.275,out)}
 if(ok==='armor'){torso(mat(0x8b4a4a));lathe(TOR.filter(q=>q[1]>.93&&q[1]<1.42).map(q=>[q[0]+.035,q[1]]),mat(oc,{roughness:.35,metalness:.2}),out).scale.z=FZ;for(let i=0;i<5;i++){const s=put(new THREE.Group(),1.18,(i-2)*.22,.045);taper([[0,-.12,0],[(i-2)*.012,.02,.012],[(i-2)*.03,.12,0]],[.012,.03],mat(mix(oc,0xffffff,.35)),s,6,8)}for(let i=0;i<9;i++){const a=i/9*PI*2,s=new THREE.Group();s.position.set(Math.sin(a)*.38,.82,Math.cos(a)*.38*FZ);s.rotation.set(0,a,0);out.add(s);shape([[-.12,.12],[.12,.12],[.1,-.06],[0,-.14],[-.1,-.06]],.025,mat(i%2?oc:mix(oc,0xffffff,.25)),0,0,0,s,.012).rotation.x=-.18}band(.95,gold,.026,.04);ball(.055,mat(0x7ff0ff,{emissive:0x2a8fa0,roughness:.15}),0,.95,.36,out,[1,1,.6],14);for(const s of[-1,1]){const h=new THREE.Group();h.position.set(s*.4,1.37,0);h.rotation.z=-s*.5;out.add(h);for(let i=0;i<5;i++)taper([[0,.03,(i-2)*.03],[s*.09,.07,(i-2)*.06],[s*.18,-.02,(i-2)*.075]],[.035,.045],mat(i%2?oc:mix(oc,0xffffff,.3)),h,6,8)}}
 if(dress)costume(ok,{torso,band,skirt,put,collar,C,out,oc,gold,white,ink,leather});
 cyl(.105,.13,.14,fur,0,1.48,0,out,20);
 bake(out);
 /* うで */
 const wide=ok==='wizard',bareArm=['tee','stripe','dress','staff'].includes(ok);
 const arms=[-1,1].map(s=>{const p=live(g,s*.365,1.34,0);p.rotation.z=s*.3;p.userData.slot='outfit';
  const sl=ok==='staff'?white:ok==='armor'?mat(0x8b4a4a):C;
  if(bareArm){taper([[0,.03,0],[0,-.25,0],[0,-.5,0]],t=>.092-.02*t,fur,p,6,14);ball(.123,sl,-s*.012,.015,0,p,[1,.95,1],22);taper([[0,.03,0],[0,-.1,0],[0,-.23,0]],t=>.12+.004*t,sl,p,5,20);tor(.118,.018,ok==='dress'?white:dk,0,-.22,0,p).rotation.x=PI/2}
  else{ball(.123,sl,-s*.012,.015,0,p,[1,.95,1],22);taper([[0,.03,0],[0,-.22,0],[0,-.47,0]],t=>wide?.118+.082*t*t:.12-.025*t,sl,p,7,20);
   if(ok==='director'){for(const y of[-.36,-.4])tor(.107,.011,gold,0,y,0,p).rotation.x=PI/2;tor(.1,.02,white,0,-.465,0,p).rotation.x=PI/2}
   else if(ok==='tux'){tor(.098,.02,white,0,-.465,0,p).rotation.x=PI/2;ball(.016,gold,s*.1,-.44,0,p,null,8)}
   else if(wide)tor(.19,.022,gold,0,-.46,0,p).rotation.x=PI/2;
   else if(ok==='armor'){lathe([[.12,-.45],[.125,-.36],[.1,-.27]],mat(oc),p,20);tor(.122,.014,gold,0,-.44,0,p).rotation.x=PI/2}
   else tor(.1,.026,ok==='diver'?ink:dk,0,-.46,0,p).rotation.x=PI/2;
   if(ok==='diver')tor(.115,.016,ink,0,-.2,0,p).rotation.x=PI/2}
  const h=hand(ok==='tux'||ok==='director'?white:ok==='diver'?ink:fur,p,s,animal&&animal!=='robot'?(animal==='penguin'?'wing':'paw'):0);bake(h);bake(p);p.userData.hand=h;return p});
 /* あたま */
 const head=live(g,0,1.98,0);head.userData.slot='body';slots.body=head;
 const HS=robot?[1,1,1]:[1,.95,.95];
 if(robot){box(1.02,.9,.86,fur,0,0,0,head,.16);box(.84,.6,.06,mat(0x142331,{roughness:.15}),0,-.01,.42,head,.1);const f=add(new THREE.PlaneGeometry(.9,.675),faceMat(L.face,'robot',false,1),0,.02,.456,head);f.castShadow=false;f.userData.live=f.userData.face=true;
  cyl(.025,.035,.26,metal(0x8897a5),0,.56,0,head);ball(.075,mat(0xff6b4a,{emissive:0xb0321a}),0,.72,0,head);tor(.06,.02,gold,0,.46,0,head).rotation.x=PI/2;
  for(const s of[-1,1]){cyl(.17,.17,.1,furD,s*.53,0,0,head).rotation.z=PI/2;cyl(.1,.12,.08,gold,s*.6,0,0,head).rotation.z=PI/2;for(const y of[-1,1])for(const z of[-1,1])ball(.022,metal(0x6c7b89),s*.44,y*.38,z*.36+.0,head,null,8)}
  for(let i=0;i<4;i++)box(.3,.02,.02,furD,0,-.34-i*.0,.0,head,.004);for(let i=-2;i<=2;i++)box(.03,.12,.02,ink,i*.07,-.39,.425,head,.008)}
 else{ball(.56,fur,0,0,0,head,HS,44);
  const a=.29*PI,fg=new THREE.SphereGeometry(.5655,40,30,PI/2-a,a*2,.27*PI,.47*PI),f=add(fg,faceMat(L.face,animal,false,0),0,0,0,head);f.scale.set(...HS);if(body==='penguin')f.scale.multiplyScalar(1.075);f.castShadow=f.receiveShadow=false;f.userData.live=f.userData.face=true;f.renderOrder=1}
 if(human){ball(.034,mat(mix(skinC,0xe08060,.25)),0,-.075,.548,head,[1,.75,.7],12);for(const s of[-1,1]){ball(.115,fur,s*.545,-.03,0,head,[.45,1,.8],16);tor(.05,.014,mat(mix(skinC,0xc06848,.3)),s*.585,-.03,.012,head,PI*1.5).rotation.y=s*PI/2}}
 const muzzle=(w,h,y,z,m)=>{for(const s of[-1,1])ball(.15,m,s*.075,y,z,head,[w,h,.7],20)};
 const smile=(y,z)=>{for(const s of[-1,1])tor(.052,.011,ink,s*.05,y,z,head,PI,14).rotation.z=PI};
 if(body==='cat'){muzzle(.75,.6,-.19,.44,furL);ball(.035,mat(0xf08a96),0,-.12,.558,head,[1.2,.8,.7],12);smile(-.18,.548);for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.33,.44,.02);e.rotation.z=-s*.38;head.add(e);const leaf=k=>q=>k*Math.sin(PI*Math.min(1,q*.62+.3))*(1-q*q*.55);taper([[0,-.1,0],[0,.1,0],[s*.02,.26,0]],leaf(.19),fur,e,14,20,.5);taper([[0,-.02,.07],[0,.1,.075],[s*.015,.2,.06]],leaf(.11),mat(0xffb3bd),e,12,16,.35);taper([[-.08,.02,.09],[0,.1,.1],[.05,.16,.06]],[.02,.004],furL,e,6,6);for(let k=0;k<3;k++){taper([[s*.2,-.17-k*.03,.49],[s*.4,-.14-k*.05,.5],[s*.6,-.12-k*.08,.42]],[.007,.002],white,head,8,5)}for(let k=0;k<3;k++)taper([[s*.44,.02-k*.1,.3],[s*.53,.03-k*.1,.12],[s*.545,.03-k*.1,-.05]],[.004,.022],furD,head,6,6)}for(let k=-1;k<2;k++)taper([[k*.1,.3,.44],[k*.1,.44,.31],[k*.09,.53,.08]],[.004,.026],furD,head,6,6)}
 if(body==='dog'){ball(.2,furL,0,-.17,.44,head,[1.05,.72,.82],24);ball(.062,ink,0,-.09,.6,head,[1.25,.85,.8],14);smile(-.2,.602);const t=ball(.05,mat(0xf27a86),0,-.265,.565,head,[.8,1.1,.4],12);for(const s of[-1,1]){const e=taper([[s*.38,.4,0],[s*.56,.3,.05],[s*.64,.02,.08],[s*.6,-.2,.1]],q=>.165*Math.sqrt(Math.max(0,1-(2*Math.min(1,q*.94+.06)-1)**4)),furD,head,16,16,.4)}}
 if(body==='rabbit'){muzzle(.7,.58,-.18,.45,furL);ball(.03,mat(0xef8d9c),0,-.12,.56,head,[1.3,.8,.7],12);smile(-.175,.552);box(.075,.075,.025,white,0,-.27,.535,head,.015);for(const s of[-1,1]){taper([[s*.2,.42,0],[s*.24,.75,-.02],[s*.29,1.1,.03]],q=>.145*Math.sqrt(Math.max(0,1-(2*(q*.72+.28)-1)**4)),fur,head,18,18,.45);taper([[s*.2,.47,.045],[s*.24,.75,.035],[s*.285,1.03,.065]],q=>.092*Math.sqrt(Math.max(0,1-(2*(q*.72+.28)-1)**4)),mat(0xffb9c6),head,16,14,.4)}}
 if(body==='bear'||body==='otter'){ball(.19,furL,0,-.17,.43,head,[1.15,.8,.75],24);ball(.055,ink,0,-.1,.575,head,[1.35,.85,.7],14);smile(-.185,.577);const r=body==='bear'?.17:.1;for(const s of[-1,1]){ball(r,fur,s*.42,body==='bear'?.4:.3,-.02,head,[1,1,.6],20);ball(r*.6,body==='bear'?furL:furD,s*.42,body==='bear'?.4:.3,.05,head,[1,1,.5],16);if(body==='otter')for(let k=0;k<3;k++)taper([[s*.17,-.17-k*.03,.54],[s*.36,-.16-k*.05,.53],[s*.5,-.17-k*.07,.46]],[.007,.002],white,head,8,5)}}
 if(body==='penguin'){for(const s of[-1,1])ball(.3,white,s*.17,-.02,.262,head,[.86,1.12,.92],26);ball(.33,white,0,-.2,.25,head,[1.1,.8,.8],24);const b=new THREE.Group();b.position.set(0,-.1,.53);head.add(b);ball(.1,mat(0xffa22b),0,.01,.02,b,[1.1,.42,1.25],18);ball(.09,mat(0xe9831c),0,-.035,.01,b,[1,.35,1.1],18);for(let i=0;i<3;i++)taper([[0,.5,-.05+i*.02],[.03*(i-1),.62,-.04],[.09*(i-1),.7,-.02]],[.025,.004],fur,head,6,6)}
 if(body==='frog')for(const s of[-1,1]){ball(.21,fur,s*.28,.43,.14,head,null,24);ball(.15,white,s*.285,.46,.235,head,null,24);ball(.092,mat(0x1c1a20,{roughness:.15}),s*.29,.465,.31,head,[1,1.15,.7],18);ball(.028,white,s*.29-.03,.505,.37,head,null,10);ball(.012,furD,s*.05,.02,.557,head,null,8);for(let k=0;k<3;k++)ball(.05,furD,s*(.3+k*.06),.22-k*.16,-.33+k*.05,head,[1,1,.6],10)}
 /* しっぽ */
 if(animal&&!['robot','frog','penguin'].includes(animal)){const t=live(g);
  if(animal==='cat')taper([[0,.62,-.34],[.3,.56,-.56],[.62,.74,-.46],[.66,1.06,-.3],[.54,1.2,-.24]],q=>.085-.012*q,fur,t,26,14);
  else if(animal==='dog')taper([[0,.66,-.36],[.2,.74,-.56],[.46,.92,-.48],[.52,1.08,-.38]],q=>.11*(1-q*.6),furD,t,18,14);
  else if(animal==='otter')taper([[0,.6,-.34],[.22,.34,-.55],[.56,.2,-.46],[.78,.24,-.3]],q=>.15*(1-q*.75),fur,t,20,14);
  else ball(animal==='rabbit'?.17:.12,animal==='rabbit'?furL:fur,0,.66,-.46,t,null,22);
  bake(t)}
 /* まばたきの絵 */
 const face=[];head.traverse(o=>{if(o.userData.face)face.push(o)});
 const open=face[0]?.material,shut=body==='robot'?faceMat(L.face,'robot',true,1):faceMat(L.face,animal,true,0);
 bake(head);
 /* 髪: ふさを1本ずつならべる */
 if(human){const H=slots.hair=live(head),hc=HAIRC[L.hairc]??HAIRC[0],hm=mat(hc,{roughness:.42}),hd=mat(mix(hc,0x000000,.2),{roughness:.5}),hl=mat(mix(hc,0xffffff,.22),{roughness:.35}),h=L.hair,tie=mat(0xff6f91);
  const covered=['cap','straw','captain','wizard','diver','pirate','santa'].includes(kind(item('hat',L.hat)[0]));
  /* 頭のてっぺんの土台。生えぎわは弓形にして、前は前髪の中にかくす（まっすぐな端は、はちまきに見える） */
  const cg=new THREE.SphereGeometry(.585,48,20,0,PI*2,0,1),cp=cg.attributes.position,cn=cg.attributes.normal,HL=[[0,.25],[.5,.27],[.95,.36],[1.3,.5],[1.8,.58],[PI,.56]];
  for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i),f=Math.acos(Math.max(-1,Math.min(1,y/.585))),az=Math.atan2(x,z),w=Math.abs(az),k=HL.findIndex(p=>p[0]>=w),j=Math.max(1,k<0?HL.length-1:k),u=Math.min(1,(w-HL[j-1][0])/(HL[j][0]-HL[j-1][0])),t=f*PI*(HL[j-1][1]+(HL[j][1]-HL[j-1][1])*u),n=[Math.sin(t)*Math.sin(az),Math.cos(t),Math.sin(t)*Math.cos(az)];cp.setXYZ(i,n[0]*.585,n[1]*.585,n[2]*.585);cn.setXYZ(i,...n)}
  add(cg,hm,0,.02,-.02,H);ball(.07,hm,0,.545,-.03,H,[1.4,.8,1.4],14);
  const back=add(new THREE.SphereGeometry(.588,36,20,PI,PI,0,PI*(['short','spiky','bun','pony'].includes(h)?.66:.75)),hd,0,.005,-.012,H);
  const lock=(a,t0,t1,w,m,o=.6,lift=0)=>{const q=[];for(let i=0;i<=4;i++){const t=t0+(t1-t0)*i/4,r=o+lift*Math.sin(i/4*PI);q.push([Math.sin(a+(i/4)*.1*Math.sign(a||1))*Math.sin(t)*r,Math.cos(t)*r*.97+.01,Math.cos(a)*Math.sin(t)*r*.96-.01])}return taper(q,u=>w*(.55+.75*Math.sin(Math.min(1,u*1.25+.18)*PI)*.8)*(1-u*u*.75),m,H,10,8)};
  const M=[hm,hl,hm,hd];
  if(h!=='curly'){const n=h==='spiky'?8:9;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.235;lock(a,.12,(h==='spiky'?.93:1.13)+(i%2)*.09+Math.abs(a)*.16,.092,M[i%4],.585,.03)}
   for(const s of[-1,1])for(let i=0;i<3;i++)lock(s*(1.22+i*.24),.35,(['short','spiky'].includes(h)?1.72:h==='bob'?2.02:1.8)-i*.03,.098,M[(i+1)%4],.592,.02);
   for(let i=0;i<11;i++)lock(PI+(i-5)*.29,.3,(['short','spiky','pony','bun','twin'].includes(h)?1.98:2.1)-(i%2)*.05,.112,M[i%4],.6,.02)}
  if(h==='short'&&!covered)taper([[.02,.57,-.02],[.08,.68,-.04],[.18,.69,-.03]],[.03,.004],hm,H,8,7);
  if(h==='bob'||h==='long')for(let i=0;i<13;i++){const a=PI+(i-6)*.31,k=h==='long',y=k?-.98:-.42;taper([[Math.sin(a)*.55,.05,Math.cos(a)*.52],[Math.sin(a)*.62,-.25,Math.cos(a)*.58],[Math.sin(a)*(k?.56:.5),y+(i%2)*.06,Math.cos(a)*(k?.52:.45)-.02]],u=>.115*(1-u*u*.8),M[i%4],H,10,8)}
  if(h==='spiky'&&!covered)for(let i=0;i<19;i++){const a=i*2.4,k=Math.sqrt(i/19)*.95,x=Math.sin(a)*k*.5,z=Math.cos(a)*k*.46-.07,y=Math.sqrt(Math.max(.02,.33-x*x-z*z));taper([[x*.9,y*.9,z*.9],[x*1.18,y*1.2+.04,z*1.2],[x*1.45+.03,y*1.36+.14,z*1.4-.04]],[.12,.006],M[i%4],H,7,8)}
  const tail=(x,y,z,dx,len)=>{for(let i=0;i<6;i++){const a=i/6*PI*2;taper([[x,y,z],[x+dx*.5+Math.cos(a)*.1,y-.06,z-.1+Math.sin(a)*.08],[x+dx+Math.cos(a)*.11,y-len*.55,z-.12+Math.sin(a)*.09],[x+dx*.8+Math.cos(a)*.02,y-len,z-.06]],u=>.03+.075*Math.sin(Math.min(1,u*1.1+.08)*PI),M[i%4],H,12,8)}tor(.075,.032,tie,x,y,z-.02,H).rotation.y=dx?PI/2:0;for(const s of[-1,1])ball(.06,tie,x+(dx?0:s*.08),y+(dx?s*.075:.02),z+(dx?.05:-.02),H,dx?[.6,1.2,.8]:[1.2,.8,.6],10)};
  if(h==='pony')tail(0,.32,-.56,0,.85);
  if(h==='twin')for(const s of[-1,1])tail(s*.55,.22,-.12,s*.2,.8);
  if(h==='bun')for(const s of[-1,1]){const c=[s*.36,.47,-.14];ball(.18,hm,...c,H,null,22);for(let i=0;i<4;i++){const r=tor(.14,.032,M[i],...c,H);r.rotation.set(i*.8,i*.5+s*.4,0)}tor(.12,.03,tie,s*.31,.37,-.11,H).rotation.set(PI/2,s*.5,0)}
  if(h==='curly')for(let i=0;i<74;i++){const y=.56-(i/74)*.86,a=i*2.4,r=Math.sqrt(Math.max(0,.36-y*y))+.015,x=Math.sin(a)*r,z=Math.cos(a)*r-.02;if(z>.2&&y<.3)continue;ball(.115+(i%3)*.012,M[i%4],x,y,z,H,null,12)}
  bake(H);H.visible=!HOODS.includes(kind(item('hat',L.hat)[0]))}
 /* ぼうし */
 const I=item('hat',L.hat),hk=kind(I[0]),hc=I[4],hat=slots.hat=live(head,0,body==='frog'?.67:robot?.44:body==='penguin'?.42:human?.47:.41,0),hs=human&&['spiky','curly'].includes(L.hair)?1.16:1.08;hat.scale.setScalar(hs);
 if(hk==='cap'){const m=cloth(hc);add(new THREE.SphereGeometry(.5,36,16,0,PI*2,0,PI/2),m,0,-.02,0,hat).scale.y=.86;for(let i=0;i<6;i++){const a=i/6*PI*2;const q=[];for(let k=0;k<=5;k++){const t=k/5*PI/2;q.push([Math.sin(a)*Math.sin(t)*.503,Math.cos(t)*.433-.02,Math.cos(a)*Math.sin(t)*.503])}taper(q,[.008,.008],mat(mix(hc,0,.3)),hat,12,5)}ball(.04,mat(mix(hc,0,.25)),0,.42,0,hat,[1,.6,1],12);const v=add(new THREE.CylinderGeometry(.5,.5,.035,36,1,false,-PI*.36,PI*.72),mat(mix(hc,0,.2)),0,0,.17,hat);v.scale.z=1.12;v.rotation.x=.12;tor(.5,.02,mat(mix(hc,0,.25)),0,0,0,hat).rotation.x=PI/2;const f=new THREE.Group();f.position.set(0,.2,.46);f.rotation.x=-.42;hat.add(f);cyl(.115,.115,.02,white,0,0,0,f,24).rotation.x=PI/2;ball(.05,mat(hc),.01,0,.012,f,[1.35,.9,.3],12);cone(.035,.055,mat(hc),-.075,0,.012,f,4).rotation.z=-PI/2}
 if(hk==='straw'){const s=mat(0xffffff,{roughness:.95,map:T.straw||=tex(128,128,x=>{x.fillStyle='#e8c56c';x.fillRect(0,0,128,128);for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.fillStyle=(i+j)%2?'#d9b152':'#f3d98c';x.fillRect(i*8,j*8,7,3)}},[7,3])});lathe([[.36,.36],[.4,.3],[.45,.05],[.62,.0],[.84,-.05],[.85,-.03],[.62,.03],[.46,.09]],s,hat,48);cyl(.02,.37,.05,s,0,.375,0,hat,36);cyl(.425,.462,.1,cloth(hc),0,.12,0,hat,40);const b=new THREE.Group();b.position.set(.4,.13,.22);b.rotation.y=1.1;hat.add(b);for(const k of[-1,1])ball(.07,cloth(hc),k*.07,0,0,b,[1.2,.75,.4],12);ball(.03,mat(mix(hc,0,.2)),0,0,.02,b,null,8);for(let i=0;i<20;i++){const a=i/20*PI*2;taper([[Math.sin(a)*.83,-.045,Math.cos(a)*.83],[Math.sin(a+.04)*.9,-.06,Math.cos(a+.04)*.9]],[.012,.003],s,hat,2,5)}}
 if(hk==='ribbon'){const r=cloth(hc),b=new THREE.Group();b.position.set(.2,.14,.16);b.rotation.set(-.35,.3,-.25);hat.add(b);for(const s of[-1,1]){taper([[0,0,0],[s*.16,.13,.02],[s*.32,.1,.02],[s*.31,-.07,.02],[s*.14,-.08,.02],[0,0,0]],u=>.03+.055*Math.sin(u*PI),r,b,18,8,.5);taper([[0,0,-.01],[s*.09,-.13,0],[s*.17,-.24,.01]],u=>.03+.03*u,mat(mix(hc,0,.12)),b,6,8,.35)}ball(.062,mat(mix(hc,0xffffff,.25)),0,0,.035,b,[.9,1.1,.8],14)}
 if(hk==='captain'){const m=cloth(hc);lathe([[.0,.3],[.3,.31],[.56,.27],[.58,.22],[.46,.12],[.45,.02]],m,hat,44);cyl(.465,.465,.12,mat(0x16213c),0,.05,0,hat,44);for(const y of[.0,.105])tor(.467,.011,gold,0,y,0,hat).rotation.x=PI/2;const v=add(new THREE.CylinderGeometry(.48,.48,.03,36,1,false,-PI*.34,PI*.68),mat(0x12141c,{roughness:.12}),0,-.02,.15,hat);v.rotation.x=.24;taper([[-.4,.03,.25],[-.2,.02,.44],[0,.015,.49],[.2,.02,.44],[.4,.03,.25]],[.018,.018],gold,hat,18,7);const e=new THREE.Group();e.position.set(0,.2,.53);e.rotation.x=-.2;hat.add(e);tor(.06,.013,gold,0,0,0,e);tor(.028,.01,gold,0,.085,0,e);cyl(.011,.011,.17,gold,0,-.005,0,e,8);box(.09,.018,.02,gold,0,.042,0,e,.006);tor(.055,.013,gold,0,-.035,.004,e,PI).rotation.z=PI;for(const s of[-1,1])for(let i=0;i<4;i++)ball(.026,gold,s*(.09+i*.024),-.05+i*.035,-.005,e,[.7,1.3,.4],8)}
 if(hk==='ears'){tor(.52,.026,mat(0x2b2b33),0,-.4,0,hat,PI);for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.32,.03,0);e.rotation.z=-s*.42;hat.add(e);cone(.17,.3,mat(hc,{roughness:.95}),0,.12,0,e,28).scale.z=.45;cone(.11,.2,mat(0xff9db0,{roughness:.9}),0,.09,.045,e,24).scale.z=.35}}
 if(hk==='star'){const s=new THREE.Group();s.position.set(.27,.13,.23);s.rotation.set(-.5,.45,-.25);hat.add(s);for(let i=0;i<5;i++){const a=i/5*PI*2+PI/2;taper([[0,0,0],[Math.cos(a)*.16,Math.sin(a)*.16,.015],[Math.cos(a)*.3,Math.sin(a)*.3,-.01]],[.085,.028],mat(hc),s,7,10,.6);for(let k=1;k<5;k++)ball(.014,mat(0xffd9b0),Math.cos(a)*k*.055,Math.sin(a)*k*.055,.052-k*.006,s,null,6)}ball(.09,mat(hc),0,0,0,s,[1,1,.6],14);for(const k of[-1,1])ball(.013,ink,k*.035,.01,.058,s,null,8)}
 if(hk==='diver'){const m=metal(hc,.3);add(new THREE.SphereGeometry(.76,44,30,0,PI*2,0,PI*.82),mat(0xcfefff,{transparent:true,opacity:.12,roughness:.05}),0,-.42,0,hat).renderOrder=3;lathe([[.56,-1.06],[.62,-1.02],[.64,-.94],[.6,-.9]],m,hat,44);for(let i=0;i<10;i++){const a=i/10*PI*2;ball(.03,metal(0xb8862f),Math.sin(a)*.62,-.97,Math.cos(a)*.62,hat,null,10)}const w=tor(.5,.05,m,0,-.42,.58,hat,PI*2,44);w.scale.y=.95;for(let i=0;i<8;i++){const a=i/8*PI*2;ball(.028,metal(0xb8862f),Math.cos(a)*.5,-.42+Math.sin(a)*.475,.63,hat,null,8)}for(const s of[-1,1]){tor(.17,.035,m,s*.73,-.4,0,hat).rotation.y=PI/2;cyl(.05,.06,.12,m,s*.74,-.4,0,hat).rotation.z=PI/2}cyl(.08,.1,.12,m,0,.37,0,hat);tor(.07,.022,m,0,.47,0,hat)}
 if(hk==='wizard'){const m=cloth(hc);lathe([[.8,-.03],[.82,0],[.5,.05],[.44,.09],[.36,.35],[.24,.62],[.16,.78]],m,hat,44);taper([[0,.7,0],[.04,.88,-.02],[.18,1.02,-.06],[.3,.98,-.05]],t=>.195*(1-t)+.02,m,hat,14,22);cyl(.42,.45,.1,mat(0xf0bd43),0,.12,0,hat,40);const b=box(.14,.13,.03,gold,0,.12,.44,hat,.015);box(.075,.07,.035,m,0,.12,.445,hat,.006);for(let i=0;i<8;i++){const a=i*1.9,y=.25+(i%4)*.13,r=.41-y*.36;const s=shape(starPts(.05,.021),.008,gold,Math.sin(a)*(r+.02),y,Math.cos(a)*(r+.02),hat,.003);s.rotation.set(-.4*Math.cos(a),a,0)}ball(.045,gold,.32,.96,-.05,hat,null,12)}
 if(hk==='crown'){const m=mat(hc,{metalness:.9,roughness:.2,side:2});add(new THREE.CylinderGeometry(.42,.39,.17,48,1,true),m,0,.1,0,hat);for(const y of[.02,.18])tor(.4+(y>.1?.02:-.005),.02,gold,0,y,0,hat).rotation.x=PI/2;ball(.36,mat(0xa8233a,{roughness:.95}),0,.14,0,hat,[1,.62,1],28);for(let i=0;i<8;i++){const a=i/8*PI*2,s=Math.sin(a),c=Math.cos(a);taper([[s*.42,.17,c*.42],[s*.45,.27,c*.45],[s*.44,.37,c*.44]],[.06,.012],gold,hat,5,8);ball(.036,gold,s*.44,.4,c*.44,hat,null,12);ball(.036,mat([0xe0364a,0x2f7be0,0x2fb46a][i%3],{roughness:.08,metalness:.1}),s*.415,.1,c*.415,hat,[1,1,1],14)}for(let i=0;i<4;i++){const a=i*PI/4;const q=[];for(let k=0;k<=6;k++){const t=(k/6-.5)*PI;q.push([Math.sin(a)*Math.sin(t)*.42,.19+Math.cos(t)*.27,Math.cos(a)*Math.sin(t)*.42])}taper(q,[.017,.017],gold,hat,18,6)}ball(.06,gold,0,.5,0,hat,null,14);box(.025,.11,.025,gold,0,.6,0,hat,.006);box(.08,.025,.025,gold,0,.61,0,hat,.006)}
 if(HATS.includes(hk))costumeHat(hk,hc,hat,cloth,hs);
 bake(hat);
 /* めがね */
 const G=item('glasses',L.glasses),gk=kind(G[0]),gl=slots.glasses=live(head,0,.02,robot?.52:.565);if(body==='frog')gl.position.set(0,.45,.36);
 const lens=o=>mat(0xd8f3ff,{transparent:true,opacity:o,roughness:.04,metalness:.1,depthWrite:false});
 if(FACES.includes(gk))faceGear(gk,G[4],gl);
 else if(gk!=='none'){const fr=mat(G[4],{roughness:.22,metalness:.25}),X=.205;
  for(const s of[-1,1]){const x=s*X;
   if(gk==='round'){tor(.15,.02,fr,x,0,0,gl);add(new THREE.CircleGeometry(.148,28),lens(.22),x,0,.002,gl)}
   if(gk==='square'){for(const k of[-1,1]){box(.32,.032,.035,fr,x,k*.115,0,gl,.012);box(.032,.25,.035,fr,x+k*.145,0,0,gl,.012)}add(new THREE.PlaneGeometry(.29,.22),lens(.22),x,0,.002,gl)}
   if(gk==='sun'){shape([[-.16,.1],[.16,.1],[.15,-.03],[.07,-.13],[-.07,-.13],[-.15,-.03]],.018,mat(0x15171d,{roughness:.06,metalness:.5}),x,0,-.01,gl,.012);box(.09,.014,.006,mat(0x8b93a5,{roughness:.1}),x-.04,.06,.026,gl,.003).rotation.z=.35}
   if(gk==='heart'){const h=shape([[0,-.15],[-.2,.0,-.16,.09],[-.09,.18,0,.07],[.09,.18,.16,.09],[.2,.0,0,-.15]],.02,mat(G[4],{transparent:true,opacity:.86,roughness:.08}),x,0,-.01,gl,.014)}
   if(gk==='goggle'){tor(.175,.045,fr,x,0,-.01,gl);add(new THREE.SphereGeometry(.17,24,14,0,PI*2,0,PI/2),lens(.3),x,0,0,gl,PI/2).scale.y=.35;tor(.178,.014,metal(0xd5dde4),x,0,.03,gl)}
   if(gk!=='goggle')taper([[s*.35,.05,0],[s*.5,.06,-.16],[s*.565,.03,-.5]],[.014,.016],fr,gl,8,6);
   else taper([[s*.36,0,0],[s*.52,.0,-.2],[s*.6,.02,-.56]],[.045,.05],mat(0x24303c),gl,8,8,1)}
  box(.1,.024,.03,fr,0,.03,0,gl,.01)}
 bake(gl);
 /* もちもの */
 const holding=(id,arm,slot,side)=>{const T2=item('item',id),ik=kind(T2[0]),ic=T2[4],hd=arm.userData.hand,it=slots[slot]=live(hd,0,-.07,.05);it.rotation.z=-.3*side;
 if(ik==='book'){const c=cloth(ic);box(.34,.46,.028,c,.06,.05,.075,it,.012);box(.34,.46,.028,c,.06,.05,-.045,it,.012);box(.31,.42,.1,white,.075,.05,.015,it,.006);cap(.062,.36,c,-.11,.05,.015,it).scale.x=.5;box(.2,.09,.01,gold,.07,.13,.094,it,.004);for(let i=0;i<6;i++)box(.005,.415,.012,mat(0xcfc6b4),.232,.05,-.03+i*.018,it,.001);taper([[.13,-.15,.02],[.14,-.24,.03],[.12,-.3,.03]],[.014,.014],mat(0xe5533f),it,6,5,.4)}
 if(ik==='balloon'){taper([[0,0,0],[.06,.5,.02],[.02,1.05,0],[.1,1.42,0]],[.006,.006],white,it,24,5);const b=ball(.32,mat(ic,{roughness:.12}),.1,1.8,0,it,[1,1.17,1],30);cone(.045,.06,mat(ic),.1,1.41,0,it,12);ball(.06,mat(0xffffff,{transparent:true,opacity:.65}),-.02,1.95,.2,it,[.8,1.5,.5],12)}
 if(ik==='lens'){cap(.035,.26,leather,0,-.02,.03,it);tor(.04,.014,gold,0,.14,.03,it).rotation.x=PI/2;tor(.2,.03,gold,0,.36,.03,it);const l=add(new THREE.SphereGeometry(.195,24,14),lens(.35),0,.36,.03,it);l.scale.z=.18;ball(.035,mat(0xffffff,{transparent:true,opacity:.8}),-.07,.44,.06,it,[1,1.5,.3],10)}
 if(ik==='net'){cap(.026,1,mat(0xb58a5a),0,.36,.03,it);for(let i=0;i<4;i++)tor(.031,.009,mat(0x3b82d6),0,-.02+i*.03,.03,it).rotation.x=PI/2;tor(.27,.024,metal(0xd5dde4),0,1.16,.03,it);for(let i=0;i<12;i++){const a=i/12*PI*2;taper([[Math.cos(a)*.265,1.16+Math.sin(a)*.265,.03],[Math.cos(a)*.21,1.13+Math.sin(a)*.21,-.17],[0,1.05,-.4]],[.007,.005],white,it,7,4)}for(const[r,z]of[[.24,-.07],[.19,-.17],[.11,-.29]])tor(r,.006,white,0,1.13-(z+.1)*.0,z,it,PI*2,20)}
 if(ik==='bucket'){const m=mat(ic,{roughness:.4});lathe([[0,-.3],[.15,-.3],[.2,-.02],[.215,-.02],[.215,.005],[.19,.005],[.145,-.28],[0,-.28]],m,it,30);tor(.205,.012,metal(0xd5dde4),0,-.02,0,it,PI).rotation.y=0;for(let i=0;i<7;i++){const f=new THREE.Group();f.position.set(Math.cos(i*2.2)*.09,-.02+(i%3)*.035,Math.sin(i*2.2)*.09);f.rotation.set(i,i*1.7,.6);it.add(f);ball(.045,metal(0xa9bfd1,.35),0,0,0,f,[2,.8,.5],10);cone(.035,.06,metal(0xa9bfd1,.35),-.1,0,0,f,4).rotation.z=-PI/2}fishDecal(it,white,0,-.14,.186)}
 if(ik==='plush'){const m=mat(ic,{roughness:1}),d=mat(mix(ic,0xffffff,.7),{roughness:1}),p=new THREE.Group();p.position.set(-.12,.02,.2);p.rotation.y=-.25;it.add(p);ball(.25,m,0,0,0,p,[1.3,1,.82],28);ball(.2,d,.03,-.07,.03,p,[1.25,.9,.85],24);for(const s of[-1,1])taper([[-.27,0,0],[-.4,s*.08,0],[-.5,s*.19,0]],[.05,.09],m,p,6,10,.5);taper([[-.1,.22,0],[0,.33,0],[.13,.22,0]],u=>.03+.05*Math.sin(u*PI),mat(mix(ic,0,.15),{roughness:1}),p,8,10,.5);for(const s of[-1,1]){ball(.042,ink,.2,.05,s*.155,p,[1,1.1,.6],12);ball(.013,white,.212,.066,s*.178,p,null,8);taper([[.0,-.03,s*.19],[-.08,-.08,s*.27],[-.15,-.13,s*.28]],[.04,.06],mat(mix(ic,0,.15),{roughness:1}),p,5,9,.6)}if(ic===0xff8a3c)for(const x of[-.14,.08]){const r=tor(.212-(x<0?.02:0),.034,mat(0xffffff,{roughness:1}),x,0,0,p);r.rotation.y=PI/2;r.scale.x=.86}}
 if(ik==='wand'){cap(.022,.62,mat(0xf6a5c4),0,.2,.03,it);for(let i=0;i<6;i++)tor(.027,.007,white,0,-.05+i*.09,.03,it).rotation.x=PI/2+.4;shape(starPts(.2,.095),.05,mat(ic,{emissive:0x8a6a10,roughness:.25}),0,.68,0,it,.025);ball(.05,mat(0x7ff0ff,{emissive:0x2a8fa0}),0,.68,.07,it,null,14);for(const s of[-1,1])taper([[0,.5,.03],[s*.13,.42,.04],[s*.16,.26,.05],[s*.2,.14,.04]],[.022,.01],mat(0xff8fb8),it,10,6,.4)}
 if(ik==='trident'){cap(.028,1.35,gold,0,.35,.03,it);for(let i=0;i<5;i++)tor(.034,.01,mat(0x2f7be0),0,-.06+i*.032,.03,it).rotation.x=PI/2;for(const s of[-1,0,1]){taper(s?[[0,1.02,.03],[s*.17,1.05,.03],[s*.19,1.2,.03],[s*.17,1.42,.03]]:[[0,1,.03],[0,1.25,.03],[0,1.52,.03]],[.034,.022],gold,it,10,8);cone(.05,.13,gold,s*.17,s?1.46:1.57,.03,it,4)}ball(.06,mat(0x3fd0c0,{emissive:0x126a60,roughness:.1}),0,1.04,.06,it,null,16)}
 if(ik==='trophy'){box(.24,.1,.24,mat(0x5b3823),0,-.12,.08,it,.015);box(.13,.05,.012,gold,0,-.12,.206,it,.004);lathe([[.0,-.07],[.1,-.07],[.05,-.02],[.028,.06],[.05,.12],[.15,.2],[.2,.42],[.21,.44],[.185,.44],[.13,.22],[0,.16]],gold,it,32).position.z=.08;for(const s of[-1,1])taper([[s*.19,.4,.08],[s*.31,.38,.08],[s*.28,.24,.08],[s*.13,.2,.08]],[.02,.016],gold,it,12,8);shape(starPts(.07,.03),.012,mat(0xfff3bd,{metalness:.7,roughness:.2}),0,.31,.255,it,.006)}
 if(HANDS.includes(ik))handThing(ik,ic,it,cloth);
 bake(it);return[it,ik]};
 const[it,ik]=holding(L.item,arms[1],'item',1),[it2,ik2]=holding(L.item2||'none',arms[0],'item2',-1);
 /* せなか */
 const B=item('back',L.back),bk=kind(B[0]),bc=B[4],ba=slots.back=live(g);let cape=null,wings=null;
 if(bk==='bag'){const c=cloth(bc),d=mat(mix(bc,0,.25),{roughness:.8});box(.56,.62,.27,c,0,1.1,-.44,ba,.12);box(.42,.26,.12,c,0,.97,-.6,ba,.05);taper([[-.27,1.32,-.5],[0,1.36,-.6],[.27,1.32,-.5]],[.02,.02],d,ba,12,6);box(.36,.015,.015,gold,0,1.08,-.655,ba,.004);box(.03,.07,.02,gold,.1,1.05,-.662,ba,.006);tor(.07,.02,d,0,1.45,-.42,ba,PI);for(const s of[-1,1]){taper([[s*.2,1.36,-.3],[s*.25,1.43,-.02],[s*.24,1.3,.26],[s*.29,1.05,.24],[s*.27,.88,-.2]],[.036,.03],d,ba,18,8,.8);box(.1,.2,.15,d,s*.31,.96,-.44,ba,.04)}const k=new THREE.Group();k.position.set(.17,.86,-.68);ba.add(k);ball(.05,mat(0xffffff),0,0,0,k,[1.3,.9,.6],10);cone(.035,.05,mat(0xffffff),-.08,0,0,k,4).rotation.z=-PI/2;taper([[0,.05,0],[-.03,.12,.03],[-.07,.17,.04]],[.006,.006],gold,k,5,5)}
 if(bk==='tank'){for(const s of[-1,1]){const m=mat(bc,{metalness:.35,roughness:.25});cap(.15,.52,m,s*.165,1.12,-.46,ba,22);for(const y of[.92,1.3])tor(.153,.018,ink,s*.165,y,-.46,ba).rotation.x=PI/2;cyl(.045,.055,.1,metal(0xb9c4ce),s*.165,1.55,-.46,ba);tor(.05,.014,mat(0xe5533f),s*.165,1.63,-.46,ba).rotation.x=PI/2}cap(.03,.3,metal(0xb9c4ce),0,1.57,-.46,ba).rotation.z=PI/2;taper([[0,1.58,-.46],[.32,1.6,-.25],[.34,1.42,.12],[.16,1.4,.28]],[.028,.028],ink,ba,18,8);for(const s of[-1,1])taper([[s*.2,1.38,-.3],[s*.26,1.44,-.02],[s*.24,1.28,.27],[s*.29,1.0,.24],[s*.26,.86,-.24]],[.03,.03],ink,ba,18,8,.8)}
 if(bk==='shell'){const m=mat(bc);const s=ball(.46,m,0,1.08,-.27,ba,[.92,1.02,.62],34);tor(.43,.05,mat(0xe6cf94),0,1.08,-.26,ba,PI*2,40).scale.set(.95,1.06,1);const hex=(x,y,r)=>{const z=-.27-.46*.62*Math.sqrt(Math.max(0,1-(x/.42)**2-(y/.47)**2));const h=cyl(r,r*1.05,.03,mat(mix(bc,0,.28)),x,1.08+y,z,ba,6);h.rotation.set(-PI/2+y*1.2,0,x*1.6);cyl(r*.7,r*.76,.04,mat(mix(bc,0xffffff,.18)),x,1.08+y,z-.006,ba,6).rotation.copy(h.rotation)};hex(0,0,.13);for(let i=0;i<6;i++){const a=i/6*PI*2+.52;hex(Math.cos(a)*.23,Math.sin(a)*.25,.105)}for(const s of[-1,1])taper([[s*.22,1.36,-.2],[s*.25,1.43,0],[s*.24,1.25,.27],[s*.28,.95,.22],[s*.27,.88,-.15]],[.026,.026],leather,ba,18,8,.8)}
 if(bk==='fin'){shape([[0,-.32],[-.42,-.12,-.5,.42],[-.2,.28,0,.34]],.07,mat(bc,{roughness:.4}),.035,1.14,-.27,ba,.03).rotation.y=-PI/2;for(let i=0;i<3;i++)taper([[-.045,.95+i*.1,-.36],[-.05,1.02+i*.1,-.45],[-.045,1.12+i*.1,-.5]],[.008,.004],mat(mix(bc,0,.3)),ba,5,5);for(const s of[-1,1])taper([[s*.22,1.36,-.22],[s*.25,1.43,0],[s*.24,1.25,.27],[s*.28,.95,.22],[s*.27,.88,-.2]],[.02,.02],ink,ba,18,8,.8)}
 if(bk==='cape'){const geo=new THREE.PlaneGeometry(1,1,22,12);cape=add(geo,mat(bc,{side:2,roughness:.85}),0,0,0,ba);cape.userData.live=true;cape.frustumCulled=false;const b=add(new THREE.TorusGeometry(.215,.055,10,30),mat(0xfff6e6,{roughness:1}),0,1.44,-.0,ba);b.rotation.x=PI/2-.1;for(const s of[-1,1])ball(.045,gold,s*.09,1.39,.225,ba,[1,1,.6],12);taper([[-.09,1.39,.235],[0,1.35,.27],[.09,1.39,.235]],[.011,.011],gold,ba,8,6);flap(cape,0)}
 if(bk==='wing'){wings=[-1,1].map(s=>{const w=live(ba,s*.1,1.22,-.3);for(let r=0;r<3;r++)for(let i=0;i<7-r;i++){const a=.95-i*.27+r*.1,l=(.8-r*.21)*(1-i*.055);taper([[0,0,-r*.012],[s*Math.cos(a)*l*.55,Math.sin(a)*l*.55+.07,-.05-r*.015],[s*Math.cos(a)*l,Math.sin(a)*l,-.08-r*.015]],u=>.022+.052*Math.sin(Math.min(1,u*.92+.12)*PI),mat(r==0?0xe3ebf5:r==1?0xf3f6fb:0xffffff,{roughness:.8}),w,8,8,.35)}taper([[0,0,0],[s*.26,.26,-.03],[s*.46,.44,-.06]],[.055,.03],white,w,8,9);return bake(w)})}
 bake(ba);
 /* ころころ体型: 体を低く横に丸くし、頭を大きくする。長いすそは床にもぐらないように縮める */
 const squash=(o,long)=>{o.scale.set(1.25,long?.553:.72,1.3);o.position.y=long?-.09:-.34};
 squash(out,ok==='wizard'||ok==='dress'||ok==='princess');squash(ba,bk==='cape');
 for(const l of legs){l.scale.set(1.25,.36,1.3);l.position.x*=1.25;l.position.y=.74*.36}
 for(const a of arms){a.scale.set(1.4,.56,1.45);a.position.x*=1.25;a.position.y=.625}
 it.scale.set(.74,1.8,.71);it2.scale.set(.74,1.8,.71);
 head.scale.set(1.34,1.26,1.3);head.position.y=1.3;
 g.userData={legs,arms,head,cape,wings,face:face[0],open,shut,slots,item:ik,item2:ik2,back:bk};
 return g}
function fishDecal(p,m,x,y,z){ball(.045,m,x+.01,y,z,p,[1.35,.9,.25],12);cone(.034,.05,m,x-.07,y,z,p,4).rotation.z=-PI/2}
/* マントのゆれ */
function flap(m,t,walk=0){const a=m.geometry.attributes.position;for(let i=0;i<=12;i++)for(let j=0;j<=22;j++){const v=i/12,u=(j/22-.5)*2,ang=u*(1.32+.12*v),r=.29+v*(.3+.1*walk)+.022*v*Math.cos(u*11+t*2)+.03*v*Math.sin(t*3+v*3+u*2)*(1+walk);a.setXYZ(i*23+j,Math.sin(ang)*r,1.42-v*1.14+.05*walk*v,-Math.cos(ang)*r*.92-.03*v)}a.needsUpdate=true;m.geometry.computeVertexNormals()}
/* 着がえたときの、よろこぶポーズ */
export const cheer=d=>{if(d?.userData?.arms)d.userData.cheer={at:null}};
export function animate(d,t,walk){const u=d.userData,holds=[u.item2!=='none',u.item!=='none'];
 u.legs.forEach((l,i)=>l.rotation.x=walk?Math.sin(t*10+i*PI)*.62:0);
 u.arms.forEach((a,i)=>{const up=holds[i]?-.55:0;a.rotation.x=up+(walk?-Math.sin(t*10+i*PI)*(up?.12:.5):Math.sin(t*2+i)*.05)});
 u.head.position.y=1.3+Math.sin(t*(walk?20:2.2))*.014;u.head.rotation.z=walk?Math.sin(t*10)*.03:Math.sin(t*1.1)*.025;
 if(u.face)u.face.material=(t%3.9<.13||(t%7.8>4.2&&t%7.8<4.32))?u.shut:u.open;
 if(u.cape)flap(u.cape,t,walk?1:0);
 u.wings?.forEach((w,i)=>w.rotation.y=(i?-1:1)*(.15+Math.sin(t*(walk?7:2.6))*.28));
 const c=u.cheer;if(c){c.at??=t;const q=t-c.at,on=q<1.7;u.arms.forEach((a,i)=>{const s=i?1:-1;a.rotation.z=on?s*(2.25+Math.sin(t*14)*.18):s*.3;if(on)a.rotation.x=0});d.position.y=on?Math.abs(Math.sin(q*7))*.28:0;if(!on)u.cheer=null}}
