'use strict';
// This is an offline controller test. It cannot validate actual GPU pixels or browser layout.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const dir = path.join(__dirname,'..','lab');
const html = fs.readFileSync(path.join(dir,'render-lab.html'),'utf8');
function section(id) {
  const part = html.split('<script id="'+id+'"')[1];
  assert.ok(part,id);
  return part.slice(part.indexOf('>')+1,part.indexOf('</script>'));
}
const code=section('app'), shader=section('scene'), pics=JSON.parse(section('plates'));
assert.ok(!/(?:<script[^>]* src|<link[^>]* href|fetch\(|https?:\/\/)/i.test(html),'expected no external resources');
const record = JSON.parse(fs.readFileSync(path.join(dir,'render.json'),'utf8'));
assert.equal(require('node:crypto').createHash('sha256').update(shader).digest('hex'),record.fragment_sha256);
assert.deepEqual(Object.keys(record.comparisons).sort(),['contact-off','satin']);
for(const data of Object.values(record.comparisons)) {
  assert.equal(data.total_channels,1440*960*3);
  assert.equal(data.different_channels,0);
}
const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for (const [,id] of code.matchAll(/\$\('([^']+)'\)/g)) assert.ok(ids.includes(id),id);
for(const [id,url] of Object.entries(pics)){
  const name=id==='shade'?'contact-off':id;
  const content=Buffer.from(url.split(',')[1],'base64');
  assert.equal(content.toString('ascii',8,12),'WEBP');
  assert.deepEqual(content,fs.readFileSync(path.join(dir,'plates',name+'.webp')));
}
assert.equal(Object.keys(pics).length,5);
for(const gpu of [false,true]){
  const uniforms={},frames=new Map(), buttons={}, events={}, el={};
  let seq=0, draws=0;
  const mock=new Proxy({
    NO_ERROR:0, getError:()=>0, isContextLost:()=>false,
    getShaderParameter:()=>true, getProgramParameter:()=>true,
    getUniformLocation:(p,k)=>k,uniform1f:(k,v)=>{uniforms[k]=v},
    drawArrays:()=>{draws++}
  },{get(o,k){return o[k]??(()=>({}))}});
  function element(){
    return {style:{setProperty(){}},dataset:{},parentElement:{},setAttribute(k,v){this[k]=v},
      querySelectorAll(){return this.buttons??[]},classList:{add(){},remove(){}},
      clientWidth:900, getBoundingClientRect:()=>({left:0,width:900,height:600}),
      contains(e){return this===e},addEventListener(k,f){events[k]=f},setPointerCapture(){}};
  }
  for (const id of ids)el[id]=element();
  for(const [k,id] of Object.entries({view:'views',mode:'modes',preset:'presets',part:'topics'})){
    const re=new RegExp('data-'+k+'="([^"]+)"','g');
    el[id].buttons=Array.from(html.matchAll(re),m=>{
      const b=element();b.dataset[k]=m[1];buttons[k+m[1]]=b;return b;
    });
  }
  el.scene.textContent=shader;el.plates.textContent=JSON.stringify(pics);
  el.gl.getContext=()=>gpu?mock:null;
  const context={document:{getElementById:k=>el[k],body:element()},window:element(),console,
    requestAnimationFrame(f){frames.set(++seq,f);return seq},
    cancelAnimationFrame(n){frames.delete(n)},clearTimeout(){},setTimeout(){return 1},devicePixelRatio:1};
  const fire=()=>{for(const fn of frames.values())fn();frames.clear()};
  vm.runInNewContext(code,context,{filename:'render-lab.html',timeout:5000});fire();
  assert.equal(el.rack.hidden,!gpu);
  for(const k of ['GEOMETRY','CONTACT','ENVIRONMENT','BRDF','CAMERA']){
    buttons['part'+k].onclick();assert.ok(el.source.textContent.length>160);
  }
  for(const name of ['finish','satin','shade','close']){
    buttons['preset'+name].onclick();fire();
    const params=JSON.parse(el.params.textContent);
    assert.deepEqual(params.resolution,gpu?[900,600]:[1440,960]);
    const {reference,split,...sample}=params.uniforms;
    const compare=(name==='satin'||name==='shade');
    assert.equal(reference,compare?1:0);assert.equal(split,compare?.5:0);
    assert.deepEqual({...sample,reference:0,split:0},record.images[name==='shade'?'contact-off':name].uniforms);
    if(gpu)assert.equal(uniforms.reference,reference);
    else assert.equal(el.basic.src,reference?pics.finish:pics.base);
  }
  buttons.presetsatin.onclick();fire();
  el.reference.oninput({target:{checked:false}});fire();
  if(gpu)assert.equal(uniforms.reference,0);else assert.equal(el.basic.src,pics.base);
  if(gpu)assert.equal(uniforms.rough,.62);else assert.equal(el.finished.src,pics.satin);
  buttons.presetshade.onclick();fire();
  if(gpu)assert.equal(uniforms.ao,0);else assert.equal(el.finished.src,pics.shade);
  buttons.presetclose.onclick();fire();
  if(gpu)assert.equal(uniforms.zoom,1.63);else assert.equal(el.finished.src,pics.close);
  buttons.viewboth.onclick();fire();
  if(!gpu){
    assert.equal(el.finished.src,pics.finish);
    assert.equal(JSON.parse(el.params.textContent).uniforms.zoom,1);
  }
  el.board.onkeydown({target:el.scrub,key:'ArrowLeft',preventDefault(){}});fire();
  assert.equal(el.scrub['aria-valuenow'],48);
  const p={button:0,target:el.scrub,pointerId:1,clientX:300,clientY:200};
  el.board.onpointerdown(p);el.board.onpointermove({...p,clientX:540});el.board.onpointerup(p);fire();
  assert.equal(el.scrub['aria-valuenow'],60);
  el.reset.onclick();fire();assert.equal(el.scrub['aria-valuenow'],38);
  if(gpu){
    buttons.mode1.onclick();fire();assert.equal(uniforms.mode,1);
    buttons.mode2.onclick();fire();assert.equal(uniforms.mode,2);
    el.sun.oninput({target:{value:'32',type:'range'}});fire();
    assert.ok(Math.abs(uniforms.sun-32*Math.PI/180)<1e-6);
    el.board.onpointerdown({...p,target:el.board});el.board.onpointermove({...p,clientX:200});el.board.onpointerup(p);fire();
    assert.ok(uniforms.yaw>.44&&draws>5);
    events.webglcontextlost({preventDefault(){}});assert.equal(el.rack.hidden,true);
    events.webglcontextrestored();fire();assert.equal(el.rack.hidden,false);
  }
}
console.log('PASS · embedded images, shader sections, fallback, A/B, camera, uniforms, reset and simulated context loss');
