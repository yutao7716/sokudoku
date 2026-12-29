/* 季節と時間で、水族館の明るさと舞うものが変わる */
import {THREE,add} from './kit.js';
import {S,now} from './state.js';
export const SEASONS={spring:['春',[0xffb7cf,0xffd3e2,0xff9dbc],90,.5],summer:['夏',[0xfff27a,0xd8ff8a],40,.12],autumn:['秋',[0xe8742c,0xd9a520,0xb8402a],60,.55],winter:['冬',[0xffffff,0xe8f4ff],130,.7]};
export const season=()=>{if(S.evSeason)return S.evSeason;const m=now().getMonth()+1;return m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter'};
export const daytime=()=>{const h=now().getHours();return h<5?'night':h<10?'morning':h<16?'day':h<19?'evening':'night'};
export const TIME={morning:['朝',0xfff6e4,1.2,0xffe2b8,0x2a4d70],day:['昼',0xf4fbff,1.15,0xffffff,0x16324c],evening:['夕方',0xffd9b0,1.0,0xff9a55,0x4a2f45],night:['夜',0x9fb6ff,.8,0x8aa4ff,0x070d1f]};
export function makeSeason(scene){const N=130,geo=new THREE.CircleGeometry(1,8),m=new THREE.MeshBasicMaterial({color:0xffffff,side:2,transparent:true,opacity:.92}),mesh=new THREE.InstancedMesh(geo,m,N);mesh.frustumCulled=false;mesh.castShadow=false;scene.add(mesh);
 const P=[...Array(N)].map(()=>[Math.random(),Math.random(),Math.random(),Math.random()*7]),o=new THREE.Object3D(),c=new THREE.Color;let key='',sn;
 return{update(T,W,D){const k=season()+daytime();if(k!==key){key=k;sn=season();const[,l,li,sun,bg]=TIME[daytime()];scene.hemi.color.set(l);scene.hemi.intensity=li;scene.sun.color.set(sun);scene.background.set(bg);const col=SEASONS[sn][1];for(let i=0;i<N;i++)mesh.setColorAt(i,c.set(col[i%col.length]));mesh.instanceColor.needsUpdate=true;mesh.count=SEASONS[sn][2]}
  const fall=SEASONS[sn][3],size={spring:.085,summer:.05,autumn:.12,winter:.055}[sn];for(let i=0;i<mesh.count;i++){const[a,b,d,p]=P[i];const y=sn==='summer'?1+b*4+Math.sin(T*.8+p)*.5:7-((b*7+T*fall*(.7+d*.6))%7);o.position.set((a-.5)*W+Math.sin(T*.7+p)*.5,y,d*D);o.rotation.set(T*fall+p,p,sn==='winter'?0:T*.8+p);const s=sn==='summer'?size*(.5+Math.max(0,Math.sin(T*2+p))):size;o.scale.set(s,sn==='autumn'?s*.65:s,s);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)}mesh.instanceMatrix.needsUpdate=true}}}
