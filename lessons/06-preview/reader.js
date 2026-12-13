// The unchanged lesson source calls stepper with its original bilingual content.
const {big,bars,lineChart} = LV;
const byId = id => document.getElementById(id);
const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
const titles = [
  ['为什么要缓存','Why cache?'],
  ['每个 token 存多少','Memory per token'],
  ['K/V 头的共享方式','Sharing K/V heads'],
  ['MLA 的压缩方法','Compression in MLA'],
  ['四种方案对比','Comparing variants'],
  ['显存与并发量','Memory and concurrency']
];
const variants = {
  MHA: ['多头注意力','Multi-head attention',8],
  GQA: ['分组查询注意力','Grouped-query attention',2],
  MQA: ['多查询注意力','Multi-query attention',1]
};
let night = false;
function setTheme(dark) {
  night = dark;
  document.documentElement.dataset.theme = night ? 'dark' : 'light';
  byId('theme').innerHTML = night
    ? icon('M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2')
    : icon('M21 14A9.2 9.2 0 0 1 10 3 9.2 9.2 0 1 0 21 14Z');
  byId('theme').ariaLabel = night ? t('浅色模式','Light mode') : t('深色模式','Dark mode');
}
byId('theme').onclick = () => setTheme(!night);
byId('lang').onclick = () => setLang(t('en','zh'));
const menu = byId('toggle');
function fold(open) { menu.setAttribute('aria-expanded', String(open)); }
const compact = matchMedia('(max-width:840px)');
function syncMenu(){
  menu.disabled = !compact.matches;
  fold(!compact.matches);
}
compact.addEventListener('change',syncMenu);
syncMenu();
menu.onclick = () => fold(menu.getAttribute('aria-expanded') !== 'true');
byId('links').onclick = () => { if(compact.matches)fold(false); };

// Keep eight query heads fixed in the small example. Each path maps one query to its K/V pair.
function drawing(mode) {
  const count = variants[mode][2], group = 8/count;
  const label = t(`8 个查询头分成 ${count} 组，每组 ${group} 个查询头对应一套键和值。`,
    `8 query heads in ${count} groups. Each group of ${group} uses one key and value pair.`);
  const queries = [], pairs = [], lines = [];
  for(let i=0; i<8; i++){
    const k = Math.floor(i/group), color = k%2 ? 'slate' : 'rust';
    const x = 100*i+50, end = (k+.5)*group*100;
    queries.push(`<span class="${color}">Q<sub>${i+1}</sub></span>`);
    lines.push(`<path class="${color}" d="M${x} 0 C${x} 56 ${end} 44 ${end} 100" vector-effect="non-scaling-stroke"/>`);
    if(i%group===0) pairs.push(`<span class="${color}">KV<sub>${k+1}</sub></span>`);
  }
  return `<div class="diagram" role="img" aria-label="${label}">
    <div class="legend">${t('查询头','Query heads')} <b>× 8</b></div>
    <div class="nodes">
      <div class="query">${queries.join('')}</div>
      <svg viewBox="0 0 800 100" preserveAspectRatio="none">${lines.join('')}</svg>
      <div class="pair ${count===8?'individual':''}" style="--count:${count}">${pairs.join('')}</div>
    </div>
    <div class="legend">${t('键值头','K/V heads')} <b>× ${count}</b></div>
  </div>`;
}

function sharing(mode) {
  const [zh,en] = variants[mode];
  const description = {
    MHA: t('每个查询头独享一套 K/V，8 个头需要缓存 8 套。','Each query head has its own K/V pair. Eight heads store eight pairs.'),
    GQA: t('每 4 个头共用一套 K/V，缓存仅为 MHA 的 <strong>1/4</strong>。','Every four query heads share a K/V pair, using <strong>1/4</strong> of the MHA cache.'),
    MQA: t('8 个头共用一套 K/V，缓存仅为 MHA 的 <strong>1/8</strong>。','All eight query heads share a K/V pair, using <strong>1/8</strong> of the MHA cache.')
  };
  const entries = Object.keys(variants);
  return `<p class="intro">${t('每个查询头（Q）都提出自己的问题，但多个头可以共用同一套键（K）和值（V）。切换下方的注意力机制，看看 8 个查询头分别需要缓存几套 K/V。','Each query head (Q) asks its own question. Several heads can share the same keys (K) and values (V). Switch between variants to see how many K/V pairs eight heads need.')}</p>
    <figure id="experiment">
      <div class="barhead">
        <div class="switch" role="group" aria-label="${t('注意力机制','Attention variant')}">
          ${entries.map(v=>`<button data-mode="${v}" aria-pressed="${mode===v}">${v}</button>`).join('')}
        </div>
        <button id="enlarge" class="tool" aria-label="${t('放大图解','Expand diagram')}">${icon('M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6')}</button>
      </div>
      ${drawing(mode)}
      <figcaption aria-live="polite">
         <b>${t(zh,en)}</b><span>${description[mode]}</span>
      </figcaption>
    </figure>
    <section class="example">
      <h3>${t('换成 32 个查询头呢？','What changes with 32 query heads?')}</h3>
      <p>${t('以 Llama 3 8B 的 32 个查询头为例，每个头有 128 维。每层每个 token 都要存一份 K 和一份 V，下面比较三种方案要缓存的数值个数。','Consider a model with 32 query heads of 128 dimensions each, like Llama 3 8B. Each layer stores both K and V for each token. Compare the number of cached values per layer and token.')}</p>
      ${bars(entries.map((name)=>{
        const kv = {MHA:32,GQA:8,MQA:1}[name];
        return {label:name,value:2*kv*128,focus:mode===name,text:`2 × ${kv} × 128 = ${big(2*kv*128)}`};
      }))}
      <p>${t('Llama 3 8B 采用 GQA，32 个查询头分成 8 组。第 03 课的 Qwen2.5-1.5B 也用 GQA，它把 12 个查询头分成 2 组。','Llama 3 8B uses GQA with 32 query heads in eight groups. Qwen2.5-1.5B uses 12 heads in two groups.')}
      <a href="../03-transformer-overview/#step-3">${t('回看第 03 课','Revisit lesson 03')} ↗</a></p>
    </section>`;
}

function stepper({steps}) {
  let mode = 'GQA';
  const readStep = () => /^#step-[1-6]$/.test(location.hash) ? +location.hash.slice(-1)-1 : 2;
  let idx = readStep();
  const name = i => t(...titles[i]);
  const content = byId('content');
  const target = i => i<0 ? '../05-mask-multihead/' : i>=steps.length ? '../07-minigpt/' : '#step-'+(i+1);
  const adjacent = i => i<0 ? t('上一课','Previous lesson') : i>=steps.length ? t('下一课','Next lesson') : name(i);
  function render() {
    setTheme(night);
    byId('lang').ariaLabel=t('English','中文');
    document.title = t('06 · 注意力变体与 KV Cache','06 · Attention and the KV Cache')+' — LLM Visual Notes';
    byId('catalog').ariaLabel=t('课程目录','Lessons');
    byId('map').ariaLabel=t('全景图','Map');
    byId('current').textContent='0'+(idx+1)+' / 06';
    byId('links').innerHTML = steps.map((_,i)=>
      `<a href="${target(i)}" ${idx===i?'aria-current="step"':''}><span>0${i+1}</span>${name(i)}</a>`).join('');
    byId('topic').textContent= idx===2 ? t('查询头如何共享 K/V？','How do query heads share K/V?') : name(idx);
    byId('original').href='../06-attention-variants/#step-'+(idx+1);
    for(const [id,i] of [['prev',idx-1],['next',idx+1]]){
      byId(id).href=target(i);
      byId(id).ariaLabel=byId(id).title=adjacent(i);
    }
    byId('bottom').innerHTML=`<a href="${target(idx-1)}">← ${adjacent(idx-1)}</a><a href="${target(idx+1)}">${adjacent(idx+1)} →</a>`;
    if(idx===2) {
      content.dataset.step=idx;
      content.innerHTML=sharing(mode);
      content.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
        mode=btn.dataset.mode;
        const updated=document.createElement('template');
        updated.innerHTML=sharing(mode);
        content.querySelectorAll('[data-mode]').forEach(b=>b.ariaPressed=String(b===btn));
        for(const selector of ['.diagram','figcaption','.bars']){
          const live=content.querySelector(selector);
          const next=updated.content.querySelector(selector);
          if(selector==='figcaption') live.innerHTML=next.innerHTML;
          else live.replaceWith(next);
        }
      });
      function enlarge() {
        const figure=byId('experiment');
        const dlg=document.createElement('dialog');
        dlg.ariaLabel=byId('topic').textContent;
        figure.before(dlg);
        dlg.append(figure);
        const close=byId('enlarge');
        close.ariaLabel=t('关闭','Close');
        close.innerHTML=icon('M5 5l14 14M5 19 19 5');
        close.onclick=()=>dlg.close();
        dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
        dlg.onclose=()=>{
          dlg.replaceWith(figure);
          render();
          byId('enlarge').focus({preventScroll:true});
        };
        dlg.showModal();
      }
      byId('enlarge').onclick=enlarge;
    } else {
      const step=steps[idx], focus=document.activeElement;
      const html=`<h3 class="take">${step.title()}</h3><p class="cond">${step.cond()}</p><div class="body">${step.body()}</div>`;
      // Preserve the active input while dragging the slider or editing a factor.
      if (focus.matches('input') && content.contains(focus) && content.dataset.step===String(idx)) {
        const fresh=document.createElement('template');
        fresh.innerHTML=html;
        for (const selector of ['.take','.calc','.fig','.row b']) {
          const parts=fresh.content.querySelectorAll(selector);
          content.querySelectorAll(selector).forEach((old,i)=>old.replaceWith(parts[i]));
        }
        LVG.close();
        return;
      }
      content.dataset.step=idx;
      content.innerHTML=html;
      step.after?.(content);

    }
    LVG.close();
    LVG.annotate(content,'.intro,.example p,.cond,.body p');
  }
  addEventListener('langchange',render);
  addEventListener('hashchange',()=>{
    idx=readStep();
    render();
    syncMenu();
    byId('topic').focus({preventScroll:true});
    document.querySelector('.reader').scrollIntoView();
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||e.target.closest('input,button,select,textarea,abbr'))return;
    const delta = e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
    if(delta && steps[idx+delta]) location.hash=target(idx+delta);
  });
  render();
  return {render};
}
