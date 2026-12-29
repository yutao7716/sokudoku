/* 音・きらきら・お知らせ・小さな絵 */
import {THREE,V3} from './kit.js';
import {S} from './state.js';
export const $=s=>document.querySelector(s);
export const calm=matchMedia('(prefers-reduced-motion:reduce)');
let ac;
const note=(f,t,d,type='sine',v=.12)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.05)};
const SND={tap:t=>note(880,t,.09,'sine',.07),open:t=>{note(520,t,.1);note(780,t+.06,.14)},coin:t=>{note(988,t,.08,'square',.04);note(1319,t+.08,.25,'square',.04)},ok:t=>[523,659,784].forEach((f,i)=>note(f,t+i*.09,.25,'triangle')),ng:t=>note(196,t,.25,'triangle',.09),get:t=>[523,659,784,1047,1319].forEach((f,i)=>note(f,t+i*.1,.35,'triangle',.13)),dive:t=>[600,480,380,300].forEach((f,i)=>note(f,t+i*.1,.3)),put:t=>note(320,t,.12,'triangle',.12)};
export function snd(k){if(!S.set.snd)return;try{ac||=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();SND[k]?.(ac.currentTime+.01)}catch(e){}}
const STAR='<svg viewBox="0 0 24 24"><path d="M12 1l3 8 8 .5-6.300 5 2.300 8-7-4.600-7 4.600 2.300-8-6.300-5 8-.5z" fill="#ffe27a"/></svg>';
export function sparkle(x,y,n=6){if(calm.matches)return;const f=$('#fx');const r=document.createElement('div');r.className='ring';r.style.cssText=`left:${x}px;top:${y}px`;f.append(r);setTimeout(()=>r.remove(),520);
 for(let i=0;i<n;i++){const e=document.createElement('div'),a=i/n*6.28+Math.random();e.className='sp';e.innerHTML=STAR;e.style.cssText=`left:${x}px;top:${y}px;--x:${Math.cos(a)*42}px;--y:${Math.sin(a)*42}px`;f.append(e);setTimeout(()=>e.remove(),620)}}
export function confetti(){if(calm.matches)return;for(let i=0;i<46;i++){const e=document.createElement('div');e.className='cf';e.style.cssText=`left:${Math.random()*100}%;background:${['#ff7a3d','#ffd23f','#59c9d6','#ff8fb0','#6cc46a'][i%5]};animation-delay:${Math.random()*.7}s;border-radius:${i%3?2:9}px`;$('#fx').append(e);setTimeout(()=>e.remove(),3500)}}
let tt;export function toast(html,ms=2600){const t=$('#toast');t.innerHTML=html;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)}

/* 小さな絵: 本体と同じ描画機能で1枚ずつかいて、画像にして取っておく */
const done=new Map,make={},queue=new Set;let R,sc,cam;
export const thumbKind=(k,f)=>make[k]=f;
export const pic=(kind,id='',alt='')=>{const k=kind+'|'+id;return`<img data-th="${k}" alt="${alt}"${done.has(k)?` src="${done.get(k)}"`:''}>`};
export const forget=k=>{for(const q of[...done.keys()])if(q.startsWith(k))done.delete(q)};
export function initThumbs(r,env){R=r;sc=new THREE.Scene();sc.environment=env;sc.add(new THREE.HemisphereLight(0xf4fbff,0x9a8f96,1.3));const l=new THREE.DirectionalLight(0xfff0d8,1.7);l.position.set(3,5,7);sc.add(l);cam=new THREE.PerspectiveCamera(26,4/3,.05,400)}
const W=200,H=150,cv=document.createElement('canvas');cv.width=W*1.5;cv.height=H*1.5;const cx=cv.getContext('2d');
function render(k){const i=k.indexOf('|'),o=make[k.slice(0,i)]?.(k.slice(i+1));if(!o){done.set(k,'');return}
 const p=new THREE.Group();p.add(o.g);p.rotation.set(o.rx??.12,o.ry??-.35,0);sc.add(p);p.updateMatrixWorld(true);
 const b=new THREE.Box3(),q=new THREE.Box3();(o.fit||[o.g]).forEach(f=>f.traverseVisible(m=>{if(m.isMesh&&!m.userData.nofit){q.setFromObject(m,!!m.isSkinnedMesh);b.union(q)}}));
 const s=b.getSize(V3()),c=b.getCenter(V3()),d=Math.max(s.y,s.x*.75)/2/Math.tan(.227)*(o.zoom||1.12)+s.z/2;cam.position.set(c.x,c.y,c.z+d);cam.lookAt(c);
 const pr=R.getPixelRatio(),sh=R.shadowMap.enabled;R.setViewport(0,0,W,H);R.setScissor(0,0,W,H);R.setScissorTest(true);R.setClearColor(0,0);R.shadowMap.autoUpdate=false;R.render(sc,cam);R.shadowMap.autoUpdate=true;
 cx.clearRect(0,0,cv.width,cv.height);const C=R.domElement;cx.drawImage(C,0,C.height-H*pr,W*pr,H*pr,0,0,cv.width,cv.height);done.set(k,cv.toDataURL());
 R.setScissorTest(false);R.setViewport(0,0,innerWidth,innerHeight);sc.remove(p);o.free?.()}
/* 画面に出ている絵だけを、少しずつかく */
export function thumbs(max=2){let n=0;for(const e of document.querySelectorAll('img[data-th]:not([src])')){const k=e.dataset.th;if(!done.has(k)){if(n>=max)continue;const r=e.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+300)continue;try{render(k)}catch(x){console.error('thumb',k,x);done.set(k,'')}n++}const u=done.get(k);if(u)e.src=u;else e.setAttribute('src','data:,')}return n}
