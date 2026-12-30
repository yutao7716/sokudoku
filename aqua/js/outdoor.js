/* 水族館の外で遊ぶ: 歩く、イルカショー、ふれあい、ペンギン、売店、宝箱、工事 */
import {THREE,V3,ball,mat,cone} from './kit.js';
import {buildYard,yardModel,yardPush,FAC,YDECO,YALL,SPOTS,YW,YD} from './yard.js';
import {makeDirector,animate,cheer} from './director.js';
import {makeGuest,moveGuest} from './visitors.js';
import {makeSeason,season,daytime} from './season.js';
import {spread,freeSpot} from './layout.js';
import {CAT,SETS,SET_SEASON,PART_SEASON} from './data.js';
import {S,dkey,save,rank,owned,gain} from './state.js';
import * as RU from './rules.js';
import {thumbKind} from './fx.js';
const PI=Math.PI,SKY={morning:0xbfe6f7,day:0x9fd8ff,evening:0xf4a868,night:0x0e1c40};
export const TIDE=[['hitode','ヒトデ',0xff7b4a,'うでの先に目があって、明るさを感じます。うでが切れても、また生えてくる種類がいます。'],['namako','ナマコ',0x7a4a3a,'あぶないときに内ぞうを出して身を守る種類がいます。出した内ぞうは、また作られます。'],['uni','ウニ',0x4a3a6a,'とげの間にある、細いくだのような足で歩きます。口は体の下側にあります。'],['yadokari','ヤドカリ',0xd9774a,'体が大きくなると、大きい貝がらを見つけて引っこします。'],['kani','カニ',0xe0364a,'足の関節の曲がり方から、多くのカニは横に歩くのが得意です。'],['iso','イソギンチャク',0xff8fb8,'しょく手に毒のはりがあります。クマノミは、その中でくらせます。'],['ame','アメフラシ',0x8a63d2,'おどろくと、むらさき色の液を出します。貝のなかまです。']];
const LETTERS=[['ウミガメ','砂はまで生まれて、広い海を旅しています。いつか会いに来てね。'],['クジラ','ぼくの歌は、遠くの仲間までとどくことがあるんだ。'],['タコ','心ぞうが3つあるんだよ。かくれんぼも、とくいです。'],['タツノオトシゴ','ぼくたちは、お父さんがおなかで赤ちゃんを育てます。'],['ラッコ','ねむるときは、海そうを体にまいて流されないようにするよ。'],['クラゲ','体のほとんどは水でできています。ゆっくり泳ぐのがすき。']];
const TRICK={jump:'大ジャンプ',ring:'わくくぐり',ball:'ボールタッチ'},NEED={jump:0,ring:2,ball:5};
export const yardThumbs=drop=>thumbKind('yard',id=>{const g=yardModel(id,{name:'すいぞくかん'});return{g,rx:.3,ry:-.35,free:()=>drop(g)}});

export function makeOutdoor(C){const{mkScene,cam,cam2,wide,land,R,bub,unbub,pin,card,close,busy,say,snd,confetti,draw,go,A,pic,coin,walk,turnTo,drop,I}=C;
 const scene=mkScene(0x9fd8ff),weather=makeSeason(scene);let yard=null,me=null,guests=[],key='',show=null,parade=null,foods=[];
 const k2=()=>season()+'|'+S.yard.have.join()+'|'+S.set.hall;
 function build(){if(yard){scene.remove(yard.g);yard.free()}yard=buildYard(S,season());scene.add(yard.g);key=k2()}
 const has=id=>S.yard.have.includes(id),done=k=>S.yard[k]===dkey(),practiced=()=>S.today.sec>0;
 function enter(kinds){if(!yard||key!==k2())build();if(!me){me=makeDirector(S.look);me.position.set(0,0,3.2);scene.add(me)}
  guests.forEach(v=>drop(v.g));const L=(kinds.length?kinds:['boy','girl']).slice(0,7);guests=L.map((k,i)=>{const g=makeGuest(k,i);g.position.set((i%2?1:-1)*(2.6+i*.3),0,7+i*2.2);scene.add(g);return{g,k,to:null,wait:i*.7}});show=parade=null}
 /* 着がえや持ち物が変わったら、作り直す */
 function leave(){if(me){scene.remove(me);drop(me);me=null}guests.forEach(v=>drop(v.g));guests=[];endShow();parade=null;foods.forEach(f=>drop(f));foods=[]}
 const clamp=THREE.MathUtils.clamp,point=p=>yardPush(S.yard.have,V3(p.x,0,p.z));
 function hud(){if(show)return`<div class="ttl txt">${I.look}<span>イルカショー　${Math.min(5,show.n+1)}/5　ぴったり ${show.hit}回</span></div><button class="back" data-a="ystop">${I.back}おわる</button><button class="btn big" data-a="ynow" style="position:absolute;left:50%;bottom:26px;transform:translateX(-50%);min-width:220px;font-size:30px;padding:22px">いま！</button>`;
  return`<div class="ttl txt">${I.look}<span>${S.set.hall}の外</span></div><div class="money"><div class="pill">${coin(S.coins)}</div></div><button class="back" data-a="home">${I.back}中へ</button><div id="right"><button class="rd txt" data-a="ybuild"><span>${I.shop}</span><em>外の工事</em></button><button class="rd txt" data-a="yphoto"><span>${I.look}</span><em>写真</em></button></div>`}
 /* 場所の名札。おすと、その場所で遊べる */
 function labels(){const L=[['door','館の中へ',true],['pool',has('pool')?'イルカショー':'予定地',true],['penguin',has('penguin')?'ペンギン':'予定地',true],['touch',has('touch')?'ふれあい':'予定地',true],['stall',has('stall')?(practiced()&&!done('stall')?'売り上げを受けとる':'売店'):'予定地',true],['pier',practiced()&&!done('letter')?'手紙びんがとどいたよ':'たんけん船',true],['box',RU.DAY_MIN*60<=S.today.sec&&!done('box')?'宝箱があくよ！':'宝箱',true],['photo','きねん写真',has('photo')]];
  for(const[id,t,on]of L){const nm=t==='予定地'?FAC.find(f=>f[0]===id)[1]+'（予定地）':t;if(!on||show||busy()){const e=C.B.get('y_'+id);if(e)e.style.visibility='hidden';continue}
   bub('y_'+id,nm,'sm','ygo:'+id);const e=C.B.get('y_'+id),[x,z,,h]=SPOTS[id];e.style.pointerEvents='auto';const q=V3(x,h,z).project(cam);if(Math.abs(q.x)>1.05){e.style.visibility='hidden';continue}pin(e,V3(x,h,z))}}
 function frame(dt,T){weather.update(T,YW,YD);scene.background.set(SKY[daytime()]);if(key!==k2())build();
  const p=me.position,x0=p.x,z0=p.z,mv=!show&&!busy()&&walk(p,5.6,dt,()=>yardPush(S.yard.have,p));
  if(Math.hypot(p.x-x0,p.z-z0)>1e-4)turnTo(me,Math.atan2(p.x-x0,p.z-z0),dt*12);else turnTo(me,show?PI:0,dt*3);animate(me,T,mv);
  guests.forEach((v,i)=>{const g=v.g.position;let w=false;if(show){const a=PI*1.18+i/Math.max(1,guests.length-1)*PI*.64,[px,pz]=SPOTS.pool;g.set(px+Math.cos(a)*6.1,.55,pz+Math.sin(a)*6.1);v.g.rotation.y=Math.atan2(px-g.x,pz-g.z);moveGuest(v.g,T+i,false);if(show.cheer>0)g.y+=Math.abs(Math.sin(T*9+i))*.3;return}
    g.y=0;if(v.to){const d=Math.hypot(v.to.x-g.x,v.to.z-g.z),s=1.6*dt,ox=g.x,oz=g.z;if(d<s)v.to=null;else{g.x+=(v.to.x-g.x)/d*s;g.z+=(v.to.z-g.z)/d*s;yardPush(S.yard.have,g);w=true;if(Math.hypot(g.x-ox,g.z-oz)<s*.3)v.to=null;else turnTo(v.g,Math.atan2(g.x-ox,g.z-oz),dt*7)}}else if((v.wait-=dt)<0){v.to=freeSpot(()=>point({x:(Math.random()-.5)*24,z:3+Math.random()*19}),[p,...guests.filter(o=>o!==v).map(o=>o.to||o.g.position)],1.8);v.wait=3+Math.random()*5}moveGuest(v.g,T+i*1.3,w)});
  if(!show){const P=guests.map(v=>v.g.position);spread(P,[p],1.35,Math.min(1,dt*9));P.forEach(q=>yardPush(S.yard.have,q))}
  yard.update(T,dt);
  if(parade)paradeFrame(dt,T);if(show)showFrame(dt,T);
  const a=innerWidth/innerHeight,far=a>1?1:clamp(1.25/a*.72,1,1.7);
  if(show){const[px,pz]=SPOTS.pool,d=Math.max(14,wide(11));cam2(V3(px,6.5,pz+1+d),V3(px,2.2,pz),dt,3)}
  else if(parade){cam2(V3(9,10*far,8+15*far),V3(9,.8,10),dt,2)}
  else{const x=clamp(p.x,-YW/2+9,YW/2-9),z=clamp(p.z,5,YD-3);cam2(V3(x,9.5*far,z+14*far),V3(x,1.2,z-3.5),dt)}
  scene.sun.position.set(p.x+6,15,p.z+9);scene.sun.target.position.set(p.x,0,p.z-2);if(show){scene.sun.position.set(-6,15,18);scene.sun.target.position.set(-12,0,8)}
  labels();R.render(scene,cam)}

 /* ===== イルカショー ===== */
 const tricks=()=>Object.keys(TRICK).filter(k=>S.yard.shows>=NEED[k]);
 function startShow(){close();C.stop();show={n:0,t:-1.4,hit:0,tapped:false,cheer:0,trick:'jump'};yard.setShow(true);me.position.set(SPOTS.pool[0]+6,0,SPOTS.pool[1]+5.2);snd('dive');say('ジャンプのてっぺんで「いま！」をおそう',2600);draw()}
 function endShow(){if(!show)return;show=null;yard?.setShow(false)}
 const DUR=2.4;
 function showFrame(dt){const s=show,L=tricks();s.t+=dt;s.cheer-=dt;if(s.t<0){yard.dol.g.position.set(SPOTS.pool[0]-3.6,.4,SPOTS.pool[1]+1);return}
  s.trick=L[s.n%L.length];const u=s.t/DUR;if(u<1){if(!s.up){s.up=true;const[px,pz]=SPOTS.pool;yard.splash(px-3.4,1.3,pz+1,16);toastName(s.trick)}yard.jump(u,s.trick)}
  else{const[px,pz]=SPOTS.pool;if(s.up){s.up=false;yard.splash(px+3.4,1.3,pz+1,18);snd('put')}yard.dol.g.position.set(px+3.6-7.2*Math.min(1,(s.t-DUR)/1.4),.2,pz-1.5);yard.dol.turn.rotation.y=-PI/2;yard.dol.g.rotation.z=0;yard.setShow(true);
   if(s.t>DUR+1.5){s.n++;s.t=0;s.tapped=false;if(s.n>=5)result()}}}
 const toastName=k=>say(TRICK[k]+'！',900);
 function now_(){const s=show;if(!s||s.tapped||!s.up)return;s.tapped=true;const u=s.t/DUR;if(u>.34&&u<.66){s.hit++;s.cheer=1.4;snd('get');say('ぴったり！',900);cheer(me)}else{snd('ng');say(u<.34?'ちょっと早い！':'ちょっとおそい！',900)}draw()}
 function result(){const s=show,first=!done('show'),before=tricks().length;let got=0;if(first){S.yard.show=dkey();S.yard.shows++;got=50+s.hit*30;S.coins+=got;S.guests=(S.guests||0)+s.hit*4;save()}const nw=tricks().length>before?tricks().at(-1):null;endShow();confetti();snd('coin');draw();
  card(`<h2>ショー大せいこう！</h2><p>ぴったりは <b>${s.hit}回</b>でした。</p>${first?`<p>${got}コインと、お客さん ${s.hit*4}人ぶんの人気をもらいました。</p>`:'<p class="note">今日のごほうびは、もう受けとりました。何回でも見られます。</p>'}${nw?`<p><b>新しい技「${TRICK[nw]}」をおぼえました！</b></p>`:''}<div class="acts"><button class="btn" data-a="close">やったね</button></div>`)}
 function poolCard(){const L=tricks(),next=Object.keys(TRICK).find(k=>!L.includes(k));card(`<h2>イルカプール</h2><p>いまの技：${L.map(k=>TRICK[k]).join('、')}</p>${next?`<p class="note">あと ${NEED[next]-S.yard.shows}日ショーをすると「${TRICK[next]}」をおぼえます。</p>`:''}${practiced()?'':'<p>ショーは、今日の練習をすると開けます。</p>'}<div class="acts"><button class="btn w" data-a="close">とじる</button>${practiced()?'<button class="btn" data-a="yshow">ショーを始める</button>':'<button class="btn" data-a="course">練習する</button>'}</div>`)}

 /* ===== ふれあいプール ===== */
 function touchCard(){const n=S.yard.tide.length;card(`<h2>ふれあいプール　${n} / ${TIDE.length}</h2><p>そっとさわってみよう。はじめての生き物は 20コイン。</p><div class="grid">${TIDE.map(([k,nm,c])=>`<button class="it" data-a="ytide" data-v="${k}"><span style="display:block;width:54px;height:54px;margin:8px auto;border-radius:50%;background:#${c.toString(16).padStart(6,'0')}"></span><div class="nm">${S.yard.tide.includes(k)?nm:'？？？'}</div></button>`).join('')}</div><div class="acts"><button class="btn w" data-a="close">とじる</button></div>`,{wide:1})}
 function tide(k){const x=TIDE.find(t=>t[0]===k),nw=!S.yard.tide.includes(k);if(nw){S.yard.tide.push(k);S.coins+=20;save();confetti()}snd(nw?'get':'ok');close();draw();card(`<h2>${x[1]}${nw?'<small>　はじめて！</small>':''}</h2><p class="txtb">${x[3]}</p><p class="note">生き物は、水の中でそっとさわって、もとの場所にもどします。</p><div class="acts"><button class="btn w" data-a="close">とじる</button><button class="btn" data-a="ytouch">ほかもさわる</button></div>`)}

 /* ===== ペンギン ===== */
 function penCard(){card(`<h2>ペンギン広場</h2><p>${done('feed')?'今日はおなかいっぱい。パレードは何回でも見られます。':'えさをあげると、よろこびます（1日1回 30コイン）。'}</p><div class="acts"><button class="btn w" data-a="close">とじる</button><button class="btn b" data-a="yfeed">えさをあげる</button><button class="btn" data-a="yparade">お散歩パレード</button></div>`)}
 function feed(){close();C.stop();const[x,z]=SPOTS.penguin;for(let i=0;i<10;i++){const f=ball(.13,mat(0x5a9fd0),x+(Math.random()-.5)*4,3+i*.4,z+(Math.random()-.5)*3,scene,[2,.8,.6],10);foods.push(f)}me.position.set(x-4.6,0,z+1);snd('put');
  if(!done('feed')){S.yard.feed=dkey();S.coins+=30;save();say('ペンギンがよろこんでいます！ 30コイン',2200)}else say('ペンギンがよろこんでいます！',1800);draw()}
 function startParade(){close();C.stop();parade={t:0};snd('get');say('ペンギンのお散歩だよ！',2000)}
 /* 広場から通路を通って、入口の前を歩いて帰る */
 const WAY=[[12.5,11.8],[12,18],[6,18.6],[2,16.5],[2,11],[7,9],[8.2,12],[12.5,12]].map(([x,z])=>V3(x,0,z));
 function paradeFrame(dt,T){parade.t+=dt*1.7;const len=WAY.slice(1).map((p,i)=>p.distanceTo(WAY[i])),total=len.reduce((a,b)=>a+b,0);
  yard.pens.forEach((g,i)=>{let d=parade.t-i*1.25;if(d<0)return;d=Math.min(total,d);let k=0;while(k<len.length-1&&d>len[k]){d-=len[k];k++}const a=WAY[k],b=WAY[k+1],q=d/len[k];g.position.lerpVectors(a,b,Math.min(1,q));g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);g.userData.waddle(T+i,true)});
  if(parade.t-yard.pens.length*1.25>total){parade=null}}
 const eat=dt=>{foods.forEach(f=>{f.position.y-=dt*(f.position.y>.6?3:.25);f.scale.multiplyScalar(f.position.y>.6?1:1-dt*.8)});foods=foods.filter(f=>{if(f.position.y>.3)return true;drop(f);return false})};

 /* ===== 売店と宝箱 ===== */
 function stall(){if(!practiced())return card(`<h2>売店</h2><p>今日の練習をすると、売り上げがもらえます。</p><div class="acts"><button class="btn w" data-a="close">とじる</button><button class="btn" data-a="course">練習する</button></div>`);
  if(done('stall'))return card(`<h2>売店</h2><p>今日の売り上げは、もう受けとりました。また明日。</p><div class="acts"><button class="btn w" data-a="close">とじる</button></div>`);
  const n=40+S.yard.have.length*10+Math.min(100,Math.floor((S.guests||0)/50));S.yard.stall=dkey();S.coins+=n;save();snd('coin');confetti();draw();card(`<h2>売り上げ ${n}コイン！</h2><p>アイスとぬいぐるみが売れました。</p><p class="note">外のかざりや、お客さんがふえると、売り上げもふえます。</p><div class="acts"><button class="btn" data-a="close">やったね</button></div>`)}
 function box(){if(S.today.sec<RU.DAY_MIN*60)return card(`<h2>宝箱</h2><p>練習を${RU.DAY_MIN}分した日に、1回だけ あけられます。</p><div class="acts"><button class="btn w" data-a="close">とじる</button><button class="btn" data-a="course">練習する</button></div>`);
  if(done('box'))return card(`<h2>宝箱</h2><p>今日は、もうあけました。また明日。</p><div class="acts"><button class="btn w" data-a="close">とじる</button></div>`);
  S.yard.box=dkey();const r=rank().rank,sets=SETS.filter(x=>x[3]<=r&&(!SET_SEASON[x[0]]||SET_SEASON[x[0]]===season())&&!Object.entries(x[4]).every(([c,id])=>owned(c,id))),items=['outfit','hat','glasses','item','back'].flatMap(c=>CAT[c][1].filter(x=>x[2]>0&&x[3]<=r+2&&!owned(c,x[0])&&(!PART_SEASON[c+'/'+x[0]]||PART_SEASON[c+'/'+x[0]]===season())).map(x=>[c,x])),one=a=>a[Math.floor(Math.random()*a.length)];let h,pi='';
  if(sets.length&&(!items.length||Math.random()<.3)){const x=one(sets);for(const[c,id]of Object.entries(x[4]))if(!owned(c,id))gain(c,id);h=`仮装セット「${x[1]}」が出ました！`;pi=pic('set',x[0])}else if(items.length){const[c,x]=one(items);gain(c,x[0]);h=`「${x[1]}」が出ました！`;pi=pic('cat',c+'/'+x[0])}else{S.coins+=200;h='200コインが出ました！'}
  save();snd('get');confetti();draw();card(`<h2>宝箱があいた！</h2>${pi?`<div class="pic" style="max-width:220px;margin:0 auto">${pi}</div>`:''}<p><b>${h}</b></p><p class="note">服や持ち物は、館長室の「きせかえ」で身につけられます。</p><div class="acts"><button class="btn" data-a="close">うれしい</button></div>`)}

 /* ===== 桟橋の手紙びん: 練習した日に1通 ===== */
 function letter(){const x=LETTERS[S.yard.letters%LETTERS.length];S.yard.letter=dkey();S.yard.letters++;S.coins+=30;save();snd('get');confetti();draw();card(`<h2>手紙びんがとどいたよ</h2><div class="sec">${x[0]}より</div><p class="txtb">「${x[1]}」</p><p>びんの中に 30コインも入っていました。</p><div class="acts"><button class="btn w" data-a="close">とじる</button><button class="btn b" data-a="ydive">たんけんに行く</button></div>`)}

 /* ===== 外の工事 ===== */
 function buildCard(){const li=L=>`<div class="grid">${L.map(([id,n,price,r,desc])=>{const own=has(id),lock=!own&&rank().rank<r;return`<div class="it${own?' use':''}${lock?' lock':''}">${own?'<span class="own">あります</span>':''}${lock?`<span class="lk">ランク${r}</span>`:''}<div class="pic">${pic('yard',id)}</div><div class="nm">${n}${desc?`<small>${desc}</small>`:''}</div>${own?'':`<div class="pr">${coin(price)}</div><div class="two"><button class="p" data-a="ybuy" data-v="${id}"${lock||S.coins<price?' disabled':''}>建てる</button></div>`}</div>`}).join('')}</div>`;
  card(`<h2>外の工事</h2><p>もっているコイン：<b>${S.coins}</b></p><div class="sec">しせつ</div>${li(FAC)}<div class="sec">エントランスのかざり</div><p class="note">ふえるほど、お客さんもふえます。</p>${li(YDECO)}<div class="acts"><button class="btn w" data-a="close">とじる</button></div>`,{wide:1})}
 function ask(id){const x=YALL.find(v=>v[0]===id);if(has(id))return;card(`<h2>${x[1]}を建てますか？</h2><div class="pic" style="max-width:260px;margin:0 auto">${pic('yard',id)}</div><p><b>${x[2]}コイン</b>（のこり ${Math.max(0,S.coins-x[2])}コイン）</p>${x[4]?`<p>${x[4]}</p>`:''}${rank().rank<x[3]?`<p class="note">ランク${x[3]}になると建てられます。</p>`:S.coins<x[2]?'<p class="note">コインがたりません。</p>':''}<div class="acts"><button class="btn w" data-a="close">やめる</button>${rank().rank>=x[3]&&S.coins>=x[2]?`<button class="btn" data-a="ydo" data-v="${id}">建てる</button>`:''}</div>`)}
 function doBuild(id){const x=YALL.find(v=>v[0]===id);if(has(id)||S.coins<x[2]||rank().rank<x[3])return;S.coins-=x[2];S.yard.have.push(id);S.guests=(S.guests||0)+20;save();close();build();yardPush(S.yard.have,me.position);confetti();snd('get');draw();say(x[1]+'ができました！ お客さんが 20人ふえたよ',2600)}

 function photo(){close();C.stop();const[x,z]=has('photo')?SPOTS.photo:[me.position.x,me.position.z];me.position.set(x,0,z);me.rotation.y=0;cheer(me);setTimeout(()=>{if(!me)return;const c=cam.clone();c.position.set(x,3.4,z+9);c.lookAt(x,1.8,z);R.render(scene,c);C.shot(R.domElement)},500)}
 const go_={door:()=>go('home'),pier:()=>practiced()&&!done('letter')?letter():A.divecard(),box,photo,pool:()=>has('pool')?poolCard():ask('pool'),penguin:()=>has('penguin')?penCard():ask('penguin'),touch:()=>has('touch')?touchCard():ask('touch'),stall:()=>has('stall')?stall():ask('stall')};
 return{enter,leave,hud,point,scene,
  frame(dt,T){eat(dt);frame(dt,T)},
  tap(p){if(show||!p)return false;for(const[k,[x,z,r]]of Object.entries(SPOTS))if(Math.hypot(p.x-x,p.z-z)<r&&(k!=='photo'||has('photo'))){go_[k]();return true}return false},
  busyShow:()=>!!show,
  actions:{ygo:k=>go_[k](),ybuild:buildCard,ydive(){close();A.divecard()},ybuy:ask,ydo:doBuild,yphoto:photo,yshow:startShow,ynow:now_,ystop(){endShow();draw()},ytouch:touchCard,ytide:tide,yfeed:feed,yparade:startParade},
  debug:{get show(){return show},get me(){return me}}}}
