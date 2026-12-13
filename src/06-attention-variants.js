const GIB=1024**3;
const C={layers:32,kv:8,hd:128,bytes:2,batch:32,seq:8192};
let nT=5,qv="GQA",vsel="GQA";
const per=(c)=>2*c.layers*c.kv*c.hd*c.bytes;
const VAR=[["MHA",8192,t=>t("每个 Q 头一套 K/V：32 套","one K/V per query head: 32 sets"),t=>t("2 × 32 头 × 128","2 × 32 heads × 128")],["GQA",2048,t=>t("4 个 Q 头一组共用：8 套","groups of 4 query heads share: 8 sets"),t=>t("2 × 8 头 × 128","2 × 8 heads × 128")],["MLA",576,t=>t("存一个 512 维压缩向量 + 64 维位置","store a 512-dim latent + 64 rope dims"),t=>"512 + 64"],["MQA",256,t=>t("所有 Q 头共用 1 套","all query heads share 1 set"),t=>t("2 × 1 头 × 128","2 × 1 head × 128")]];
const tot=(e)=>e*32*2*32*8192/GIB;
const lab=h=>`<p class="muted" style="margin:6px 0 0">${h}</p>`;
const note=h=>`<p class="muted note">${h}</p>`;
const link=(href,zh,en)=>`<a href="${href}">${t(zh,en)}</a>`;
const fmtB=b=>b>=GIB?(b/GIB).toFixed(2)+" GiB":b>=1024**2?(b/1024**2).toFixed(1)+" MiB":(b/1024).toFixed(1)+" KiB";
const FREE=(80e9-8.03e9*2);
const AT=[{"c": ["attn", "kv"], "ph": "infer", "n": ["缓存旧 token 的 K、V", "cache earlier K, V"]}, {"c": ["kv"], "ph": "infer", "n": ["每个 token 占多少显存", "memory per token"]}, {"c": ["attn", "kv"], "ph": "both", "n": ["K/V 头怎么共享", "how K/V heads are shared"]}, {"c": ["attn", "kv"], "ph": "both", "n": ["压缩后再还原", "compress, then unpack"]}, {"c": ["kv"], "ph": "infer", "n": ["四种方案的显存", "memory for all four"]}, {"c": ["kv"], "ph": "infer", "n": ["一张卡能服务几条请求", "requests per GPU"]}];
const SECS=[[["生成过程（可点）", "Generation (clickable)"], ["为什么能复用", "Why reuse works"], ["这一步要算几个", "How many to compute now"], ["小结", "Takeaway"]], [["一个 token 的字节数", "Bytes for one token"], ["乘上长度和 batch", "Times length and batch"], ["自己改改看", "Try your own numbers"]], [["Q 头和 K/V 头", "Query heads and K/V heads"], ["三种方案的缓存", "Cache for the three"], ["小结", "Takeaway"]], [["四种方案的缓存", "Cache for all four"], ["为什么不直接用 MQA", "Why not just MQA"], ["答案", "The answer"], ["代价是什么", "What it costs"]], [["一种方案的总账", "One variant's total"], ["四种一起比", "All four compared"]], [["当前长度怎么算", "The sum at this length"], ["换不同长度", "Across lengths"], ["小结", "Takeaway"]]];
const S=stepper({at:AT,secs:SECS,steps:[
 {nav:()=>t("为什么要缓存","Why cache"),
  title:()=>t(`生成第 ${nT+1} 个 token 时，要用到前面全部 ${nT} 个 token 的 K、V：存下来就不用重算`,`To generate token ${nT+1}, the model needs the K and V of all ${nT} earlier tokens: keep them and skip recomputing`),
  cond:()=>t("这是推理（一个字一个字往外生成）时的技巧，训练时整句并行算，用不到。K、V 就是第 04 课里每个词的“标签”和“内容”。","An inference trick (generating one token at a time); training processes whole sentences in parallel and doesn't need it. K and V are each token's “label” and “content” from lesson 04."),
  body:()=>`<div class="row"><button data-act="add">${t("生成下一个 token","Generate next token")}</button><button data-act="rst">${t("重来","Reset")}</button></div>`+
   lab(t(`① 新 token 拿自己的 q，和前面每个 token 的 k 打分，再按权重混合它们的 v（第 04 课的“打分”和“混合 V”）。蓝 = 本步新算，灰 = 从缓存读出：`,`① The new token scores its q against every earlier k, then mixes their v (lesson 04's Score and Mix V). Blue = computed now, grey = read from cache:`))+
   `<div class="scroll"><table class="mx"><tr><th></th>${Array.from({length:nT+1},(_,i)=>`<th>t${i+1}</th>`).join("")}</tr>${["K","V"].map(r=>`<tr><td class="rl">${r}</td>${Array.from({length:nT+1},(_,i)=>`<td style="background:${i===nT?"rgba(var(--pos),.55)":"var(--panel)"}">${i===nT?t("新","new"):t("缓存","cache")}</td>`).join("")}</tr>`).join("")}</table></div>`+
   lab(t("② 为什么旧的 K、V 可以直接复用？因为 causal mask：旧 token 看不到后面的词，新词加进来，它们的 K、V 一点不变。","② Why can old K and V be reused? The causal mask: old tokens can't see later ones, so a new token leaves their K and V unchanged.")+" "+link("../05-mask-multihead/#step-3","→ 第 05 课 · Causal mask","→ Lesson 05 · Causal mask"))+
   lab(t(`③ 这一步要算 K、V 的 token 数：`,`③ Tokens whose K and V must be computed in this step:`))+
   bars([{label:t("不缓存：全部重算","no cache: recompute all"),value:nT+1,text:String(nT+1),warn:true},{label:t("缓存：只算新的","cache: new one only"),value:1,text:"1",focus:true}],{max:15})+
   note(t("省下的是计算，代价是显存：每个 token 的 K、V 都要一直存着。下一步算这笔账。KV Cache 的完整机制在第 09 课。","It saves compute but costs memory: every token's K and V must be kept. The next step does that sum. The full KV-cache mechanism is lesson 09.")+" "+link("../09-kv-cache/","→ 第 09 课","→ Lesson 09")),
  after:st=>{st.querySelector('[data-act="add"]').onclick=()=>{nT=Math.min(14,nT+1);S.render()};st.querySelector('[data-act="rst"]').onclick=()=>{nT=5;S.render()}}},
 {nav:()=>t("一个 token 存多少","Bytes per token"),
  title:()=>{const p=per(C);return t(`Llama-3-8B 每个 token 要缓存 ${(p/1024).toFixed(0)} KiB；${C.batch} 条 × ${C.seq.toLocaleString()} token 一共 ${(p*C.batch*C.seq/GIB).toFixed(2)} GiB`,`Llama-3-8B caches ${(p/1024).toFixed(0)} KiB per token; ${C.batch} requests × ${C.seq.toLocaleString()} tokens = ${(p*C.batch*C.seq/GIB).toFixed(2)} GiB`)},
  cond:()=>t("先把公式里每一项的意思说清楚，再算总账。1 KiB = 1024 字节，1 GiB = 1024³ 字节（约 10.7 亿）。","Each factor of the formula first, then the total. 1 KiB = 1024 bytes, 1 GiB = 1024³ bytes (about 1.07 billion)."),
  body:()=>{const f=[["layers",t("层数","layers")],["kv",t("KV 头数","KV heads")],["hd","head_dim"],["bytes",t("每元素字节","bytes/elem")],["batch","batch"],["seq",t("序列长度","seq len")]];const p=per(C);
   const rows=[["2",t("K 和 V 各存一份","one K and one V")],[C.layers,t("每一层都有自己的 K、V","every layer has its own K, V")],[C.kv,t(`KV 头数：要存几套 k、v。<a href="../05-mask-multihead/#step-5">第 05 课第 5 步</a>讲过，每个头有自己的一套 k、v。Llama-3-8B 有 32 个 query 头，普通多头（MHA）就要存 32 套；它让每 4 个 query 头共用一套 k、v，所以只存 8 套（这种做法叫 GQA，细讲在<a href="#step-3">本课第 3 步</a>；第 03 课的 Qwen2.5-1.5B 是 12 个 query 头共用 2 套）`,`KV heads: how many sets of k, v are stored. <a href="../05-mask-multihead/#step-5">Lesson 05, step 5</a> showed each head has its own k and v. Llama-3-8B has 32 query heads, so plain multi-head (MHA) would store 32 sets; it lets every 4 query heads share one k, v set, so it stores 8 (this is GQA, explained in <a href="#step-3">step 3</a>; lesson 03's Qwen2.5-1.5B has 12 query heads sharing 2 sets)`)],[C.hd,t("每个头的向量有 128 个数","each head's vector has 128 numbers")],[C.bytes,t("BF16 格式，每个数占 2 字节","BF16: 2 bytes per number")]];
   return lab(t("① 一个 token 要缓存的字节数 = 下面五项相乘：","① Bytes cached per token = these five factors multiplied:"))+
    `<div class="scroll"><table class="mx"><tr><th>${t("因子","factor")}</th><th style="text-align:left">${t("意思","meaning")}</th></tr>${rows.map(([v,m])=>`<tr><td>${v}</td><td style="text-align:left;font-family:var(--sans)">${m}</td></tr>`).join("")}</table></div>`+
    `<div class="calc">2 × ${C.layers} × ${C.kv} × ${C.hd} × ${C.bytes} = ${big(p)} ${t("字节","bytes")} = ${(p/1024).toFixed(1)} KiB</div>`+
    lab(t("② 一条请求有多少 token，就乘多少；同时服务多少条请求（batch），再乘多少：","② Multiply by the tokens in a request, then by the number of requests served at once (batch):"))+
    `<div class="calc">${t("单条请求","one request")}:  ${(p/1024).toFixed(0)} KiB × ${C.seq.toLocaleString()} = ${fmtB(p*C.seq)}\n${t("整个 batch","whole batch")}: ${fmtB(p*C.seq)} × ${C.batch} = ${fmtB(p*C.seq*C.batch)}</div>`+
    lab(t("③ 自己改改看（默认是 Llama-3-8B 的真实配置）：","③ Try your own numbers (defaults: Llama-3-8B's real config):"))+
    `<div class="kv">${f.map(([k,n])=>`<div><span>${n}</span><input type="number" data-c="${k}" value="${C[k]}" style="width:100%"></div>`).join("")}</div>
    <div class="row"><button data-act="r">${t("恢复 Llama-3-8B","Reset to Llama-3-8B")}</button><button data-act="mha">${t("假设它用 MHA（32 个 KV 头）","Pretend it used MHA (32 KV heads)")}</button></div>`},
  after:st=>{st.querySelectorAll("[data-c]").forEach(e=>e.onchange=()=>{C[e.dataset.c]=Math.max(1,+e.value||1);S.render()});
   st.querySelector('[data-act="r"]').onclick=()=>{Object.assign(C,{layers:32,kv:8,hd:128,bytes:2,batch:32,seq:8192});S.render()};
   st.querySelector('[data-act="mha"]').onclick=()=>{C.kv=32;S.render()}}},
 {nav:()=>"MHA · GQA · MQA",
  experiment:{
    title:()=>t("共享键值实验","K/V sharing experiment"),
    caption:()=>t("第 3 步 · 32 个查询头的算例","STEP 03 · 32-HEAD EXAMPLE"),
    url:()=>"../06-preview/lab.html?embed=1&lang="+L()+"&variant="+qv,
    select:mode=>{if(["MHA","GQA","MQA"].includes(mode)&&mode!==qv){qv=mode;S.render()}}
  },
  title:()=>({MHA:t("MHA：32 个 Q 头各配一套 K/V，最贵的起点","MHA: each of 32 query heads has its own K/V, the expensive starting point"),GQA:t("GQA：每 4 个 Q 头共用一套 K/V，缓存缩到 1/4","GQA: every 4 query heads share one K/V, cache cut to 1/4"),MQA:t("MQA：32 个 Q 头共用 1 套 K/V，缓存缩到 1/32","MQA: all 32 query heads share one K/V, cache cut to 1/32")})[qv],
  cond:()=>t("要省显存，只能少存 K/V。Q 一个都不能少：每个头的 q 是它自己的“问题”；K/V 是被查的“资料”，几个头查同一份资料，效果损失不大。多头的概念见第 05 课。","To save memory, store fewer K/V. Queries can't be cut: each head's q is its own question; K/V is the material being searched, and several heads can share one copy with little loss. Multi-head basics: lesson 05."),
  body:()=>{const g={MHA:32,GQA:8,MQA:1}[qv],pr=32/g;const col=(i)=>i===0?"var(--focus)":"var(--grey)";
   return `<div class="row">${["MHA","GQA","MQA"].map(v=>`<button data-v="${v}" class="${v===qv?"sel":""}">${v}</button>`).join("")}</div>`+
   lab(t(`① 上排 = 32 个查询头（一个都没少），下排 = 要缓存的 K/V 头。蓝色是第 1 组：这 ${pr} 个 Q 头共用 kv1。`,`① Top = 32 query heads (none removed), bottom = cached K/V heads. Blue = group 1: these ${pr} query heads share kv1.`))+
   `<div><p class="muted" style="margin:4px 0">Q × 32</p><div class="chips">${Array.from({length:32},(_,i)=>`<span style="border-color:${col(Math.floor(i/pr))}">q${i+1}</span>`).join("")}</div><p class="muted" style="margin:8px 0 4px">K/V × ${g}</p><div class="chips">${Array.from({length:g},(_,i)=>`<span style="border-color:${col(i)};background:${i===0?"var(--focus)":"var(--panel)"};color:${i===0?"#fff":"var(--ink)"}">kv${i+1}</span>`).join("")}</div></div>`+
   lab(t(`② 三种放在一起：每层每个 token 要缓存的数字个数 = 2 × KV 头数 × 128。当前选的是 ${qv}：`,`② All three: numbers cached per layer per token = 2 × KV heads × 128. Selected: ${qv}:`))+
   bars([["MHA",32],["GQA",8],["MQA",1]].map(([n,k])=>({label:`${n}（${k} ${t("个 KV 头","KV heads")}）`,value:2*k*128,text:`2 × ${k} × 128 = ${big(2*k*128)}`,focus:n===qv})),{max:8192})+
   note(t("第 03 课的 Qwen2.5-1.5B 就是 GQA：12 个 Q 头，2 个 KV 头。","Lesson 03's Qwen2.5-1.5B is GQA too: 12 query heads, 2 KV heads.")+" "+link("../03-transformer-overview/#step-3","→ 第 03 课 · 参数账","→ Lesson 03 · Parameter bill"))},
  after:st=>st.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{qv=b.dataset.v;
    document.querySelector(".demo")?.dispatchEvent(new CustomEvent("choose",{detail:qv}));
    S.render()})},
 {nav:()=>"MLA",
  title:()=>t("MLA：不存 K/V 本身，只存一个 576 维的压缩向量，用的时候再还原","MLA: store a 576-dim compressed vector instead of K/V, reconstruct when needed"),
  cond:()=>t("思路像存压缩包：每个 token 只存一个小向量，计算注意力时再乘一个矩阵，展开成每个头的 K/V。DeepSeek-V2/V3 用的就是它。现阶段知道这个思路就够了。","Like storing a zip file: keep one small vector per token, and multiply by a matrix to unpack per-head K/V when attention runs. Used by DeepSeek-V2/V3. The idea is enough for now."),
  body:()=>lab(t("① 每层每个 token 要缓存的数字个数（同一骨架：head_dim 128）：","① Numbers cached per layer per token (same skeleton: head_dim 128):"))+
   bars(VAR.map(([n,e,d,f])=>({label:n,value:e,text:`${f(t)} = ${big(e)}`,focus:n==="MLA"})),{max:8192})+
   lab(t("② 为什么不干脆用最省的 MQA？","② Why not just use MQA, which stores the least?"))+
   note(t("MQA 只有 1 套 K/V，所有头看到的“资料”一模一样，效果会下降。MLA 存得比 MQA 多（576 对 256），但还原后每个头有各自不同的 K/V，效果接近 MHA。其中 64 维单独存位置信息（RoPE，第 08 课）。","MQA keeps one K/V, so every head sees identical material and quality drops. MLA stores more (576 vs 256), but after unpacking each head gets its own K/V, close to MHA quality. 64 of the dims carry position info separately (RoPE, lesson 08).")+" "+link("../08-positional-encoding/","→ 第 08 课","→ Lesson 08"))+
   lab(t("③ 代价是什么：MLA 用计算换显存。效果不比 MHA 差（DeepSeek-V2 论文的对比），代价在计算和工程上：","③ What it costs: MLA trades compute for memory. Quality is not worse than MHA (DeepSeek-V2's comparison); the cost is in compute and engineering:"))+
   `<div class="scroll"><table class="mx"><tr><th style="text-align:left">${t("代价","cost")}</th><th style="text-align:left">${t("一句话","in one line")}</th></tr><tr><td class="rl" style="text-align:left">${t("多算","More compute")}</td><td style="text-align:left;font-family:var(--sans);white-space:normal">${t("用的时候要先“解压”，注意力在五百多维的压缩空间里算，计算量变大。生成时 GPU 主要卡在搬数据，所以仍划算。","Unpacking costs compute: attention runs in a 500-plus-dim compressed space. Worth it because decoding is limited by moving data, not by arithmetic.")}</td></tr><tr><td class="rl" style="text-align:left">${t("和 RoPE 冲突","Clashes with RoPE")}</td><td style="text-align:left;font-family:var(--sans);white-space:normal">${t("位置旋转让“合并矩阵”的技巧失效，只好单独拆出 64 维存位置，结构更复杂。","The position rotation breaks the matrix-merging trick, so 64 dims are split off to carry position; a more complex design.")}</td></tr><tr><td class="rl" style="text-align:left">${t("工程门槛高","Hard to engineer")}</td><td style="text-align:left;font-family:var(--sans);white-space:normal">${t("要专门的计算内核；多卡时压缩向量按头切不开，每张卡都要存一整份。","Needs dedicated kernels; across GPUs the shared vector cannot be split by head, so every GPU stores all of it.")}</td></tr><tr><td class="rl" style="text-align:left">${t("必须训练时就用","Must be built in")}</td><td style="text-align:left;font-family:var(--sans);white-space:normal">${t("是模型结构的选择，不能直接套在现成的 GQA 模型上。","It is an architecture choice; it cannot be bolted onto an existing GQA model.")}</td></tr></table></div>`},
 {nav:()=>t("四种放在一起","All four"),
  title:()=>t("batch 32 × 8K 上下文：MHA 要 128 GiB，超出一张 H100；GQA 32 GiB，MLA 9 GiB，MQA 只要 4 GiB","batch 32 × 8K context: MHA needs 128 GiB, more than one H100; GQA 32 GiB, MLA 9 GiB, MQA only 4 GiB"),
  cond:()=>t("同一骨架：32 层、head_dim 128、BF16、batch 32、每条 8192 token。比的是：整批请求的 KV Cache 一共占多少显存。选一个看它怎么算：","Same skeleton: 32 layers, head_dim 128, BF16, batch 32, 8192 tokens each. Compared: total KV-cache memory for the whole batch. Pick one to see the sum:"),
  body:()=>{const v=VAR.find(x=>x[0]===vsel),e=v[1];
   return `<div class="row">${VAR.map(([n])=>`<button data-s="${n}" class="${n===vsel?"sel":""}">${n}</button>`).join("")}</div>`+
   lab(t(`① ${vsel} 的总账（每层每 token ${big(e)} 个数，上一步）：`,`① ${vsel}'s total (${big(e)} numbers per layer per token, previous step):`))+
   `<div class="calc">${big(e)} × 32 ${t("层","layers")} × 2 ${t("字节","bytes")} = ${fmtB(e*64)} / token\n${fmtB(e*64)} × 8192 token × 32 ${t("条","requests")} = ${tot(e).toFixed(2)} GiB</div>`+
   lab(t("② 四种一起比。虚线 = 一张 H100 的 80 GB ≈ 74.5 GiB（还没算模型权重），橙色 = 一张卡装不下：","② All four. Dashed = one H100's 80 GB ≈ 74.5 GiB (weights not yet counted); orange = doesn't fit on one card:"))+
   bars(VAR.map(([n,e])=>({label:n,value:tot(e),text:`${tot(e).toFixed(2)} GiB · ${t("MHA 的","of MHA ")} 1/${(8192/e).toFixed(1)}`,warn:tot(e)>74.5,focus:n===vsel&&tot(e)<=74.5})),{max:130,ref:{value:74.5,label:"H100 80 GB ≈ 74.5 GiB"}})},
  after:st=>st.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{vsel=b.dataset.s;S.render()})},
 {nav:()=>t("并发账","Concurrency"),
  title:()=>{const g=Math.floor(FREE/(2*32*8*128*2*C.seq)),m=Math.floor(FREE/(2*32*32*128*2*C.seq));return t(`一张 H100 跑 Llama-3-8B、每条 ${C.seq.toLocaleString()} token：GQA 能同时服务 ${g} 条，换成 MHA 只剩 ${m} 条`,`One H100 running Llama-3-8B at ${C.seq.toLocaleString()} tokens each: GQA serves ${g} requests at once, MHA only ${m}`)},
  cond:()=>t("问题：一张 80 GB 的 H100 显卡，最多能同时处理几条请求？显存先装模型权重，剩下的全给 KV Cache（估算，忽略激活值等其他开销）。拖动改变每条请求的长度：","Question: how many requests can one 80 GB H100 handle at once? Memory holds the weights first; the rest goes to KV cache (an estimate, ignoring activations and other overhead). Drag to change request length:"),
  body:()=>{const L=[1024,2048,4096,8192,16384,32768,65536,131072];const g=L.map(s=>FREE/(2*32*8*128*2*s)),m=L.map(s=>FREE/(2*32*32*128*2*s));const pg=2*32*8*128*2*C.seq,pm=2*32*32*128*2*C.seq;
   return `<div class="row"><input type="range" id="sq" min="0" max="${L.length-1}" step="1" value="${Math.max(0,L.indexOf(C.seq))}" style="flex:1"><b>${C.seq.toLocaleString()} tokens</b></div>`+
   lab(t(`① 当前长度 ${C.seq.toLocaleString()} token 的算法：`,`① The sum at ${C.seq.toLocaleString()} tokens:`))+
   `<div class="calc">${t("可用显存","free memory")} = 80 GB − ${t("权重","weights")} 8.03B × 2 ${t("字节","bytes")} ≈ ${(FREE/GIB).toFixed(1)} GiB
GQA: ${t("每条","per request")} 128 KiB × ${C.seq.toLocaleString()} = ${fmtB(pg)} → ${(FREE/GIB).toFixed(1)} GiB ÷ ${fmtB(pg)} ≈ ${Math.floor(FREE/pg)} ${t("条","requests")}
MHA: ${t("每条","per request")} 512 KiB × ${C.seq.toLocaleString()} = ${fmtB(pm)} → ${(FREE/GIB).toFixed(1)} GiB ÷ ${fmtB(pm)} ≈ ${Math.floor(FREE/pm)} ${t("条","requests")}</div>`+
   lab(t("② 换不同长度：横轴 = 每条请求的 token 数，纵轴 = 能同时服务的请求数（两个轴都是对数轴），竖虚线 = 当前长度，水平虚线 = 1 条：","② Across lengths: x = tokens per request, y = requests served at once (both log axes); vertical dashed = current length, horizontal dashed = 1 request:"))+
   lineChart([{name:"GQA",xs:L,ys:g,focus:true,dots:true},{name:"MHA",xs:L,ys:m,warn:true,dots:true}],{logx:true,logy:true,xticks:[1024,8192,131072],xfmt:v=>v>=1024?(v/1024)+"K":v,yfmt:v=>v>=1?Math.round(v):v.toFixed(2),yticks:[1,10,100],xrefs:[{x:C.seq,label:""}],refs:[{y:1,label:""}],xlabel:t("每条请求的 token 数（对数轴）","tokens per request (log)"),ylabel:t("可同时服务的请求数","concurrent requests"),h:260})+
   note(t("128K 上下文时 MHA 连 1 条都装不下（线掉到 1 以下），GQA 还能跑 3 条。这就是长上下文模型几乎都用 GQA 或 MLA 的原因（长上下文见第 12 课）。","At 128K context MHA can't fit even one request (the line drops below 1), while GQA still runs 3. That is why long-context models almost all use GQA or MLA (long context: lesson 12)."))},
  after:st=>{const L=[1024,2048,4096,8192,16384,32768,65536,131072];st.querySelector("#sq").oninput=e=>{C.seq=L[+e.target.value];S.render()}}}
]});
