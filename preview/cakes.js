// shared SVG cake drawing helpers (preview + later reuse)
const P = { pink:'#F3C4FB', lilac:'#C3AED6', teal:'#7FDBDA' };
let uid = 0;
function defs(){ return `<defs>
 <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <filter id="soft" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="9"/></filter>
 <radialGradient id="flame" cx="50%" cy="65%" r="60%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#FFF1B8"/><stop offset=".85" stop-color="#FFB36B"/><stop offset="1" stop-color="#FF9A7A" stop-opacity="0"/></radialGradient>
 <radialGradient id="halo"><stop offset="0" stop-color="#FFE3C4" stop-opacity=".7"/><stop offset=".5" stop-color="#F3C4FB" stop-opacity=".25"/><stop offset="1" stop-color="#F3C4FB" stop-opacity="0"/></radialGradient>
 <radialGradient id="pearl" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#FBE9FF"/><stop offset="1" stop-color="#D9B8E6"/></radialGradient>
 <radialGradient id="cherry" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FF9FD0"/><stop offset=".5" stop-color="#E0458F"/><stop offset="1" stop-color="#8E1E5A"/></radialGradient>
</defs>`; }
function grad(stops, vertical){ const id='g'+(uid++);
  return [id, `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical?0:1}" y2="${vertical?1:0}">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`]; }
function cyl(cx, top, w, h, ry, fill, topFill){
  const l=cx-w/2, r=cx+w/2;
  return `<path d="M${l} ${top} L${l} ${top+h} A${w/2} ${ry} 0 0 0 ${r} ${top+h} L${r} ${top} Z" fill="${fill}"/>
          <ellipse cx="${cx}" cy="${top}" rx="${w/2}" ry="${ry}" fill="${topFill||fill}"/>`; }
function arcPts(cx, cy, rx, ry, n, a0=0, a1=Math.PI){ const o=[]; for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-1); o.push([cx-rx*Math.cos(a), cy+ry*Math.sin(a)]);} return o; }
function drip(cx, top, w, ry, color, seed, maxLen){
  let s=`<ellipse cx="${cx}" cy="${top}" rx="${w/2+1}" ry="${ry+1}" fill="${color}"/>`;
  const pts=arcPts(cx, top, w/2+0.5, ry+0.5, 15);
  pts.forEach(([x,y],i)=>{ const len=maxLen*(0.3+0.7*Math.abs(Math.sin(seed+i*2.3))); const bw=w/15*0.75;
    s+=`<rect x="${x-bw/2}" y="${y-1}" width="${bw}" height="${len+1}" rx="${bw/2}" fill="${color}"/>`; });
  // fill gaps under the rim
  s+=`<path d="M${cx-w/2-1} ${top} A${w/2+1} ${ry+1} 0 0 0 ${cx+w/2+1} ${top} L${cx+w/2+1} ${top+4} A${w/2+1} ${ry+1} 0 0 1 ${cx-w/2-1} ${top+4}Z" fill="${color}"/>`;
  return s; }
function pearls(cx, cy, rx, ry, n, r, a0=0, a1=Math.PI){ return arcPts(cx,cy,rx,ry,n,a0,a1).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#pearl)"/>`).join(''); }
function candle(x, base, h, c1, c2, w=7){
  const id='c'+(uid++);
  return `<clipPath id="${id}"><rect x="${x-w/2}" y="${base-h}" width="${w}" height="${h}" rx="2"/></clipPath>
   <rect x="${x-w/2}" y="${base-h}" width="${w}" height="${h}" rx="2" fill="${c1}"/>
   <g clip-path="url(#${id})" stroke="${c2}" stroke-width="2.6">${Array.from({length:Math.ceil(h/7)+2},(_,k)=>`<line x1="${x-w}" y1="${base-h+k*7-6}" x2="${x+w}" y2="${base-h+k*7}"/>`).join('')}</g>
   <line x1="${x}" y1="${base-h}" x2="${x}" y2="${base-h-4}" stroke="#555" stroke-width="1.2"/>
   <circle cx="${x}" cy="${base-h-10}" r="20" fill="url(#halo)"/>
   <path d="M${x} ${base-h-2} C${x-5} ${base-h-7} ${x-3} ${base-h-15} ${x} ${base-h-21} C${x+3} ${base-h-15} ${x+5} ${base-h-7} ${x} ${base-h-2}Z" fill="url(#flame)"/>`; }
function plate(cx, y, rx){ return `<ellipse cx="${cx}" cy="${y+6}" rx="${rx}" ry="${rx*0.16}" fill="#000" opacity=".35" filter="url(#soft)"/>
  <ellipse cx="${cx}" cy="${y+3}" rx="${rx}" ry="${rx*0.15}" fill="#D9C7E6"/><ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${rx*0.15}" fill="#FBF5FF"/>`; }
function star(x,y,r,c){ let d=''; for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*0.45:r; d+=(i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1);} return `<path d="${d}Z" fill="${c}"/>`; }
function rose(x,y,r,c1,c2){ return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c1}"/>
  <path d="M${x-r*.7} ${y} A${r*.7} ${r*.7} 0 1 1 ${x+r*.3} ${y+r*.55} M${x-r*.35} ${y+r*.05} A${r*.38} ${r*.38} 0 1 1 ${x+r*.25} ${y+r*.2}" fill="none" stroke="${c2}" stroke-width="${r*0.18}" stroke-linecap="round"/>`; }
function leaf(x,y,a,s,c){ return `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0 C6 -6 14 -6 20 0 C14 6 6 6 0 0Z" fill="${c}"/>`; }

const CAKES = {
 // A — Korean-style vintage piped cake with cherries
 vintage(){ const cx=150; let s=defs(); const [g,gd]=grad([[0,'#E9A9F2'],[.45,'#FBE1FF'],[1,'#DFA0EA']]); s+=gd;
  s+=plate(cx,262,118);
  s+=cyl(cx,158,196,96,26,`url(#${g})`,'#F9DDFD');
  // top shell border (back then front)
  s+=pearls(cx,158,98,26,15,6.5,Math.PI,2*Math.PI);
  // swags
  const sw=arcPts(cx,186,98,26,6);
  for(let i=0;i<5;i++){ const [x1,y1]=sw[i],[x2,y2]=sw[i+1]; const mx=(x1+x2)/2, my=(y1+y2)/2+22;
    s+=`<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="#FFF3FE" stroke-width="5" stroke-linecap="round"/>`;
    s+=`<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${P.teal}" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>`;
    s+=`<circle cx="${x1}" cy="${y1-2}" r="4.5" fill="url(#pearl)"/>`; }
  s+=`<circle cx="${sw[5][0]}" cy="${sw[5][1]-2}" r="4.5" fill="url(#pearl)"/>`;
  s+=pearls(cx,254,98,26,17,7.5);
  s+=pearls(cx,158,98,26,17,7);
  // candles + cherries
  s+=candle(118,160,48,'#fff',P.pink)+candle(150,154,58,'#fff',P.teal)+candle(182,160,48,'#fff',P.pink);
  for(const [x,y] of [[100,166],[150,174],[200,166]]){
    s+=`<path d="M${x} ${y-8} Q${x+4} ${y-24} ${x+12} ${y-30}" stroke="#7A9A6E" stroke-width="2" fill="none"/><circle cx="${x}" cy="${y}" r="10" fill="url(#cherry)"/><circle cx="${x-3}" cy="${y-4}" r="2.4" fill="#fff" opacity=".8"/>`; }
  return s; },

 // B — starry night two-tier with moon topper
 starry(){ const cx=150; let s=defs(); const [g,gd]=grad([[0,'#24193A'],[.5,'#3E2B5C'],[1,'#21163A']]); s+=gd;
  s+=plate(cx,266,120);
  s+=cyl(cx,196,190,66,24,`url(#${g})`); s+=drip(cx,196,190,24,P.pink,1,22);
  s+=cyl(cx,138,130,58,17,`url(#${g})`); s+=drip(cx,138,130,17,P.pink,4,18);
  const st=[[78,236,4],[104,250,2.5],[128,232,3],[176,248,4],[206,234,2.5],[226,252,3],[154,258,2],[112,186,3],[140,192,2],[168,180,3.5],[196,190,2.2],[90,224,2]];
  st.forEach(([x,y,r],i)=>s+=star(x,y,r,i%3?'#fff':P.pink));
  s+=pearls(cx,262,95,24,15,4.5);
  // moon topper
  s+=`<line x1="${cx}" y1="130" x2="${cx}" y2="72" stroke="#E8D9F2" stroke-width="2"/>`;
  s+=`<g filter="url(#glow)"><path d="M${cx+14} 50 A26 26 0 1 0 ${cx+14} 94 A20 20 0 1 1 ${cx+14} 50Z" fill="${P.pink}"/></g>`;
  s+=star(cx+18,64,5,'#fff');
  s+=candle(112,142,40,'#fff',P.lilac)+candle(188,142,40,'#fff',P.lilac);
  return s; },

 // C — aurora gradient drip cake with macarons
 aurora(){ const cx=150; let s=defs(); const [g,gd]=grad([[0,P.pink],[.5,P.lilac],[1,P.teal]],true); s+=gd;
  s+=plate(cx,266,112);
  s+=cyl(cx,140,176,118,24,`url(#${g})`,P.pink);
  s+=`<path d="M${cx-60} 150 L${cx-60} 258" stroke="#fff" stroke-opacity=".25" stroke-width="14" stroke-linecap="round"/>`;
  s+=drip(cx,140,176,24,'#FFF4FE',2,34);
  s+=pearls(cx,258,88,24,15,5);
  // macarons on top back
  const mac=(x,y,c)=>`<g><ellipse cx="${x}" cy="${y+6}" rx="15" ry="8" fill="${c}"/><rect x="${x-14}" y="${y-1}" width="28" height="5" rx="2.5" fill="#fff"/><ellipse cx="${x}" cy="${y-3}" rx="15" ry="8" fill="${c}"/></g>`;
  s+=candle(116,140,52,'#fff',P.pink)+candle(150,134,62,'#fff',P.teal)+candle(184,140,52,'#fff',P.pink);
  s+=mac(96,138,P.teal)+mac(204,138,P.lilac)+mac(150,152,P.pink);
  s+=`<circle cx="124" cy="152" r="6" fill="url(#pearl)"/><circle cx="178" cy="154" r="7" fill="url(#pearl)"/><circle cx="112" cy="142" r="4" fill="url(#pearl)"/><circle cx="192" cy="146" r="4" fill="url(#pearl)"/>`;
  const sp=[[96,154,30],[134,160,-20],[168,162,40],[206,152,-35],[84,146,70],[218,146,10]];
  sp.forEach(([x,y,a],i)=>s+=`<rect x="${x}" y="${y}" width="7" height="2.4" rx="1.2" transform="rotate(${a} ${x} ${y})" fill="${[P.teal,'#fff',P.lilac][i%3]}"/>`);
  return s; },

 // D — three-tier floral cascade
 floral(){ const cx=150; let s=defs(); const [g,gd]=grad([[0,'#EBD6F2'],[.45,'#FFF7FF'],[1,'#E3CBEE']]); s+=gd;
  s+=plate(cx,272,118);
  s+=cyl(cx,214,190,56,24,`url(#${g})`,'#FCF3FF'); s+=pearls(cx,266,95,24,17,4.5); s+=pearls(cx,214,95,24,17,3.6);
  s+=cyl(cx,162,142,50,18,`url(#${g})`,'#FCF3FF'); s+=pearls(cx,210,71,18,13,3.8); s+=pearls(cx,162,71,18,13,3.2);
  s+=cyl(cx,118,96,42,12,`url(#${g})`,'#FCF3FF'); s+=pearls(cx,158,48,12,10,3.2);
  // cascade
  const fl=[[192,122,11],[178,142,9],[200,150,8],[160,178,10],[136,196,12],[116,214,9],[96,236,11],[120,244,8],[80,258,8]];
  fl.forEach(([x,y,r],i)=>{ s+=leaf(x+r*.6,y+r*.3,i%2?20:-30,0.9,P.lilac)+leaf(x-r*.7,y+r*.2,i%2?160:200,0.8,'#B49CCB'); });
  fl.forEach(([x,y,r],i)=>s+=rose(x,y,r,i%3===1?'#F7D6FB':'#EDA6E8',i%3===1?'#E7A7EA':'#D47CCF'));
  [[186,130],[146,190],[104,226],[88,248],[168,160]].forEach(([x,y])=>s+=`<circle cx="${x}" cy="${y}" r="2.6" fill="${P.teal}"/>`);
  s+=candle(132,118,44,'#fff',P.pink)+candle(150,114,50,'#fff',P.teal)+candle(168,118,44,'#fff',P.pink);
  return s; },
};
function cakeSVG(name, w){ return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 30 300 270">${CAKES[name]()}</svg>`; }
