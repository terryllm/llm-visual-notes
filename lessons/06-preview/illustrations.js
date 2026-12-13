// A small axonometric drawing kit. Each tile has a gridded top and two visible faces.
const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
const palettes = [
  ['#c9e1ff','#90b7ff','#649bff','#2759ce'],
  ['#578aff','#2a63f4','#1045d4','#103ab4'],
  ['#f7fcff','#e2efff','#b7d3ff','#3670ee']
];
function plate(cx,cy,rx,ry,depth,style,n) {
  const [top,left,right,edge]=palettes[style];
  return `<g transform="translate(${cx} ${cy})" stroke="${edge}" stroke-width=".95" stroke-linejoin="round">
    <path fill="${left}" d="M0 ${ry}l${-rx} ${-ry}v${depth}l${rx} ${ry}Z"/>
    <path fill="${right}" d="M0 ${ry}l${rx} ${-ry}v${depth}l${-rx} ${ry}Z"/>
    <path fill="${top}" d="M${-rx} 0l${rx} ${-ry} ${rx} ${ry} ${-rx} ${ry}Z"/>
    ${repeat(n-1,i=>{
      const x=rx*(i+1)/n, y=ry*(i+1)/n;
      return `<path fill="none" stroke-width=".72" opacity=".78" d="M${x-rx} ${-y}l${rx} ${ry}v${depth}M${rx-x} ${-y}l${-rx} ${ry}v${depth}"/>`;
    })}
  </g>`;
}
function coverArt() {
  const pin = (x,y,text) => `<circle cx="${x}" cy="${y}" r="3.3" fill="#174aed"/><text x="${x+7}" y="${y-6}" fill="#1640b4" style="font:600 12px monospace">${text}</text>`;
  return `<g stroke="#7ca2ee" stroke-width=".8" fill="none">
    ${repeat(11,i=>`<path opacity=".55" d="M${5+i*28} 203l197 -98m${-196+i*0} 5l180 91"/>`)}
    <path stroke-dasharray="4 4" d="M27 61l264 133L470 104M35 150L303 16l154 77M141 38v130M235 10v204M339 54v97"/>
    <path d="M110 40h10m-5-5v10M441 169h10m-5-5v10M365 26h10m-5-5v10"/>
  </g>
  <path d="M130 155l110 55 110-55-110-55Z" fill="#3979fa" opacity=".11"/>
  ${plate(234,144,110,54,10,2,9)}
  ${plate(234,106,110,54,13,1,9)}
  ${plate(234,68,110,54,8,0,9)}
  <g fill="none" stroke="#124fe9" stroke-dasharray="3 3" stroke-width="1">
    <path d="M124 68v76M234 122v76M344 68v76M234 68l91 -45h29M296 106l97 49h45M177 137l-59 30H83"/>
  </g>
  ${pin(354,23,'Q')}${pin(438,155,'K')}${pin(83,167,'V')}
  ${repeat(3,i=>plate(42+i*28,117-i*14,12,6,11,1,1))}
  ${repeat(4,i=>plate(376+i*25,81+i*12.5,10,5,34,2,1))}
  ${plate(350,190,18,9,17,1,1)}
  ${plate(67,63,14,7,13,2,1)}`;
}
function atlasDiagram(count) {
  const group=8/count;
  return `<svg viewBox="0 0 672 256" aria-hidden="true">
    ${repeat(8,i=>{
      const start=i*84+42, j=Math.floor(i/group), end=(j+.5)*84*group;
      return `<path d="M${start} 75V101Q${start} 112 ${start+Math.sign(end-start)*11} 112H${end-Math.sign(end-start)*11}Q${end} 112 ${end} 123V170" fill="none" stroke="#3768ef" stroke-width="1.7"/>`;
    })}
    ${repeat(8,i=>{
      const x=i*84+42;
      return `<text x="${x}" y="19">Q${i+1}</text>${plate(x,46,29,14,25,0,1)}<circle cx="${x}" cy="85" r="3" fill="#1b52ef"/>`;
    })}
    ${repeat(count,i=>{
      const x=(i+.5)*84*group, r=count===8?30:56;
      return `<path d="M${x-5} 128l5 7 5-7" fill="none" stroke="#164df3" stroke-width="2"/>
        ${plate(x,187,r,r/2,14,1,1)}${plate(x,167,r,r/2,14,1,1)}
        <text x="${x}" y="248">KV${i+1}</text>`;
    })}
  </svg>`;
}

// A second projection of the same grouping. Each bundle ends at a single cached pair.
function orbitDiagram(count) {
  const group=8/count;
  const color=i=>i%2?'#b299ff':'#54ebcb';
  const x=528;
  const row=i=>47+i*52;
  const target=i=>row((i+.5)*group-.5);
  const radius=count===8?17:37;
  const input=i=>90+Math.pow(i-3.5,2)*2.2;
  return `<svg viewBox="0 0 660 458" aria-hidden="true">
    <defs>
      ${repeat(2,i=>`<radialGradient id="glow${i}"><stop stop-color="${color(i)}" stop-opacity=".4"/><stop offset="1" stop-color="${color(i)}" stop-opacity="0"/></radialGradient>
        <radialGradient id="orb${i}" cx=".34" cy=".24" r=".82">
          <stop stop-color="#ffffff"/><stop offset=".24" stop-color="${color(i)}"/>
          <stop offset=".86" stop-color="${color(i)}" stop-opacity=".32"/><stop offset="1" stop-color="${color(i)}"/>
        </radialGradient>`)}
    </defs>
    <g opacity=".34" stroke="#7392ac" fill="none" stroke-dasharray="2 6">
      <path d="M${x} 8V450M14 229H646"/>
      <path d="M126 14Q50 229 126 444"/>
    </g>
    ${repeat(8,i=>{
      const k=Math.floor(i/group), x1=input(i), y1=row(i), y2=target(k);
      const delta=(i%group-(group-1)/2)*Math.min(10,radius*1.2/group);
      return `<g stroke="${color(k)}" fill="none">
        ${repeat(19,j=>{
          const offset=j-9;
          return `<path opacity="${offset===0?.95:.20}" stroke-width="${offset===0?1.5:.82}"
            d="M${x1} ${y1+offset*.6} C${245+offset*6} ${y1+offset*2.8} ${325-offset*4} ${y2+delta+offset*2.4} ${x} ${y2+delta+offset*.75}"/>`;
        })}
        <circle r="2.4" fill="#fff" class="photon">
          <animateMotion dur="${3.6+i*.21}s" begin="-${(i*2.64+1.7).toFixed(2)}s" repeatCount="indefinite"
            path="M${x1} ${y1} C245 ${y1} 325 ${y2+delta} ${x} ${y2+delta}"/>
        </circle>
      </g>
      <circle cx="${x1}" cy="${y1}" r="34" fill="url(#glow${k%2})"/>
      <circle cx="${x1}" cy="${y1}" r="12" fill="url(#orb${k%2})" stroke="${color(k)}"/>
      <text x="${x1-32}" y="${y1+6}" text-anchor="end">Q${i+1}</text>`;
    })}
    ${repeat(count,k=>`<g transform="translate(${x} ${target(k)})">
      <circle r="${radius*3.2}" fill="url(#glow${k%2})"/>
      <g stroke="${color(k)}" fill="none">
        <circle r="${radius*1.5}" stroke-dasharray="1 5"/>
        <circle r="${radius*1.28}" opacity=".46"/>
        <circle r="${radius}" fill="#10182a"/>
        ${repeat(count===8?5:14,j=>`<ellipse rx="${radius}" ry="${radius*(.1+.8*j/(count===8?5:14))}" transform="rotate(${j*9+20})" opacity=".55"/>`)}
        <circle r="${radius*.37}" fill="url(#orb${k%2})"/>
      </g>
      <text x="${radius*1.5+13}" y="6" fill="${color(k)}">KV${k+1}</text>
    </g>`)}
  </svg>`;
}
