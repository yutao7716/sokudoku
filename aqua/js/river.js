/* 川の中の景色。浅くて、石と水草と流木がある */
import {THREE,mat,add,live,taper,bake,rng} from './kit.js';
import {seaweed,rockGeo,caustic} from './hall.js';
export const RIVER_DEPTH=60;
export function makeRiver(scene){const r=rng(41),parts=[],sways=[],bed=-(RIVER_DEPTH+14)/4;
 const chunk=(x,y,z)=>{const g=live(null,x,y,z);scene.add(g);return g};
 const end=g=>{g.traverse(o=>{if(o.userData.sway)sways.push(o)});bake(g);g.traverse(o=>{o.castShadow=false})};
 /* 川ぞこの土 */
 {const g=chunk(0,bed-1.4,-4),geo=new THREE.PlaneGeometry(116,26,70,14),a=geo.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getX(i)*.4)*.4+Math.sin(a.getY(i)*.7+a.getX(i)*.2)*.3);geo.computeVertexNormals();add(geo,mat(0x9c8a63,{roughness:1}),0,0,0,g).rotation.x=-Math.PI/2;end(g)}
 const ST=[0x8d8a7e,0xa89f8a,0x6f7468,0xb5a98f];
 for(let x=-40;x<=40;x+=5){const g=chunk(x+r(-1.5,1.5),bed-.6,r(-6,-2));for(let i=0;i<8;i++){const s=r(.4,1.5);add(rockGeo(s,i+x+50,3),mat(ST[i%4],{roughness:1}),r(-3,3),r(-.4,.5),r(-1.5,1.5),g)}
  for(let i=0;i<5;i++)seaweed(g,r(-2.8,2.8),.1,r(-1,1),r(1.4,5),[0x4f9a46,0x7fae3f,0x3f8a5c][i%3],i+x+60);end(g)}
 /* 流木 */
 for(const[x,z,a]of[[-19,-5,.25],[13,-6,-.3],[30,-5,.15]]){const g=chunk(x,bed+.4,z),W=mat(0x6f5238,{roughness:1});taper([[-4,0,0],[0,.6,.2],[4,.3,0]],[.5,.28],W,g,20,12);taper([[-1,.5,.1],[-1.6,1.8,0],[-1.4,2.7,.2]],[.22,.07],W,g,10,8);taper([[1.5,.5,.1],[2.4,1.5,-.2]],[.18,.06],W,g,8,8);end(g)}
 const ct=caustic().clone();ct.needsUpdate=true;ct.repeat.set(12,4);const surf=add(new THREE.PlaneGeometry(120,40),new THREE.MeshBasicMaterial({map:ct,color:0xeefff2,transparent:true,opacity:.75,side:2,depthWrite:false}),0,.6,-6,scene);surf.rotation.x=Math.PI/2;surf.castShadow=false;
 const NB=60,bm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),mat(0xffffff,{transparent:true,opacity:.5,roughness:.05,depthWrite:false}),NB),B=[...Array(NB)].map(()=>({l:0})),M4=new THREE.Matrix4;bm.frustumCulled=false;scene.add(bm);let bi=0;
 const puff=(x,y,z,s=.09)=>{B[bi=(bi+1)%NB]={x,y,z,r:s*r(.6,1.5),l:r(1.4,2.6),p:r(0,6)}};
 return{puff,update(T,dt){for(const s of sways){const[p,k]=s.userData.sway;s.rotation.z=-.18+Math.sin(T*1.6+p)*k*1.6}ct.offset.set(T*.06,T*.01);
  B.forEach((b,i)=>{if(b.l>0){b.l-=dt;b.y+=dt*1.7;b.x+=dt*.5;const q=b.r*Math.min(1,b.l*3);M4.makeScale(q,q,q).setPosition(b.x+Math.sin(T*4+b.p)*.08,b.y,b.z)}else M4.makeScale(0,0,0);bm.setMatrixAt(i,M4)});bm.instanceMatrix.needsUpdate=true}}}
