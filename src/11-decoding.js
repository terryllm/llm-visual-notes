const LOG=[["订",12.54],["昨",7.21],["，",5.41],["接",4.92],["S",4.40]];
const KUAN=[["。",0.200],["的",0.183],["是",0.183],["】",0.155],["申",0.072],["其他","rest",0.207]];
const PROMPT="用户：你好，订单 ORD-10086 的X200输送泵第五天了还没到，我要退款。\n客服：";
const GOOD="您好，非常抱歉让您遇到这样的问题。已核实订单 ORD-10016 属于您，金额 1960 元，物流最后更新在昨天，仍在运输中，没有签收事件。";
const BAD="30 头扫渠道的规程约致换歉，任诉您，一副流生产顺利。\n用户如果最后两周没有今天0 的仍在运输中，承金额 】";
const REP=[["greedy，无惩罚","greedy, no penalty",11],["greedy + 惩罚 1.3","greedy + penalty 1.3",7],["greedy + 惩罚 2.0","greedy + penalty 2.0",5],["T=0.8 采样","sampling T=0.8",0]];
const PATHS=[["会","原路退回",0.38,0.85],["已","申请",0.42,0.35],["已","提交",0.42,0.33],["已","完成",0.42,0.32],["正在","处理中",0.20,0.60],["正在","审核中",0.20,0.30],["会","尽快处理",0.38,0.10],["正在","路上",0.20,0.10],["会","在审核后",0.38,0.05]];
const JA=[[0.2,0.025],[0.8,0.025],[1.5,0.025]],JB=[[0.2,0],[0.8,0],[1.5,0.125],[1.9,0.325]];
let T=1,topk=3,topp=0.7,mode="greedy",wall=0;
const hl=s=>esc(s).replace(/ORD-10016/g,'<b style="color:var(--hot)">ORD-10016</b>').replace(/1960 元/g,'<b style="color:var(--hot)">1960 元</b>');
const S=stepper({steps:[
 {nav:()=>t("决策链","The chain"),
  title:()=>t("logits 之后的每一步都在改分布：模型只负责打分，说出口的字由解码挑","Every step after the logits reshapes the distribution: the model only scores; decoding picks the word"),
  cond:()=>t("常见顺序（不同框架略有差异）。所有步骤都不改模型权重。","A common order (frameworks differ slightly). None of these steps touch the weights."),
  body:()=>`<div class="flow">${[["logits","logits"],["重复惩罚","repetition penalty"],["÷ 温度 T","÷ temperature T"],["top-k 截断","top-k cut"],["top-p 截断","top-p cut"],["softmax","softmax"],["抽签 / 取最大","sample / argmax"]].map((s,k,a)=>`<span class="st${k===0||k===6?" hit":""}">${esc(t(s[0],s[1]))}</span>${k<a.length-1?'<span class="ar">→</span>':""}`).join("")}</div>`},
 {nav:()=>t("温度","Temperature"),
  title:()=>{const p=softmax(LOG.map(x=>x[1]/T));return t(`T = ${T.toFixed(2)}：「订」占 ${(p[0]*100).toFixed(1)}%，第二名「昨」占 ${(p[1]*100).toFixed(1)}%`,`T = ${T.toFixed(2)}: “订” gets ${(p[0]*100).toFixed(1)}%, runner-up “昨” ${(p[1]*100).toFixed(1)}%`)},
  cond:()=>t("真实 logits：MiniGPT 在“……输送泵”之后的前 5 名（只在这 5 个里重新归一化）。概率 = softmax(logit / T)。","Real logits: MiniGPT's top 5 after “…输送泵” (renormalized over these 5). Probability = softmax(logit / T)."),
  body:()=>{const p=softmax(LOG.map(x=>x[1]/T));return `<div class="row"><input type="range" id="tt" min="0.1" max="3" step="0.05" value="${T}" style="flex:1"><b>T = ${T.toFixed(2)}</b></div>`+
   bars(LOG.map((x,k)=>({label:x[0],value:p[k],text:`logit ${x[1]} → ${(p[k]*100).toFixed(1)}%`,focus:k===0})),{max:1})+
   `<p class="muted">${t("T < 1 把分布压尖（更确定），T > 1 把分布摊平（更随机）。顺序永远不变，变的只是差距。","T < 1 sharpens (more certain), T > 1 flattens (more random). The order never changes, only the gaps.")}</p>`},
  after:st=>{st.querySelector("#tt").oninput=e=>{T=+e.target.value;S.render()}}},
 {nav:()=>"top-k / top-p",
  title:()=>{const kp=keptP();return t(`top-k = ${topk} 留下 ${topk} 个；top-p = ${topp.toFixed(2)} 留下 ${kp} 个（累计概率刚好超过 ${topp.toFixed(2)}）`,`top-k = ${topk} keeps ${topk}; top-p = ${topp.toFixed(2)} keeps ${kp} (cumulative probability just passes ${topp.toFixed(2)})`)},
  cond:()=>t("真实分布：bigram 模型在「款」之后（很平，适合看截断）。蓝 = 保留，灰 = 被截掉；截完后在保留项里重新归一化。","Real distribution: the bigram model after “款” (flat, good for seeing truncation). Blue = kept, grey = cut; kept items are renormalized."),
  body:()=>{const items=KUAN.slice(0,5);let acc=0;const keepP=items.map(x=>{const keep=acc<topp;acc+=x[1];return keep});
   return `<div class="row"><label>top-k <input type="range" id="kk" min="1" max="5" step="1" value="${topk}"></label><b>${topk}</b><label>top-p <input type="range" id="pq" min="0.1" max="0.79" step="0.01" value="${topp}"></label><b>${topp.toFixed(2)}</b></div>
   <p class="muted">top-k</p>`+bars(items.map((x,k)=>({label:x[0],value:x[1],text:x[1].toFixed(3),focus:k<topk})),{max:0.25})+
   `<p class="muted">top-p</p>`+bars(items.map((x,k)=>({label:x[0],value:x[1],text:x[1].toFixed(3),focus:keepP[k]})),{max:0.25})+
   `<p class="muted">${t("top-k 永远留固定个数；top-p 按“够了没有”决定：分布尖时留得少，分布平时留得多。（剩余 0.207 的长尾未画出。）","top-k always keeps a fixed number; top-p keeps until it has enough: few when the distribution is sharp, many when it's flat. (The 0.207 long tail isn't drawn.)")}</p>`},
  after:st=>{st.querySelector("#kk").oninput=e=>{topk=+e.target.value;S.render()};st.querySelector("#pq").oninput=e=>{topp=+e.target.value;S.render()}}},
 {nav:()=>t("输出墙","Output wall"),
  title:()=>t("六种策略里五种写出同一段话，只有 T = 1.5 崩坏；而这段“标准答案”里的订单号和金额是编的","Five of six strategies write the same text and only T = 1.5 breaks; yet that “standard answer” invents the order number and the amount"),
  cond:()=>t("同一个 MiniGPT（第 2000 步）、同一个 prompt。prompt 里的订单号是 ORD-10086。橙色 = 模型编造的事实。","Same MiniGPT (step 2000), same prompt. The prompt's order number is ORD-10086. Orange = facts the model made up."),
  body:()=>{const W=[["greedy","greedy",GOOD],["T = 0.5","T = 0.5",GOOD],["T = 0.8","T = 0.8",GOOD],["T = 1.5","T = 1.5",BAD],["top-k = 40（T = 0.8）","top-k = 40 (T = 0.8)",GOOD],["top-p = 0.9（T = 0.8）","top-p = 0.9 (T = 0.8)",GOOD]];
   return `<div class="calc">prompt: ${esc(PROMPT)}</div><div class="row">${W.map((w,k)=>`<button data-w="${k}" class="${k===wall?"sel":""}">${esc(t(w[0],w[1]))}</button>`).join("")}</div><div class="calc">${hl(W[wall][2])}</div>`+
   (W[wall][2]===GOOD?`<p class="muted">${t("模型非常确定（如第 2 步：99% 押注一个字），温度和截断都改变不了结果。订单号 ORD-10016 与金额 1960 元是“语料里顺理成章的补全”，没有任何系统数据支撑。","The model is very sure (see step 2: 99% on one character), so temperature and truncation don't change the result. ORD-10016 and 1960 元 are fluent completions from the training data, backed by no system data.")}</p>`:`<p class="muted">${t("高温把长尾里的低概率字也放了进来，句子迅速失控。","High temperature lets long-tail characters in, and the text falls apart fast.")}</p>`)},
  after:st=>st.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{wall=+b.dataset.w;S.render()})},
 {nav:()=>t("复读机","Repetition"),
  title:()=>t("greedy 让夹生模型变复读机：100 个字里“我们”出现 11 次；重复惩罚 2.0 降到 5 次","Greedy turns a half-trained model into a parrot: “我们” 11 times in 100 characters; a 2.0 penalty cuts it to 5"),
  cond:()=>t("第 50 步的 MiniGPT，prompt “用户：你好，我想问一下”，各生成 100 个字。采样虽然不复读，但输出是乱码。","MiniGPT at step 50, prompt “用户：你好，我想问一下”, 100 characters each. Sampling doesn't repeat, but its output is gibberish."),
  body:()=>bars(REP.map((r,k)=>({label:t(r[0],r[1]),value:r[2],text:`×${r[2]}`,warn:k===0,focus:k===2})),{max:12})+`<div class="calc">${esc("greedy: ，我们。\n客服：你，我们。\n客服：您，我们。\n客服：您，我们。\n客服：您的，我们。")}</div>`},
 {nav:()=>"Beam search",
  title:()=>mode==="greedy"?t("greedy 第 1 步贪了 0.42 的「已」，最终只拿到 0.147","Greedy grabs “已” (0.42) at step 1 and ends with only 0.147"):t("beam = 2 多保留一条「会」，找到全局最优「会原路退回」0.323","Beam = 2 also keeps “会” and finds the global best “会原路退回”: 0.323"),
  cond:()=>t("手工设定的两步条件概率，补全“退款……”。联合概率 = 第 1 步 × 第 2 步。","Hand-set two-step probabilities completing “退款…”. Joint probability = step 1 × step 2."),
  body:()=>`<div class="row"><button data-md="greedy" class="${mode==="greedy"?"sel":""}">greedy</button><button data-md="beam" class="${mode==="beam"?"sel":""}">beam = 2</button></div>`+
   bars(PATHS.map(p=>({label:"退款"+p[0]+p[1],value:p[2]*p[3],text:`${p[2]} × ${p[3]} = ${(p[2]*p[3]).toFixed(4)}`,focus:mode==="beam"?p[1]==="原路退回":p[1]==="申请",warn:mode==="greedy"&&p[1]==="原路退回"})),{max:0.35})+
   `<p class="muted">${mode==="greedy"?t("橙色是被错过的全局最优：「会」第 1 步只有 0.38，但它后面接「原路退回」的概率高达 0.85。","Orange is the missed global best: “会” is only 0.38 at step 1, but continues with “原路退回” at 0.85."):t("beam 每步保留 2 条最好的路径：第 1 步留下「已」和「会」，第 2 步比较联合概率。","Beam keeps the 2 best paths per step: “已” and “会” after step 1, then compares joint probabilities.")}</p>`,
  after:st=>st.querySelectorAll("[data-md]").forEach(b=>b.onclick=()=>{mode=b.dataset.md;S.render()})},
 {nav:()=>t("JSON 破损率","JSON break rate"),
  title:()=>t("长 JSON + 高温：T = 1.9 时 32.5% 解析失败，T ≤ 0.8 时为 0","Long JSON + high temperature: 32.5% fails to parse at T = 1.9, 0% at T ≤ 0.8"),
  cond:()=>t("课程实验：qwen-flash API，7 组 × 40 次 = 280 次调用。A = 短 JSON（默认 top-p），B = 长 JSON（top-p = 1.0）。","Course experiment: qwen-flash API, 7 settings × 40 calls = 280 calls. A = short JSON (default top-p), B = long JSON (top-p = 1.0)."),
  body:()=>lineChart([{name:t("A 短任务","A short"),xs:JA.map(x=>x[0]),ys:JA.map(x=>x[1]*100),dots:true},{name:t("B 长任务","B long"),xs:JB.map(x=>x[0]),ys:JB.map(x=>x[1]*100),warn:true,dots:true}],{ymin:0,ymax:35,xticks:[0.2,0.8,1.5,1.9],yticks:[0,10,20,30],yfmt:v=>v+"%",xlabel:t("温度 T","temperature T"),ylabel:t("解析失败率","parse failure"),h:250})+
   `<p class="muted">${t("每次 40 个样本，1 次失败 = 2.5%；差异小于几个百分点时要谨慎解读。B 组 T = 1.9 时还有 5% 的 Schema 违约。","40 samples per setting, so one failure = 2.5%; read small differences with care. Group B at T = 1.9 also has 5% schema violations.")}</p>`}
]});
function keptP(){let acc=0,c=0;for(const x of KUAN.slice(0,5)){if(acc<topp){c++;acc+=x[1]}}return c}
