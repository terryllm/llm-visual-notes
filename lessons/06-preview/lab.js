'use strict';
const $ = selector => document.querySelector(selector);
const draw = (n, fn) => Array.from({ length:n }, (_,i) => fn(i)).join('');
const labels = {
  MHA:['多头注意力','Multi-head attention'],
  GQA:['分组查询注意力','Grouped-query attention'],
  MQA:['多查询注意力','Multi-query attention']
};
const chapters = [
  ['缓存原理','Why cache'],['显存计算','Memory'],['共享 K/V','Sharing K/V'],
  ['MLA 压缩','MLA compression'],['方案对比','Comparison'],['并发估算','Concurrency']
];
const params = new URLSearchParams(location.search);
const hostFrame = params.has('embed') ? window.frameElement : null;
let variant = Object.hasOwn(labels,params.get('variant')) ? params.get('variant') : 'GQA';
hostFrame?.addEventListener('choose',event=>{
  if(Object.hasOwn(labels,event.detail)){
    variant=event.detail;
    render();
  }
});
const size = () => +$('#heads').value;
const pairsFor = mode => ({ MHA:size(), GQA:Math.max(2,size()/4), MQA:1 })[mode];
const bytes = () => ({ FP16:2, FP32:4, INT8:1 })[$('#precision').value];
const total = mode => 2*pairsFor(mode)*Number($('#dims').value)*bytes();
const units = n => n < 1024 ? n+' B' : (n/1024)+' KiB';
const format = n => n.toLocaleString('en-US');

// Two bundles of contour lines frame the question without crossing its text.
$('#waves').innerHTML = `
  <defs>
    <linearGradient id="west"><stop stop-color="#507fff"/><stop offset=".75" stop-color="#86a1ff"/><stop offset="1" stop-color="#8c98ff" stop-opacity="0"/></linearGradient>
    <linearGradient id="east"><stop stop-color="#9066ff" stop-opacity="0"/><stop offset=".34" stop-color="#b08afd"/><stop offset="1" stop-color="#8f59fa"/></linearGradient>
  </defs>
  <g fill="none" stroke-width="1" opacity=".48">
    ${draw(36,i=>`<path stroke="url(#west)" d="M-35 ${20+4*i} C120 ${-18+6*i} 176 ${273-5*i} 443 ${112+i*3}"/>`)}
    ${draw(38,i=>`<path stroke="url(#east)" d="M996 ${92+3*i} C1205 ${240-7*i} 1288 ${-63+6*i} 1475 ${62+i*3.7}"/>`)}
  </g>`;

const svgDefs = `<defs>
  <linearGradient id="qLink"><stop stop-color="#538aff"/><stop offset="1" stop-color="#9771fe"/></linearGradient>
  <linearGradient id="kLink"><stop stop-color="#ff7779"/><stop offset="1" stop-color="#9464ff"/></linearGradient>
  <linearGradient id="vLink"><stop stop-color="#24c6a1"/><stop offset="1" stop-color="#9464ff"/></linearGradient>
  <linearGradient id="surface" x2="1" y2=".5"><stop stop-color="#c1adff"/><stop offset="1" stop-color="#8d63ff"/></linearGradient>
  <linearGradient id="rim"><stop stop-color="#8657f1"/><stop offset="1" stop-color="#5b35cb"/></linearGradient>
</defs>`;

// Each filled slab represents one cached key/value pair. Thickness adapts to the number of layers.
function stack(count, height) {
  const gap = count===1 ? 0 : Math.min(74,(height-128)/(count-1));
  const depth = Math.min(22, gap ? gap*.64 : 24);
  const top = height/2 - gap*(count-1)/2 - depth/2;
  const grid = draw(9,i=>{
    const x=10*(i+1), y=x*.46;
    return `<path d="M${x-100} ${-y}l100 46M${100-x} ${-y}l-100 46"/>`;
  });
  return `<g transform="translate(731 ${top})">
    <path d="M-100 ${gap*(count-1)+depth+10}l100 46 100-46-100-46Z" fill="#e4defd"/>
    ${draw(count,i=>{
      const j=count-1-i;
      return `<g class="slab" data-group="${j}" transform="translate(0 ${j*gap})" stroke="#7651e5" stroke-linejoin="round">
        <path fill="#a387ff" d="M-100 0l100 46v${depth}l-100-46Z"/>
        <path fill="url(#rim)" d="M0 46l100-46v${depth}l-100 46Z"/>
        <path fill="url(#surface)" d="M-100 0 0-46 100 0 0 46Z"/>
        <g stroke="#efeaff" stroke-width=".85" fill="none" opacity=".78">${grid}</g>
        <path d="M-100 0 0 46 100 0" stroke="#f0eaff" stroke-width="1.3" fill="none"/>
      </g>`;
    })}
  </g>`;
}

// The cells are schematic, not a sample of model weights.
function vector(x,y,kind,index,width,height,n=8) {
  const stride=width/n;
  return `<g transform="translate(${x} ${y-height/2})" class="${kind}">${draw(n,i=>{
    const shade = .32+.65*(.5+.5*Math.sin((i+1)*2.21+index*4.2+Math.sin((index+1)*(i+1))*3+kind.charCodeAt(0)));
    return `<rect x="${stride*i}" width="${stride-1.6}" height="${height}" rx="2.2" fill="currentColor" opacity="${shade}"/>`;
  })}</g>`;
}
function wire(x,y,toX,toY,kind) {
  const dx=(toX-x)*.46;
  // Object-bounding-box gradients disappear on paths with zero height.
  const paint = y===toY ? '#7889fb' : `url(#${kind}Link)`;
  return `<path d="M${x} ${y} C${x+dx} ${y}, ${toX-dx} ${toY}, ${toX} ${toY}" fill="none" stroke="${paint}" stroke-width="1.55" opacity=".78"/>
    <circle cx="${x}" cy="${y}" r="2.8" class="${kind}" fill="currentColor"/>`;
}
function renderFlow() {
  const n=size(), count=pairsFor(variant), group=n/count;
  const height=n===16 ? 536 : 328;
  const row=height/n, span=height/count, dense=span<70;
  const gap=count===1?0:Math.min(74,(height-128)/(count-1));
  const stacked=stack(count,height);
  const small=matchMedia('(max-width: 800px)').matches;
  const short=t(`${n} 个查询头，每 ${group} 个使用同一套键值，共缓存 ${count} 套。`,
    `${n} query heads use ${count} K/V pairs, one pair per ${group} heads.`);
  const heading=(title,num)=>`${title} <small>× ${num}</small>`;
  $('#queries').innerHTML=heading(t('查询头','Query heads'),n);
  $('#pairs').innerHTML=heading(t('键值头','K/V heads'),count);
  const blocks = draw(count,j=>{
    const mid=(j+.5)*span;
    const dest=height/2+(j-(count-1)/2)*gap;
    const boxH=dense?row-6:Math.min(92,span-10);
    const center=boxH*.21;
    const pair = (kind,sign) => {
      const x=dense?(sign===-1?312:408):326;
      const y=dense?0:sign*center;
      return `<text x="${x}" y="${y}" class="${kind}">${kind.toUpperCase()}${j+1}</text>
        ${vector(x+(dense?35:38),y,kind,j,dense?51:108,dense?15:Math.min(24,boxH*.31),dense?4:8)}`;
    };
    return `<g data-group="${j}" class="cluster">
      ${draw(group,k=>{
        const index=j*group+k, y=(index+.5)*row;
        return `<g data-head="${index}" class="head">
          <text x="0" y="${y}" class="q">Q${index+1}</text>
          ${vector(41,y,'q',index,112,Math.min(24,row-9))}
          ${wire(161,y,303,mid,'q')}
        </g>`;
      })}
      <g transform="translate(0 ${mid})" class="pair">
        <rect x="303" y="${-boxH/2}" width="196" height="${boxH}" rx="${dense?6:11}" fill="white" stroke="#d9dbea"/>
        <circle cx="303" cy="0" r="4" fill="#9064fb"/>
        ${pair('k',-1)}${pair('v',1)}
      </g>
      ${small?'':wire(499,mid-(dense?5:center),631,dest-2,'k')+wire(499,mid+(dense?5:center),631,dest+2,'v')}
    </g>`;
  });
  $('#flow').innerHTML=`<svg viewBox="-2 0 ${small?510:848} ${height}" role="img" aria-label="${short}">${svgDefs}${blocks}${small?'':stacked}</svg>`;
  $('#compactStack').innerHTML=small?`<h2>KV Cache</h2><svg viewBox="618 0 226 ${height}" aria-hidden="true">${stacked}</svg>`:'';
}

function renderStats() {
  const n=size(), count=pairsFor(variant), dim=+$('#dims').value;
  const ratio=count/n*100, group=n/count;
  $('.ratio strong').textContent=ratio+'%';
  $('#bars').innerHTML=Object.keys(labels).map(mode=>`
    <div class="comparison ${variant===mode?'active':''}">
      <div><b>${mode}</b><span>${units(total(mode))}</span></div>
      <div class="track"><div style="width:${pairsFor(mode)/n*100}%"></div></div>
    </div>`).join('');
  $('#calc').textContent=`2 × ${count} × ${dim} × ${bytes()} B`;
  const explanation = variant==='MHA' ?
    t(`每个查询头独享一套键值，共缓存 ${count} 套。`,`Each head uses its own K/V pair, for a total of ${count} pairs.`):
    t(`每 ${group} 个查询头共享一套键值，缓存 ${count} 套即可，节省 <b>${100-ratio}%</b> 缓存空间。`,
      `Every ${group} heads share a K/V pair. Caching ${count} ${count===1?'pair':'pairs'} saves <b>${100-ratio}%</b> of MHA cache memory.`);
  $('.summary').innerHTML=`<strong>${variant} · ${t(...labels[variant])}</strong><span>${explanation}</span>`;
  $('#explanation').innerHTML=`
    <h2>${t('为什么共享键值能节省显存？','Why does sharing keys and values save memory?')}</h2>
    <p>${t(`生成下一个词时，每个<span class="q">查询头 Q</span> 都要用自己的问题去匹配过去的<span class="k">键 K</span>，再按匹配程度读取对应的<span class="v">值 V</span>。模型只需要缓存过去的键和值。多个查询头可以读取同一套缓存，提出的问题依然不同。`,
    'When generating a token, each <span class="q">query head Q</span> matches its query against past <span class="k">keys K</span> and reads the corresponding <span class="v">values V</span> according to those scores. Heads can ask different questions while reading the same cached keys and values.')}</p>
    <h3>${t('算一算每层每个 token 的缓存','Cache size per layer, per token')}</h3>
    <p>${t(`当前选择的 ${variant} 需要 ${count} 套键值。每套包含 K 和 V 两个向量，每个向量有 ${dim} 个数，每个数用 ${$('#precision').value} 存储，占 ${bytes()} 字节。`,`With ${variant}, store ${count} K/V ${count===1?'pair':'pairs'}. Each pair contains two vectors of ${dim} numbers, each using ${bytes()} ${bytes()===1?'byte':'bytes'} in ${$('#precision').value}.`)}</p>
    <div class="formula">${$('#calc').textContent} = ${format(total(variant))} B${total(variant)>=1024?' = '+units(total(variant)):''}</div>
    <p class="note">${t('图中每层紫色方块代表一套键值，向量色块仅作示意。缓存大小按原始数据量计算，不含量化参数和分配开销。1 KiB 等于 1,024 字节。','Each purple slab is a K/V pair. Vector cells are schematic. Sizes reflect raw data only and exclude quantization metadata and allocation overhead. One KiB equals 1,024 bytes.')}</p>
    <a href="./?lang=${L()}#step-3">${t('对照 Llama 3 8B 的 32 个查询头','Compare with the 32 heads of Llama 3 8B')} ↗</a>`;
}

let active=-1, timer;
function highlight(index) {
  active=index;
  const group=Math.floor(index*pairsFor(variant)/size());
  document.querySelectorAll('[data-group]').forEach(el=>{
    el.classList.toggle('dim', index>=0 && +el.dataset.group!==group);
    el.classList.toggle('selected', +el.dataset.group===group);
  });
  document.querySelectorAll('.head').forEach(el=>{
    el.classList.toggle('dim', index>=0 && +el.dataset.head!==index);
  });
}
function playback(run) {
  clearInterval(timer);
  timer=undefined;
  if(run){
    highlight((active+1)%size());
    timer=setInterval(()=>{
      if(active===size()-1) { playback(false); highlight(-1); }
      else highlight(active+1);
    },530);
  }
  const btn=$('#play');
  btn.title=btn.ariaLabel=run?t('暂停','Pause'):t('逐个演示查询头','Play through the heads');
  $('#play path').setAttribute('d',run?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 4.8Q6 3 7.8 4L21 11Q22.5 12 21 13L7.8 20Q6 21 6 19.2Z');
}
function render(){
  playback(false);
  active=-1;
  $('h1').innerHTML=t(`${size()} 个查询头，需要<span>几套 K/V</span>？`,`${size()} query heads. <span>How many K/V pairs?</span>`);
  document.querySelectorAll('.options button').forEach(el=>el.setAttribute('aria-pressed',String(el.textContent===variant)));
  renderFlow();
  renderStats();
}
function localize() {
  document.title=t('06 · 共享 K/V','06 · Sharing K/V')+' | LLM Visual Notes';
  for(const [id,label] of Object.entries({
    reset:t('重置实验','Reset experiment'),advance:t('下一个查询头','Next query head'),
    language:t('English','中文'),catalog:t('课程目录','Lessons'),map:t('全景图','Map')
  })) {
    const el=$('#'+id);
    el.title=el.ariaLabel=label;
  }
  const link=i=>'./?lang='+L()+'#step-'+(i+1);
  $('summary').ariaLabel=t('第 06 课目录','Lesson 06 contents');
  $('#steps').innerHTML=chapters.map((c,i)=>`<a href="${i===2?'#workbench':link(i)}" ${i===2?'aria-current="step"':''}>0${i+1}　${t(...c)}</a>`).join('');
  $('#prev').href=link(1);
  $('#prev').textContent='←　02　'+t(...chapters[1]);
  $('#next').href=link(3);
  $('#next').textContent='04　'+t(...chapters[3])+'　→';
  render();
}
$('.options').onclick=e=>{
  if(!e.target.matches('button'))return;
  variant=e.target.textContent;
  hostFrame?.dispatchEvent(new CustomEvent('variant',{detail:variant}));
  render();
};
$('#reset').onclick=()=>{
  variant='GQA';
  hostFrame?.dispatchEvent(new CustomEvent('variant',{detail:variant}));
  $('#heads').value='8';
  $('#dims').value='128';
  $('#precision').value='FP16';
  render();
};
$('#play').onclick=()=>playback(!timer);
$('#advance').onclick=()=>{playback(false);highlight((active+1)%size());};
$('#heads').onchange=render;
$('#dims').onchange=$('#precision').onchange=renderStats;
$('#language').onclick=()=>setLang(t('en','zh'));
$('#flow').onclick=e=>{
  const head=e.target.closest('.head');
  if(!head)return;
  playback(false);
  const index=+head.dataset.head;
  highlight(active===index?-1:index);
};
document.addEventListener('click',e=>{
  if(!e.target.closest('summary'))$('#chapters').open=false;
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') {$('#chapters').open=false; playback(false); highlight(-1);}
});
matchMedia('(max-width: 800px)').addEventListener('change',render);
addEventListener('langchange',localize);

// Keep the lesson's chapter navigation and use a single scroll surface.
if (params.has('embed')) {
  document.body.classList.add('embedded');
  new ResizeObserver(()=>{
    if (window.frameElement) window.frameElement.style.height=document.body.offsetHeight+'px';
  }).observe(document.body);
}
