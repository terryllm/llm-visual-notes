// Shared chapter banner and illustrated course index. All links work without this enhancement.
(() => {
  const $ = s => document.querySelector(s);
  const repeat = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
  const hero=document.createElement('header');
  hero.className='banner';
  const title=$('main > h1');
  title.before(hero);
  hero.innerHTML=`<svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1440 190">
    <g fill="none" stroke-width=".95">
    ${repeat(30,i=>`<path stroke="#668aff" d="M-35 ${19+4.8*i} C120 ${-18+7*i} 176 ${273-6*i} 443 ${112+i*3.6}"/>
      <path stroke="#9c72ff" d="M996 ${92+3.6*i} C1205 ${240-8*i} 1288 ${-63+7*i} 1475 ${62+i*4.5}"/>`)}
    </g></svg>`;
  const chapter=$('main > .muted:first-child');
  if(chapter)hero.append(chapter);
  hero.append(title,$('main > .lead'));
  if(document.body.classList.contains('course')){
    title.querySelectorAll(':scope > span').forEach(el=>{
      const match=el.textContent.match(/Self-Attention|Causal Mask|Transformer Block|Transformer|Bigram|Tokenizer|KV Cache|RoPE|Llama 3|MoE|MiniGPT|[\w-]+/i);
      if(!match)return;
      const part=document.createElement('span');
      part.className='tint';
      part.textContent=match[0];
      el.replaceChildren(el.textContent.slice(0,match.index),part,el.textContent.slice(match.index+match[0].length));
    });
    const steps=$('.steps');
    const align=()=>{
      const tab=steps.querySelector('.sel');
      if(tab)steps.scrollLeft=tab.offsetLeft-(steps.clientWidth-tab.offsetWidth)/2;
    };
    new ResizeObserver(align).observe(steps);
  }
  if(!$('.lessons'))return;
  const palette=['#4a84ff','#8455f5','#fc797d','#1ab996'];
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${palette[c]}"/>`;
  const wire=(x,y,a,b,c)=>`<path d="M${x} ${y}C100 ${y} 100 ${b} ${a} ${b}" fill="none" stroke="${palette[c]}" stroke-width="1.4" opacity=".65"/>`;
  function artwork(i){
    const n=[3,5,4,6,6,8,4,4,3,6,9,5,2,6][i];
    if(i===0)return repeat(4,j=>{
      const y=12+20*j;
      return wire(65,42,140,y,j)+dot(140,y,5,j);
    })+dot(65,42,9,0);
    if(i===6)return repeat(3,j=>`<rect x="62" y="${8+26*j}" width="76" height="17" fill="${palette[j]}" rx="4"/><path d="M100 ${25+26*j}v9" stroke="#818baa" />`)+
      '<path d="M62 16H42V68H62M138 16H158V42H138" stroke="#779aff" stroke-width="1.4" fill="none"/>';
    if([4,5,12,13].includes(i)){
      const m=[2,0,0,0,3,2,0,0,0,0,0,0,6,4][i];
      const Y=(a,b)=>5+70*(a+.5)/b;
      return repeat(Math.max(n,m),j=>{
        const a=Math.floor(j*n/Math.max(n,m)), b=Math.floor(j*m/Math.max(n,m));
        return wire(48,Y(a,n),152,Y(b,m),b%2?1:0);
      })+repeat(n,j=>dot(48,Y(j,n),3.8,0))+repeat(m,j=>dot(152,Y(j,m),5.6,j%2?3:1));
    }
    if(i===3)return repeat(42,j=>`<g opacity="${j%7>Math.floor(j/7)+1 ? .13 : .4+.6*Math.cos(j)**2}">${dot(64+j%7*12,10+Math.floor(j/7)*12,4.9,1)}</g>`);
    if(i===7)return repeat(3,j=>`<g transform="translate(${52+48*j},40)"><circle r="20" fill="none" stroke="${palette[j]}" stroke-width="1.3"/><path d="M0 0V-17" transform="rotate(${35+87*j})" stroke="${palette[j]}" stroke-width="2.5"/>${dot(0,0,3,j)}</g>`);
    if([2,8,9].includes(i))return repeat(n,j=>`<g transform="translate(100,${64-j*44/(n-1)})"><path d="M-48 0 0-15 48 0v5L0 20-48 5Z" fill="${palette[i===8?1:i===9?j%4:j%2]}" stroke="white"/><path d="M-48 0 0 15 48 0" stroke="white" fill="none"/></g>`);
    if(i===11)return repeat(n,j=>`<path d="M25 ${29+j*5}q38 -50 75 0t75 0" stroke="${palette[j%2]}" stroke-width="1.5" fill="none"/>`);
    return repeat(10,j=>{
      const h=i===10?58*Math.exp(-j*.24):14+44*Math.sin(j*.68)**2;
      return `<rect x="${36+13*j}" y="${69-h}" width="9" height="${h}" rx="2" fill="${palette[(j+(i===1?2:0))%4]}"/>`;
    });
  }
  document.querySelectorAll('.lesson').forEach((link,i)=>{
    link.insertAdjacentHTML('afterbegin',`<svg class="art" viewBox="0 0 200 86" aria-hidden="true">${artwork(i)}</svg>`);
  });
})();
