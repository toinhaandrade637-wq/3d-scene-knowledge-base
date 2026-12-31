'use strict';
// V77 只读对照。仅编译已审阅的固定版本第 98–178 行，不加载场景或网络资源。
const assert = require('node:assert/strict');
const os = require('node:os');
const {performance} = require('node:perf_hooks');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {compileFunction} = require('node:vm');
const [file, order, method] = process.argv.slice(2);
assert.ok(file, '用法见 records/R02-camera-batches.md，需要 V77 原始 src/walking.js');
const bytes = readFileSync(file);
const sha = createHash('sha256').update(bytes).digest('hex');
assert.equal(sha, '07502ab4630e913d47801d040e435a3c90d33f6cd723c261776865ac81b89a59',
  '需要 V77 原始 src/walking.js，摘要不同，已停止');
const source = bytes.toString().split('\n');
const zero = [0, 0, 0];
const state = {time: 0};
const env = {
  min: Math.min, max: Math.max, sqrt: Math.sqrt, abs: Math.abs,
  length3: v => Math.hypot(...v),
  minus: (a,b) => a.map((n,i) => n - b[i]), times: (a,k) => a.map(n => n*k),
  ZERO: zero, pose: () => zero, POD: {closed: 0, ready: 1}
};

// size=0 去分块，full 再去物件筛选。extend 只延长两层筛选共用的线段。
function variant(size, extend = false, full = false, count = false) {
  assert.ok([0, 8, 24, 96].includes(size));
  const lines = source.slice();
  if (size && size!==24) lines[97] = lines[97].replace('24*3', (size*3).toString());
  if (!size) {
    lines[147] = lines[147].split(',blocks=')[0] + ';';
    lines.fill('', 149, 156);
  }
  if (full) lines[146] = '';
  if (extend) {
    for (const i of [144,145]) lines[i] = lines[i].replaceAll('length*', '(length+.65)*');
  }
  if (count) lines[156] = 'tested++;' + lines[156];
  const body = lines.slice(97,178).join('\n');
  return compileFunction('"use strict"; let tested=0;\n' + body +
    '\nreturn {sweep:cameraTravel, entries:cameraBarriers, build:cameraBlocks, count:()=>tested};',
    Object.keys(env))(...Object.values(env));
}

function pane(vertices, indices) {
  const lo = [Infinity,Infinity,Infinity], hi = lo.map(n => -n);
  for (let i=0; i<vertices.length; i+=8) {
    for (let j=0; j<3; j++) {
      lo[j] = Math.min(lo[j], vertices[i+j]);
      hi[j] = Math.max(hi[j], vertices[i+j]);
    }
  }
  return {group:'fixture', mat:{kind:1}, vertices, indices,
    center:lo.map((x,i) => (hi[i]+x)/2), half:lo.map((x,i) => (hi[i]-x)/2)};
}

// 射线沿 Y，斜面 y=1.25+4x。另 24 面在射线外，最后一面将整件的包围盒向起点扩展。
function grazing(n, swap, sign) {
  const points = [[-1/32,1.125,0],[1/32,1.375,0],[0,1.25,2]];
  for (let k=1; k<n; k++) {
    const y = 1.25 + sign*(k===24 ? -1 : .75);
    points.push([k,y,0],[k+.5,y,0],[k,y,2]);
  }
  const v = new Float32Array(points.length*8);
  points.forEach((p,i) => v.set(p,i*8));
  const idx = Uint32Array.from(points.keys());
  if (swap) for (let j=0; j<3; j++) [idx[3+j],idx[72+j]] = [idx[72+j],idx[3+j]];
  return [pane(v,idx)];
}

function check() {
  const runs = {all:variant(0,false,true), object:variant(0), block8:variant(8),
    v77:variant(24), block96:variant(96), wide0:variant(0,true), wide8:variant(8,true), wide24:variant(24,true), wide96:variant(96,true)};
  const stop = 1.25 - .112*Math.sqrt(17);
  const cases = [];
  for (const [n,swap] of [[1,false],[25,false],[25,true]]) {
    for (const sign of [1,-1]) {
      const mesh = grazing(n,swap,sign);
      const eye = [0,sign===1 ? 0 : 2.5,1], d = [0,sign,0];
      const dy = {};
      for (const [name,fn] of Object.entries(runs)) {
        const [x,y,z] = fn.sweep(mesh,state,eye,d);
        const missed = ((name==='object' || name==='block96') && n===1) ||
          ((name==='v77' || name==='block8') && !swap);
        assert.ok(x===0 && z===0 && Math.abs(y-sign*(missed ? 1 : stop)) < 1e-10, name);
        dy[name]=y;
      }
      cases.push({n,swap,eye,d,dy});
    }
  }
  return {sha, node:process.version, v8:process.versions.v8, platform:process.platform,
    arch:process.arch, cpu:os.cpus()[0].model, logical:os.cpus().length, parallelism:os.availableParallelism(),
    ramBytes:os.totalmem(), cases};
}

// 96 × 64 格，每格 0.25 m，中间 12 列留空。每格两面按对保留。
function wall(mixed) {
  const v = new Float32Array(97*65*8), cells = [];
  for (let z=0; z<=64; z++) for (let x=0; x<=96; x++) {
    const i=z*97+x;
    v.set([x/4,0,z/4],i*8);
    if (x<96 && z<64 && (x<42 || x>=54)) cells.push(i);
  }
  if (mixed) {
    let seed=20261231;
    for (let i=cells.length-1; i>0; i--) {
      seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
      const j = Math.floor((i+1)*seed/2**32);
      [cells[i],cells[j]] = [cells[j],cells[i]];
    }
  }
  const idx = new Uint32Array(cells.length*6);
  cells.forEach((i,k) => idx.set([i,i+1,i+98,i,i+98,i+97],k*6));
  return pane(v,idx);
}

// 只重排碰撞索引。专用于此规则网格，3 列 × 4 行刚好 24 面。
function tileIndex(indices) {
  const ids = Uint32Array.from({length:indices.length/6}, (_,i) => i);
  function key(cell) {
    const v=indices[cell*6];
    return Math.floor(v/(97*4))*32 + Math.floor(v%97/3);
  }
  ids.sort((a,b) => key(a)-key(b));
  const out = new Uint32Array(indices.length);
  ids.forEach((i,k) => out.set(indices.subarray(6*i,6*i+6),6*k));
  return out;
}

function queries(dx) {
  const q=[];
  for (let i=0; i<96; i++) for (const sign of [1,-1]) {
    const x=(i+.375)/4, z=(i*29%64+.625)/4;
    const eye=[x-sign*dx/2,-1.5*sign,z], d=[sign*dx,sign*3,0];
    const hit=i<42 || i>=54;
    q.push({eye,d,hit,expected:d.map(v=>v*(hit ? .5-.112/3 : 1))});
  }
  return q;
}

function bench() {
  assert.ok(['rows','mixed'].includes(order) && ['0','8','24','96','tile24'].includes(method));
  const size=method==='tile24' ? 24 : Number(method);
  const api=variant(size,true), mesh=wall(order==='mixed');
  const groups=[queries(0),queries(12)], output=new Float64Array(groups[0].length*3);
  const beforeKiB=process.resourceUsage().maxRSS;
  const start=performance.now();
  const indices=method==='tile24' ? tileIndex(mesh.indices) : mesh.indices;
  const scene=[{...mesh,indices}];
  const entry=api.entries(scene)[0];
  if (size) entry.blocks=api.build(mesh.vertices,indices);
  const buildMs=performance.now()-start;
  const indexBytes=(entry.blocks?.byteLength ?? 0)+(indices===mesh.indices ? 0 : indices.byteLength);
  const data=groups.map(()=>({hits:0, maxErrorM:0, ms:[]}));
  // 四轮预热，九轮计时，逐轮交换先后。每批结果在计时区外逐条核对。
  for (let r=-4; r<9; r++) for (const g of (r%2 ? [1,0] : [0,1])) {
    const q=groups[g], log=data[g];
    const t=performance.now();
    for (let i=0; i<q.length; i++) output.set(api.sweep(scene,state,q[i].eye,q[i].d),3*i);
    const ms=performance.now()-t;
    log.ms.push(+ms.toFixed(5));
    let hits=0;
    q.forEach(({d,hit,expected},i) => {
      const actual=Math.abs(output[3*i+1])<Math.abs(d[1]);
      assert.equal(actual,hit);
      hits+=Number(actual);
      const err=Math.hypot(...expected.map((v,j)=>v-output[3*i+j]));
      assert.ok(err<=1e-9);
      log.maxErrorM=Math.max(log.maxErrorM,err);
    });
    log.hits=hits;
  }
  const peakKiB=process.resourceUsage().maxRSS;
  // 另跑一次计数，避免把统计开销混入计时和内存峰值。
  groups.forEach((q,i)=>{
    const counter=variant(size,true,false,true);
    for (const {eye,d} of q) counter.sweep(scene,state,eye,d);
    data[i].tested=counter.count();
  });
  return {order,method,faces:indices.length/3,queries:groups[0].length,
    buildMs:+buildMs.toFixed(5),indexBytes,beforeKiB,peakKiB,normal:data[0],oblique:data[1]};
}

console.log(JSON.stringify(order ? bench() : check()));
