'use strict';
const assert=require('node:assert/strict');
const {toLocal,directPath,approach}=require('../lab/acoustic-portal.js');
const p=(x,z=0)=>({x,z});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10, [a,b].join(' != '));
let count=0;
function check(label, fn){fn();count++;console.log('PASS',label)}
const s=p(-3);
check('same-side unaffected by door',()=>near(directPath(s,p(-1),0).transmission,1));
check('open doorway permits straight path',()=>{const m=directPath(s,p(3),1);assert.equal(m.aperture,true);near(m.transmission,1)});
check('closed door attenuates external source',()=>near(directPath(s,p(3),0).transmission,.12));
check('wall beside open door remains occluded',()=>{const m=directPath(s,p(3,3),1);assert.equal(m.aperture,false);near(m.transmission,.12)});
check('interior source on same side stays audible',()=>near(directPath(p(2),p(3),0).transmission,1));
check('reciprocal direct path',()=>{for(const open of [0,.5,1])near(directPath(s,p(3,1),open).gain,directPath(p(3,1),s,open).gain)});
check('door edge and just outside',()=>{assert.equal(directPath(s,p(3,1.4),1).aperture,true); assert.equal(directPath(s,p(3,1.4001),1).aperture,false)});
check('rigid transform leaves acoustic result invariant',()=>{
  const frame={x:12,z:-7,yaw:1.2}, c=Math.cos(frame.yaw),t=Math.sin(frame.yaw);
  const world=q=>p(frame.x+c*q.x-t*q.z,frame.z+t*q.x+c*q.z);
  near(toLocal(world(s),frame).x,s.x);
  for(const q of [p(-1),p(3),p(3,3)]){
    const a=directPath(s,q,.3),b=directPath(world(s),world(q),.3,frame);
    near(a.gain,b.gain); near(a.cutoff,b.cutoff);
  }
});
check('smooth parameter response independent of 30/60 fps subdivision',()=>{
  let a=1,b=1;for(let i=0;i<30;i++)a=approach(a,.12,1/30);
  for(let i=0;i<60;i++)b=approach(b,.12,1/60);
  near(a,b);near(a,approach(1,.12,1));
});
check('sweep open/closed over 201 points; finite bounded result',()=>{
  for(let i=0;i<=200;i++){const q=p(-4+i*.04);for(const d of [0,.5,1]){
    const m=directPath(s,q,d);assert.ok(m.gain>=0&&m.gain<=1&&m.cutoff>=700&&m.cutoff<=6200);
  }}
});
check('negative time fails',()=>assert.throws(()=>approach(1,0,-1),RangeError));
console.log(count+' tests passed. Control math only; no browser audio or real room measured.');
