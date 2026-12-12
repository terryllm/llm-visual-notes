const CFG={vocab:151936,hidden:1536,layers:28,heads:12,kv:2,inter:8960,tied:true,qkvBias:true};
function count(c){const hd=c.hidden/c.heads,kvd=hd*c.kv;
 const att=(c.hidden*c.hidden*2+c.hidden*kvd*2+(c.qkvBias?c.hidden+2*kvd:0))*c.layers;
 const ffn=3*c.hidden*c.inter*c.layers, norm=2*c.hidden*c.layers+c.hidden, emb=c.vocab*c.hidden*(c.tied?1:2);
 return {emb,att,ffn,norm,total:emb+att+ffn+norm}}
const ST=[["Token id","token ids","(T,)",t=>t("文字先被切成 token，每个 token 是一个整数 id。","Text is cut into tokens; each token is an integer id.")],
 ["Embedding","Embedding","(T, 1536)",t=>t("用 id 去 151,936 × 1536 的表里查一行，得到 1536 维向量。","Each id looks up one row of a 151,936 × 1536 table: a 1536-dim vector.")],
 ["28 × Block","28 × Block","(T, 1536)",t=>t("同一种 Block 叠 28 层。形状进出都一样，内容一层层被改写。","The same block, stacked 28 times. Shape in = shape out; the content is rewritten layer by layer.")],
 ["Norm","Norm","(T, 1536)",t=>t("最后整理一次数值尺度。","One last rescaling of the values.")],
 ["LM Head","LM head","(T, 151936)",t=>t("乘回词表大小：每个位置得到 151,936 个分数（logits）。","Multiply back to vocabulary size: 151,936 scores (logits) per position.")],
 ["softmax → 下一个 token","softmax → next token","(151936,)",t=>t("只取最后一个位置的分数，变成概率，抽出下一个 token。","Take the last position's scores, turn them into probabilities, draw the next token.")]];
const BK=[["x","x","(T, 1536)",t=>t("进入这一层的数据：每个 token 一行，每行 1536 个数字。","What enters this layer: one row per token, 1536 numbers per row.")],
 ["Norm","Norm","(T, 1536)",t=>t("调音量：把每个 token 的数字缩放到稳定范围，再交给车间 1。","Rescale each token's numbers to a stable range before workshop 1.")],
 ["Attention","Attention","(T, 1536)",t=>t("车间 1：每个 token 去看前面的 token，按相关程度（点积打分）把它们的信息加权收集过来。整个 Block 里只有这里让 token 互相交流。","Workshop 1: each token looks at earlier tokens and gathers their information, weighted by relevance (dot-product scores). The only place in the block where tokens talk.")],
 ["⊕ 残差","⊕ residual","(T, 1536)",t=>t("残差：原始 x 沿上方弧线绕过车间 1，在这里和车间 1 的产出相加。车间只是“补充”，原来的信息不会被覆盖。","Residual: the original x takes the arc around workshop 1 and is added here to its output. The workshop only adds; the original signal is never overwritten.")],
 ["Norm","Norm","(T, 1536)",t=>t("再调一次音量，交给车间 2。","Rescale again before workshop 2.")],
 ["FFN","FFN","(T, 1536)",t=>t("车间 2：每个 token 单独过一个“先放大、再压回”的网络（1536 → 8960 → 1536），消化刚收集到的信息。放大那一段有两个并排的矩阵（门 + 内容），所以一共 3 个矩阵。token 之间不交流。","Workshop 2: each token goes through its own expand-then-shrink network (1536 → 8960 → 1536) to digest what it gathered. The expand stage has two matrices side by side (gate + content), so 3 matrices in all. No talking between tokens.")],
 ["⊕ 残差","⊕ residual","(T, 1536)",t=>t("残差：车间 2 的输入沿弧线绕过来，加上 FFN 的产出。结果形状不变，送进下一个 Block，一共 28 个。","Residual: workshop 2's input takes the arc around and is added to the FFN output. Same shape out, on to the next block; 28 in total.")]];
let blk=2;
function blockFig(){
 const F="var(--focus)",G="var(--grey)",S="var(--sub)",K="var(--ink)",on=k=>blk===k;
 const box=(k,x,w,label,big)=>{const c=on(k);return `<g data-b="${k}" role="button" tabindex="0" style="cursor:pointer"><rect x="${x}" y="${big?96:102}" width="${w}" height="${big?48:36}" rx="8" fill="${c?"var(--accentBg)":"var(--panel)"}" stroke="${c?F:G}" stroke-width="${c?2:1.2}"/><text x="${x+w/2}" y="${big?126:125}" font-size="${big?16:13}" font-weight="${big?600:400}" text-anchor="middle" fill="${c?F:(big?K:S)}">${label}</text></g>`};
 const plus=(k,cx)=>{const c=on(k);return `<g data-b="${k}" role="button" tabindex="0" style="cursor:pointer"><circle cx="${cx}" cy="120" r="14" fill="${c?"var(--accentBg)":"var(--bg)"}" stroke="${c?F:S}" stroke-width="${c?2:1.5}"/><text x="${cx}" y="126" font-size="18" text-anchor="middle" fill="${c?F:S}">+</text></g>`};
 const arr=(x1,x2)=>`<line x1="${x1}" y1="120" x2="${x2-6}" y2="120" stroke="${S}" stroke-width="1.5"/><path d="M${x2-7} 115 L${x2} 120 L${x2-7} 125 Z" fill="${S}"/>`;
 const arc=(k,x1,x2,txt)=>{const c=on(k),col=c?F:S;return `<path d="M${x1} 120 V44 Q${x1} 34 ${x1+10} 34 H${x2-10} Q${x2} 34 ${x2} 44 V99" fill="none" stroke="${col}" stroke-width="${c?2.5:1.5}"/><path d="M${x2-5} 97 L${x2} 105 L${x2+5} 97" fill="none" stroke="${col}" stroke-width="${c?2.5:1.5}"/><text x="${(x1+x2)/2}" y="26" font-size="12.5" text-anchor="middle" fill="${col}">${txt}</text>`};
 const frame=(x,w,txt)=>`<rect x="${x}" y="80" width="${w}" height="80" rx="12" fill="none" stroke="${G}" stroke-dasharray="5 4"/><text x="${x+w/2}" y="180" font-size="12.5" text-anchor="middle" fill="${S}">${txt}</text>`;
 return `<div class="fig"><svg viewBox="0 0 820 196" role="img" aria-label="${esc(t("Block 结构图","Block diagram"))}">`+
  frame(84,262,t("车间 1：token 之间交流","workshop 1: tokens talk"))+frame(434,262,t("车间 2：每个 token 各自加工","workshop 2: each token alone"))+
  arc(3,60,400,t("残差：x 绕过车间 1，直接加到 ⊕","residual: x skips workshop 1, added at ⊕"))+arc(6,420,750,t("残差：绕过车间 2，直接加到 ⊕","residual: skips workshop 2, added at ⊕"))+
  box(0,14,40,"x",false)+arr(54,96)+box(1,96,70,"Norm",false)+arr(166,186)+box(2,186,150,"Attention",true)+arr(336,386)+plus(3,400)+
  arr(414,446)+box(4,446,70,"Norm",false)+arr(516,536)+box(5,536,150,"FFN",true)+arr(686,736)+plus(6,750)+arr(764,810)+
  `</svg></div>`}
let sta=1,gen=0;
const PROMPT=[..."用户：你好，我买的X200输送泵"];
const flow=(h)=>`<div class="flow">${ST.map((s,k)=>`<span class="st${k===h?" hit":""}" data-act="st" data-k="${k}" role="button" tabindex="0">${esc(t(s[0],s[1]))}<br><small>${s[2]}</small></span>${k<ST.length-1?'<span class="ar">→</span>':""}`).join("")}</div>`;
const AT=[{"c": ["tok", "emb", "block", "head", "soft"], "ph": "both", "n": ["整条流水线", "the whole pipeline"]}, {"c": ["block"], "ph": "both", "n": ["一层 Block 的内部", "inside one block"]}, {"c": ["emb", "attn", "ffn", "head"], "ph": "both", "n": ["参数分布在哪", "where the parameters are"]}, {"c": ["emb", "attn", "ffn"], "ph": "both", "n": ["从 config 算参数", "parameters from config"]}, {"c": ["loss", "dec"], "ph": "both", "n": ["训练并行、推理串行", "parallel training, sequential inference"]}, {"c": ["attn"], "ph": "both", "n": ["三种路线只差注意力遮罩", "the three designs differ only in the attention mask"]}];
const SECS=[[["五站，形状怎么变（可点）", "Five stations and their shapes (clickable)"]], [["Block 结构图（可点）", "Block diagram (clickable)"]], [["参数都在哪", "Where the parameters are"]], [["改改 config 的数字", "Edit the config"], ["参数分布", "Parameter split"]], [["训练：并行", "Training: parallel"], ["推理：串行（可点）", "Inference: one by one (clickable)"], ["小结", "Takeaway"]], [["三种搭法", "Three designs"], ["为什么 Decoder-only 胜出", "Why decoder-only won"]]];
const S=stepper({at:AT,secs:SECS,steps:[
 {nav:()=>t("五站旅行","Five stations"),
  title:()=>t("形状只在两头变：进来查表变成 1536 维，出去乘回 151,936 个分数","Shapes only change at the ends: lookup to 1536 dims on the way in, 151,936 scores on the way out"),
  cond:()=>t("以 Qwen2.5-1.5B 为例，T = 句子的 token 数。点任意一站看它做什么。","Qwen2.5-1.5B as the example; T = number of tokens. Click any station to see what it does."),
  body:()=>flow(sta)+`<div class="calc">${esc(t(ST[sta][0],ST[sta][1]))}  ${ST[sta][2]}\n${esc(ST[sta][3](t))}</div>`,
  after:st=>st.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{sta=+e.dataset.k;S.render()})},
 {nav:()=>t("Block 里面","Inside a block"),
  title:()=>t("一个 Block = 两个车间，各带一条残差近路：只有 Attention 让 token 互相交流","A block = two workshops, each with a residual shortcut: only attention lets tokens talk"),
  cond:()=>t("Qwen2.5-1.5B 把这个 Block 叠 28 层。点图里任意一块，看它做什么。","Qwen2.5-1.5B stacks this block 28 times. Click any part to see what it does."),
  body:()=>blockFig()+`<div class="calc">${esc(t(BK[blk][0],BK[blk][1]))}  ${BK[blk][2]}\n${esc(BK[blk][3](t))}</div>`,
  after:st=>st.querySelectorAll('[data-b]').forEach(e=>{const go=()=>{blk=+e.dataset.b;S.render()};e.onclick=go;e.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();go()}}})},
 {nav:()=>t("参数账","Parameter bill"),
  title:()=>t("FFN 占 74.9%：参数的大头不在注意力，而在 FFN","FFN holds 74.9%: most parameters are not in attention but in the FFN"),
  cond:()=>t("Qwen2.5-1.5B：词表 151,936、维度 1536、28 层、12 个 Q 头 / 2 个 KV 头、FFN 中间维 8960；LM Head 与 Embedding 共享。横条从 0 开始。","Qwen2.5-1.5B: vocab 151,936, hidden 1536, 28 layers, 12 Q heads / 2 KV heads, FFN 8960; LM head tied to the embedding. Bars start at 0."),
  body:()=>{const c=count(CFG);const it=[["FFN",c.ffn],["Embedding",c.emb],["Attention (QKVO)",c.att],["Norm",c.norm]];
   return bars(it.map(([n,v],k)=>({label:n,value:v,text:`${big(v)}  ${(v/c.total*100).toFixed(1)}%`,focus:k===0})),{max:c.total})+
   `<div class="calc">${t("总计","Total")} ${big(c.total)}\nFFN = 3 × 1536 × 8960 × 28 = ${big(c.ffn)}\nAttention = (1536² × 2 + 1536 × 256 × 2 + bias) × 28 = ${big(c.att)}</div>`}},
 {nav:()=>t("自己算","Try it"),
  title:()=>{const c=count(CFG);return t(`这个配置共 ${(c.total/1e9).toFixed(3)}B 参数，FFN 占 ${(c.ffn/c.total*100).toFixed(1)}%`,`This config has ${(c.total/1e9).toFixed(3)}B parameters; FFN is ${(c.ffn/c.total*100).toFixed(1)}%`)},
  cond:()=>t("改任意字段，参数账实时重算。按 config.json 的字段名：vocab_size、hidden_size、num_hidden_layers、num_attention_heads、num_key_value_heads、intermediate_size。","Edit any field to recompute. Fields follow config.json: vocab_size, hidden_size, num_hidden_layers, num_attention_heads, num_key_value_heads, intermediate_size."),
  body:()=>{const f=[["vocab","vocab_size"],["hidden","hidden_size"],["layers","num_hidden_layers"],["heads","num_attention_heads"],["kv","num_key_value_heads"],["inter","intermediate_size"]];const c=count(CFG);
   return `<div class="kv">${f.map(([k,n])=>`<div><span>${n}</span><input type="number" data-cfg="${k}" value="${CFG[k]}" style="width:100%"></div>`).join("")}<div><span>tie_word_embeddings</span><select data-cfg="tied"><option value="1" ${CFG.tied?"selected":""}>true</option><option value="0" ${CFG.tied?"":"selected"}>false</option></select></div></div>`+
   bars([["FFN",c.ffn],["Embedding",c.emb],["Attention",c.att],["Norm",c.norm]].map(([n,v],k)=>({label:n,value:v,text:`${(v/1e6).toFixed(1)}M  ${(v/c.total*100).toFixed(1)}%`,focus:k===0})),{max:c.total})+
   `<div class="row"><button data-act="reset">${t("恢复 Qwen2.5-1.5B","Reset to Qwen2.5-1.5B")}</button></div>`},
  after:st=>{st.querySelectorAll('[data-cfg]').forEach(e=>e.onchange=()=>{const k=e.dataset.cfg;CFG[k]=k==="tied"?e.value==="1":Math.max(1,+e.value||1);S.render()});
   st.querySelector('[data-act="reset"]').onclick=()=>{Object.assign(CFG,{vocab:151936,hidden:1536,layers:28,heads:12,kv:2,inter:8960,tied:true});S.render()}}},
 {nav:()=>t("训练 vs 推理","Train vs infer"),
  title:()=>t("训练：一次前向，16 个位置同时对答案；推理：一个字一个字排队","Training: one pass checks all 16 positions at once; inference: one character at a time"),
  cond:()=>t("例句来自课程的 MiniGPT（字符级）。训练时输入和标签错开一位（teacher forcing）；推理时每生成一个字，就把它接到输入末尾再走一遍。","Example from the course's character-level MiniGPT. Training shifts labels by one (teacher forcing); inference appends each new character and runs again."),
  body:()=>{const lab=PROMPT.slice(1).concat(["订"]);
   return `<p><b>${t("训练（并行）","Training (parallel)")}</b></p><div class="scroll"><table class="mx"><tr><th>${t("输入","input")}</th>${PROMPT.map(c=>`<td>${esc(c)}</td>`).join("")}</tr><tr><th>${t("标签","label")}</th>${lab.map(c=>`<td style="background:var(--accentBg)">${esc(c)}</td>`).join("")}</tr></table></div>
   <p><b>${t("推理（串行）","Inference (serial)")}</b> <button data-act="gen">${t("生成下一个","Generate next")}</button> <button data-act="r0">${t("重来","Reset")}</button></p>
   <div class="out">${esc(PROMPT.join(""))}<span class="cur">${esc(["订","单"," ","O","R","D"].slice(0,gen).join(""))}</span></div>
   <p class="muted">${t(`已经走了 ${gen+1} 遍完整前向。第一步“订”的真实概率是 0.991（训练 2000 步的 MiniGPT）。后面几个字为示意顺序，取自同一模型的贪心输出。`,`${gen+1} full forward passes so far. The first step “订” has real probability 0.991 (MiniGPT after 2000 steps). The following characters come from the same model's greedy output.`)}</p>`},
  after:st=>{st.querySelector('[data-act="gen"]').onclick=()=>{gen=Math.min(6,gen+1);S.render()};st.querySelector('[data-act="r0"]').onclick=()=>{gen=0;S.render()}}},
 {nav:()=>t("三条路线","Three designs"),
  title:()=>t("同样的 Block，三种搭法：区别只在“谁能看谁”，今天的大模型几乎都选了“只看左边”","Same blocks, three ways to assemble them: the only difference is who can see whom, and today's LLMs almost all see left only"),
  cond:()=>t("这是设计模型时就定下的架构选择，训练和推理都照它来。小方格就是上一步讲的遮罩：第 i 行的 token 能不能看第 j 列的 token，蓝 = 能看。","An architecture choice made when the model is designed; training and inference both follow it. Each grid is the mask from the last step: can the token in row i see the token in column j? Blue = yes."),
  body:()=>{const g=(f)=>`<table class="mx" style="margin-top:8px">${[0,1,2,3].map(i=>`<tr>${[0,1,2,3].map(j=>`<td style="width:26px;height:22px;${f(i,j)?"background:rgba(var(--pos),.55)":""}"></td>`).join("")}</tr>`).join("")}</table>`;
   const card=(cls,name,who,mask,use,grid)=>`<div${cls?` class="${cls}"`:""}><b style="font-size:16px">${name}</b><span>${who}<br>${mask}<br><b style="display:inline;font-size:12.5px;color:var(--ink)">${t("用来","Used for")}：</b>${use}</span>${grid}</div>`;
   return `<div class="kv">`+
    card("","Encoder-only",t("代表：BERT","e.g. BERT"),t("遮罩：全都能看（双向）","Mask: everyone sees everyone"),t("读懂一段话：搜索排序、文本分类。不会写。","understanding text: search ranking, classification. It can't write."),g(()=>1))+
    card("","Encoder-Decoder",t("代表：T5","e.g. T5"),t("遮罩：前 2 格是输入，全看得到；后面是输出，只看左边","Mask: first 2 = input, fully visible; the rest = output, left only"),t("输入一段 → 输出另一段：翻译、摘要。","input → output: translation, summarization."),g((i,j)=>j<=i||j<2))+
    card("focus","Decoder-only",t("代表：GPT、Llama、Qwen","e.g. GPT, Llama, Qwen"),t("遮罩：只看左边（因果）","Mask: left only (causal)"),t("把一切任务都写成“续写”：聊天、写作、写代码、翻译。","every task written as continuation: chat, writing, code, translation."),g((i,j)=>j<=i))+
    `</div><p class="muted">${t("为什么今天几乎都是 Decoder-only：① 任务格式统一，什么都是“接着往下写”；② 训练时每个位置都是一道题（上一步的并行），同样的数据练得更多；③ 推理时前面算过的 K、V 可以缓存复用（第 09 课）。","Why decoder-only won: (1) one task format, everything is “keep writing”; (2) every position is a training example (the parallelism from the last step), so the same data teaches more; (3) at inference, past K and V can be cached and reused (lesson 09).")}</p>`}}
]});
