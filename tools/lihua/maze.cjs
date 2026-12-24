'use strict';
require('./guard.cjs');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = p => fs.readFileSync('src/' + p + '.js','utf8');
// Record the rendered wall segments and red dots, not the generator's internal path.
const body = read('setpieces').split('function fieldCard(){')[1].split('function welcomeDesk(')[0];
const setup = read('core').split('function matmul')[0];
const walls = new Set(), dots = [];
const cell = (x,y) => Math.floor((x-40)/43) + 16*Math.floor((y-105)/41);
const canvas = new Proxy({
  moveTo(x,y){ this.a = [x,y]; },
  lineTo(x,y){
    const [u,v] = this.a;
    const i = cell(u,v);
    walls.add([i - (u === x ? 1 : 16),i].join('/'));
  },
  arc(x,y,r){ if(r === 13) dots.push(cell(x,y)); }
}, {get: (obj,name) => obj[name] ?? (()=>{})});
new Function('graphic','lettering',setup+'\n'+body.slice(0,body.lastIndexOf('}')))(
  (name,w,h,draw)=>draw(canvas,w,h), ()=>{}
);
assert.deepEqual(dots,[0,126]);
const [s,t] = dots, queue=[s], dist=new Map([[s,0]]);
for (const i of queue) {
  for (const j of [i-16,i+16,i+1,i-1]) {
    if (j < 0 || j >= 128 || dist.has(j) || Math.abs((i%16)-(j%16))>1) continue;
    if (walls.has([Math.min(i,j),Math.max(i,j)].join('/'))) continue;
    queue.push(j);
    dist.set(j,dist.get(i)+1);
  }
}
assert.equal(queue.length,128);
assert.equal(dist.get(t),67);
console.log({dots, reachable:queue.length, steps:dist.get(t)});
