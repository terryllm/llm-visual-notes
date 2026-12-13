const $=selector=>document.querySelector(selector);
const orbit=document.documentElement.dataset.view==='orbit';
const arrow='<svg viewBox="0 0 24 24"><path d="M3 12h17M14 5l7 7-7 7"/></svg>';
const chapters=[
  ['缓存原理','Why cache'],['显存计算','Memory'],['共享 K/V','Sharing K/V'],
  ['MLA 压缩','Compression'],['方案对比','Comparison'],['并发估算','Concurrency']
];
const variants=[
  ['MHA',8,'多头注意力','Multi-head'],
  ['GQA',2,'分组查询注意力','Grouped-query'],
  ['MQA',1,'多查询注意力','Multi-query']
];
const chapter=i=>'./?lang='+L()+'#step-'+(i+1);
const requested=new URLSearchParams(location.search).get('variant');
let selected=variants.findIndex(([v])=>v===requested);
if (selected<0) selected=1;
if(!orbit) $('#cover').innerHTML=coverArt();
$('#logo').innerHTML=orbit?
  '<g fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="18" cy="18" rx="17" ry="7" transform="rotate(-38 18 18)"/><ellipse cx="18" cy="18" rx="17" ry="7" transform="rotate(38 18 18)"/></g><circle cx="18" cy="18" r="3" fill="currentColor"/>':
  '<path fill="currentColor" d="m1 10 16-8 16 8-16 8zm0 3 14.5 7.3v14L1 27zm18 7.3L33 13v6l-14 7zm0 9L33 22v5l-14 7z"/>';
function selectVariant(i) {
  selected=i;
  const [name,count]=variants[i];
  const ratio=count/8;
  const alternate=new URL($('footer a').href);
  alternate.searchParams.set('variant',name);
  $('footer a').href=alternate.href;
  document.querySelectorAll('#choices button').forEach((btn,j)=>btn.ariaPressed=String(i===j));
  $('#plot').innerHTML=orbit?orbitDiagram(count):atlasDiagram(count);
  $('#input').textContent=t('查询头','Query heads')+' × 8';
  $('#output').textContent=t('键值头','K/V heads')+' × '+count;
  const notes=[
    t('每个查询头都有独立的 K/V，8 个头需要 8 套。','Each query has its own K/V pair. Eight heads store eight pairs.'),
    t('每 4 个查询头共用一套 K/V，8 个头只需 2 套。','Four query heads share a K/V pair. Eight heads store two pairs.'),
    t('全部 8 个查询头共用一套 K/V。','All eight query heads share a single K/V pair.')
  ];
  $('#explain').textContent=notes[i];
  $('#plot').ariaLabel=notes[i];
  $('#plot').setAttribute('role','img');
  const label=t('相对 MHA 的缓存用量','Cache relative to MHA');
  const meter=`<div class="meter" aria-hidden="true">${repeat(8,j=>`<i class="${j<count?'lit':''}"></i>`)}</div>`;
  $('#result').innerHTML=orbit?
    `<p>${notes[i]}</p><div class="readout"><span>${label}</span>${meter}<strong>${100*ratio}%</strong></div>`:
    `<span>${label}</span>${meter}<strong>${100*ratio}%</strong>`;
}
function render() {
  const course=t('注意力变体与 KV Cache','Attention and KV Cache');
  const part=i=>t(...chapters[i]);
  document.title='06 · '+course+' | LLM Visual Notes';
  $('.crumb').textContent='06　/　'+course;
  for(const [el,label] of [['#courses',t('课程目录','Lessons')],['#map',t('全景图','Map')],['#language',t('EN','中文')]]){
    $(el+' span').textContent=label;
    $(el).ariaLabel=label;
  }
  $('.eyebrow span').textContent=t('Transformer 架构　/　1.3.4','Transformer architecture　/　1.3.4');
  $('h1').innerHTML=t('注意力变体与','Attention and')+' <em>KV Cache</em>';
  $('.hero p').textContent=t('四种注意力机制，怎样用更少的显存记住上下文？','How do four attention variants keep context in less memory?');
  $('#toc .wrap').innerHTML=chapters.map((_,i)=>i===2?
    `<span aria-current="step"><b>03</b>${part(i)}</span>`:
    `<a href="${chapter(i)}"><b>0${i+1}</b>${part(i)}</a>`).join('');
  $('#position').innerHTML=`<i></i><span>${t('第 06 课 · 注意力变体','06 · Attention')}　</span> ${t('第 03 步　/　共 06 步','STEP 03　/　06')}`;
  $('h2').innerHTML=orbit?t('查询头如何<br>共享 K/V？','How do heads <br>share K/V?'):
    t('8 个查询头，<br>需要几套 K/V？','8 query heads. <br>How many K/V pairs?');
  $('#intro').textContent=t('每个查询头（Q）都提出自己的问题，但它们可以共用同一套键（K）和值（V）。','Each query head (Q) asks its own question. Multiple heads can share the same key (K) and value (V).');
  $('#choices').ariaLabel=t('切换注意力机制','Select attention variant');
  $('#choices').innerHTML=variants.map(([v,n,zh,en],i)=>
    `<button data-index="${i}"><b>${v}</b>${orbit?`<span>${t(zh,en)}</span><i></i>`:''}</button>`).join('');
  $('.pager').innerHTML=`<a href="${chapter(1)}">${arrow}${part(1)}</a>
    <span>${orbit ? repeat(6,i=>`<i class="${i===2?'now':''}"></i>`):'03　/　06'}</span>
    <a href="${chapter(3)}">${part(3)}${arrow}</a>`;
  $('footer').innerHTML=`<span>${t('示例固定 8 个查询头，每个头的维度和精度相同。','Example with eight query heads, equal dimensions and precision.')}</span>
  <a href="?view=${orbit?'atlas':'orbit'}&lang=${L()}">${orbit?t('查看图解手册版','View atlas'):t('查看光路实验室版','View orbit')} ↗</a>`;
  selectVariant(selected);
}
$('#choices').onclick=e=>{
  const button=e.target.closest('button');
  if(button)selectVariant(+button.dataset.index);
};
$('#language').onclick=()=>setLang(t('en','zh'));
addEventListener('langchange',render);
