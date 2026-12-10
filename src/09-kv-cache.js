const B=[[64,362.24,1312.87,3.62],[128,270.46,1302.94,4.82],[256,203.46,1059.98,5.21],[512,126.58,955.55,7.55],[1024,67.31,907.92,13.49],[1900,31.76,810.21,25.51]];
const PD=[[128,0.004877,26245,0.000741],[512,0.013607,37628,0.001095],[1024,0.023721,43169,0.001266]];
let cache=false,sub=0,edit=-1;
const N=8;
const SEG=[["系统提示","System prompt",40],["用户 1","User 1",18],["助手 1","Assistant 1",30],["用户 2","User 2",14]];
const S=stepper({steps:[
 {nav:()=>t("重复劳动","Wasted work"),
  title:()=>cache?t(`带 cache：生成 ${N} 个 token 只算 ${N} 次新的 K/V`,`With cache: generating ${N} tokens computes only ${N} new K/V`):t(`不带 cache：生成 ${N} 个 token 要算 ${N*(N+1)/2} 次 K/V，前文被反复重抄`,`Without cache: generating ${N} tokens computes K/V ${N*(N+1)/2} times, re-reading the prefix again and again`),
  cond:()=>t("行 = 第几步生成，列 = 序列中的位置。蓝 = 这一步需要重新计算 K/V 的位置。","Rows = generation step, columns = position. Blue = positions whose K/V are computed in that step."),
  body:()=>`<div class="row"><button data-act="c0" class="${cache?"":"sel"}">${t("不带 cache","no cache")}</button><button data-act="c1" class="${cache?"sel":""}">${t("带 cache","with cache")}</button></div>
   <div class="scroll"><table class="mx">${Array.from({length:N},(_,r)=>`<tr><td class="rl">${t("第","step ")}${r+1}${t(" 步","")}</td>${Array.from({length:N},(_,c)=>`<td style="width:30px;${c<=r?(!cache||c===r?"background:rgba(var(--pos),.55)":"background:var(--panel)"):""}">${c<=r?(cache&&c<r?"↺":""):""}</td>`).join("")}</tr>`).join("")}</table></div>
   <p class="muted">${t("↺ = 直接从缓存读出。总工作量从 n(n+1)/2 降到 n。","↺ = read from the cache. Total work drops from n(n+1)/2 to n.")}</p>`,
  after:st=>{st.querySelector('[data-act="c0"]').onclick=()=>{cache=false;S.render()};st.querySelector('[data-act="c1"]').onclick=()=>{cache=true;S.render()}}},
 {nav:()=>t("读 · 拼 · 写","Read · concat · write"),
  title:()=>[t("① 读：从缓存取出前面 5 个 token 的 K、V","① Read: take the K, V of the 5 earlier tokens from the cache"),t("② 拼：只为新 token 算 1 份 k、v，接到后面","② Concat: compute k, v for the new token only and append it"),t("③ 写：把 6 个 token 的 K、V 写回缓存，下一步接着用","③ Write: store K, V for 6 tokens back in the cache for the next step"),t("④ 算注意力：新 token 的 q 只有 1 行，和全部 6 个 k 打分","④ Attend: the new token's single q row scores against all 6 k")][sub],
  cond:()=>t("一次 Decode 步：缓存里已有 5 个 token，新来 1 个。分数矩阵从 [:T, :T] 变为 [S−T:S, :S]（S = 缓存长度 + 新 token 数）。","One decode step: 5 tokens cached, 1 new. The score slice changes from [:T, :T] to [S−T:S, :S] (S = cache length + new tokens)."),
  body:()=>{const cell=(i,kind)=>`<td style="width:34px;${kind==="new"?"background:rgba(var(--pos),.6)":kind==="old"?"background:rgba(var(--pos),.18)":""}">${i<5?"t"+(i+1):"t6"}</td>`;
   const rowKV=(lab,showNew,showOld)=>`<tr><td class="rl">${lab}</td>${Array.from({length:6},(_,i)=>i<5?(showOld?cell(i,"old"):"<td></td>"):(showNew?cell(i,"new"):"<td></td>")).join("")}</tr>`;
   return `<div class="row">${[0,1,2,3].map(k=>`<button data-sub="${k}" class="${k===sub?"sel":""}">${["①","②","③","④"][k]}</button>`).join("")}</div>
   <div class="scroll"><table class="mx">${rowKV("K",sub>=1,true)}${rowKV("V",sub>=1,true)}${sub===3?`<tr><td class="rl">q(t6) · K</td>${Array.from({length:6},(_,i)=>`<td style="background:rgba(var(--pos),.45)">✓</td>`).join("")}</tr>`:""}</table></div>
   <div class="calc">${["cache_k, cache_v = cache[layer]            # (B, H, 5, hs)","k_new, v_new = proj(x_t6)                    # (B, H, 1, hs)\nk = cat([cache_k, k_new], dim=2)             # (B, H, 6, hs)","cache[layer] = (k, v)                        # 6 tokens stored","att = q_t6 @ k.transpose(-2, -1) / sqrt(hs)  # (B, H, 1, 6)"][sub]}</div>`},
  after:st=>st.querySelectorAll("[data-sub]").forEach(b=>b.onclick=()=>{sub=+b.dataset.sub;S.render()})},
 {nav:()=>t("先验证","Verify first"),
  title:()=>t("先证明结果不变：贪心生成 100 个 token，逐个一致，logits 最大误差 8.58e−6","Prove nothing changed: 100 greedy tokens match one by one; max logits error 8.58e−6"),
  cond:()=>t("同一个 checkpoint（第 2000 步）、同一个 prompt，有 cache 与无 cache 两条路径各生成 100 个 token。","Same checkpoint (step 2000), same prompt; generate 100 tokens with and without cache."),
  body:()=>`<div class="kv"><div class="focus"><b>True</b><span>${t("100 个 token 逐个一致","all 100 tokens identical")}</span></div><div class="focus"><b>8.58e−06</b><span>${t("每步 logits 最大误差（浮点舍入）","max per-step logits error (float rounding)")}</span></div><div class="focus"><b>True</b><span>${t("与 generate(top_k=1) 一致","matches generate(top_k=1)")}</span></div></div>
   <div class="calc">${esc("用户：你好，我买的X200输送泵订单 ORD-1340，财务要求提供合同和发票才能付尾款。\n客服：收到，我们会把本单的合同扫描件和发票副本发送到您的邮箱，一般当天可以发出。")}</div>`},
 {nav:()=>t("测速","Speed"),
  title:()=>t("生成越长差距越大：64 个 token 快 3.6 倍，1900 个 token 快 25.5 倍","The longer the output, the bigger the gap: 3.6× faster at 64 tokens, 25.5× at 1,900"),
  cond:()=>t("CPU 实测，prompt 64 个 token。纵轴 = 每秒生成的 token 数（对数轴）。","Measured on CPU, 64-token prompt. Y = tokens generated per second (log axis)."),
  body:()=>lineChart([{name:t("无 cache","no cache"),xs:B.map(x=>x[0]),ys:B.map(x=>x[1]),warn:true,dots:true},{name:t("有 cache","with cache"),xs:B.map(x=>x[0]),ys:B.map(x=>x[2]),focus:true,dots:true}],{logx:true,logy:true,yticks:[30,100,300,1000],xticks:[64,128,256,512,1024,1900],xlabel:t("生成长度（对数轴）","generated tokens (log)"),ylabel:"tokens / s",h:260})+
   bars(B.map((x,k)=>({label:`${x[0]} tokens`,value:x[3],text:`${x[3].toFixed(1)}×`,focus:k===B.length-1})),{max:26})},
 {nav:()=>"Prefill vs Decode",
  title:()=>t("“首字慢”：1024 个 token 的 prompt 要先 Prefill 23.7 ms；之后每个字只要 1.3 ms","Slow first token: a 1,024-token prompt needs 23.7 ms of prefill; each later token takes only 1.3 ms"),
  cond:()=>t("CPU 实测。Prefill 一次并行处理整个 prompt（算力密集，每秒 2.6–4.3 万 token）；Decode 每步只处理 1 个 token（带宽密集）。","Measured on CPU. Prefill processes the whole prompt in parallel (compute-bound, 26–43K tokens/s); decode handles one token per step (bandwidth-bound)."),
  body:()=>PD.map(([p,pf,tps,dc])=>`<p class="muted" style="margin:10px 0 2px">prompt = ${p} tokens</p>`+bars([{label:t("首字等待 Prefill","first-token wait (prefill)"),value:pf*1000,text:`${(pf*1000).toFixed(1)} ms`,warn:true},{label:t("之后每个字 Decode","each later token (decode)"),value:dc*1000,text:`${(dc*1000).toFixed(2)} ms`,focus:true}],{max:25})).join("")},
 {nav:()=>t("显存对账","Memory check"),
  title:()=>t("实测缓存 6,291,456 字节，与第 06 课的公式一分不差","Measured cache: 6,291,456 bytes, exactly what lesson 06's formula predicts"),
  cond:()=>t("MiniGPT：4 层、4 个头 × 48 维（= 192）、FP32 = 4 字节，缓存 1024 个 token。","MiniGPT: 4 layers, 4 heads × 48 dims (= 192), FP32 = 4 bytes, 1,024 cached tokens."),
  body:()=>`<div class="calc">2 × 4 ${t("层","layers")} × 4 ${t("头","heads")} × 48 × 4 ${t("字节","bytes")} × 1024 tokens = ${big(2*4*4*48*4*1024)}</div><div class="kv"><div class="focus"><b>6,291,456</b><span>${t("实测","measured")}</span></div><div class="focus"><b>6,291,456</b><span>${t("公式","formula")}</span></div></div>`},
 {nav:()=>t("复用边界","Reuse boundary"),
  title:()=>edit<0?t("多轮对话里，只要前缀原样，旧缓存就能直接复用","In a multi-turn chat, the old cache is reusable as long as the prefix is unchanged"):t(`改动「${t(SEG[edit][0],SEG[edit][1])}」：它以及之后的缓存全部作废`,`Editing “${t(SEG[edit][0],SEG[edit][1])}” invalidates its cache and everything after it`),
  cond:()=>t("点某一段表示“改动它”。K 是按绝对位置旋转过的（RoPE），前面一变，后面每个 token 的位置和内容都可能变，所以只能复用改动点之前的部分。","Click a segment to edit it. Cached K are rotated by absolute position (RoPE); change something early and every later token may differ, so only the part before the edit can be reused."),
  body:()=>{const tot=SEG.reduce((a,b)=>a+b[2],0);return `<div class="row"><button data-act="r">${t("不改动","no edit")}</button></div><div style="display:flex;gap:4px;margin:10px 0">${SEG.map((s,k)=>`<div data-seg="${k}" role="button" tabindex="0" style="cursor:pointer;flex:${s[2]};padding:10px 6px;border-radius:8px;text-align:center;font-size:13px;color:#fff;background:${edit>=0&&k>=edit?"var(--hot)":"var(--focus)"}">${esc(t(s[0],s[1]))}</div>`).join("")}</div>
   <p class="muted">${t("蓝 = 可复用；橙 = 需要重新 Prefill。","Blue = reusable; orange = must be prefilled again.")} ${edit>=0?t(`需要重算 ${SEG.slice(edit).reduce((a,b)=>a+b[2],0)} / ${tot} 份。`,`${SEG.slice(edit).reduce((a,b)=>a+b[2],0)} of ${tot} units recomputed.`):""}</p>`},
  after:st=>{st.querySelectorAll("[data-seg]").forEach(e=>e.onclick=()=>{edit=+e.dataset.seg;S.render()});st.querySelector('[data-act="r"]').onclick=()=>{edit=-1;S.render()}}}
]});
