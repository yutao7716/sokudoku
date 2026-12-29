/* タイムアタック: お題は2週間ごとに入れかわる。じぶんの新記録を出すと、その日もぐれる回数がふえる */
import {DIVES_MAX,divesDay} from './rules.js';
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
/* じゅんばんに押す: 全部のマスが1つの問題 */
const order=list=>()=>[{ask:`「${list[0]}」から じゅんに おそう`,cells:shuffle([...list]),seq:list}];
/* 1つだけちがう字 */
const PAIRS=[['ね','れ'],['わ','ね'],['ぬ','め'],['る','ろ'],['は','ほ'],['き','さ'],['シ','ツ'],['ソ','ン'],['ア','マ'],['ク','ワ'],['大','犬'],['木','本'],['日','目'],['人','入'],['白','自'],['右','石']];
const odd=()=>shuffle([...PAIRS]).slice(0,10).map(([a,b])=>{if(Math.random()<.5)[a,b]=[b,a];const c=Array(16).fill(a);c[Math.random()*16|0]=b;return{ask:'1つだけ ちがう字を おそう',cells:c,seq:[b]}});
/* 同じ言葉をさがす */
const WORDS=['さかな','さなぎ','かさな','なかま','まくら','くらげ','くじら','しらす','すいか','いかだ','かもめ','かめら','らくだ','だるま','まるた','たぬき','きつね','ねずみ','みかん','かんな','こあら','あらし','しまうま','しまもよう','ひまわり','ひまつぶし','いるか','いくら','たいこ','たこつぼ'];
const word=()=>shuffle([...WORDS]).slice(0,10).map(w=>({ask:`「${w}」を さがそう`,cells:shuffle([w,...shuffle(WORDS.filter(x=>x!==w)).slice(0,11)]),seq:[w]}));
const nums=(n,f=i=>i+1)=>Array.from({length:n},(_,i)=>f(i));
export const THEMES=[
 {id:'num',n:'数字あつめ 1〜25',col:5,make:order(nums(25))},
 {id:'kana',n:'あいうえお順',col:5,make:order([...'あいうえおかきくけこさしすせそたちつてとなにぬねの'])},
 {id:'odd',n:'ちがう字さがし',col:4,make:odd},
 {id:'back',n:'数字の逆もどり 25〜1',col:5,make:order(nums(25,i=>25-i))},
 {id:'word',n:'同じ言葉さがし',col:3,make:word},
 {id:'abc',n:'ABC順',col:5,make:order([...'ABCDEFGHIJKLMNOPQRSTUVWXY'])}];
/* 月曜はじまりで2週間ごと */
const DAY=864e5,START=Date.UTC(2026,11,28);
export function period(d){const t=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()),i=Math.floor((t-START)/(14*DAY)),L=THEMES.length;
 const end=new Date(START+(i+1)*14*DAY);return{theme:THEMES[((i%L)+L)%L],next:THEMES[(((i+1)%L)+L)%L],left:Math.round((end-t)/DAY)}}
const sec=v=>v.toFixed(2)+'秒';

export function openTA({S,save,now,snd,onClose}){
 const {theme,next,left}=period(now()),el=document.createElement('div');el.id='ta';document.body.append(el);
 let raf=0,steps=[],si=0,k=0,t0=0,pen=0;
 const best=()=>(S.ta||={})[theme.id];
 const quit=()=>{cancelAnimationFrame(raf);el.remove();onClose?.()};
 const home=()=>{cancelAnimationFrame(raf);el.innerHTML=`<div class="tabox"><h2>タイムアタック</h2><p class="tatheme">${theme.n}</p><p>お題は あと${left}日で「${next.n}」にかわるよ</p><p>じぶんの一番: <b>${best()?sec(best()):'まだ ないよ'}</b></p>
  <p class="tanote">新記録を出すと、今日 海にもぐれる回数が1回ふえるよ（1日${DIVES_MAX}回まで）。<br>はじめての記録は「一番」になるだけです。まちがえると1秒ふえます。</p><div class="acts"><button class="btn w" data-t="quit">もどる</button><button class="btn" data-t="go">スタート</button></div></div>`};
 const draw=()=>{const q=steps[si];el.innerHTML=`<div class="tabox play"><div class="tahead"><button class="btn w s" data-t="home">やめる</button><b id="tatime">0.00秒</b><span>${steps.length>1?`${si+1} / ${steps.length}`:`${k} / ${q.seq.length}`}</span></div><p class="taask">${q.ask}</p><div class="tagrid" style="grid-template-columns:repeat(${theme.col},1fr)">${q.cells.map(c=>`<button data-c="${c}">${c}</button>`).join('')}</div></div>`};
 const clock=()=>(performance.now()-t0)/1000+pen;
 const tick=()=>{const e=el.querySelector('#tatime');if(e)e.textContent=sec(clock());raf=requestAnimationFrame(tick)};
 const start=()=>{steps=theme.make();si=k=pen=0;draw();t0=performance.now();tick()};
 const finish=()=>{cancelAnimationFrame(raf);const v=Math.round(clock()*100)/100,old=best(),record=old!=null&&v<old;let plus=false;
  if(old==null||record)S.ta[theme.id]=v;
  if(record){const was=divesDay(S);S.today.bonus=(S.today.bonus||0)+1;plus=divesDay(S)>was}
  save();snd(record?'get':'ok');
  el.innerHTML=`<div class="tabox"><h2>${record?'新記録！':old==null?'はじめての記録！':'ゴール！'}</h2><p class="tatheme">${sec(v)}</p><p>${old==null?'次は この記録を こえてみよう':record?`前の一番 ${sec(old)} を こえたよ`:`一番は ${sec(old)}。あと ${sec(v-old)}`}</p>${record?`<p><b>${plus?`今日 海にもぐれる回数が1回ふえた！（${divesDay(S)}回まで）`:`今日は もう ${DIVES_MAX}回まで ふえているよ`}</b></p>`:''}<div class="acts"><button class="btn w" data-t="quit">水族館へ</button><button class="btn" data-t="go">もう一回</button></div></div>`};
 el.addEventListener('pointerdown',e=>{const c=e.target.closest('[data-c]');if(!c||c.classList.contains('ok'))return;e.preventDefault();const q=steps[si];
  if(c.dataset.c===String(q.seq[k])){c.classList.add('ok');snd('put');k++;if(k===q.seq.length){k=0;si++;if(si===steps.length)return finish();draw()}else if(steps.length===1)el.querySelector('.tahead span').textContent=`${k} / ${q.seq.length}`}
  else{pen+=1;c.classList.remove('ng');void c.offsetWidth;c.classList.add('ng')}});
 el.addEventListener('click',e=>{const a=e.target.closest('[data-t]')?.dataset.t;if(a==='quit')quit();else if(a==='go')start();else if(a==='home')home()});
 home()}
