require("./guard.cjs");
const fs=require('node:fs'),zlib=require('node:zlib');
const lib=['core','layout','forms','doors','fitout','setpieces','habitat','campus','city','details','navigation','walking'].map(p=>fs.readFileSync('src/'+p+'.js','utf8')).join('\n');
const simple=lib.slice(lib.indexOf('function cameraTravel(')).replace('function cameraTravel(','function refTravel(').replace(',blocks=entry.blocks??=cameraBlocks(p,I)','').replace(/   if\(k%CAMERA_BATCH===0\)\{[^]*?\n   \}\n   const i=I\[k\]/,'   const i=I[k]');
if (simple.includes('blocks')||!simple.includes('function refTravel('))throw Error('control change');
const document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({data:null})})})};
function bench(){
 const data=JSON.parse(fs.readFileSync('assets/catalog.json','utf8')).campus;
 const buf=zlib.gunzipSync(Buffer.concat(data.files.map(p=>fs.readFileSync('assets/'+p))));
 const scene=correctedScene(decodeScene(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)));
 const meshes=groupMeshes(scene.nodes.filter(o=>o.mask&(1<<scene.keys.indexOf('early'))).concat(campus()));
 const inputs=[];
 for(const t of [9,11.91,13.7,14.85,14.9,18])for(let i=0;i<30;i++){
  const x=(i-14.5)*.06;
  inputs.push([{time:t,lift:0,doors:{}},[x,-.15,1.52],[0,6,0]],[{time:t,lift:0,doors:{}},[x,3.12,1.52],[0,-4,0]]);
 }
 function run(f){
  const start=performance.now(),out=inputs.map(([st,eye,d])=>f(meshes,st,eye,d));
  return [performance.now()-start,out];
 }
 const results=[[],[]];let dev=0;
 for(let i=-1;i<5;i++){
  const test=i%2===0?[run(refTravel),run(cameraTravel)]:[run(cameraTravel),run(refTravel)].reverse();
  for(let j=0;j<inputs.length;j++)dev=max(dev,length3(minus(test[0][1][j],test[1][1][j])));
  if(i>=0)for(const k of [0,1])results[k].push(+test[k][0].toFixed(2));
  console.log(i,test.map(v=>v[0].toFixed(2)),dev);
 }
 console.log('count',inputs.length,'medians ms',results.map(arr=>arr.sort((a,b)=>a-b)[2]),'max deviation',dev);
}
new Function('fs','zlib','document',lib+'\n'+simple+'\n('+bench+')()')(fs,zlib,document);
