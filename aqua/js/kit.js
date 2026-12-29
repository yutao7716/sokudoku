/* 3Dの部品を作る道具 */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE};
export const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const cache=new Map;
export function mat(c,o={}){const k=c+'|'+Object.entries(o).map(([a,b])=>a+':'+(b?.uuid||b?.isColor&&b.getHex()||b)).join();let m=cache.get(k);
 if(!m){m=new THREE.MeshStandardMaterial({color:c,roughness:.62,envMapIntensity:o.metalness>.4?.95:.32,...o});cache.set(k,m)}return m}
export const metal=(c,r=.28)=>mat(c,{metalness:.85,roughness:r});
export const glow=(c,o=1)=>{const k='glow'+c+'|'+o;let m=cache.get(k);if(!m){m=new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o});cache.set(k,m)}return m};
export const add=(g,m,x=0,y=0,z=0,p,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;p&&p.add(o);return o};
export const ball=(r,m,x,y,z,p,s,q=20)=>{const o=add(new THREE.SphereGeometry(r,q,Math.max(8,q*.7|0)),m,x,y,z,p);if(s)o.scale.set(...s);return o};
export const box=(w,h,d,m,x,y,z,p,r=.03)=>add(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)),m,x,y,z,p);
export const cyl=(a,b,h,m,x,y,z,p,n=24)=>add(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,p);
export const cone=(r,h,m,x,y,z,p,n=20)=>add(new THREE.ConeGeometry(r,h,n),m,x,y,z,p);
export const cap=(r,l,m,x,y,z,p,q=12)=>add(new THREE.CapsuleGeometry(r,l,5,q),m,x,y,z,p);
export const tor=(r,t,m,x,y,z,p,arc=Math.PI*2,n=36)=>add(new THREE.TorusGeometry(r,t,8,n,arc),m,x,y,z,p);
export const lathe=(pts,m,p,n=36)=>add(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),n),m,0,0,0,p);
/* 太さが変わる管。髪のふさ、足、サンゴの枝などに使う */
export function taper(pts,rad,m,p,seg=10,sides=8,flat=1){const c=new THREE.CatmullRomCurve3(pts.map(q=>Array.isArray(q)?V3(...q):q)),g=new THREE.TubeGeometry(c,seg,1,sides),a=g.attributes.position,v=V3();
 const f=typeof rad=='function'?rad:t=>rad[0]+(rad[1]-rad[0])*t;
 for(let i=0;i<=seg;i++){const o=c.getPointAt(i/seg),r=Math.max(.0005,f(i/seg));for(let j=0;j<=sides;j++){const k=i*(sides+1)+j;v.fromBufferAttribute(a,k).sub(o).multiplyScalar(r);v.z*=flat;v.add(o);a.setXYZ(k,v.x,v.y,v.z)}}
 g.computeVertexNormals();return add(g,m,0,0,0,p)}
export const shape=(pts,depth,m,x,y,z,p,b=.02)=>{const s=new THREE.Shape();pts.forEach((q,i)=>q.length>2?s.quadraticCurveTo(...q):s[i?'lineTo':'moveTo'](...q));return add(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:10}),m,x,y,z,p)};
export const starPts=(R,r,n=5)=>[...Array(n*2)].map((_,i)=>{const a=i/(n*2)*Math.PI*2+Math.PI/2,k=i%2?r:R;return[Math.cos(a)*k,Math.sin(a)*k]});
export function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
export const css=c=>'#'+c.toString(16).padStart(6,'0');
export const mix=(c,d,t)=>[16,8,0].reduce((a,k)=>a|Math.round((c>>k&255)*(1-t)+(d>>k&255)*t)<<k,0);
export function rng(seed){return(a=0,b=1)=>a+(seed=(seed*16807)%2147483647)/2147483647*(b-a)}
/* 動かない部品を材質ごとに1つにまとめ、iPadでも軽く動くようにする。userData.live の下はさわらない */
export function bake(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map,gone=[];
 (function walk(o){for(const c of o.children){if(c.userData.live)continue;if(c.isMesh&&!c.isSkinnedMesh&&!c.isInstancedMesh&&!Array.isArray(c.material)){const k=c.material.uuid+c.renderOrder;(by.get(k)||by.set(k,[]).get(k)).push(c);gone.push(c)}walk(c)}})(root);
 const out=[];
 for(const L of by.values()){const G=L.map(o=>{let g=o.geometry;g=g.index?g.toNonIndexed():g.clone();for(const n of Object.keys(g.attributes))if(!['position','normal','uv'].includes(n))g.deleteAttribute(n);g.morphAttributes={};
   const M=inv.clone().multiply(o.matrixWorld);g.applyMatrix4(M);
   /* うら返しの拡大があると面の向きが逆になるので、直す */
   if(M.determinant()<0)for(const n of Object.keys(g.attributes)){const a=g.attributes[n],s=a.itemSize,A=a.array;for(let i=0;i<a.count;i+=3)for(let k=0;k<s;k++){const x=A[(i+1)*s+k];A[(i+1)*s+k]=A[(i+2)*s+k];A[(i+2)*s+k]=x}}
   if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g});
  const m=new THREE.Mesh(mergeGeometries(G),L[0].material);m.castShadow=L.some(o=>o.castShadow);m.receiveShadow=L.some(o=>o.receiveShadow);m.renderOrder=L[0].renderOrder;G.forEach(g=>g.dispose());out.push(m)}
 /* live の枝は、位置をたもったまま残す */
 const live=[];(function find(o){for(const c of [...o.children]){if(c.userData.live)live.push(c);else find(c)}})(root);
 for(const c of live)if(c.parent!==root)root.attach(c);
 for(const o of gone)o.geometry.dispose();
 for(const c of [...root.children])if(!live.includes(c))root.remove(c);
 out.forEach(m=>root.add(m));return root}
export const dispose=o=>o.traverse(x=>{if(x.isMesh&&!x.isSkinnedMesh&&!x.userData.keep)x.geometry.dispose()});
export const live=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.userData.live=true;g.position.set(x,y,z);p&&p.add(g);return g};
