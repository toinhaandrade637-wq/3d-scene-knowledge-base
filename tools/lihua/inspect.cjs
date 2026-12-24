'use strict';
require("./guard.cjs");
const fs=require('node:fs'),zlib=require('node:zlib');
const read=f=>fs.readFileSync(f,'utf8');
const lib=['core','layout','forms','doors','fitout','setpieces','habitat','campus','city','details','navigation','walking'].map(p=>read('src/'+p+'.js')).join('\n');
const studio=read('src/studio.js');
function cut(from,to){const a=studio.indexOf(from),b=studio.indexOf(to,a);if(a===-1||b===-1)throw new Error(from);return studio.slice(a,b)}
const script=lib+';(()=>{const innerWidth=1600,innerHeight=900;let wanted;function showStill([id]){wanted=id}'+'\n'+cut('const state={quality','function openShuttle')+cut('function syncActions()',"$('openDoor').onclick")+cut('function paint(fast)','const keys=new Set();');
function extra(){
 const get=k=>JSON.parse(fs.readFileSync('assets/'+k+'.json','utf8'));
 const rooms0=get('catalog'),story=planStory(get('story')),frames=get('views');
 current=frames.find(f=>f[0]==='hub');const [eye,to,fov]=current[5];
 camera=stillCamera={eye,to,fov};Object.assign(state,current[6],{doors:{},light:current[4]});engine={software:true,key:'early'};previewFiles={'hub':1,'hub-open':1};
 for (const d of [{},{lift7:1}]){
   state.doors=d;paint(false);console.log('lift7',nearDoor.id,doorFraction(nearDoor,state,eye),wanted,$('openDoor').textContent);
 }
 const buf=zlib.gunzipSync(Buffer.concat(rooms0.campus.files.map(p=>fs.readFileSync('assets/'+p))));
 const scene=correctedScene(decodeScene(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)));
 const active=scene.nodes.filter(o=>o.mask&(1<<scene.keys.indexOf('early'))).concat(campus()),meshes=groupMeshes(active);
 const sign=active.find(o=>o.name==='reception • invitation');
 const v=sign.vertices,mid=bounds(v).center,normal=unit([-v[3],-v[4],-v[5]]);
 const toward=(a,b)=>unit([a[0]-b[0],a[1]-b[1],0]);
 console.log('desk > tree, museum, normal > museum, station',hypot(-7.04+11.25,46.55-46.86),hypot(7.04,62-46.55),dot(normal,toward(WELCOME.doors,mid)),dot(normal,toward([0,0],mid)));
 const edge=[11.02,78.42,-.86];
 for (let version of [makeWalker,tightWalker]){
   const w=version(meshes,{time:18,lift:0,doors:{}});
   console.log(version.name, 'floor at',edge,'via previous step',w.stand(edge[0],edge[1],-.86-1/6),'direct',w.stand(...edge));
 }
 const control={time:9,lift:0,doors:{}},w=makeWalker(meshes,control);
 for(const time of [9,14.8999,14.9,18]){
   control.time=time;
   console.log('time',time, 'y back/forth',[[0,-.23,3.45],[0,3.45,-.23],[.56,3.45,-.23],[-.56,3.45,-.23]].map(([x,a,b])=>w.step([x,a,0],[0,b-a,0])[1].toFixed(3)));
 }
 for(const id of ['gameEntry','trial_arrive','stationGame','stairsUp','stairsDown','pod_threshold']){
   const path=story.walkRoutes[id],r=routePlayer(path,id,id);let maxdeg=0,prev;
   const n=Math.ceil(60*r.duration);
   for(let i=0;i<=n;i++){
    const {eye,to}=r.step(i/n).camera,aim=unit(minus(to,eye));
    if(prev)maxdeg=max(maxdeg,Math.acos(clamp(dot(prev,aim),-1,1))*180/PI);
    prev=aim;
   }
   console.log(id,r.length.toFixed(3),maxdeg.toFixed(3))
 }
}
const html={};const $=id=>html[id]??={setAttribute(){}};
const document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({data:null})})})};
const walk=read('src/walking.js');
const alt=walk.slice(walk.indexOf('function makeWalker'),walk.indexOf('// Cut the triangle')).replace('function makeWalker','function tightWalker').replace(/(t\.[lrbt][+-])1e-5/g,'$11e-6');
new Function('fs','zlib','document','$',script+'\n'+alt+'\n('+extra+')()})()')(fs,zlib,document,$);
