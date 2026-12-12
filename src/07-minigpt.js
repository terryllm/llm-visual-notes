const IDS=[["用",339],["户",241],["：",487],["你",75],["好",176],["，",486],["我",239],["买",47],["的",347],["X",23],["2",6],["0",4],["0",4],["输",437],["送",450],["泵",317]];
const STA=[["查表 Embedding","Embedding lookup",0.89],["+ 位置向量","+ position vector",0.91],["Block 1","Block 1",1.60],["Block 2","Block 2",1.98],["Block 3","Block 3",2.33],["Block 4","Block 4",3.58],["最终 Norm","final Norm",16.18]];
const DELTA=[null,null,1.41,1.17,1.52,2.35,null];
const TOP=[["订",12.54,0.991],["昨",7.21,0.005],["，",5.41,0.001],["接",4.92,0.000],["S",4.40,0.000]];
const H={step:[1,100,200,300,400,500,600,700,800,900,1000,1100,1200,1300,1400,1500,1600,1700,1800,1900,2000],
 val:[6.244,3.012,1.281,0.562,0.356,0.27,0.257,0.235,0.233,0.225,0.218,0.213,0.214,0.227,0.22,0.23,0.231,0.229,0.234,0.234,0.231],
 train:[6.2387,3.1177,1.341,0.6208,0.366,0.304,0.2502,0.2375,0.2229,0.191,0.1989,0.1736,0.1711,0.163,0.1479,0.1383,0.1381,0.141,0.1442,0.1285,0.1293]};
const AB={s:[1,100,200,300,400],pre:[6.131,0.669,0.245,0.215,0.214],post:[6.18,0.667,0.251,0.231,0.248],preT:[6.211,0.6805,0.2372,0.2067,0.1652],postT:[6.1935,0.6986,0.22,0.1723,0.1328]};
const S2000="用户：你好，我买的X200输送泵订单 ORD-13425，物流信息已经两周没有更新了。\n客服：查询到您的包裹目前在华南仓直发的中转仓，最后更新是昨天下午，预计 2 至 4 个工作日内恢复运输，我已经向承运商提交了催件工单。\n用户：大概还要等多久？\n客服：好的，有任何新的物流进展我们也会主动通知您。";
const S50="3一牌头扫渠后 规到箱致｜歉0 诉已后内户】生的切复油应 子如\n跟要经设务，来好0数尽内会片牌方三寸金看板】不要带尾";
const lab=h=>`<p class="muted" style="margin:6px 0 0">${h}</p>`;
const note=h=>`<p class="muted note">${h}</p>`;
const link=(href,zh,en)=>`<a href="${href}">${t(zh,en)}</a>`;
const BK=[["x",t=>t("主路上的数据：16 个字，每个字 192 个数，形状 (1, 16, 192)。","Data on the main road: 16 characters × 192 numbers, shape (1, 16, 192).")],
 ["Norm",t=>t("LayerNorm：把每个字的 192 个数拉到稳定的尺度，再送进车间 1（“调音量”，第 03 课）。","LayerNorm: bring each character's 192 numbers to a stable scale before workshop 1 (“volume control”, lesson 03).")],
 ["Attention",t=>t("车间 1：4 个头，每个字去看前面的字，收集信息（带 causal mask，第 04、05 课）。","Workshop 1: 4 heads; each character looks at earlier ones and gathers information (causal mask, lessons 04–05).")],
 ["⊕",t=>t("残差：原来的 x 绕过车间 1，和它的产出相加。","Residual: the original x skips workshop 1 and is added to its output.")],
 ["Norm",t=>t("再调一次音量，送进车间 2。","Rescale again before workshop 2.")],
 ["FFN",t=>t("车间 2：192 → 768 → 192（中间过 GELU 激活），每个字各自加工。MiniGPT 用老式 FFN，2 个矩阵；Qwen 用 SwiGLU，3 个矩阵（第 03 课）。","Workshop 2: 192 → 768 → 192 (GELU in between), each character on its own. MiniGPT uses the classic 2-matrix FFN; Qwen uses 3-matrix SwiGLU (lesson 03).")],
 ["⊕",t=>t("残差：再加回主路，形状仍是 (1, 16, 192)，送进下一个 Block。MiniGPT 一共叠 4 个。","Residual: back onto the main road, still (1, 16, 192), on to the next block. MiniGPT stacks 4.")]];
let blk=2,ab="val";
const AT=[{"c": ["block"], "ph": "both", "n": ["Pre-Norm Block", "pre-norm block"]}, {"c": ["emb", "block", "head"], "ph": "both", "n": ["模型尺寸", "model size"]}, {"c": ["tok", "emb", "pos", "block", "lnf"], "ph": "infer", "n": ["一句话走过各站", "one sentence through the stations"]}, {"c": ["head", "soft", "dec"], "ph": "infer", "n": ["输出下一个字", "the next character"]}, {"c": ["loss"], "ph": "train", "n": ["训练曲线", "training curve"]}, {"c": ["norm1", "norm2", "res1", "res2"], "ph": "train", "n": ["Norm 放在哪", "where the Norm goes"]}, {"c": ["dec"], "ph": "infer", "n": ["生成文本", "generated text"]}];
const SECS=[[["Block 结构图（可点）", "Block diagram (clickable)"], ["写成公式", "As formulas"]], [["和 Qwen 并排", "Next to Qwen"], ["参数总数", "Total parameters"], ["Embedding 表有多大", "Size of the embedding table"]], [["字 → id", "Characters → ids"], ["向量长度一站站变", "Vector length station by station"], ["小结", "Takeaway"]], [["前 5 名的概率", "Top-5 probabilities"], ["为什么一家独大", "Why one wins almost everything"], ["小结", "Takeaway"]], [["loss 翻译成概率", "Loss as probability"], ["训练曲线", "Training curve"], ["小结", "Takeaway"]], [["两种放法", "Two placements"], ["loss 对比", "Loss compared"], ["小结", "Takeaway"]], [["左右对照", "Side by side"], ["小结", "Takeaway"]]];
const S=stepper({at:AT,secs:SECS,steps:[
 {nav:()=>t("Block 结构","Block layout"),
  title:()=>t("MiniGPT 的 Block 和第 03 课一模一样，只是更小：192 维、4 个头、叠 4 层","MiniGPT's block is the same as lesson 03's, just smaller: 192 dims, 4 heads, 4 layers"),
  cond:()=>t("这一课用课程里的 MiniGPT 把前几课的零件装成一个能训练、能说话的模型。先看零件怎么拼：点图里任意一块看它做什么。","This lesson assembles the parts from earlier lessons into the course's MiniGPT, a model you can train and that talks. First the layout: click any part to see its job."),
  body:()=>lab(t("① Pre-Norm Block：主线按计算顺序走，残差是绕过车间的弧线（和第 03 课同一张图）：","① A pre-norm block: the main path in compute order, residuals as arcs around each workshop (same diagram as lesson 03):"))+blockSvg(blk)+`<div class="calc">${esc(BK[blk][0])}\n${esc(BK[blk][1](t))}</div>`+
   note(t("写成公式就是两行：x = x + Attn(Norm(x))；x = x + FFN(Norm(x))。","As formulas, two lines: x = x + Attn(Norm(x)); x = x + FFN(Norm(x)).")+" "+link("../03-transformer-overview/#step-2","→ 第 03 课 · Block 里面","→ Lesson 03 · Inside a block")),
  after:st=>pickable(st,k=>{blk=k;S.render()})},
 {nav:()=>t("模型配置","Config"),
  title:()=>t("4 层 × 4 头 × 192 维，一共 1.9M 参数：比 Qwen2.5-1.5B 小约 800 倍","4 layers × 4 heads × 192 dims, 1.9M parameters: about 800× smaller than Qwen2.5-1.5B"),
  cond:()=>t("字符级模型：一个汉字（或符号）就是一个 token，不用第 02 课那种 BPE 切分。语料是中文售后对话，训练集 37,862 字、验证集 4,207 字。","A character-level model: each Chinese character (or symbol) is one token, no BPE splitting as in lesson 02. The corpus is Chinese after-sales chats: 37,862 training and 4,207 validation characters."),
  body:()=>{const R=[[t("层数","layers"),"4","28"],[t("注意力头数","attention heads"),"4","12"],[t("每个 token 的维数","dims per token"),"192","1,536"],[t("词表大小","vocabulary"),t("491（字符）","491 (characters)"),"151,936"],[t("参数总数","parameters"),"1.90M","1.54B"]];
   return lab(t("① 和第 03 课的 Qwen2.5-1.5B 并排比一比（同样的零件，尺寸不同）：","① Side by side with lesson 03's Qwen2.5-1.5B (same parts, different sizes):"))+
   `<div class="scroll"><table class="mx"><tr><th></th><th>MiniGPT</th><th>Qwen2.5-1.5B</th></tr>${R.map(r=>`<tr><td class="rl">${r[0]}</td><td style="color:var(--focus);font-weight:600">${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table></div>`+
   lab(t("② 参数总数（横条从 0 开始，MiniGPT 小到几乎看不见）：","② Parameter count (bars start at 0; MiniGPT is barely visible):"))+
   bars([{label:"MiniGPT",value:1.9,text:"1.9M",focus:true},{label:"Qwen2.5-1.5B",value:1544,text:"1,544M"}],{max:1544})+
   note(t("491 个字的词表很小，所以 embedding 表只有 491 × 192 ≈ 9.4 万个参数；Qwen 的词表 15 万行，光这张表就 2.3 亿（第 02 课 Embedding 查表）。","With only 491 characters the embedding table is 491 × 192 ≈ 94K parameters; Qwen's 150K-row vocabulary makes that table alone 233M (lesson 02, Embedding lookup)."))}},
 {nav:()=>t("一句话走一遍","One sentence"),
  title:()=>t("「泵」的向量每过一层都被改写，长度从 0.89 长到 3.58","The vector for “泵” is rewritten at every layer; its length grows from 0.89 to 3.58"),
  cond:()=>t("训练 2000 步后的 MiniGPT。输入 16 个字，盯住最后一个字「泵」：它的 192 个数组成的向量，经过每一站时有多长。向量长度（学名 L2 范数）= 192 个数各自平方、相加、再开根号。","MiniGPT after 2,000 steps. 16 input characters; we follow the last one, “泵”: how long is its 192-number vector at each station? Vector length (the L2 norm) = square each of the 192 numbers, add, take the square root."),
  body:()=>lab(t("① 第 1 站：16 个字查词表，变成 16 个 id（「泵」是第 16 个，id 317）：","① Station 1: 16 characters become 16 ids (“泵” is the 16th, id 317):"))+
   `<div class="chips">${IDS.map(([c,i],k)=>`<span class="${k===15?"hit":""}">${esc(c)}=${i}</span>`).join("")}</div>`+
   lab(t("② 「泵」的向量长度一站一站地变（括号里是这一层“加”上去的那部分有多长，也就是残差上加的量）：","② The length of “泵”'s vector station by station (in brackets: the length of what this layer added onto the residual road):"))+
   bars(STA.slice(0,6).map((s,k)=>({label:t(s[0],s[1]),value:s[2],text:s[2].toFixed(2)+(DELTA[k]?t(`（本层加了 ${DELTA[k]}）`,` (added ${DELTA[k]})`):""),focus:k===5})),{max:4})+
   note(t("“+ 位置向量”是每个位置各一个可学习的向量，告诉模型这个字在第几位（位置编码在第 08 课细讲）。最后的 Norm 把长度变成 16.18（它带可学习的放大系数），再乘 192 × 491 的 LM Head，得到 491 个分数。","“+ position vector” is a learned vector per position that tells the model where the character sits (positional encoding: lesson 08). The final norm makes the length 16.18 (it has learned gains), then a 192 × 491 LM head produces 491 scores.")+" "+link("../08-positional-encoding/","→ 第 08 课","→ Lesson 08"))},
 {nav:()=>t("下一个字","Next char"),
  title:()=>t("491 个分数过 softmax：99.1% 押注「订」","491 scores through softmax: 99.1% on “订”"),
  cond:()=>t("logit 就是 LM Head 给每个字打的原始分数（第 03 课第 5 站）。softmax 把它们变成概率（第 04 课）。这里是最后一个位置的前 5 名，真实输出。","A logit is the raw score the LM head gives each character (lesson 03, station 5). softmax turns them into probabilities (lesson 04). Here: the top 5 at the last position, real output."),
  body:()=>lab(t("① 前 5 名的 logit 和 softmax 之后的概率：","① Top-5 logits and their probabilities after softmax:"))+
   bars(TOP.map(([c,l,p],k)=>({label:c,value:p,text:`logit ${l.toFixed(2)} → ${p.toFixed(3)}`,focus:k===0})),{max:1})+
   lab(t("② 为什么第一名一家独大？softmax 把 logit 的差变成概率的倍数（第 05 课）：","② Why does the winner take almost everything? softmax turns logit gaps into probability ratios (lesson 05):"))+
   `<div class="calc">${t("「订」和「昨」的 logit 差","logit gap 订 vs 昨")} = 12.54 − 7.21 = 5.33
${t("概率之比","probability ratio")} = e^5.33 ≈ 206   (0.991 ÷ 0.005 ≈ 198，${t("差别来自四舍五入","the gap is rounding")})</div>`+
   note(t("抽到「订」后把它接到输入末尾，再整个走一遍，又得到下一个字：这就是生成循环（采样策略在第 11 课）。","Append the drawn “订” to the input and run again for the next character: that is the generation loop (sampling strategies: lesson 11)."))},
 {nav:()=>t("训练曲线","Training curve"),
  title:()=>t("106 秒、2000 步：验证 loss 从 6.24 降到 0.23，约 1100 步后不再下降","106 seconds, 2,000 steps: validation loss drops from 6.24 to 0.23 and stops improving after about 1,100 steps"),
  cond:()=>t("训练就是反复“预测下一个字、对答案、调参数”。loss（学名交叉熵）= −ln(模型给正确答案的概率)，越小越好。训练 loss 用练习过的文字算，验证 loss 用没练过的文字算。","Training repeats: predict the next character, check the answer, adjust. Loss (cross-entropy) = −ln(probability the model gives the right answer); lower is better. Training loss uses text the model practised on; validation loss uses text it never saw."),
  body:()=>lab(t("① 先把 loss 的数字翻译成概率：","① First translate loss numbers into probabilities:"))+
   `<div class="calc">${t("闭眼乱猜：每个字概率 1/491","blind guess: each character 1/491")}   → loss = −ln(1/491) = ln 491 ≈ 6.20
${t("训练 2000 步后","after 2,000 steps")}:        loss 0.23    → ${t("正确答案的概率","probability of the right answer")} ≈ e^−0.23 ≈ 0.79</div>`+
   lab(t("② 训练过程：横轴 = 训练步数，纵轴 = loss（对数轴），虚线 = 乱猜水平 6.20。蓝 = 验证 loss，灰 = 训练 loss：","② Training: x = step, y = loss (log axis), dashed = blind-guess level 6.20. Blue = validation loss, grey = training loss:"))+
   lineChart([{name:t("训练 loss","train loss"),xs:H.step,ys:H.train},{name:t("验证 loss","val loss"),xs:H.step,ys:H.val,focus:true}],{logy:true,ymin:0.1,ymax:7,yticks:[0.1,0.2,0.5,1,2,6.196],yfmt:v=>v>6?"6.20":String(v),refs:[{y:6.196,label:"ln 491"}],xticks:[1,500,1000,1500,2000],xlabel:t("训练步数","step"),ylabel:t("loss（对数轴）","loss (log axis)"),h:280})+
   note(t("约 1100 步后两条线分开：训练 loss 继续降到 0.13，验证 loss 却停在 0.21–0.23。再练下去主要是在背训练集（过拟合）。0.79 是平均意义上的概率（几何平均），不是每个字都这么准。","After about 1,100 steps the lines part: training loss keeps falling to 0.13 while validation stays at 0.21–0.23. More training mostly memorizes (overfitting). 0.79 is an average (geometric mean), not every character's probability."))},
 {nav:()=>"Pre vs Post-Norm",
  title:()=>t("叠到 12 层：Pre-Norm 验证 loss 0.214 且稳定，Post-Norm 0.248 并开始回升","At 12 layers: pre-norm reaches 0.214 validation loss and holds; post-norm reaches 0.248 and starts rising"),
  cond:()=>t("Norm 放在哪里，有两种做法。课程做了个对照实验：同样 12 层、400 步、都开梯度裁剪，只改 Norm 的位置。","Where to put the Norm: two choices. The course ran a controlled experiment: same 12 layers, 400 steps, gradient clipping on, only the Norm position changed."),
  body:()=>lab(t("① 两种放法：","① The two placements:"))+
   `<div class="scroll"><table class="mx"><tr><th></th><th style="text-align:left">${t("公式","formula")}</th><th style="text-align:left">${t("区别","difference")}</th></tr><tr><td class="rl">Post-Norm</td><td style="text-align:left">x = Norm(x + Attn(x))</td><td style="text-align:left;font-family:var(--sans)">${t("先加，再 Norm：主路本身被 Norm 改写（原始 Transformer）","add, then norm: the main road itself is rewritten (original Transformer)")}</td></tr><tr><td class="rl" style="color:var(--focus)">Pre-Norm</td><td style="text-align:left">x = x + Attn(Norm(x))</td><td style="text-align:left;font-family:var(--sans)">${t("Norm 只在匝道上：主路原样直通（这一课的图，现代模型都用它）","norm only on the ramp: the main road passes straight through (this lesson's diagram; all modern models)")}</td></tr></table></div>`+
   `<div class="row"><button data-ab="val" class="${ab==="val"?"sel":""}">${t("验证 loss","validation loss")}</button><button data-ab="train" class="${ab==="train"?"sel":""}">${t("训练 loss","training loss")}</button></div>`+
   lab(t(`② ${ab==="val"?"验证":"训练"} loss 对比：横轴 = 训练步数，纵轴 = loss。第 1 步约 6.2，已截出图外：`,`② ${ab==="val"?"Validation":"Training"} loss: x = step, y = loss. Step 1 (≈ 6.2) is cropped:`))+
   lineChart([{name:"Post-Norm",xs:AB.s,ys:ab==="val"?AB.post:AB.postT,warn:true,dots:true},{name:"Pre-Norm",xs:AB.s,ys:ab==="val"?AB.pre:AB.preT,focus:true,dots:true}],{ymin:0.1,ymax:0.8,yticks:[0.2,0.4,0.6,0.8],xlabel:t("训练步数","step"),ylabel:"loss",h:240,xticks:[1,100,200,300,400]})+
   note(t("切到“训练 loss”会发现 Post-Norm 反而更低（0.133 对 0.165）：它把训练集练得更狠，在没见过的文字上却更差。Pre-Norm 让梯度沿主路直通，层数越多优势越明显。","Switch to training loss: post-norm is lower there (0.133 vs 0.165). It fits the training set harder but does worse on unseen text. Pre-norm lets gradients flow straight down the main road, and the advantage grows with depth.")),
  after:st=>st.querySelectorAll("[data-ab]").forEach(b=>b.onclick=()=>{ab=b.dataset.ab;S.render()})},
 {nav:()=>t("学会说话","Learning to talk"),
  title:()=>t("第 50 步只会吐常见字；第 2000 步像模像样，但订单号 ORD-13425 是它编的","Step 50 spits out frequent characters; step 2000 sounds convincing, but the order number ORD-13425 is made up"),
  cond:()=>t("同一个模型的两个存档（checkpoint），温度 0.8 采样。step 50 的 prompt 是“用户：你好，我想问一下”，只显示续写；step 2000 的 prompt 是“用户：你好，我买的X200输送泵”（top-k 40）。","Two checkpoints of the same model, sampled at temperature 0.8. Step 50's prompt: “用户：你好，我想问一下” (continuation only). Step 2000's prompt: “用户：你好，我买的X200输送泵” (top-k 40)."),
  body:()=>lab(t("① 左右对照：","① Side by side:"))+
   `<div style="display:flex;flex-wrap:wrap;gap:12px"><div style="flex:1 1 260px;min-width:0"><p style="margin:4px 0;font-weight:600;color:var(--warn)">step 50</p><div class="calc">${esc(S50)}</div></div><div style="flex:1 1 260px;min-width:0"><p style="margin:4px 0;font-weight:600;color:var(--focus)">step 2000</p><div class="calc">${esc(S2000)}</div></div></div>`+
   note(t("step 2000 的 prompt 只到“输送泵”为止，后面全是模型续写，包括那个订单号。流畅不等于真实：这就是幻觉的最小标本。温度、top-k 这些采样参数在第 11 课。","Step 2000's prompt ends at “输送泵”; everything after, including the order number, is the model's continuation. Fluent is not true: a minimal specimen of hallucination. Temperature and top-k: lesson 11."))}
]});
