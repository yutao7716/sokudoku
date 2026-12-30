/* 3か所の版の番号が同じかを確かめる: node test/version.mjs */
import fs from 'fs';
const root=new URL('..',import.meta.url),F=['index.html','aqua/read/index.html','aqua/js/version.js'];
const V=F.map(f=>fs.readFileSync(new URL(f,root),'utf8').match(/VER='([0-9.-]+)'/)?.[1]);
F.forEach((f,i)=>console.log(f,V[i]));
if(V.some(v=>!v||v!==V[0])){console.error('版の番号がそろっていません');process.exit(1)}
console.log('OK');
