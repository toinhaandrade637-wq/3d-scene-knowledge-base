// Original geometry/state plate; not an audio or photorealistic render.
const {directPath}=require('../lab/acoustic-portal.js');
const fs=require('fs'),path=require('path');
const src={x:-3,z:0},listener={x:3,z:0};
function panel(open,offset){
 const a=directPath(src,listener,open?1:0),b=directPath({x:2,z:1},listener,open?1:0);
 return `<g transform="translate(${offset},0)">
 <rect x="8" y="10" width="475" height="304" rx="12" fill="#20343b" stroke="#53666b"/>
 <text x="24" y="38" font-size="20" font-weight="bold" fill="#e8f5f3">${open?'DOOR OPEN':'DOOR CLOSED'}</text>
 <rect x="24" y="55" width="220" height="178" fill="#284955"/><rect x="244" y="55" width="222" height="178" fill="#3b4344"/>
 <path d="M244 55V119 M244 169V233" stroke="#dfebea" stroke-width="7"/>
 <path d="M244 119V169" stroke="${open?'#76d9c7':'#f0ba76'}" stroke-width="${open?2:7}" ${open?'stroke-dasharray="4 4"':''}/>
 <path d="M85 144H403" stroke="#76d9c7" stroke-width="4" ${open?'':'opacity=".43" stroke-dasharray="6 6"'}/>
 <path d="M350 108L403 144" stroke="#f0ba76" stroke-width="3"/>
 <circle cx="85" cy="144" r="11" fill="#76d9c7"/><circle cx="350" cy="108" r="9" fill="#f0ba76"/><circle cx="403" cy="144" r="11" fill="#f0f3f0" stroke="#18272b" stroke-width="2"/>
 <g font-size="13" fill="#e0e9e7"><text x="38" y="182">Outside source</text><text x="306" y="86">Inside source</text><text x="387" y="182">Listener</text></g>
 <text x="28" y="258" font-size="15" fill="#76d9c7">Outside: gain ${a.gain.toFixed(3)} · LP ${Math.round(a.cutoff)} Hz</text>
 <text x="28" y="283" font-size="15" fill="#f0ba76">Inside: gain ${b.gain.toFixed(3)} · LP ${Math.round(b.cutoff)} Hz</text>
 </g>`;
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="377" viewBox="0 0 1000 377"><rect width="1000" height="377" fill="#122127"/><g font-family="sans-serif">${panel(true,6)}${panel(false,503)}<text x="18" y="347" font-size="15" fill="#abbfc0">Fixed sources and listener, only door state changes. Values are illustrative direct-path controls, not measured acoustics.</text></g></svg>\n`;
fs.writeFileSync(path.join(__dirname,'../records/figures/acoustic-portal.svg'),svg);
