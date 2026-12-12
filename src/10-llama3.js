const DIFF=[["LayerNorm","RMSNorm",t=>t("不减均值，只除以均方根；没有 bias","no mean subtraction, divide by RMS only; no bias"),2],["GELU-FFN（2 个矩阵）","SwiGLU（3 个矩阵）",t=>t("FFN 里加一道“门”","a gate inside the FFN"),3],["输入处加位置表","每层旋转 Q、K（RoPE）",t=>t("位置变成旋转角度（第 08 课）","position becomes a rotation angle (lesson 08)"),4],["MHA","GQA",t=>t("几个 Q 头共用一套 K/V（第 06 课）","query heads share K/V (lesson 06)"),5],["缓存写在模型外面","KV Cache 写进注意力层",t=>t("存旋转后的 K/V，只存 KV 头数份","store rotated K/V, once per KV head"),5]];
const DIFFEN=[["LayerNorm","RMSNorm"],["GELU-FFN (2 matrices)","SwiGLU (3 matrices)"],["position table at the input","rotate Q, K in every layer (RoPE)"],["MHA","GQA"],["cache outside the model","KV cache inside attention"]];
const CF={"Llama-3.2-1B":{h:2048,l:16,qh:32,kv:8,hd:64,ff:8192,v:128256,tie:true,bias:false,emb:0.263,att:0.168,ffn:0.805,tot:1.236},
 "Qwen2.5-1.5B":{h:1536,l:28,qh:12,kv:2,hd:128,ff:8960,v:151936,tie:true,bias:true,emb:0.233,att:0.154,ffn:1.156,tot:1.544},
 "Qwen2.5-7B":{h:3584,l:28,qh:28,kv:4,hd:128,ff:18944,v:152064,tie:false,bias:true,emb:0.545,att:0.822,ffn:5.703,tot:7.616}};
let act="SiLU",model="Llama-3.2-1B",gx=1.5;
const silu=x=>x/(1+Math.exp(-x)),gelu=x=>0.5*x*(1+Math.tanh(Math.sqrt(2/Math.PI)*(x+0.044715*x**3))),relu=x=>Math.max(0,x);
const xs=Array.from({length:61},(_,i)=>-4+i*8/60);
const lab=h=>`<p class="muted" style="margin:6px 0 0">${h}</p>`;
const note=h=>`<p class="muted note">${h}</p>`;
const link=(href,zh,en)=>`<a href="${href}">${t(zh,en)}</a>`;
const XN=[2,4,6,8];
const AT=[{"c": ["norm", "ffn", "attn", "kv"], "ph": "both", "n": ["5 处改动", "five diffs"]}, {"c": ["norm"], "ph": "both", "n": ["LayerNorm → RMSNorm", "LayerNorm → RMSNorm"]}, {"c": ["ffn"], "ph": "both", "n": ["GELU-FFN → SwiGLU", "GELU-FFN → SwiGLU"]}, {"c": ["pos", "attn"], "ph": "both", "n": ["位置表 → RoPE", "position table → RoPE"]}, {"c": ["attn", "kv"], "ph": "infer", "n": ["GQA + 缓存", "GQA + cache"]}, {"c": ["emb", "attn", "ffn"], "ph": "both", "n": ["从 config 算参数", "parameters from config"]}, {"c": ["kv"], "ph": "infer", "n": ["KV Cache 显存", "KV-cache memory"]}];
const SECS=[[["5 处改动", "Five changes"], ["小结", "Takeaway"]], [["手算 [2, 4, 6, 8]", "Work out [2, 4, 6, 8]"], ["真实对比", "Real comparison"], ["参数量", "Parameters"], ["小结", "Takeaway"]], [["门怎么工作（可拖动）", "How the gate works (drag)"], ["三种激活函数", "Three activations"], ["参数量持平", "Same parameter count"], ["公式", "Formula"]], [["MiniGPT", "MiniGPT"], ["Llama 3", "Llama 3"], ["小结", "Takeaway"]], [["投影矩阵的宽度", "Projection widths"], ["缓存的形状", "Cache shape"], ["结果不变", "Same result"], ["小结", "Takeaway"]], [["config 里的字段", "Fields in config"], ["一块一块算", "Block by block"], ["各块占比", "Share per block"], ["小结", "Takeaway"]], [["代入公式", "Plug into the formula"], ["并发对比", "Concurrency compared"], ["回顾第 06 课", "Back to lesson 06"]]];
const S=stepper({at:AT,secs:SECS,steps:[
 {nav:()=>t("5 个 diff","Five diffs"),
  title:()=>t("从第 07 课的 MiniGPT 到 Llama 3，只改 5 处","From lesson 07's MiniGPT to Llama 3: just five changes"),
  cond:()=>t("Llama 3（以及 Qwen、Mistral 等）不是新物种：骨架还是第 03、07 课那个 Block，只是换了 5 个零件。这一课逐个看为什么换、换完有什么不同，最后学会读 config.json。","Llama 3 (and Qwen, Mistral, …) is not a new species: the skeleton is still the block from lessons 03 and 07, with five parts swapped. This lesson looks at why each was swapped and what changes, then how to read config.json."),
  body:()=>lab(t("① 左右对照：","① Side by side:"))+
   `<div class="scroll"><table class="mx"><tr><th></th><th>${t("MiniGPT（第 07 课）","MiniGPT (lesson 07)")}</th><th style="color:var(--focus)">Llama 3</th><th style="text-align:left">${t("改了什么","what changes")}</th></tr>${DIFF.map((d,k)=>`<tr><td class="rl">${k+1}</td><td>${esc(t(d[0],DIFFEN[k][0]))}</td><td style="color:var(--focus);font-weight:600">${esc(t(d[1],DIFFEN[k][1]))}</td><td style="text-align:left;font-family:var(--sans)">${esc(d[2](t))} · <a href="#step-${d[3]}">${t("第 "+d[3]+" 步","step "+d[3])}</a></td></tr>`).join("")}</table></div>`+
   note(t("Block 的结构图（主线 + 残差弧线）完全不变，改的都是车间里面的零件。","The block diagram (main path + residual arcs) is unchanged; only parts inside the workshops change.")+" "+link("../07-minigpt/#step-1","→ 第 07 课 · Block 结构","→ Lesson 07 · Block layout"))},
 {nav:()=>"RMSNorm",
  title:()=>t("RMSNorm 不减均值：输出均值不再是 0，但“音量”（均方根）同样调到 1，参数少一半","RMSNorm skips the mean: the output mean is no longer 0, but the “volume” (RMS) is still set to 1, with half the parameters"),
  cond:()=>t("Norm 的作用是给每个 token 的数字“调音量”（第 03 课）。LayerNorm 做两件事：先减均值，再除以标准差；RMSNorm 只做一件：除以均方根（第 05 课算过的那种“平方 → 平均 → 开根号”）。","Norm sets the “volume” of each token's numbers (lesson 03). LayerNorm does two things: subtract the mean, divide by the std; RMSNorm does one: divide by the root mean square (the square → average → root from lesson 05)."),
  body:()=>{const mu=XN.reduce((a,b)=>a+b,0)/4,sd=Math.sqrt(XN.reduce((a,b)=>a+(b-mu)**2,0)/4),rms=Math.sqrt(XN.reduce((a,b)=>a+b*b,0)/4),ln=XN.map(v=>(v-mu)/sd),rn=XN.map(v=>v/rms);
   return lab(t("① 用 4 个数 [2, 4, 6, 8] 手算一遍：","① Work it out on four numbers [2, 4, 6, 8]:"))+
   `<div class="calc">LayerNorm: ${t("均值","mean")} = ${mu}, ${t("标准差","std")} = √${(sd*sd).toFixed(0)} = ${sd.toFixed(3)}  →  (x − ${mu}) ÷ ${sd.toFixed(3)} = [${ln.map(v=>num(v,2)).join(", ")}]
RMSNorm:   ${t("均方根","RMS")} = √((4+16+36+64) ÷ 4) = √30 = ${rms.toFixed(3)}  →  x ÷ ${rms.toFixed(3)} = [${rn.map(v=>num(v,2)).join(", ")}]</div>`+
   lab(t("② 课程脚本的真实对比（输入 (2, 4, 192)，均值约 5）。两者的“音量”都调成了 1，区别在均值：","② The course script's real comparison (input (2, 4, 192), mean ≈ 5). Both set the volume to 1; they differ in the mean:"))+
   bars([{label:t("LayerNorm 输出均值","LayerNorm out mean"),value:0,text:"0.0"},{label:t("RMSNorm 输出均值","RMSNorm out mean"),value:0.8624,text:"0.8624",focus:true},{label:t("RMSNorm 输出均方根","RMSNorm out RMS"),value:1,text:"1.000",focus:true}],{max:1.2})+
   lab(t("③ 每层的可学习参数（192 维时）：","③ Learnable parameters per norm (at 192 dims):"))+
   bars([{label:"LayerNorm",value:384,text:t("384（weight + bias）","384 (weight + bias)")},{label:"RMSNorm",value:192,text:t("192（只有 weight）","192 (weight only)"),focus:true}],{max:400})+
   note(t("实践发现“减均值”这步对效果帮助不大，去掉后更省算力。第 03 课的 Qwen 用的也是 RMSNorm。课程脚本验证了手写版本与 PyTorch 官方 nn.RMSNorm 逐元素一致。","In practice subtracting the mean adds little, and dropping it saves compute. Lesson 03's Qwen uses RMSNorm too. The course script checks the hand-written version matches PyTorch's nn.RMSNorm element by element.")+" "+link("../03-transformer-overview/#step-2","→ 第 03 课 · Block 里面","→ Lesson 03 · Inside a block"))}},
 {nav:()=>"SwiGLU",
  title:()=>t("SwiGLU = 一条支路当“门”，乘上另一条支路；中间维 768 → 512，参数量不变（294,912）","SwiGLU = one branch acts as a gate on another; hidden 768 → 512 at the same 294,912 parameters"),
  cond:()=>t("FFN 是“先放大、再压回”的车间 2。老式 FFN：放大 → 激活函数 → 压回。SwiGLU 把“放大”拆成并排的两条：一条算内容，一条经过 SiLU 变成 0 附近到很大的“门”，两者逐个相乘，再压回。第 03 课提过 Qwen 的 FFN 有 3 个矩阵，就是这个。","The FFN is workshop 2, “expand, then shrink”. Classic FFN: expand → activation → shrink. SwiGLU splits “expand” into two parallel branches: one computes content, the other goes through SiLU to become a gate (near 0 up to large); multiply element-wise, then shrink. Lesson 03 noted Qwen's FFN has 3 matrices: this is why."),
  body:()=>{const g=silu(gx);return lab(t("① 门是怎么工作的：拖动“门”支路的值 a，看它放行多少内容（内容支路 b 取 2.0）：","① How the gate works: drag the gate branch value a and see how much content passes (content branch b = 2.0):"))+
   `<div class="row"><label>a <input type="range" id="gx" min="-4" max="4" step="0.5" value="${gx}"></label><b>${gx}</b></div>`+
   `<div class="calc">SiLU(a) = a ÷ (1 + e^−a) = ${num(g,3)}   →   ${t("输出","output")} = SiLU(a) × b = ${num(g,3)} × 2.0 = ${num(g*2,3)}</div>`+
   lab(t(`② 三种激活函数的形状：横轴 = 输入，纵轴 = 输出，水平虚线 = 0。当前高亮 ${act}（蓝），灰 = 另外两种：`,`② Shapes of three activations: x = input, y = output, dashed = 0. Highlighted: ${act} (blue), grey = the others:`))+
   `<div class="row">${["SiLU","GELU","ReLU"].map(a=>`<button data-a="${a}" class="${a===act?"sel":""}">${a}</button>`).join("")}</div>`+
   lineChart([{name:"ReLU",xs,ys:xs.map(relu),focus:act==="ReLU"},{name:"GELU",xs,ys:xs.map(gelu),focus:act==="GELU",dash:true},{name:"SiLU",xs,ys:xs.map(silu),focus:act==="SiLU"}],{ymin:-1,ymax:4,yticks:[-1,0,1,2,3,4],xticks:[-4,-2,0,2,4],refs:[{y:0,label:""}],h:220,xlabel:t("输入","input"),ylabel:t("输出","output")})+
   lab(t("③ 多了一个矩阵，参数会变多吗？把中间维从 768 缩到 512，正好持平（以 192 维为例）：","③ Does the extra matrix add parameters? Shrinking the hidden size from 768 to 512 keeps it even (at 192 dims):"))+
   bars([{label:"GELU-FFN",value:2*192*768,text:"2 × 192 × 768 = "+big(2*192*768)},{label:"SwiGLU",value:3*192*512,text:"3 × 192 × 512 = "+big(3*192*512),focus:true}],{max:300000})+
   note("SwiGLU(x) = W₂( SiLU(x·W₁) ⊙ (x·W₃) )　"+link("../03-transformer-overview/#step-3","→ 第 03 课 · 参数账","→ Lesson 03 · Parameter bill"))},
  after:st=>{st.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{act=b.dataset.a;S.render()});st.querySelector("#gx").oninput=e=>{gx=+e.target.value;S.render()}}},
 {nav:()=>"RoPE",
  title:()=>t("RoPE 不再加到输入上，而是在每一层旋转 Q 和 K；V 不转","RoPE is no longer added to the input; it rotates Q and K in every layer, not V"),
  cond:()=>t("位置信息放在哪里，两者不同。MiniGPT 在最开头给每个字加一张可学习的位置表（第 07 课）；Llama 3 删掉它，改在每层注意力里旋转 q、k（第 08 课的表针）。","Where position enters differs. MiniGPT adds a learned position table to each character at the very start (lesson 07); Llama 3 removes it and rotates q, k inside every attention layer (lesson 08's clock hands)."),
  body:()=>lab(t("① MiniGPT：位置只在入口加一次","① MiniGPT: position added once at the entrance"))+
   `<div class="flow"><span class="st">${t("查表","lookup")}</span><span class="ar">→</span><span class="st hit">+ ${t("位置表","position table")}</span><span class="ar">→</span><span class="st">Block × 4</span></div>`+
   lab(t("② Llama 3：入口不加，每一层的注意力里都转一次","② Llama 3: nothing at the entrance, a rotation in every layer's attention"))+
   `<div class="flow"><span class="st">x</span><span class="ar">→</span><span class="st">W_q, W_k, W_v</span><span class="ar">→</span><span class="st hit">rotate(q, pos)<br>rotate(k, pos)</span><span class="ar">→</span><span class="st">q · k / √d</span><span class="ar">→</span><span class="st">softmax · v</span></div>`+
   note(t("V 不转：位置只用来决定“看谁”（打分），不改交出去的内容。好处：分数只取决于相对距离，也不受位置表长度的限制。","V is not rotated: position only decides who to look at (scoring), not the content handed over. Benefits: scores depend only on relative distance, and no table length limit.")+" "+link("../08-positional-encoding/#step-4","→ 第 08 课 · RoPE","→ Lesson 08 · RoPE"))},
 {nav:()=>"GQA + Cache",
  title:()=>t("4 个 Q 头配 2 个 KV 头：K/V 投影只有一半宽，缓存缩小 2 倍，结果误差仅 4.77e−7","4 query heads with 2 KV heads: K/V projections are half width, the cache shrinks 2×, output error only 4.77e−7"),
  cond:()=>t("GQA 的原理在第 06 课，KV Cache 的读拼写在第 09 课。这里看 Llama 3 怎么把两者写进同一个注意力层。课程脚本：dim 192、4 个 Q 头、2 个 KV 头、每头 48 维、最长 64。","GQA's idea is in lesson 06; the cache's read/concat/write in lesson 09. Here: how Llama 3 puts both into one attention layer. Course script: dim 192, 4 query heads, 2 KV heads, 48 per head, max length 64."),
  body:()=>lab(t("① 投影矩阵的宽度：Q 要 4 个头 × 48 = 192，K、V 只要 2 个头 × 48 = 96：","① Projection widths: Q needs 4 heads × 48 = 192; K and V only 2 heads × 48 = 96:"))+
   bars([{label:"W_q",value:192,text:"192 × 192"},{label:"W_k",value:96,text:"96 × 192",focus:true},{label:"W_v",value:96,text:"96 × 192",focus:true}],{max:200})+
   lab(t("② 缓存的形状 (batch, KV 头数, 最长长度, 每头维数)：只存 2 个 KV 头","② Cache shape (batch, KV heads, max length, dims per head): only 2 KV heads stored"))+
   `<div class="calc">cache_k: (1, 2, 64, 48)     ${t("MHA 的话会是","with MHA it would be")} (1, 4, 64, 48)</div>`+
   lab(t("③ 计算注意力时，用 repeat_kv 把每个 KV 头复制给 2 个 Q 头；先验证结果不变：","③ At attention time, repeat_kv copies each KV head to 2 query heads; first check the result is unchanged:"))+
   `<div class="calc">${t("一次性全量前向 vs 逐 token 加缓存：最大误差","full forward vs token-by-token with cache: max error")} = 4.77e−07  (${t("浮点舍入","float rounding")})</div>`+
   note(t("缓存里存的是已经旋转过的 K（RoPE 在存之前做完），所以读出来就能直接用。","The cache holds K already rotated (RoPE is applied before storing), so it can be used straight away.")+" "+link("../06-attention-variants/#step-3","→ 第 06 课 · GQA","→ Lesson 06 · GQA")+"　"+link("../09-kv-cache/#step-2","→ 第 09 课 · 读拼写","→ Lesson 09 · Read · concat · write"))},
 {nav:()=>t("读 config 算参数","Params from config"),
  title:()=>{const c=CF[model];return t(`${model}：FFN 占 ${(c.ffn/c.tot*100).toFixed(1)}%，总计 ${c.tot} B`,`${model}: FFN is ${(c.ffn/c.tot*100).toFixed(1)}% of ${c.tot} B`)},
  cond:()=>t("每个开源模型都附一个 config.json，写着层数、维数、头数等。读出这几个字段，就能把参数量一块一块算出来（B = 十亿）。选一个模型：","Every open model ships a config.json with layers, dims, heads and so on. Read a few fields and add up the parameters block by block (B = billion). Pick a model:"),
  body:()=>{const c=CF[model],kvw=c.kv*c.hd;const fmt=v=>(v/1e9).toFixed(3)+" B";
   const att=c.l*(2*c.h*c.h+2*c.h*kvw+(c.bias?c.h+2*kvw:0)),ffn=c.l*3*c.h*c.ff,emb=c.v*c.h;
   return `<div class="row">${Object.keys(CF).map(k=>`<button data-mo="${k}" class="${k===model?"sel":""}">${k}</button>`).join("")}</div>`+
   lab(t("① config.json 里要读的字段：","① Fields to read from config.json:"))+
   `<div class="calc">hidden_size = ${c.h}   num_hidden_layers = ${c.l}   num_attention_heads = ${c.qh}   num_key_value_heads = ${c.kv}
head_dim = ${c.hd}   intermediate_size = ${c.ff}   vocab_size = ${c.v}   tie_word_embeddings = ${c.tie}</div>`+
   lab(t("② 一块一块算：","② Block by block:"))+
   `<div class="calc">Embedding = vocab × hidden = ${c.v} × ${c.h} = ${fmt(emb)}${c.tie?"":t("（不共享，LM Head 再算一份）"," (untied: the LM head counts again)")}
Attention = ${t("层数","layers")} × (Q,O: 2 × ${c.h}² + K,V: 2 × ${c.h} × ${kvw}${c.bias?t(" + 偏置"," + bias"):""}) = ${fmt(att)}
FFN       = ${t("层数","layers")} × 3 × ${c.h} × ${c.ff} = ${fmt(ffn)}</div>`+
   lab(t("③ 各块占多少（横条从 0 开始，满格 = 总参数）：","③ How big each block is (bars from 0; full width = total):"))+
   bars([{label:"FFN",value:c.ffn,text:`${c.ffn} B · ${(c.ffn/c.tot*100).toFixed(1)}%`,focus:true},{label:"Embedding",value:c.emb,text:`${c.emb} B${c.tie?"":" × 2"}`},{label:"Attention",value:c.att,text:`${c.att} B`}],{max:c.tot})+
   note(t("第 03 课的“参数账”就是 Qwen2.5-1.5B 这一组：FFN 约四分之三。","Lesson 03's parameter bill is the Qwen2.5-1.5B case: FFN is about three quarters.")+" "+link("../03-transformer-overview/#step-3","→ 第 03 课 · 参数账","→ Lesson 03 · Parameter bill"))},
  after:st=>st.querySelectorAll("[data-mo]").forEach(b=>b.onclick=()=>{model=b.dataset.mo;S.render()})},
 {nav:()=>t("KV Cache 账","KV bill"),
  title:()=>t("Llama-3.2-1B 跑 8K 上下文：GQA 每条 0.25 GiB；若用 MHA 要 1 GiB，batch 32 时 8 GiB 对 32 GiB","Llama-3.2-1B at 8K context: GQA needs 0.25 GiB per request; MHA would need 1 GiB; at batch 32, 8 GiB vs 32 GiB"),
  cond:()=>t("同一个 config 还能算显存：用第 06 课的 KV Cache 公式，代入 Llama-3.2-1B 的字段（16 层、8 个 KV 头、head_dim 64、BF16 = 2 字节），每条请求 8192 token。","The same config also gives memory: lesson 06's KV-cache formula with Llama-3.2-1B's fields (16 layers, 8 KV heads, head_dim 64, BF16 = 2 bytes), 8,192 tokens per request."),
  body:()=>lab(t("① 代入公式：","① Plug in:"))+
   `<div class="calc">GQA: 2 × 16 × 8 × 64 × 2 × 8192 = ${big(2*16*8*64*2*8192)} B = 0.25 GiB / ${t("条","request")}
MHA: 2 × 16 × 32 × 64 × 2 × 8192 = ${big(2*16*32*64*2*8192)} B = 1.00 GiB / ${t("条","request")}  (${t("假设 32 个 KV 头","hypothetical 32 KV heads")})</div>`+
   lab(t("② 1 条和 32 条并发时的对比（橙 = MHA 在 batch 32 时的大账单）：","② One request vs 32 at once (orange = MHA's big bill at batch 32):"))+
   bars([{label:"GQA · batch 1",value:0.25,text:"0.25 GiB",focus:true},{label:"MHA · batch 1",value:1,text:"1.00 GiB"},{label:"GQA · batch 32",value:8,text:"8.00 GiB",focus:true},{label:"MHA · batch 32",value:32,text:"32.00 GiB",warn:true}],{max:32})+
   note(link("../06-attention-variants/#step-2","→ 第 06 课 · 一个 token 存多少","→ Lesson 06 · Bytes per token"))}
]});
