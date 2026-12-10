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
let blk=0,stage=2000;
const S=stepper({steps:[
 {nav:()=>t("Block 结构","Block layout"),
  title:()=>t("残差流是主路：x 一路直通，Attention 和 FFN 的结果只是“加”上去","The residual stream is the main road: x passes straight through; attention and FFN results are added on"),
  cond:()=>t("Pre-Norm Block：x = x + Attn(Norm(x))；x = x + FFN(Norm(x))。进出形状都是 (1, 16, 192)。点各部件看作用。","Pre-norm block: x = x + Attn(Norm(x)); x = x + FFN(Norm(x)). Shape in and out: (1, 16, 192). Click a part to see its job."),
  body:()=>{const P=[["x","x",t("主路上的向量，形状 (1, 16, 192)","the vector on the main road, shape (1, 16, 192)")],["Norm","Norm",t("先把尺度拉稳，再送进车间","stabilize the scale before the workshop")],["Attention","Attention",t("看别的字，收集信息（带 causal mask）","look at other characters and gather information (causal)")],["+","+",t("把车间的结果加回主路（残差）","add the workshop's result back to the main road (residual)")],["Norm","Norm",t("再次拉稳尺度","stabilize again")],["FFN","FFN",t("192 → 768 → 192，逐字独立加工","192 → 768 → 192, each character on its own")],["+","+",t("再加回主路，送往下一个 Block","add back and pass to the next block")]];
   return `<div class="flow">${P.map((p,k)=>`<span class="st${k===blk?" hit":""}" data-b="${k}" role="button" tabindex="0">${p[0]}</span>${k<P.length-1?'<span class="ar">→</span>':""}`).join("")}</div><div class="calc">${esc(P[blk][2])}</div>`},
  after:st=>st.querySelectorAll("[data-b]").forEach(e=>e.onclick=()=>{blk=+e.dataset.b;S.render()})},
 {nav:()=>t("模型配置","Config"),
  title:()=>t("4 层 × 4 头 × 192 维，一共 1.9M 参数：比 Qwen2.5-1.5B 小约 800 倍","4 layers × 4 heads × 192 dims, 1.9M parameters: about 800× smaller than Qwen2.5-1.5B"),
  cond:()=>t("字符级：词表 491 个字符，上下文 128；训练集 37,862 字、验证集 4,207 字。","Character-level: 491-character vocabulary, context 128; 37,862 training and 4,207 validation characters."),
  body:()=>`<div class="kv"><div><b>4</b><span>${t("层 n_layer","layers")}</span></div><div><b>4</b><span>${t("头 n_head","heads")}</span></div><div><b>192</b><span>${t("维 n_embd","dims")}</span></div><div><b>128</b><span>${t("上下文 block_size","context")}</span></div><div><b>491</b><span>${t("词表","vocabulary")}</span></div><div class="focus"><b>1.90M</b><span>${t("参数","parameters")}</span></div></div>`},
 {nav:()=>t("一句话走一遍","One sentence"),
  title:()=>t("「泵」的向量每过一层都被改写，长度从 0.89 长到 3.58","The vector for “泵” is rewritten at every layer; its length grows from 0.89 to 3.58"),
  cond:()=>t("训练 2000 步后的 MiniGPT。输入 16 个字，盯住最后一个字「泵」（位置 15）的向量长度。","MiniGPT after 2,000 steps. 16 input characters; we follow the vector length of the last one, “泵” (position 15)."),
  body:()=>`<div class="chips">${IDS.map(([c,i],k)=>`<span class="${k===15?"hit":""}">${esc(c)}=${i}</span>`).join("")}</div>`+
   bars(STA.slice(0,6).map((s,k)=>({label:t(s[0],s[1]),value:s[2],text:s[2].toFixed(2)+(DELTA[k]?t(`（本层改动 ${DELTA[k]}）`,` (change ${DELTA[k]})`):""),focus:k===5})),{max:4})+
   `<p class="muted">${t("最终 Norm 后长度变为 16.18（Norm 带可学习的放大系数），再乘 192 × 491 的 LM Head，得到 491 个分数。","After the final norm the length becomes 16.18 (the norm has learned gains), then a 192 × 491 LM head gives 491 scores.")}</p>`},
 {nav:()=>t("下一个字","Next char"),
  title:()=>t("491 个分数过 softmax：99.1% 押注「订」","491 scores through softmax: 99.1% on “订”"),
  cond:()=>t("最后一个位置的 logits 前 5 名（真实输出）。抽到「订」后接到输入末尾，再走一遍，就是生成循环。","Top 5 logits at the last position (real output). Append the drawn “订” and run again: that is the generation loop."),
  body:()=>bars(TOP.map(([c,l,p],k)=>({label:c,value:p,text:`logit ${l.toFixed(2)} → ${p.toFixed(3)}`,focus:k===0})),{max:1})},
 {nav:()=>t("训练曲线","Training curve"),
  title:()=>t("106 秒、2000 步：验证 loss 从 6.24 降到 0.23，约 1100 步后不再下降","106 seconds, 2,000 steps: validation loss drops from 6.24 to 0.23 and stops improving after about 1,100 steps"),
  cond:()=>t("batch 64、学习率 3e-4（warmup + 余弦衰减），每 100 步评估一次。虚线 = 闭眼乱猜的 loss ln(491) ≈ 6.20。","Batch 64, learning rate 3e-4 (warmup + cosine), evaluated every 100 steps. Dashed = blind-guess loss ln(491) ≈ 6.20."),
  body:()=>lineChart([{name:t("训练 loss","train loss"),xs:H.step,ys:H.train},{name:t("验证 loss","val loss"),xs:H.step,ys:H.val,focus:true}],{logy:true,ymin:0.1,ymax:7,yticks:[0.1,0.2,0.5,1,2,6.196],yfmt:v=>v>6?"6.20":String(v),refs:[{y:6.196,label:"ln 491"}],xticks:[1,500,1000,1500,2000],xlabel:t("训练步数","step"),ylabel:t("loss（对数轴）","loss (log axis)"),h:280})+
   `<p class="muted">${t("训练 loss 继续降到 0.13，验证 loss 却停在 0.21–0.23：再练下去主要是在背训练集。","Training loss keeps falling to 0.13 while validation stays at 0.21–0.23: further training mostly memorizes the training set.")}</p>`},
 {nav:()=>"Pre vs Post-Norm",
  title:()=>t("叠到 12 层：Pre-Norm 验证 loss 0.214 且稳定，Post-Norm 0.248 并开始回升","At 12 layers: pre-norm reaches 0.214 validation loss and holds; post-norm reaches 0.248 and starts rising"),
  cond:()=>t("12 层、400 步的消融实验（课程脚本，都开梯度裁剪）。Post-Norm 的训练 loss 反而更低（0.133 vs 0.165）：练得更猛，泛化更差。","12-layer, 400-step ablation from the course (gradient clipping on). Post-norm's training loss is lower (0.133 vs 0.165): fits harder, generalizes worse."),
  body:()=>lineChart([{name:"Post-Norm",xs:AB.s,ys:AB.post,warn:true,dots:true},{name:"Pre-Norm",xs:AB.s,ys:AB.pre,focus:true,dots:true}],{ymin:0.15,ymax:0.8,xlabel:t("训练步数","step"),ylabel:t("验证 loss","val loss"),h:240,xticks:[1,100,200,300,400]})+
   `<p class="muted">${t("Pre-Norm 让梯度沿残差主路直通，层数越多优势越明显，所以现代模型全用 Pre-Norm。（第 1 步的 loss 约 6.2，已截出图外。）","Pre-norm lets gradients flow straight down the residual road; the deeper the model, the bigger the edge, which is why modern models all use it. (Step-1 loss ≈ 6.2 is cropped.)")}</p>`},
 {nav:()=>t("学会说话","Learning to talk"),
  title:()=>stage===2000?t("第 2000 步：像模像样的客服对话，但订单号 ORD-13425 是它编的","Step 2000: a convincing support chat, but the order number ORD-13425 is made up"):t("第 50 步：只会吐出语料里的常见字，拼不成句子","Step 50: only frequent characters from the corpus, no sentences"),
  cond:()=>t("同一个模型的两个 checkpoint，温度 0.8 采样。step 2000 的 prompt 是“用户：你好，我买的X200输送泵”（top-k 40）；step 50 的 prompt 是“用户：你好，我想问一下”，这里只显示续写部分。","Two checkpoints of the same model, temperature 0.8. Step 2000 prompt: “用户：你好，我买的X200输送泵” (top-k 40); step 50 prompt: “用户：你好，我想问一下”, continuation only."),
  body:()=>`<div class="row"><button data-s="50" class="${stage===50?"sel":""}">step 50</button><button data-s="2000" class="${stage===2000?"sel":""}">step 2000</button></div><div class="calc">${esc(stage===2000?S2000:S50)}</div>`+
   (stage===2000?`<p class="muted">${t("prompt 只到“输送泵”为止，后面全是模型续写。流畅不等于真实：这就是幻觉的最小标本。","The prompt ends at “输送泵”; everything after is the model's continuation. Fluent is not true: a minimal specimen of hallucination.")}</p>`:""),
  after:st=>st.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{stage=+b.dataset.s;S.render()})}
]});
