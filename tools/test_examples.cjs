'use strict';
// Run the two public examples against a synthetic frame clock, without a browser.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const doc = fs.readFileSync(path.join(__dirname,'../docs/html-master.md'),'utf8');
const blocks = Array.from(doc.matchAll(/```js\n([^]*?)\n```/g),m=>m[1]);
assert.equal(blocks.length,2);
async function verify() {
  let tests=0, next=null, listener=null, result=null;
  const env = {
    document: {
      hidden:false,
      addEventListener(k,f){assert.equal(k,'visibilitychange');listener=f},
      removeEventListener(k,f){assert.equal(listener,f);listener=null}
    },
    console: {assert(v){tests++;assert.ok(v)},table(r){result=r},warn(e){throw e}},
    requestAnimationFrame(f){next=f;return 1},
    cancelAnimationFrame(){next=null}
  };
  const context=vm.createContext(env);
  for(const code of blocks)vm.runInContext(code,context,{timeout:2000});
  assert.equal(tests,4);
  for(let i=0;i<=300;i++)next(i*16+(i===300?34:0));
  await Promise.resolve();
  assert.deepEqual({...result},{n:300,p50_ms:16,p95_ms:16,p99_ms:16,longest_ms:50,over33_ms:1});
  assert.equal(listener,null);assert.equal(next,null);
  const test=env.sampleFrameTimes(2);
  next(1);env.document.hidden=true;listener();
  await assert.rejects(test,/请重测/);
  assert.equal(listener,null);assert.equal(next,null);
  assert.throws(()=>env.sampleFrameTimes(0),/正整数/);
  console.log('PASS · passage, synthetic frame intervals, background interruption and cleanup');
}
verify().catch(e=>{console.error(e);process.exitCode=1});
