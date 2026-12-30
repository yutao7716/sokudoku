/* 水族館の中の置き場所。何をどこに置いてもよいが、重なりと、とびらの前だけはさける */
import {TANK} from './data.js';
export const AREA={1:[20,15],2:[27,18],3:[35,22],4:[46,27]};
export const DOORW={gate:6,sea:3.2,office:2.5};
/* かざりの大きさ [横, 奥行]。重なってよい物（ゆかの物、つるす物）は flat */
export const SIZE={plant:[1.1,1.1],bench:[2.3,1],sign:[2,.6],lamp:[.9,.9],rug:[3.5,3.5],shells:[2,.8],statue:[1.5,1.5],globe:[1.5,1.5],fountain:[2.8,2.8],arch:[4.4,.9],anchor:[1.8,1.6],skeleton:[9,2.6],tblue:[3,3],tsand:[3,3],tglass:[3,3],fence:[3,.4],wall:[3,.5],counter:[3.2,1.2],shop:[3.7,1.9]};
const FLAT=['rug','skeleton','tblue','tsand','tglass'];
export const isFlat=id=>FLAT.includes(id);
export const tankSize=t=>{if(t.shape==='round'){const r=[2.6,3.3,4.1,5][t.size-1]+.45;return[r,r]}const[,w,,d]=TANK[t.size];return[w+.4,d+.4]};
export const rect=(o,[w,d])=>o.r%2?[o.x-d/2,o.z-w/2,o.x+d/2,o.z+w/2]:[o.x-w/2,o.z-d/2,o.x+w/2,o.z+d/2];
const hit=(a,b,m=0)=>a[0]<b[2]+m&&a[2]>b[0]-m&&a[1]<b[3]+m&&a[3]>b[1]-m;
/* とびらの前は、歩いて通れるように空けておく */
export const doorRects=S=>Object.entries(S.doors).map(([k,x])=>[x-DOORW[k]/2+.3,0,x+DOORW[k]/2-.3,k==='gate'?3.4:2]);
export const sizeOf=(S,kind,o)=>kind==='tank'?tankSize(o):SIZE[o.id]||[1,1];
/* その場所に置けるか */
export function canPlace(S,kind,o,self=o,gap=.1){const[W,D]=AREA[S.hall],a=rect(o,sizeOf(S,kind,o));
 if(a[0]<-W/2+.3||a[2]>W/2-.3||a[1]<.35||a[3]>D-.2)return false;
 if(kind==='deco'&&isFlat(o.id))return true;
 if(doorRects(S).some(r=>hit(a,r)))return false;
 if(S.tanks.some(t=>t!==self&&t.x!=null&&hit(a,rect(t,tankSize(t)),gap)))return false;
 return!S.decos.some(d=>d!==self&&!isFlat(d.id)&&d.x!=null&&hit(a,rect(d,SIZE[d.id]||[1,1]),gap))}
export const canDoor=(S,k,x)=>{const W=AREA[S.hall][0];if(Math.abs(x)>W/2-DOORW[k]/2-.2)return false;if(Object.entries(S.doors).some(([j,v])=>j!==k&&Math.abs(v-x)<(DOORW[j]+DOORW[k])/2))return false;
 const T={...S,doors:{...S.doors,[k]:x}},r=doorRects(T);return![...S.tanks.map(t=>rect(t,tankSize(t))),...S.decos.filter(d=>!isFlat(d.id)).map(d=>rect(d,SIZE[d.id]||[1,1]))].some(a=>r.some(b=>hit(a,b)))};
/* 近くの空いている場所をさがす */
const COST={row:(x,z,r,W,D)=>r?1e4:z*3+Math.abs(x)*.6+(Math.abs(x)<6.4?24:0),
 ring:(x,z,r,W,D)=>{const l=x+W/2,q=W/2-x,b=z,m=Math.min(l,q,b);const want=m===b?0:m===l?1:3;return m*4+(r===want?0:1e4)+(Math.abs(x)<5?2e4:0)+Math.abs(z-D*.45)*.1},
 center:(x,z,r,W,D)=>r?1e4:(z<D*.42&&Math.abs(x)<4?3:0)+Math.hypot(x,(z-D*.62)*1.2)};
export function findSpot(S,kind,o,cost,gap=.1){const[W,D]=AREA[S.hall];let best=null,bc=1e9;for(const r of kind==='tank'?[0,1,3]:[o.r||0])for(let x=-W/2+.5;x<=W/2-.5;x+=.5)for(let z=.5;z<D;z+=.5){const c=cost(x,z,r,W,D);if(c<bc&&canPlace(S,kind,{...o,x,z,r},o,gap)){bc=c;best={x,z,r}}}return best}
/* おまかせ配置: row=ならべる ring=かべぞいにぐるっと center=まん中にあつめる */
export function arrange(S,kind='row'){const W=AREA[S.hall][0];S.doors={gate:0,sea:-W/2+2.4,office:W/2-2.2};const T=[...S.tanks],Q=[...S.decos];T.forEach(t=>t.x=null);Q.forEach(d=>d.x=null);const left=[];
 const put=(k,o,cost,gap)=>{const p=findSpot(S,k,o,cost,gap)||(gap>.1&&findSpot(S,k,o,cost,.1));if(p)Object.assign(o,p);return!!p};
 for(const t of[...T].sort((a,b)=>b.size-a.size))if(!put('tank',t,COST[kind],1.3)&&!put('tank',t,(x,z,r)=>r?50+z:z,.1))left.push(t);
 /* かざりは、手前や水そうのすき間へちらす */
 Q.forEach((d,i)=>{d.r=0;const tx=((i*.618)%1-.5)*(W-4);put('deco',d,(x,z,r,W,D)=>Math.abs(x-tx)+Math.abs(z-(i%2?D-1.6:D*.62))*1.5,.5)});S.decos=Q.filter(d=>d.x!=null);return left.length===0}
/* 歩く人を、置いてある物の外へおし出す */
/* 人どうしが重ならないように、はなす。動かせるのは list の中だけ。fixed は場所をゆずらない人 */
/* 斜め上から見るので、前後（z）は横（x）より広く空けないと重なって見える */
const DEPTH=.45;
export const apart=(a,b)=>Math.hypot(a.x-b.x,(a.z-b.z)*DEPTH);
export function spread(list,fixed=[],min=1.35,step=1){for(let i=0;i<list.length;i++){const a=list[i];for(const[j,b]of[...fixed,...list.slice(i+1)].entries()){const own=j<fixed.length;let dx=a.x-b.x,dz=(a.z-b.z)*DEPTH,d=Math.hypot(dx,dz);if(d>=min)continue;if(d<1e-3){dx=Math.cos(i*2.4+j);dz=Math.sin(i*2.4+j);d=1;}const q=(min-apart(a,b))*step/(own?1:2)/d;a.x+=dx*q;a.z+=dz*q/DEPTH;if(!own){b.x-=dx*q;b.z-=dz*q/DEPTH}}}}
/* 行き先は、ほかの人のいる所や行き先を避けて選ぶ */
export function freeSpot(make,taken,min=1.5,tries=12){let best=null,bd=-1;for(let i=0;i<tries;i++){const q=make(i),d=Math.min(99,...taken.map(t=>apart(t,q)));if(d>bd){best=q;bd=d}if(d>=min)break}return best}
export function pushOut(S,p,m=.45){const[W,D]=AREA[S.hall];p.x=Math.max(-W/2+.7,Math.min(W/2-.7,p.x));p.z=Math.max(.9,Math.min(D-.5,p.z));
 for(const a of[...S.tanks.map(t=>rect(t,tankSize(t))),...S.decos.filter(d=>!isFlat(d.id)&&d.id!=='arch').map(d=>rect(d,SIZE[d.id]||[1,1]))])if(p.x>a[0]-m&&p.x<a[2]+m&&p.z>a[1]-m&&p.z<a[3]+m){const e=[p.x-a[0]+m,a[2]+m-p.x,p.z-a[1]+m,a[3]+m-p.z],k=e.indexOf(Math.min(...e));if(k===0)p.x=a[0]-m;else if(k===1)p.x=a[2]+m;else if(k===2)p.z=a[1]-m;else p.z=a[3]+m}return p}
