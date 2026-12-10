let lay=0,run="noaux",topk=1,ch="客";
const E8=["E0","E1","E2","E3","E4","E5","E6","E7"];
const S=stepper({steps:[
 {nav:()=>t("算力账","Compute bill"),
  title:()=>t("MoE 把两笔账拆开：DeepSeek-V3 有 671B 参数，每个 token 只激活 37B（5.5%）","MoE splits the two bills: DeepSeek-V3 has 671B parameters but activates only 37B per token (5.5%)"),
  cond:()=>t("下方为课程的 MiniGPT-MoE：8 个专家、4 层；对照第 07 课的稠密版 1.89M。","Below: the course's MiniGPT-MoE, 8 experts, 4 layers; compare lesson 07's dense 1.89M."),
  body:()=>bars([{label:"DeepSeek-V3 "+t("总参数","total"),value:671,text:"671B"},{label:t("每 token 激活","active / token"),value:37,text:"37B",focus:true}],{max:700})+
   bars([{label:t("MoE 总参数","MoE total"),value:10.18,text:"10.18M"},{label:t("top-2 激活","top-2 active"),value:3.08,text:"3.08M"},{label:t("top-1 激活","top-1 active"),value:1.90,text:"1.90M",focus:true},{label:t("稠密版（第 07 课）","dense (lesson 07)"),value:1.89,text:"1.89M"}],{max:11})+
   `<p class="muted">${t("top-1 的每 token 算力几乎等于稠密版，却有 5 倍多的参数容量；但所有专家都要放在显存里。","Top-1 costs about the same compute per token as the dense model, with over 5× the parameter capacity; all experts must still sit in memory.")}</p>`},
 {nav:()=>t("路由怎么走","Routing"),
  title:()=>t(`每个 token 先过路由器给 8 个专家打分，只送进得分最高的 ${topk} 个`,`Each token is scored against 8 experts by the router and sent only to the top ${topk}`),
  cond:()=>t("MoE-FFN：router（192 → 8 的线性层）→ softmax → 取 top-k → 被选中的专家各算一遍 FFN → 按路由权重加权相加。","MoE-FFN: router (192 → 8 linear) → softmax → top-k → each chosen expert runs its FFN → weighted sum by router weights."),
  body:()=>`<div class="row"><button data-k="1" class="${topk===1?"sel":""}">top-1</button><button data-k="2" class="${topk===2?"sel":""}">top-2</button></div>
   <div class="flow"><span class="st">token x</span><span class="ar">→</span><span class="st">router</span><span class="ar">→</span><span class="st">${t("8 个分数","8 scores")}</span><span class="ar">→</span><span class="st hit">top-${topk}</span><span class="ar">→</span><span class="st">${t("加权相加","weighted sum")}</span></div>
   <div class="chips">${E8.map((e,i)=>`<span class="${i<topk?"hit":""}">${e}${i<topk?t(" 计算"," runs"):t(" 跳过"," skipped")}</span>`).join("")}</div>
   <p class="muted">${t("示意：哪个专家被选中由路由分数决定；没被选中的专家对这个 token 不做任何计算。","Illustration: which experts are chosen depends on the router scores; unchosen experts do no work for this token.")}</p>`,
  after:st=>st.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{topk=+b.dataset.k;S.render()})},
 {nav:()=>t("塌缩时间线","Collapse"),
  title:()=>t("不加负载均衡：第 100 步时第 0 层一个专家吃掉 97.5% 的 token；加上后回到 20% 左右","Without balancing: at step 100 one expert takes 97.5% of layer 0's tokens; with it, back to about 20%"),
  cond:()=>t(`第 ${lay} 层“最忙专家”的份额。理想均衡 = 1/8 = 12.5%（虚线）。切换层：`,`Share of the busiest expert in layer ${lay}. Perfect balance = 1/8 = 12.5% (dashed). Switch layer:`),
  body:()=>`<div class="row">${[0,1,2,3].map(l=>`<button data-l="${l}" class="${l===lay?"sel":""}">${t("层","layer")} ${l}</button>`).join("")}</div>`+
   lineChart([{name:t("加均衡 loss","with balancing"),xs:D.step,ys:D.aux_max.map(r=>r[lay]*100),focus:true},{name:t("不加","no balancing"),xs:D.step,ys:D.noaux_max.map(r=>r[lay]*100),warn:true}],{ymin:0,ymax:100,yticks:[0,12.5,25,50,75,100],yfmt:v=>v+"%",refs:[{y:12.5,label:"12.5%"}],xticks:[1,500,1000,1500,2000],xlabel:t("训练步数","step"),ylabel:t("最忙专家的份额","busiest expert's share"),h:250}),
  after:st=>st.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{lay=+b.dataset.l;S.render()})},
 {nav:()=>t("最终负载","Final load"),
  title:()=>run==="noaux"?t("不加均衡：第 3 层的 E6 独占 56% 的 token，E0 只有 2%","No balancing: in layer 3, E6 takes 56% of tokens and E0 only 2%"):t("加上均衡 loss：每层最忙的专家降到 16–23%","With the balancing loss: the busiest expert per layer drops to 16–23%"),
  cond:()=>t("训练结束后在验证集 4,096 个 token 上统计：每层每个专家分到的份额。颜色越深 = 份额越大；均衡时每格约 12.5%。","Measured on 4,096 validation tokens after training: each expert's share per layer. Darker = larger; balanced ≈ 12.5% each."),
  body:()=>`<div class="row"><button data-r="noaux" class="${run==="noaux"?"sel":""}">${t("不加","no balancing")}</button><button data-r="aux" class="${run==="aux"?"sel":""}">${t("加均衡 loss","with balancing")}</button></div>`+
   tbl(D[run+"_final"].map(r=>r.map(x=>x*100)),[0,1,2,3].map(l=>t("层 ","layer ")+l),E8,{mode:"seq",max:60,fmt:v=>v.toFixed(0)+"%"}),
  after:st=>st.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{run=b.dataset.r;S.render()})},
 {nav:()=>t("均衡 loss","Balancing loss"),
  title:()=>t("负载均衡 loss 完全均衡时等于 1.0：不加时升到 1.92，加上后稳在 1.05","The balancing loss equals 1.0 at perfect balance: it rises to 1.92 without it, holds at 1.05 with it"),
  cond:()=>t("Switch 式辅助 loss = 8 × Σᵢ(专家 i 实际分到的份额 × 路由给它的平均概率)，按系数 0.01 加进总 loss。“强者愈强”：被选多的专家学得更好，路由器就更爱选它。","Switch-style auxiliary loss = 8 × Σᵢ(share actually routed to expert i × mean router probability for it), added to the total loss with coefficient 0.01. Rich get richer: the most-chosen expert learns best, so the router picks it even more."),
  body:()=>lineChart([{name:t("加均衡 loss","with balancing"),xs:D.step,ys:D.aux_aux,focus:true},{name:t("不加（只记录）","no balancing (logged only)"),xs:D.step,ys:D.noaux_aux,warn:true}],{ymin:0.8,ymax:3.1,yticks:[1,1.5,2,2.5,3],refs:[{y:1,label:t("完全均衡 1.0","perfect 1.0")}],xticks:[1,500,1000,1500,2000],xlabel:t("训练步数","step"),ylabel:t("辅助 loss 值","aux loss"),h:240})},
 {nav:()=>t("药量","Dose"),
  title:()=>t("药太猛：系数加到 1.0，负载几乎完美均衡（最大 14.8%），但验证 loss 1.46，远高于其他设置","Too strong a dose: at coefficient 1.0 the load is nearly perfect (max 14.8%) but validation loss is 1.46, far worse than the others"),
  cond:()=>t("课程的 400 步短实验（三组设置相同步数，彼此可比；不要与上面 2000 步的主实验直接比较）。","The course's 400-step short runs (comparable with each other; don't compare directly with the 2,000-step runs above)."),
  body:()=>bars([{label:t("系数 1.0","coef 1.0"),value:D.ex_aux1.val[4],text:`val ${D.ex_aux1.val[4]} · ${t("最忙","max")} ${(Math.max(...D.ex_aux1.max_final)*100).toFixed(1)}%`,warn:true},{label:t("+ 共享专家","+ shared expert"),value:D.ex_shared.val[4],text:`val ${D.ex_shared.val[4]} · ${t("最忙","max")} ${(Math.max(...D.ex_shared.max_final)*100).toFixed(1)}%`},{label:"top-2",value:D.ex_top2.val[4],text:`val ${D.ex_top2.val[4]} · ${t("最忙","max")} ${(Math.max(...D.ex_top2.max_final)*100).toFixed(1)}%`,focus:true}],{max:1.6})+
   `<p class="muted">${t("均衡本身不是目标：系数过大时，路由器只顾“平均分配”，不再把 token 交给最合适的专家。","Balance is not the goal in itself: with too large a coefficient the router just spreads tokens evenly instead of sending them to the best expert.")}</p>`},
 {nav:()=>t("谁管「退」","Who handles 退"),
  title:()=>{const r=D.char[ch];return t(`「${ch}」（出现 ${r[0][2]} 次）在 4 层里分别主要交给 ${r.map(x=>"E"+x[0]+" "+x[1]+"%").join("、")}`,`“${ch}” (${r[0][2]} occurrences) mostly goes to ${r.map(x=>"E"+x[0]+" "+x[1]+"%").join(", ")} across the 4 layers`)},
  cond:()=>t("加均衡 loss 的模型，验证集上每个字符在每层最常去的专家及占比。占比越高 = 分工越固定。","Balanced model on the validation set: each character's most frequent expert per layer and its share. Higher = more fixed specialization."),
  body:()=>{const cs=["退","款","物","流","发","票","客","服","的","，","1"].filter(c=>D.char[c]);return `<div class="row">${cs.map(c=>`<button data-c="${esc(c)}" class="${c===ch?"sel":""}">${esc(c)}</button>`).join("")}</div>`+
   tbl(cs.map(c=>D.char[c].map(x=>x[1])),cs.map(c=>`${c} ×${D.char[c][0][2]}`),[0,1,2,3].map(l=>t("层 ","layer ")+l),{mode:"seq",max:100,hr:cs.indexOf(ch),dim:true,fmt:(v,i,j)=>`E${D.char[cs[i]][j][0]} ${v}%`})+
   `<p class="muted">${t("「客」「服」几乎固定走同一个专家，「的」「，」则分散：分工按模型自己的统计规律涌现，不是按“物流”“发票”这样的人类分科。","“客” and “服” almost always go to the same expert while “的” and “，” spread out: specialization follows the model's own statistics, not human topics like logistics or invoices.")}</p>`},
  after:st=>st.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ch=b.dataset.c;S.render()})}
]});
