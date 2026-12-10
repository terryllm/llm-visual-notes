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
let sta=1,gen=0;
const PROMPT=[..."用户：你好，我买的X200输送泵"];
const flow=(h)=>`<div class="flow">${ST.map((s,k)=>`<span class="st${k===h?" hit":""}" data-act="st" data-k="${k}" role="button" tabindex="0">${esc(t(s[0],s[1]))}<br><small>${s[2]}</small></span>${k<ST.length-1?'<span class="ar">→</span>':""}`).join("")}</div>`;
const S=stepper({steps:[
 {nav:()=>t("五站旅行","Five stations"),
  title:()=>t("形状只在两头变：进来查表变成 1536 维，出去乘回 151,936 个分数","Shapes only change at the ends: lookup to 1536 dims on the way in, 151,936 scores on the way out"),
  cond:()=>t("以 Qwen2.5-1.5B 为例，T = 句子的 token 数。点任意一站看它做什么。","Qwen2.5-1.5B as the example; T = number of tokens. Click any station to see what it does."),
  body:()=>flow(sta)+`<div class="calc">${esc(t(ST[sta][0],ST[sta][1]))}  ${ST[sta][2]}\n${esc(ST[sta][3](t))}</div>`,
  after:st=>st.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{sta=+e.dataset.k;S.render()})},
 {nav:()=>t("Block 里面","Inside a block"),
  title:()=>t("Block = 两个车间 + 两条纪律：只有 Attention 让 token 互相交流","A block = two workshops + two rules: only attention lets tokens talk to each other"),
  cond:()=>t("现代模型（含 Qwen、Llama）用 Pre-Norm：先 Norm 再进车间，车间的输出加回主路（残差）。","Modern models (Qwen, Llama) use pre-norm: normalize before each workshop, then add its output back to the main road (residual)."),
  body:()=>`<div class="flow"><span class="st">x</span><span class="ar">→</span><span class="st">Norm</span><span class="ar">→</span><span class="st hit">Attention<br><small>${t("token 之间交换信息","tokens exchange info")}</small></span><span class="ar">→</span><span class="st">+ x</span><span class="ar">→</span><span class="st">Norm</span><span class="ar">→</span><span class="st">FFN<br><small>${t("每个 token 各自加工","each token alone")}</small></span><span class="ar">→</span><span class="st">+</span></div>
  <div class="kv"><div class="focus"><b>Attention</b><span>${t("唯一跨 token 的计算：看别的词，收集信息","the only cross-token step: look at other tokens, gather information")}</span></div><div><b>FFN</b><span>${t("逐个 token 独立的两层网络","a per-token two-layer network")}</span></div><div><b>${t("残差","Residual")}</b><span>${t("主路直通，车间只是“匝道”，梯度不易断","the main road passes straight through; workshops are on-ramps")}</span></div><div><b>Norm</b><span>${t("进车间前把数值拉回稳定尺度","keeps values on a stable scale before each workshop")}</span></div></div>`},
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
  title:()=>t("decoder-only 赢在“一张遮罩做所有事”：生成统一、数据好用、缓存可复用","Decoder-only won with one mask for everything: unified generation, efficient data use, reusable cache"),
  cond:()=>t("格子 = 第 i 行的 token 能不能看第 j 列的 token。蓝 = 能看。","Cell = can the token in row i see the token in column j. Blue = visible."),
  body:()=>{const g=(f)=>`<table class="mx">${[0,1,2,3].map(i=>`<tr>${[0,1,2,3].map(j=>`<td style="width:26px;height:22px;${f(i,j)?"background:rgba(var(--pos),.55)":""}"></td>`).join("")}</tr>`).join("")}</table>`;
   return `<div class="kv"><div><b style="font-size:16px">Encoder-only</b><span>BERT · ${t("双向，全都能看；擅长理解，不擅长生成","bidirectional; great at understanding, not at generating")}</span>${g(()=>1)}</div><div><b style="font-size:16px">Encoder-Decoder</b><span>T5 · ${t("编码端双向 + 解码端因果；适合翻译","bidirectional encoder + causal decoder; suits translation")}</span>${g((i,j)=>j<=i||j<2)}</div><div class="focus"><b style="font-size:16px">Decoder-only</b><span>GPT / Llama / Qwen · ${t("只看左边；任何任务都写成“续写”","left-only; every task becomes continuation")}</span>${g((i,j)=>j<=i)}</div></div>`}}
]});
