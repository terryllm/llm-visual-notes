const LOG=[["订",12.54],["昨",7.21],["，",5.41],["接",4.92],["S",4.40]];
const KUAN=[["。",0.200],["的",0.183],["是",0.183],["】",0.155],["申",0.072],["其他","rest",0.207]];
const PROMPT="用户：你好，订单 ORD-10086 的X200输送泵第五天了还没到，我要退款。\n客服：";
const GOOD="您好，非常抱歉让您遇到这样的问题。已核实订单 ORD-10016 属于您，金额 1960 元，物流最后更新在昨天，仍在运输中，没有签收事件。";
const BAD="30 头扫渠道的规程约致换歉，任诉您，一副流生产顺利。\n用户如果最后两周没有今天0 的仍在运输中，承金额 】";
const REP=[["greedy，无惩罚","greedy, no penalty",11],["greedy + 惩罚 1.3","greedy + penalty 1.3",7],["greedy + 惩罚 2.0","greedy + penalty 2.0",5],["T=0.8 采样","sampling T=0.8",0]];
const PATHS=[["会","原路退回",0.38,0.85],["已","申请",0.42,0.35],["已","提交",0.42,0.33],["已","完成",0.42,0.32],["正在","处理中",0.20,0.60],["正在","审核中",0.20,0.30],["会","尽快处理",0.38,0.10],["正在","路上",0.20,0.10],["会","在审核后",0.38,0.05]];
const JA=[[0.2,0.025],[0.8,0.025],[1.5,0.025]],JB=[[0.2,0],[0.8,0],[1.5,0.125],[1.9,0.325]];
const CHAIN=[["logits","logits",t=>t("模型对每个候选字打的原始分数（第 07 课第 4 步）","the model's raw score per candidate (lesson 07, step 4)"),0],["重复惩罚","repetition penalty",t=>t("已经出现过的字扣分，防止复读","penalize characters already used, to stop repeating"),5],["÷ 温度 T","÷ temperature T",t=>t("把分数差距放大或缩小","widen or narrow the score gaps"),2],["top-k 截断","top-k cut",t=>t("只留分数最高的 k 个","keep only the k best"),3],["top-p 截断","top-p cut",t=>t("从高到低累加，概率够了就停","add from the top until enough probability"),3],["softmax","softmax",t=>t("分数变成概率，加起来 = 1（第 04 课）","scores become probabilities summing to 1 (lesson 04)"),2],["抽签 / 取最大","sample / argmax",t=>t("按概率抽一个，或者直接取最大（greedy）","draw by probability, or take the max (greedy)"),4]];
let T=1,topk=3,topp=0.7,mode="greedy",wall=0,ch=2;
const lab=h=>`<p class="muted" style="margin:6px 0 0">${h}</p>`;
const note=h=>`<p class="muted note">${h}</p>`;
const link=(href,zh,en)=>`<a href="${href}">${t(zh,en)}</a>`;
const hl=s=>esc(s).replace(/ORD-10016/g,'<b style="color:var(--hot)">ORD-10016</b>').replace(/1960 元/g,'<b style="color:var(--hot)">1960 元</b>');
const AT=[{"c": ["soft", "dec"], "ph": "infer", "n": ["logits 之后的决策链", "the chain after the logits"]}, {"c": ["soft", "dec"], "ph": "infer", "n": ["温度", "temperature"]}, {"c": ["dec"], "ph": "infer", "n": ["截断长尾", "cutting the tail"]}, {"c": ["dec"], "ph": "infer", "n": ["同一模型不同策略", "one model, different strategies"]}, {"c": ["dec"], "ph": "infer", "n": ["重复惩罚", "repetition penalty"]}, {"c": ["dec"], "ph": "infer", "n": ["beam search", "beam search"]}, {"c": ["dec"], "ph": "infer", "n": ["输出 JSON 的可靠性", "JSON reliability"]}];
const SECS=[[["整条链（可点）", "The whole chain (clickable)"], ["小结", "Takeaway"]], [["5 个字的概率", "Probabilities of 5 characters"], ["前两名之比", "Ratio of the top two"], ["随 T 的变化", "As T changes"], ["小结", "Takeaway"]], [["top-k", "top-k"], ["top-p", "top-p"], ["重新归一化", "Renormalizing"], ["小结", "Takeaway"]], [["prompt", "The prompt"], ["六种策略", "Six strategies"], ["完整输出", "Full output"], ["小结", "Takeaway"]], [["复读的输出", "The looping output"], ["“我们”出现了几次", "How often “我们” appears"], ["惩罚怎么起作用", "How the penalty works"], ["小结", "Takeaway"]], [["第 1 步", "Step 1"], ["9 条完整路径", "All 9 paths"], ["小结", "Takeaway"]], [["失败率曲线", "Failure-rate curve"], ["失败率怎么算", "How the rate is computed"], ["小结", "Takeaway"]]];
const S=stepper({at:AT,secs:SECS,steps:[
 {nav:()=>t("决策链","The chain"),
  title:()=>t("logits 之后的每一步都在改分布：模型只负责打分，说出口的字由解码挑","Every step after the logits reshapes the distribution: the model only scores; decoding picks the word"),
  cond:()=>t("解码（decoding）= 把模型给出的 logits 变成最终选中的那一个字。这是推理时的事，训练不用它，也不改模型的任何参数。常见顺序如下（不同框架略有差异），点任意一环看它做什么：","Decoding = turning the model's logits into the one character actually chosen. It happens at inference, not training, and never changes any weight. A common order (frameworks differ slightly); click any link to see its job:"),
  body:()=>lab(t("① 从 logits 到一个字的整条链：","① The whole chain from logits to one character:"))+
   `<div class="flow">${CHAIN.map((s,k,a)=>`<span class="st${k===ch?" hit":""}" data-ch="${k}" role="button" tabindex="0" style="cursor:pointer">${esc(t(s[0],s[1]))}</span>${k<a.length-1?'<span class="ar">→</span>':""}`).join("")}</div>`+
   `<div class="calc">${esc(t(CHAIN[ch][0],CHAIN[ch][1]))}: ${esc(CHAIN[ch][2](t))}${CHAIN[ch][3]?"\n"+t(`这一课第 ${CHAIN[ch][3]} 步细讲`,`covered in step ${CHAIN[ch][3]} of this lesson`):""}</div>`+
   note(t("同一个模型，换一套解码参数就换一种“性格”：训练决定模型知道什么，解码决定它说出什么。","Same model, different decoding settings, different personality: training decides what the model knows, decoding decides what it says.")+" "+link("../07-minigpt/#step-4","→ 第 07 课 · 下一个字","→ Lesson 07 · Next char")),
  after:st=>st.querySelectorAll("[data-ch]").forEach(e=>{const go=()=>{ch=+e.dataset.ch;S.render()};e.onclick=go;e.onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();ev.stopPropagation();go()}}})},
 {nav:()=>t("温度","Temperature"),
  title:()=>{const p=softmax(LOG.map(x=>x[1]/T));return t(`T = ${T.toFixed(2)}：「订」占 ${(p[0]*100).toFixed(1)}%，第二名「昨」占 ${(p[1]*100).toFixed(1)}%`,`T = ${T.toFixed(2)}: “订” gets ${(p[0]*100).toFixed(1)}%, runner-up “昨” ${(p[1]*100).toFixed(1)}%`)},
  cond:()=>t("温度 T：softmax 之前，先把每个 logit 除以 T。和第 05 课的 ÷√d 是同一个原理：除以大数，差距变小、分布变平；除以小数，差距变大、分布变尖。数据是 MiniGPT 在“……输送泵”之后的真实前 5 名（第 07 课），只在这 5 个里归一化。拖动 T：","Temperature T: divide every logit by T before softmax. Same idea as lesson 05's ÷√d: divide by a big number and gaps shrink, the distribution flattens; by a small one and gaps grow, it sharpens. Data: MiniGPT's real top 5 after “…输送泵” (lesson 07), normalized over these 5. Drag T:"),
  body:()=>{const p=softmax(LOG.map(x=>x[1]/T)),gap=LOG[0][1]-LOG[1][1],Ts=Array.from({length:59},(_,i)=>0.1+i*0.05);
   return `<div class="row"><input type="range" id="tt" min="0.1" max="3" step="0.05" value="${T}" style="flex:1"><b>T = ${T.toFixed(2)}</b></div>`+
   lab(t(`① 当前 T = ${T.toFixed(2)} 时 5 个字的概率：`,`① Probabilities of the 5 characters at T = ${T.toFixed(2)}:`))+
   bars(LOG.map((x,k)=>({label:`${x[0]}  (logit ${x[1]})`,value:p[k],text:`÷T = ${num(x[1]/T,2)} → ${(p[k]*100).toFixed(1)}%`,focus:k===0})),{max:1})+
   lab(t("② 为什么会这样：前两名的概率之比 = e 的“分数差 ÷ T”次方（第 05 课讲过 softmax 把差变成倍数）：","② Why: the ratio of the top two = e to the power of (gap ÷ T) (lesson 05: softmax turns gaps into ratios):"))+
   `<div class="calc">${t("分数差","gap")} = 12.54 − 7.21 = ${gap.toFixed(2)}   →   ${t("之比","ratio")} = e^(${gap.toFixed(2)} ÷ ${T.toFixed(2)}) = e^${(gap/T).toFixed(2)} ≈ ${big(Math.round(Math.exp(gap/T)))}</div>`+
   lab(t("③ 全局：「订」的概率随 T 的变化，竖虚线 = 当前 T：","③ Overall: “订”'s probability as T changes; vertical dashed = current T:"))+
   lineChart([{name:"订",xs:Ts,ys:Ts.map(tt=>softmax(LOG.map(x=>x[1]/tt))[0]),focus:true}],{ymin:0,ymax:1,xticks:[0.5,1,1.5,2,2.5,3],xrefs:[{x:T,label:""}],refs:[{y:0.2,label:t("5 个平分 0.2","even split 0.2")}],xlabel:t("温度 T","temperature T"),ylabel:t("「订」的概率","P(订)"),h:200})+
   note(t("T 只改差距，不改顺序：「订」永远第一。所以温度是“随机程度”的旋钮，不是“创造力”的旋钮。","T changes gaps, never order: “订” is always first. Temperature is a randomness knob, not a creativity knob."))},
  after:st=>{st.querySelector("#tt").oninput=e=>{T=+e.target.value;S.render()}}},
 {nav:()=>"top-k / top-p",
  title:()=>{const kp=keptP();return t(`top-k = ${topk} 留下 ${topk} 个；top-p = ${topp.toFixed(2)} 留下 ${kp} 个（累计概率刚好超过 ${topp.toFixed(2)}）`,`top-k = ${topk} keeps ${topk}; top-p = ${topp.toFixed(2)} keeps ${kp} (cumulative probability just passes ${topp.toFixed(2)})`)},
  cond:()=>t("抽签前先砍掉长尾，避免抽到离谱的字。两种砍法：top-k = 只留概率最高的 k 个；top-p = 从高到低累加概率，加够 p 就停。数据：第 01 课 bigram 模型在「款」之后的真实分布（很平，方便看区别）。","Before drawing, cut the long tail so absurd characters can't be picked. Two ways: top-k = keep the k most likely; top-p = add probabilities from the top and stop once they reach p. Data: lesson 01's bigram model after “款” (flat, which shows the difference)."),
  body:()=>{const items=KUAN.slice(0,5);let acc=0;const cum=[],keepP=items.map(x=>{const keep=acc<topp;acc+=x[1];cum.push(acc);return keep});const kept=items.filter((_,k)=>keepP[k]),ks=kept.reduce((a,b)=>a+b[1],0);
   return `<div class="row"><label>top-k <input type="range" id="kk" min="1" max="5" step="1" value="${topk}"></label><b>${topk}</b><label>top-p <input type="range" id="pq" min="0.1" max="0.79" step="0.01" value="${topp.toFixed(2)}"></label><b>${topp.toFixed(2)}</b></div>`+
   lab(t(`① top-k = ${topk}：按概率排好，数前 ${topk} 个（蓝 = 保留，灰 = 砍掉）：`,`① top-k = ${topk}: sort by probability and keep the first ${topk} (blue = kept, grey = cut):`))+
   bars(items.map((x,k)=>({label:x[0],value:x[1],text:x[1].toFixed(3),focus:k<topk})),{max:0.25})+
   lab(t(`② top-p = ${topp.toFixed(2)}：从上往下累加，累计还没到 ${topp.toFixed(2)} 就继续留：`,`② top-p = ${topp.toFixed(2)}: add from the top, keep going while the total is below ${topp.toFixed(2)}:`))+
   bars(items.map((x,k)=>({label:x[0],value:x[1],text:`${x[1].toFixed(3)} · ${t("累计","cum.")} ${cum[k].toFixed(3)}`,focus:keepP[k]})),{max:0.25})+
   lab(t("③ 砍完之后，留下的字重新归一化（除以它们的概率之和），再抽签：","③ After cutting, the kept characters are renormalized (divided by their total), then drawn:"))+
   `<div class="calc">top-p: ${kept.map(x=>`${x[0]} ${x[1].toFixed(3)}÷${ks.toFixed(3)} = ${(x[1]/ks).toFixed(3)}`).join("   ")}</div>`+
   note(t("top-k 永远留固定个数；top-p 看“够了没有”：分布尖时留得少，分布平时留得多。剩余 0.207 的长尾没画出来。","top-k always keeps a fixed count; top-p asks “is that enough?”: few when the distribution is sharp, many when it is flat. The 0.207 long tail isn't drawn.")+" "+link("../01-bigram/","→ 第 01 课","→ Lesson 01"))},
  after:st=>{st.querySelector("#kk").oninput=e=>{topk=+e.target.value;S.render()};st.querySelector("#pq").oninput=e=>{topp=+e.target.value;S.render()}}},
 {nav:()=>t("输出墙","Output wall"),
  title:()=>t("六种策略里五种写出同一段话，只有 T = 1.5 崩坏；而这段“标准答案”里的订单号和金额是编的","Five of six strategies write the same text and only T = 1.5 breaks; yet that “standard answer” invents the order number and the amount"),
  cond:()=>t("同一个 MiniGPT（第 07 课，第 2000 步）、同一个 prompt，只换解码策略，看输出有什么不同。prompt 里的订单号是 ORD-10086。","Same MiniGPT (lesson 07, step 2000), same prompt, only the decoding strategy changes. The prompt's order number is ORD-10086."),
  body:()=>{const W=[["greedy","greedy",GOOD],["T = 0.5","T = 0.5",GOOD],["T = 0.8","T = 0.8",GOOD],["T = 1.5","T = 1.5",BAD],["top-k = 40（T = 0.8）","top-k = 40 (T = 0.8)",GOOD],["top-p = 0.9（T = 0.8）","top-p = 0.9 (T = 0.8)",GOOD]];
   return lab(t("① prompt：","① The prompt:"))+`<div class="calc">${esc(PROMPT)}</div>`+
   lab(t("② 六种策略一览（点一行看完整输出）：","② All six strategies (click a row for the full output):"))+
   `<div class="scroll"><table class="mx"><tr><th>${t("策略","strategy")}</th><th style="text-align:left">${t("输出开头","output begins")}</th><th>${t("结果","result")}</th></tr>${W.map((w,k)=>`<tr data-w="${k}" style="cursor:pointer;${k===wall?"outline:2px solid var(--accent);outline-offset:-2px":""}"><td class="rl">${esc(t(w[0],w[1]))}</td><td style="text-align:left;font-family:var(--sans)">${esc(w[2].slice(0,18))}…</td><td style="color:${w[2]===GOOD?"var(--ink)":"var(--warn)"};font-family:var(--sans)">${w[2]===GOOD?t("同一段话","same text"):t("乱码","gibberish")}</td></tr>`).join("")}</table></div>`+
   lab(t(`③ ${W[wall][0]} 的完整输出（橙色 = 模型编造的事实）：`,`③ Full output of ${W[wall][1]} (orange = facts the model made up):`))+`<div class="calc">${hl(W[wall][2])}</div>`+
   note(W[wall][2]===GOOD?t("五种策略结果一样，因为模型非常确定（上一步：99% 押注一个字），温度和截断都改变不了。订单号 ORD-10016、金额 1960 元都是“语料里顺理成章的补全”，没有任何系统数据支撑：解码参数救不了事实错误，要靠程序去核实。","Five strategies agree because the model is very sure (99% on one character, step 2), so temperature and truncation change nothing. ORD-10016 and 1960 元 are fluent completions from the training data, backed by no system data: decoding can't fix facts; code must check them."):t("高温把长尾里的低概率字也放了进来，句子迅速失控。","High temperature lets long-tail characters in, and the text falls apart fast."))},
  after:st=>st.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{wall=+b.dataset.w;S.render()})},
 {nav:()=>t("复读机","Repetition"),
  title:()=>t("greedy 让夹生模型变复读机：100 个字里“我们”出现 11 次；重复惩罚 2.0 降到 5 次","Greedy turns a half-trained model into a parrot: “我们” 11 times in 100 characters; a 2.0 penalty cuts it to 5"),
  cond:()=>t("重复惩罚：已经生成过的字，下次打分时 logit 打折（正分除以惩罚系数，负分乘以惩罚系数），让它更难再被选中。实验：第 50 步的“夹生”MiniGPT，prompt “用户：你好，我想问一下”，各生成 100 个字，数“我们”出现了几次。","Repetition penalty: characters already generated get their logit discounted next time (positive logits divided by the penalty, negative ones multiplied), so they are less likely again. Experiment: the half-trained step-50 MiniGPT, prompt “用户：你好，我想问一下”, 100 characters each; count “我们”."),
  body:()=>lab(t("① greedy 无惩罚时的输出：每一轮都绕回同一句","① Greedy with no penalty: every turn loops back to the same phrase"))+
   `<div class="calc">${esc("greedy: ，我们。\n客服：你，我们。\n客服：您，我们。\n客服：您，我们。\n客服：您的，我们。")}</div>`+
   lab(t("② 100 个字里“我们”出现的次数（橙 = 复读最严重）：","② How often “我们” appears in 100 characters (orange = worst repetition):"))+
   bars(REP.map((r,k)=>({label:t(r[0],r[1]),value:r[2],text:`× ${r[2]}`,warn:k===0,focus:k===2})),{max:12})+
   lab(t("③ 惩罚是怎么起作用的（系数 2.0，数字是示意）：","③ How the penalty works (factor 2.0, illustrative numbers):"))+
   `<div class="calc">${t("“我”已经出现过，原 logit 6.0","“我” already appeared, logit 6.0")} → 6.0 ÷ 2.0 = 3.0   ${t("（比原来低一截）","(knocked down)")}</div>`+
   note(t("T = 0.8 采样虽然一次都不复读，但第 50 步的模型还没学会说话，输出是乱码。复读是“夹生模型 + greedy”的典型症状。","Sampling at T = 0.8 never repeats, but the step-50 model can't talk yet, so its output is gibberish. Looping is the classic symptom of a half-trained model + greedy."))},
 {nav:()=>"Beam search",
  title:()=>mode==="greedy"?t("greedy 第 1 步贪了 0.42 的「已」，最终只拿到 0.147","Greedy grabs “已” (0.42) at step 1 and ends with only 0.147"):t("beam = 2 多保留一条「会」，找到全局最优「会原路退回」0.323","Beam = 2 also keeps “会” and finds the global best “会原路退回”: 0.323"),
  cond:()=>t("greedy 每一步只看眼前，选当下最高的；beam search（束搜索）每步保留几条最好的候选路径，看完整条路再决定。玩具例子：补全“退款……”两步，概率是手工设定的。整条路的概率（联合概率）= 第 1 步 × 第 2 步。","Greedy looks only at the current step and takes the best; beam search keeps a few best partial paths and decides once the whole path is visible. Toy example: complete “退款…” in two steps with hand-set probabilities. A path's probability (joint) = step 1 × step 2."),
  body:()=>`<div class="row"><button data-md="greedy" class="${mode==="greedy"?"sel":""}">greedy</button><button data-md="beam" class="${mode==="beam"?"sel":""}">beam = 2</button></div>`+
   lab(t("① 第 1 步：三个候选","① Step 1: three candidates"))+
   bars([["已",0.42],["会",0.38],["正在",0.20]].map(([w,p])=>({label:"退款"+w,value:p,text:p.toFixed(2)+(mode==="greedy"?(w==="已"?t("  ← greedy 只留它","  ← greedy keeps only this"):""):(w!=="正在"?t("  ← beam 留下","  ← beam keeps"):"")),focus:mode==="greedy"?w==="已":w!=="正在"})),{max:0.5})+
   lab(t("② 9 条完整路径的联合概率（全局视角）：","② Joint probability of all 9 full paths (global view):"))+
   bars(PATHS.map(p=>({label:"退款"+p[0]+p[1],value:p[2]*p[3],text:`${p[2]} × ${p[3]} = ${(p[2]*p[3]).toFixed(4)}`,focus:mode==="beam"?p[1]==="原路退回":p[1]==="申请",warn:mode==="greedy"&&p[1]==="原路退回"})),{max:0.35})+
   note(mode==="greedy"?t("greedy 走「已」→「申请」，只拿到 0.147。橙色是被错过的全局最优：「会」第 1 步只有 0.38，但后面接「原路退回」的概率高达 0.85。","Greedy takes “已” → “申请” for 0.147. Orange is the missed global best: “会” is only 0.38 at step 1, but continues with “原路退回” at 0.85."):t("beam 第 1 步留下「已」和「会」两条，第 2 步比联合概率，找到 0.323 的「会原路退回」。代价是每步要多算几条路径。","Beam keeps “已” and “会” after step 1, compares joint probabilities at step 2 and finds “会原路退回” at 0.323. The cost: several paths per step.")),
  after:st=>st.querySelectorAll("[data-md]").forEach(b=>b.onclick=()=>{mode=b.dataset.md;S.render()})},
 {nav:()=>t("JSON 破损率","JSON break rate"),
  title:()=>t("长 JSON + 高温：T = 1.9 时 32.5% 解析失败，T ≤ 0.8 时为 0","Long JSON + high temperature: 32.5% fails to parse at T = 1.9, 0% at T ≤ 0.8"),
  cond:()=>t("实际工作里常让模型输出 JSON 给程序读。问题：温度越高，JSON 越容易坏吗？课程实验：调用 qwen-flash API，7 组设置 × 每组 40 次 = 280 次。A = 短 JSON（默认 top-p），B = 长 JSON（top-p = 1.0）。“解析失败”= 程序读不出合法的 JSON。","In practice models often output JSON for programs to read. Question: does higher temperature break JSON more often? Course experiment: qwen-flash API, 7 settings × 40 calls = 280. A = short JSON (default top-p), B = long JSON (top-p = 1.0). “Parse failure” = the program can't read valid JSON."),
  body:()=>lab(t("① 横轴 = 温度 T，纵轴 = 解析失败的比例。灰 = A 短任务，橙 = B 长任务：","① x = temperature T, y = share of parse failures. Grey = A short task, orange = B long task:"))+
   lineChart([{name:t("A 短任务","A short"),xs:JA.map(x=>x[0]),ys:JA.map(x=>x[1]*100),dots:true},{name:t("B 长任务","B long"),xs:JB.map(x=>x[0]),ys:JB.map(x=>x[1]*100),warn:true,dots:true}],{ymin:0,ymax:35,xticks:[0.2,0.8,1.5,1.9],yticks:[0,10,20,30],yfmt:v=>v+"%",xlabel:t("温度 T","temperature T"),ylabel:t("解析失败率","parse failure"),h:250})+
   lab(t("② 失败率怎么算：","② How the rate is computed:"))+
   `<div class="calc">B, T = 1.9: 13 ${t("次失败","failures")} ÷ 40 ${t("次","calls")} = 32.5%\n${t("每组只有 40 次，1 次失败 = 2.5%","only 40 calls per setting, so 1 failure = 2.5%")}</div>`+
   note(t("差几个百分点时要谨慎解读。B 组 T = 1.9 时还有 5% 的“Schema 违约”：JSON 能读出来，但字段不对。格式可靠靠低温和约束解码；内容是否真实，还得靠程序核实（上面的输出墙）。","Read small differences with care. Group B at T = 1.9 also has 5% schema violations: parseable JSON with the wrong fields. Reliable format comes from low temperature and constrained decoding; whether the content is true still needs checking by code (the output wall above)."))}
]});
function keptP(){let acc=0,c=0;for(const x of KUAN.slice(0,5)){if(acc<topp){c++;acc+=x[1]}}return c}
