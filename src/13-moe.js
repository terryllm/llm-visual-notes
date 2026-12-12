let lay=0,topk=1,ch="客";
const E8=["E0","E1","E2","E3","E4","E5","E6","E7"];
const lab=h=>`<p class="muted" style="margin:6px 0 0">${h}</p>`;
const note=h=>`<p class="muted note">${h}</p>`;
const link=(href,zh,en)=>`<a href="${href}">${t(zh,en)}</a>`;
const RL=[1.2,0.3,-0.4,2.1,0.1,-0.8,1.6,0.5];
const AT=[{"c": ["ffn"], "ph": "both", "n": ["FFN 换成 8 个专家", "FFN → 8 experts"]}, {"c": ["ffn"], "ph": "both", "n": ["路由器选专家", "the router picks experts"]}, {"c": ["ffn"], "ph": "train", "n": ["路由塌缩", "routing collapse"]}, {"c": ["ffn"], "ph": "train", "n": ["专家负载", "expert load"]}, {"c": ["ffn", "loss"], "ph": "train", "n": ["负载均衡 loss", "balancing loss"]}, {"c": ["ffn", "loss"], "ph": "train", "n": ["均衡系数", "balancing coefficient"]}, {"c": ["ffn"], "ph": "both", "n": ["专家分工", "expert specialization"]}];
const SECS=[[["DeepSeek-V3 的两笔账", "DeepSeek-V3's two bills"], ["MiniGPT-MoE", "MiniGPT-MoE"], ["小结", "Takeaway"]], [["8 个专家的概率", "Probabilities of 8 experts"], ["输出怎么合", "Combining the output"]], [["最忙专家的份额", "Busiest expert's share"], ["为什么会塌缩", "Why it collapses"]], [["负载表对照", "Load tables side by side"], ["小结", "Takeaway"]], [["公式和两个极端", "Formula and two extremes"], ["训练中的实际值", "Actual values in training"], ["小结", "Takeaway"]], [["均衡程度", "Balance"], ["效果", "Quality"], ["小结", "Takeaway"]], [["字 × 层", "Characters × layers"], ["小结", "Takeaway"]]];
const S=stepper({at:AT,secs:SECS,steps:[
 {nav:()=>t("算力账","Compute bill"),
  title:()=>t("MoE 把两笔账拆开：DeepSeek-V3 有 671B 参数，每个 token 只激活 37B（5.5%）","MoE splits the two bills: DeepSeek-V3 has 671B parameters but activates only 37B per token (5.5%)"),
  cond:()=>t("MoE（混合专家）：把 Block 里的车间 2（FFN）换成 8 个并排的 FFN，叫“专家”，再加一个路由器，每个 token 只送去其中 1～2 个专家。第 03 课说过 FFN 占了约 75% 的参数，MoE 改的正是这一块。","MoE (mixture of experts): replace workshop 2 (the FFN) in each block with 8 parallel FFNs called experts, plus a router that sends each token to only 1–2 of them. Lesson 03 showed the FFN holds about 75% of the parameters; MoE changes exactly that part."),
  body:()=>lab(t("① 两笔账：总参数（都要放进显存）和每个 token 实际参与计算的参数（激活参数）：","① Two bills: total parameters (all must sit in memory) vs parameters actually used per token (active parameters):"))+
   bars([{label:"DeepSeek-V3 "+t("总参数","total"),value:671,text:"671B"},{label:t("每 token 激活","active / token"),value:37,text:"37B = 5.5%",focus:true}],{max:700})+
   lab(t("② 课程的 MiniGPT-MoE（8 个专家、4 层），和第 07 课的稠密版比：","② The course's MiniGPT-MoE (8 experts, 4 layers) vs lesson 07's dense model:"))+
   bars([{label:t("MoE 总参数","MoE total"),value:10.18,text:"10.18M"},{label:t("top-2 激活","top-2 active"),value:3.08,text:"3.08M"},{label:t("top-1 激活","top-1 active"),value:1.90,text:"1.90M",focus:true},{label:t("稠密版（第 07 课）","dense (lesson 07)"),value:1.89,text:"1.89M"}],{max:11})+
   note(t("top-1（每个 token 只走 1 个专家）的计算量几乎等于稠密版，却有 5 倍多的参数容量。代价：所有专家都要放在显存里，省的是算力，不省显存。","Top-1 (one expert per token) costs about the same compute as the dense model, with over 5× the parameter capacity. The cost: every expert must sit in memory; it saves compute, not memory.")+" "+link("../03-transformer-overview/#step-3","→ 第 03 课 · 参数账","→ Lesson 03 · Parameter bill"))},
 {nav:()=>t("路由怎么走","Routing"),
  title:()=>t(`每个 token 先过路由器给 8 个专家打分，只送进得分最高的 ${topk} 个`,`Each token is scored against 8 experts by the router and sent only to the top ${topk}`),
  cond:()=>t("路由器（router）就是一个 192 → 8 的小线性层：给 8 个专家各打一个分，softmax 成概率，取最高的 k 个专家去算 FFN，再按概率加权相加。下面的 8 个分数是示意数字。","The router is a small 192 → 8 linear layer: it scores the 8 experts, softmaxes the scores into probabilities, runs the top k experts' FFNs, and adds their outputs weighted by probability. The 8 scores below are illustrative."),
  body:()=>{const p=softmax(RL),ord=p.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,topk).map(x=>x[1]),ps=ord.reduce((a,i)=>a+p[i],0);
   return `<div class="row"><button data-k="1" class="${topk===1?"sel":""}">top-1</button><button data-k="2" class="${topk===2?"sel":""}">top-2</button></div>`+
   lab(t("① 路由器给 8 个专家的概率（蓝 = 被选中，灰 = 跳过，什么都不算）：","① The router's probabilities for the 8 experts (blue = chosen, grey = skipped, no work at all):"))+
   bars(p.map((v,i)=>({label:E8[i],value:v,text:v.toFixed(3),focus:ord.includes(i)})),{max:0.5})+
   lab(t("② 输出 = 被选中专家的输出按概率加权（概率先在选中的几个里重新归一化）：","② Output = the chosen experts' outputs weighted by probability (renormalized among the chosen):"))+
   `<div class="calc">${ord.map(i=>`${(p[i]/ps).toFixed(3)} × E${i}(x)`).join(" + ")}${topk===1?t("      （只有 1 个，权重就是 1）","      (only one, so weight 1)"):""}</div>`},
  after:st=>st.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{topk=+b.dataset.k;S.render()})},
 {nav:()=>t("塌缩时间线","Collapse"),
  title:()=>t("不加负载均衡：第 100 步时第 0 层一个专家吃掉 97.5% 的 token；加上后回到 20% 左右","Without balancing: at step 100 one expert takes 97.5% of layer 0's tokens; with it, back to about 20%"),
  cond:()=>t(`路由器会不会偏心？“最忙专家的份额”= 一批 token 里，分给最受欢迎那个专家的比例。8 个专家平分时是 1/8 = 12.5%；97.5% 的意思是 1000 个 token 里有 975 个挤到同一个专家。下面是第 ${lay} 层，可切换：`,`Does the router play favourites? “Busiest expert's share” = the fraction of a batch's tokens sent to the most popular expert. An even split over 8 is 1/8 = 12.5%; 97.5% means 975 of 1,000 tokens crowd into one expert. Layer ${lay} below; switch:`),
  body:()=>`<div class="row">${[0,1,2,3].map(l=>`<button data-l="${l}" class="${l===lay?"sel":""}">${t("层","layer")} ${l}</button>`).join("")}</div>`+
   lab(t("① 横轴 = 训练步数，纵轴 = 最忙专家的份额，虚线 = 平分 12.5%。橙 = 不加负载均衡，蓝 = 加了：","① x = training step, y = busiest expert's share, dashed = even 12.5%. Orange = no balancing, blue = with balancing:"))+
   lineChart([{name:t("加均衡 loss","with balancing"),xs:D.step,ys:D.aux_max.map(r=>r[lay]*100),focus:true},{name:t("不加","no balancing"),xs:D.step,ys:D.noaux_max.map(r=>r[lay]*100),warn:true}],{ymin:0,ymax:100,yticks:[0,12.5,25,50,75,100],yfmt:v=>v+"%",refs:[{y:12.5,label:"12.5%"}],xticks:[1,500,1000,1500,2000],xlabel:t("训练步数","step"),ylabel:t("最忙专家的份额","busiest expert's share"),h:250})+
   note(t("为什么会塌缩：一开始某个专家碰巧多分到一点 token，它就练得更好，路由器给它的分更高，于是分到更多 token，强者愈强。负载均衡 loss 的做法在第 5 步。","Why it collapses: an expert that happens to get a few more tokens early learns faster, the router scores it higher, it gets even more: the rich get richer. The balancing loss is step 5.")),
  after:st=>st.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{lay=+b.dataset.l;S.render()})},
 {nav:()=>t("最终负载","Final load"),
  title:()=>t("不加均衡：第 3 层的 E6 独占 56% 的 token，E0 只有 2%；加上后每层最忙的专家降到 16–23%","No balancing: in layer 3, E6 takes 56% and E0 only 2%; with balancing the busiest expert per layer drops to 16–23%"),
  cond:()=>t("训练结束后，在验证集的 4,096 个 token 上统计：每层（行）每个专家（列）分到多少比例。每行加起来 = 100%，平分时每格 12.5%。颜色越深 = 份额越大。","After training, on 4,096 validation tokens: the share each expert (column) gets in each layer (row). Each row sums to 100%; an even split is 12.5% per cell. Darker = larger."),
  body:()=>{const T_=r=>tbl(D[r+"_final"].map(x=>x.map(v=>v*100)),[0,1,2,3].map(l=>t("层 ","layer ")+l),E8,{mode:"seq",max:60,fmt:v=>v.toFixed(0)+"%"});
   return lab(t("① 左右对照：","① Side by side:"))+`<div style="display:flex;flex-wrap:wrap;gap:16px"><div style="flex:1 1 340px;min-width:0"><p style="margin:4px 0;font-weight:600;color:var(--warn)">${t("不加负载均衡","no balancing")}</p>${T_("noaux")}</div><div style="flex:1 1 340px;min-width:0"><p style="margin:4px 0;font-weight:600;color:var(--focus)">${t("加负载均衡 loss","with balancing loss")}</p>${T_("aux")}</div></div>`+
   note(t("左边每层都有一两格特别深（个别专家包揽），也有几格只有 2–3%（这些专家几乎闲着，参数白放着）；右边颜色均匀得多。","On the left each layer has one or two very dark cells (a few experts do everything) and some at only 2–3% (nearly idle experts, wasted parameters); the right is far more even."))}},
 {nav:()=>t("均衡 loss","Balancing loss"),
  title:()=>t("负载均衡 loss 完全均衡时等于 1.0：不加时升到 1.92，加上后稳在 1.05","The balancing loss equals 1.0 at perfect balance: it rises to 1.92 without it, holds at 1.05 with it"),
  cond:()=>t("负载均衡 loss（Switch Transformer 式的辅助 loss）：额外算一个数，越不均衡越大，按系数 0.01 加进总 loss。训练为了让总 loss 变小，就会顺便把负载摊平。","The load-balancing loss (a Switch-Transformer-style auxiliary loss): an extra number that grows with imbalance, added to the total loss with coefficient 0.01. Lowering the total loss evens out the load along the way."),
  body:()=>lab(t("① 公式和两个极端情况：","① The formula and two extremes:"))+
   `<div class="calc">${t("辅助 loss","aux loss")} = 8 × Σᵢ (${t("专家 i 实际分到的份额","share routed to expert i")} × ${t("路由给它的平均概率","mean router probability for it")})
${t("完全平分","perfect split")}:  8 × 8 × (1/8 × 1/8) = 1     ${t("← 最小值","← the minimum")}
${t("全挤一个","all in one")}:  8 × (1 × 1)          = 8     ${t("← 最大值","← the maximum")}</div>`+
   lab(t("② 训练中的实际值：横轴 = 训练步数，纵轴 = 辅助 loss，虚线 = 完全均衡 1.0。蓝 = 用于训练，橙 = 只记录、不参与训练：","② Actual values during training: x = step, y = aux loss, dashed = perfect 1.0. Blue = used in training, orange = only logged:"))+
   lineChart([{name:t("加均衡 loss","with balancing"),xs:D.step,ys:D.aux_aux,focus:true},{name:t("不加（只记录）","no balancing (logged only)"),xs:D.step,ys:D.noaux_aux,warn:true}],{ymin:0.8,ymax:3.1,yticks:[1,1.5,2,2.5,3],refs:[{y:1,label:t("完全均衡 1.0","perfect 1.0")}],xticks:[1,500,1000,1500,2000],xlabel:t("训练步数","step"),ylabel:t("辅助 loss 值","aux loss"),h:240})+
   note(t("不加时升到 1.92（明显不均），加上后稳在 1.05（接近完全均衡）。","Without it the value climbs to 1.92 (clearly uneven); with it, it holds at 1.05 (nearly perfect)."))},
 {nav:()=>t("药量","Dose"),
  title:()=>t("药太猛：系数加到 1.0，负载几乎完美均衡（最大 14.8%），但验证 loss 1.46，远高于其他设置","Too strong a dose: at coefficient 1.0 the load is nearly perfect (max 14.8%) but validation loss is 1.46, far worse than the others"),
  cond:()=>t("均衡 loss 的系数（前面用的是 0.01）该多大？课程又做了三组 400 步的短实验：系数 1.0；加一个所有 token 都会经过的“共享专家”；每个 token 走 2 个专家（top-2）。三组之间可比，但不要和上面 2000 步的主实验直接比。","How big should the balancing coefficient be (0.01 so far)? The course ran three short 400-step experiments: coefficient 1.0; a shared expert every token passes through; top-2 routing. Compare them with each other, not with the 2,000-step runs above."),
  body:()=>{const R=[[t("系数 1.0","coef 1.0"),D.ex_aux1],[t("+ 共享专家","+ shared expert"),D.ex_shared],["top-2",D.ex_top2]];
   return lab(t("① 均衡程度：最忙专家的份额（越接近 12.5% 越均衡，虚线 = 12.5%）：","① Balance: busiest expert's share (closer to 12.5% is more even; dashed = 12.5%):"))+
   bars(R.map(([n,e],k)=>({label:n,value:Math.max(...e.max_final)*100,text:(Math.max(...e.max_final)*100).toFixed(1)+"%",focus:k===0})),{max:30,ref:{value:12.5,label:"12.5%"}})+
   lab(t("② 效果：验证 loss（越低越好）：","② Quality: validation loss (lower is better):"))+
   bars(R.map(([n,e],k)=>({label:n,value:e.val[4],text:String(e.val[4]),warn:k===0,focus:k===2})),{max:1.6})+
   note(t("系数 1.0 最均衡，效果却最差：路由器只顾平均分配，不再把 token 交给最合适的专家。均衡只是手段，不是目标。","Coefficient 1.0 is the most even and the worst: the router just spreads tokens instead of sending them to the best expert. Balance is a means, not the goal."))}},
 {nav:()=>t("谁管「退」","Who handles 退"),
  title:()=>{const r=D.char[ch];return t(`「${ch}」（出现 ${r[0][2]} 次）在 4 层里分别主要交给 ${r.map(x=>"E"+x[0]+" "+x[1]+"%").join("、")}`,`“${ch}” (${r[0][2]} occurrences) mostly goes to ${r.map(x=>"E"+x[0]+" "+x[1]+"%").join(", ")} across the 4 layers`)},
  cond:()=>t("专家们各自学会了什么？用加了均衡 loss 的模型，在验证集上统计：每个字在每一层最常被送去哪个专家、占它出现次数的多少。“×N”= 这个字出现了 N 次。选一个字：","What did each expert learn? Using the balanced model on the validation set: for each character, the expert it is most often sent to in each layer, and how often. “×N” = the character appeared N times. Pick one:"),
  body:()=>{const cs=["退","款","物","流","发","票","客","服","的","，","1"].filter(c=>D.char[c]);return `<div class="row">${cs.map(c=>`<button data-c="${esc(c)}" class="${c===ch?"sel":""}">${esc(c)}</button>`).join("")}</div>`+
   lab(t("① 行 = 字，列 = 层；格子 = 最常去的专家和占比（越深 = 越固定）：","① Rows = characters, columns = layers; cell = most frequent expert and share (darker = more fixed):"))+
   tbl(cs.map(c=>D.char[c].map(x=>x[1])),cs.map(c=>`${c} ×${D.char[c][0][2]}`),[0,1,2,3].map(l=>t("层 ","layer ")+l),{mode:"seq",max:100,hr:cs.indexOf(ch),dim:true,fmt:(v,i,j)=>`E${D.char[cs[i]][j][0]} ${v}%`})+
   note(t("「客」「服」几乎固定走同一个专家，「的」「，」则分散：分工按模型自己的统计规律涌现，不是按“物流”“发票”这样的人类分科。","“客” and “服” almost always go to the same expert while “的” and “，” spread out: specialization follows the model's own statistics, not human topics like logistics or invoices."))},
  after:st=>st.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ch=b.dataset.c;S.render()})}
]});
