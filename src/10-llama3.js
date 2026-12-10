const DIFF=[["LayerNorm → RMSNorm","LayerNorm → RMSNorm",t=>t("不减均值，只除以均方根；没有 bias","no mean subtraction, divide by RMS only; no bias")],["GELU-FFN → SwiGLU","GELU-FFN → SwiGLU",t=>t("FFN 加一道门","a gate inside the FFN")],["绝对位置 → RoPE","absolute positions → RoPE",t=>t("每层旋转 Q、K（第 08 课）","rotate Q, K in every layer (lesson 08)")],["MHA → GQA","MHA → GQA",t=>t("KV 头共享（第 06 课）","shared KV heads (lesson 06)")],["KV Cache 进入注意力层","KV cache inside attention",t=>t("存旋转后的 K/V，只存 KV 头数份","store rotated K/V, once per KV head")]];
const CF={"Llama-3.2-1B":{emb:0.263,att:0.168,ffn:0.805,tot:1.236},"Qwen2.5-1.5B":{emb:0.233,att:0.154,ffn:1.156,tot:1.544},"Qwen2.5-7B":{emb:0.545,att:0.822,ffn:5.703,tot:7.616}};
let act="SiLU",model="Llama-3.2-1B";
const silu=x=>x/(1+Math.exp(-x)),gelu=x=>0.5*x*(1+Math.tanh(Math.sqrt(2/Math.PI)*(x+0.044715*x**3))),relu=x=>Math.max(0,x);
const xs=Array.from({length:61},(_,i)=>-4+i*8/60);
const S=stepper({steps:[
 {nav:()=>t("5 个 diff","Five diffs"),
  title:()=>t("从第 07 课的 MiniGPT 到 Llama 3，只改 5 处","From lesson 07's MiniGPT to Llama 3: just five changes"),
  cond:()=>t("后面每一步讲一个 diff 的动机和效果。","Each following step covers one diff: why, and what changes."),
  body:()=>`<div class="kv">${DIFF.map((d,k)=>`<div class="${k===0?"focus":""}"><b style="font-size:16px">${k+1}. ${esc(t(d[0],d[1]))}</b><span>${esc(d[2](t))}</span></div>`).join("")}</div>`},
 {nav:()=>"RMSNorm",
  title:()=>t("RMSNorm 不减均值：输出均值 0.86（LayerNorm 是 0），但均方根仍是 1，参数少一半","RMSNorm skips the mean: output mean 0.86 (LayerNorm: 0), yet RMS is still 1 and parameters are halved"),
  cond:()=>t("课程脚本：输入形状 (2, 4, 192)，均值约 5、标准差约 3。RMSNorm(x) = x / √(mean(x²)) · w；与 PyTorch 官方 nn.RMSNorm 逐元素一致。","Course script: input shape (2, 4, 192), mean ≈ 5, std ≈ 3. RMSNorm(x) = x / √(mean(x²)) · w; matches PyTorch's nn.RMSNorm element-wise."),
  body:()=>`<div class="kv"><div><b>4.9637</b><span>${t("输入均值","input mean")}</span></div><div class="focus"><b>1.000</b><span>${t("RMSNorm 输出的均方根","RMSNorm output RMS")}</span></div><div class="focus"><b>0.8624</b><span>${t("RMSNorm 输出均值","RMSNorm output mean")}</span></div><div><b>0.0</b><span>${t("LayerNorm 输出均值","LayerNorm output mean")}</span></div></div>`+
   bars([{label:"RMSNorm",value:192,text:t("192 个参数（只有 weight）","192 params (weight only)"),focus:true},{label:"LayerNorm",value:384,text:t("384 个参数（weight + bias）","384 params (weight + bias)")}],{max:400})},
 {nav:()=>"SwiGLU",
  title:()=>t("SwiGLU = 一条支路过 SiLU 当“门”，乘上另一条支路；中间维 768 → 512，参数量不变（294,912）","SwiGLU = one branch through SiLU acts as a gate on another; hidden 768 → 512 with the same 294,912 parameters"),
  cond:()=>t("以第 07 课的 192 维为例：GELU-FFN 用 2 个矩阵（192×768、768×192）；SwiGLU 用 3 个（W₁、W₃：192×512，W₂：512×192）。下图：三种激活函数（页面计算）。","With lesson 07's 192 dims: GELU-FFN uses 2 matrices (192×768, 768×192); SwiGLU uses 3 (W₁, W₃: 192×512; W₂: 512×192). Below: three activations (computed in-page)."),
  body:()=>`<div class="calc">GELU-FFN: 2 × 192 × 768 = ${big(2*192*768)}\nSwiGLU:   3 × 192 × 512 = ${big(3*192*512)}\nSwiGLU(x) = W₂( SiLU(x·W₁) ⊙ (x·W₃) )</div>`+
   `<div class="row">${["SiLU","GELU","ReLU"].map(a=>`<button data-a="${a}" class="${a===act?"sel":""}">${a}</button>`).join("")}</div>`+
   lineChart([{name:"ReLU",xs,ys:xs.map(relu),focus:act==="ReLU"},{name:"GELU",xs,ys:xs.map(gelu),focus:act==="GELU",dash:true},{name:"SiLU",xs,ys:xs.map(silu),focus:act==="SiLU"}],{ymin:-1,ymax:4,xticks:[-4,-2,0,2,4],refs:[{y:0,label:"0"}],h:220,xlabel:"x"}),
  after:st=>st.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{act=b.dataset.a;S.render()})},
 {nav:()=>"RoPE",
  title:()=>t("RoPE 不再加到输入上，而是在每一层旋转 Q 和 K；V 不转","RoPE is no longer added to the input; it rotates Q and K in every layer, not V"),
  cond:()=>t("MiniGPT 在 Embedding 处加一张可学习位置表；Llama 3 删掉它，改在每层注意力里对 q、k 做旋转（原理见第 08 课）。","MiniGPT adds a learned position table at the embedding; Llama 3 removes it and rotates q, k inside every attention layer (see lesson 08)."),
  body:()=>`<div class="flow"><span class="st">x</span><span class="ar">→</span><span class="st">W_q, W_k, W_v</span><span class="ar">→</span><span class="st hit">rotate(q, pos)<br>rotate(k, pos)</span><span class="ar">→</span><span class="st">q · k / √d</span><span class="ar">→</span><span class="st">softmax · v</span></div><p class="muted"><a href="../08-positional-encoding/">${t("→ 第 08 课：RoPE 的表针","→ Lesson 08: RoPE's clock hands")}</a></p>`},
 {nav:()=>"GQA + Cache",
  title:()=>t("4 个 Q 头配 2 个 KV 头：K/V 投影只有一半宽，缓存缩小 2 倍，结果误差仅 4.77e−7","4 query heads with 2 KV heads: K/V projections are half width, the cache shrinks 2×, output error only 4.77e−7"),
  cond:()=>t("课程脚本：dim 192、每头 48 维、最长 64。全量前向与逐 token 加 cache 的输出对比。","Course script: dim 192, 48 per head, max length 64. Full forward vs token-by-token with cache."),
  body:()=>`<div class="kv"><div><b>192 × 192</b><span>${t("W_q 形状（满宽）","W_q shape (full)")}</span></div><div class="focus"><b>96 × 192</b><span>${t("W_k / W_v 形状（一半宽）","W_k / W_v shape (half)")}</span></div><div class="focus"><b>(1, 2, 64, 48)</b><span>${t("cache_k：只存 2 个 KV 头","cache_k: only 2 KV heads stored")}</span></div><div><b>4.77e−07</b><span>${t("全量 vs 增量最大误差","full vs incremental max error")}</span></div></div>
   <p class="muted">${t("计算时用 repeat_kv 把每个 KV 头复制给 2 个 Q 头；缓存里只存原始的 2 份，并且存的是已经旋转过的 K。","At compute time repeat_kv copies each KV head to 2 query heads; the cache stores only the original 2, and stores K already rotated.")}</p>`},
 {nav:()=>t("读 config 算参数","Params from config"),
  title:()=>{const c=CF[model];return t(`${model}：FFN 占 ${(c.ffn/c.tot*100).toFixed(1)}%，总计 ${c.tot} B`,`${model}: FFN is ${(c.ffn/c.tot*100).toFixed(1)}% of ${c.tot} B`)},
  cond:()=>t("按 config.json 逐块累加（单位：十亿参数）。Qwen2.5-7B 的输入、输出两张词表不共享，总计里多了一份 LM Head。","Summed block by block from config.json (billions). Qwen2.5-7B does not tie its embeddings, so the total includes a separate LM head."),
  body:()=>{const c=CF[model];return `<div class="row">${Object.keys(CF).map(k=>`<button data-mo="${k}" class="${k===model?"sel":""}">${k}</button>`).join("")}</div>`+
   bars([{label:"FFN",value:c.ffn,text:`${c.ffn} B · ${(c.ffn/c.tot*100).toFixed(1)}%`,focus:true},{label:"Embedding",value:c.emb,text:`${c.emb} B`},{label:"Attention",value:c.att,text:`${c.att} B`}],{max:c.tot})},
  after:st=>st.querySelectorAll("[data-mo]").forEach(b=>b.onclick=()=>{model=b.dataset.mo;S.render()})},
 {nav:()=>t("KV Cache 账","KV bill"),
  title:()=>t("Llama-3.2-1B 跑 8K 上下文：GQA 每条 0.25 GiB；若用 MHA 要 1 GiB，batch 32 时 8 GiB 对 32 GiB","Llama-3.2-1B at 8K context: GQA needs 0.25 GiB per request; MHA would need 1 GiB; at batch 32, 8 GiB vs 32 GiB"),
  cond:()=>t("16 层、8 个 KV 头（MHA 假设 32 个）、head_dim 64、BF16。","16 layers, 8 KV heads (MHA hypothetically 32), head_dim 64, BF16."),
  body:()=>bars([{label:"GQA · batch 1",value:0.25,text:"0.25 GiB",focus:true},{label:"MHA · batch 1",value:1,text:"1.00 GiB"},{label:"GQA · batch 32",value:8,text:"8.00 GiB",focus:true},{label:"MHA · batch 32",value:32,text:"32.00 GiB",warn:true}],{max:32})+
   `<div class="calc">2 × 16 × 8 × 64 × 2 × 8192 = ${big(2*16*8*64*2*8192)} B = 0.25 GiB</div>`}
]});
