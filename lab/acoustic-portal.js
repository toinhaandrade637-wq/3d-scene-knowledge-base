// Original teaching model, not measured acoustic propagation.
// Shared by the browser lab and Node tests; no media assets.
(function(root,factory){
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.AcousticPortal=factory();
})(globalThis,function(){
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function toLocal(p,frame={x:0,z:0,yaw:0}){
    const dx=p.x-frame.x,dz=p.z-frame.z,c=Math.cos(frame.yaw),s=Math.sin(frame.yaw);
    return {x:c*dx+s*dz,z:-s*dx+c*dz};
  }
  function directPath(source,listener,open=1,frame){
    const a=toLocal(source,frame), b=toLocal(listener,frame);
    const cross=(a.x<0)!==(b.x<0);
    const z=cross?a.z+(b.z-a.z)*(-a.x)/(b.x-a.x):null;
    const aperture=cross&&Math.abs(z)<=.70;
    const transmission=!cross?1:aperture? .12+.88*clamp(open,0,1):.12;
    const distance=Math.hypot(a.x-b.x,a.z-b.z);
    return {cross,z,aperture,transmission,distance,
      gain:transmission/(1+distance*.22),
      cutoff:700+5500*transmission};
  }
  // Time-dependent smoothing, independent of frame subdivision for a constant target.
  function approach(value,target,dt,tau=.12){
    if(!Number.isFinite(dt)||dt<0||!(tau>0)) throw new RangeError('invalid time');
    return target+(value-target)*Math.exp(-dt/tau);
  }
  return {toLocal,directPath,approach};
});
