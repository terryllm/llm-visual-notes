// Project two rippled surfaces, drawing back rows first for hidden-line removal.
(() => {
  const art = document.querySelector('#art');
  const round = n => n.toFixed(1);
  function point(u, v, layer) {
    const x = 16 + 327*u + 86*v;
    const wave = Math.cos(2*Math.PI*(u * 1.33 + .28 + v*.23));
    const y = 131 - 38*u - 59*v + (28+13*v)*wave + 49*layer;
    return [round(x), round(y)];
  }
  function surface(layer, rows, cols, color) {
    let result = '<g stroke="' + color + '" stroke-width=".77" stroke-linejoin="round">';
    let last;
    for (let j=rows; j>=0; j--) {
      const curve = Array.from({length:cols+1}, (_,i)=>point(i/cols,j/rows,layer));
      if (last) {
        result += '<path fill="var(--paper)" d="M'+curve.join('L')+'L'+[...last].reverse().join('L')+'Z"/>';
        const cross = curve.map((pt,i)=> i%2 ? '' : 'M'+pt+'L'+last[i]).join('');
        result += '<path d="'+cross+'"/>';
      }
      last = curve;
    }
    return result+'</g>';
  }
  const pins = [[.125,.75],[.42,.2],[.75,.83],[.938,.25]];
  art.innerHTML = `
    <defs>
      <pattern id="dust" width="12" height="12" patternUnits="userSpaceOnUse">
        <circle cx="6" cy="6" r=".75" fill="currentColor" opacity=".26"/>
      </pattern>
      <radialGradient id="fade"><stop offset="65%" stop-color="white"/><stop offset="100%" stop-color="white" stop-opacity="0"/></radialGradient>
      <mask id="vignette"><rect width="100%" height="100%" fill="url(#fade)"/></mask>
    </defs>
    <rect width="100%" height="100%" fill="url(#dust)" mask="url(#vignette)"/>
    <path stroke="var(--sub)" stroke-width=".9" d="M45 53h8m-4-4v8 M360 172h8m-4-4v8 M419 86h8m-4-4v8"/>
    ${surface(1, 15, 84, 'var(--mesh)')}
    ${surface(0, 25, 112, 'var(--copper)')}
    ${pins.map(([u,v])=>{
      const [x,y] = point(u,v,0);
      return `<path d="M${x} ${y}v49" stroke="var(--ink)" stroke-dasharray="2 3" />
        <circle cx="${x}" cy="${y}" r="4.6" fill="var(--copper)" stroke="var(--paper)" stroke-width="1.2"/>
        <circle cx="${x}" cy="${+y+49}" r="3" fill="var(--ink)" stroke="var(--paper)"/>`;
    }).join('')}
  `;
})();
