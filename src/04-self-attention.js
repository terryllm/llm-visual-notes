const T_={zh:["输送泵","承诺送达","没到","退款"],en:["pump","promised delivery","not arrived","refund"]};
const DIM={zh:["产品","承诺","延误","诉求","金钱","物流","情绪","名词性"],en:["product","promise","delay","request","money","logistics","emotion","noun-ness"]};
const X=[[1.0,0.0,0.0,0.0,0.3,0.3,0.0,1.0],[0.2,1.0,0.3,0.1,0.0,0.8,0.0,0.4],[0.1,0.5,1.0,0.3,0.0,0.7,0.6,0.0],[0.2,0.1,0.8,1.0,0.9,0.1,0.5,0.3]];
const W={Q:[[0.2703,0.3117,0.2725,-0.2791,0.273,0.095,0.1795,0.1118],[0.2935,-0.2594,0.0523,-0.163,0.0588,-0.0959,-0.2155,-0.0062],[-0.0828,0.3073,-0.1651,-0.0998,-0.1148,0.1488,-0.35,0.2767],[0.3248,0.0662,0.0901,-0.2126,0.2185,0.3157,-0.1366,-0.2512],[-0.0775,0.2612,-0.1629,0.0334,0.0551,0.2044,-0.2712,0.0223],[0.0713,0.0479,-0.0415,-0.3492,0.2857,-0.1546,0.2901,-0.2413],[-0.1721,0.1705,-0.1436,0.3193,0.0387,0.2041,0.1018,0.109],[0.2076,-0.0499,0.2345,-0.3003,-0.1115,0.0633,0.1464,-0.1218]],
K:[[0.1083,0.3402,-0.1826,-0.1784,0.3237,0.0083,0.109,0.001],[-0.0737,-0.2918,-0.241,0.1078,-0.1193,-0.2415,-0.3298,-0.1316],[0.2932,-0.3507,0.1876,0.0747,-0.1253,-0.3,-0.2322,-0.0245],[-0.2096,-0.2766,-0.1429,-0.0901,-0.3421,-0.1947,-0.1177,-0.2396],[-0.2109,-0.2378,0.2146,0.2107,-0.2025,-0.3094,0.0553,-0.2427],[-0.2109,0.1432,-0.0839,0.2403,0.0883,-0.2251,-0.3111,-0.2063],[0.318,0.1266,0.2022,-0.2564,-0.0467,0.3534,-0.1523,-0.121],[0.1178,0.2938,-0.2747,-0.1888,-0.2566,0.0668,-0.2117,-0.2791]],
V:[[0.2964,-0.2935,-0.061,-0.0387,0.3214,0.0788,-0.2641,0.1845],[-0.0702,-0.3515,0.0738,-0.2646,0.0777,-0.1956,0.1261,0.1858],[0.3042,0.1012,0.1825,0.322,0.0455,-0.1789,0.2737,0.1322],[0.1102,-0.0772,0.2854,-0.2595,-0.3116,-0.0169,-0.3328,-0.0621],[-0.2994,0.1376,0.3221,0.189,0.1484,0.1974,0.0821,-0.0936],[0.2447,-0.2901,-0.2803,0.1243,-0.053,-0.0903,0.1826,0.0378],[-0.0973,0.2625,0.089,0.1149,-0.162,-0.2017,0.0641,-0.0625],[-0.1355,-0.2595,-0.1521,-0.1911,0.3037,-0.1211,-0.1259,-0.1054]]};
const mm=(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,x,i)=>s+x*B[i][j],0)));
const P={Q:mm(X,W.Q),K:mm(X,W.K),V:mm(X,W.V)};const SQ=Math.sqrt(8);
let who=3,mat="Q",col=0;
const tk=()=>T_[L()],dims=()=>DIM[L()],vd=()=>[1,2,3,4,5,6,7,8].map(i=>t("维","d")+i);
const raw=()=>tk().map((_,j)=>P.Q[who].reduce((s,x,i)=>s+x*P.K[j][i],0));
const wts=()=>softmax(raw().map(v=>v/SQ));
const W_=()=>tk()[who];
const SC=P.Q.map(q=>P.K.map(k=>q.reduce((s,x,i)=>s+x*k[i],0)));
const SS=SC.map(r=>r.map(v=>v/SQ));
const WT=SS.map(r=>softmax(r));
const OUT=WT.map(w=>P.V[0].map((_,i)=>w.reduce((s,x,k)=>s+x*P.V[k][i],0)));
const lab=(z,e)=>`<p class="muted" style="margin:4px 0 0">${t(z,e)}</p>`;
const look=()=>tk().map(x=>t("看 "+x,"→ "+x));
const AT=[{"c": ["attn"], "ph": "both", "n": ["注意力的输入 X", "attention's input X"]}, {"c": ["attn"], "ph": "both", "n": ["每个词分出 q、k、v", "q, k, v per token"]}, {"c": ["attn"], "ph": "both", "n": ["x × W 得到 q、k、v", "x × W gives q, k, v"]}, {"c": ["attn"], "ph": "both", "n": ["q · k 打分", "q · k scores"]}, {"c": ["attn"], "ph": "both", "n": ["分数除以 √d", "scores ÷ √d"]}, {"c": ["attn"], "ph": "both", "n": ["注意力内部的 softmax（不是输出端那个）", "the softmax inside attention (not the output one)"]}, {"c": ["attn"], "ph": "both", "n": ["按权重混合 v", "weighted mix of v"]}];
const SECS=[[["4 个词 × 8 维", "4 words × 8 dims"]], [["q、k、v 从哪来", "Where q, k, v come from"], ["Q 表", "The Q table"], ["K 表", "The K table"], ["V 表", "The V table"]], [["输入 X", "Input X"], ["投影矩阵的一列", "One column of the matrix"], ["一个数怎么算", "Computing one number"], ["整张结果表", "The whole result table"]], [["全部分数 Q · Kᵀ", "All scores Q · Kᵀ"], ["这一行的 q", "This row's q"], ["逐维相乘再求和", "Multiply and add per dimension"]], [["全部分数 ÷ √8", "All scores ÷ √8"], ["这一行的计算", "This row's arithmetic"], ["为什么是 √8", "Why √8"]], [["全部注意力权重", "All attention weights"], ["这一行画成横条", "This row as bars"]], [["全部新向量", "All new vectors"], ["V 表", "The V table"], ["这一行怎么混出来", "How this row is mixed"]]];
const S=stepper({at:AT,secs:SECS,
 focus:{label:()=>t("看哪个词：","Focus token: "),items:()=>tk().map((x,i)=>({id:String(i),label:x})),get:()=>String(who),set:v=>{who=+v}},
 steps:[
 {nav:()=>t("输入 X","Input X"),
  title:()=>t("起点：4 个词，每个词一个 8 维语义向量","Start: 4 tokens, each an 8-dim semantic vector"),
  cond:()=>t(`手工写的向量（每列一个含义维度）。蓝 = 正，橙 = 负，颜色越深绝对值越大。焦点：「${W_()}」。`,`Hand-made vectors (one meaning per column). Blue = positive, orange = negative, darker = larger. Focus: “${W_()}”.`),
  body:()=>tbl(X,tk(),dims(),{hr:who,dim:true,max:1})},
 {nav:()=>"Q K V",
  title:()=>t("每个词分出三个身份：q = 我想找什么，k = 我有什么标签，v = 我能提供什么","Each token gets three roles: q = what I'm looking for, k = the label I carry, v = what I can hand over"),
  cond:()=>t("像在图书馆找书：q 是你的检索词，k 是每本书的标签，v 是书的内容。第 4 步“打分”就是拿 q 去和每个词的 k 比。三者都由同一个 X 分别乘一个矩阵得到：","Like a library: q is your search query, k is each book's label, v is the book's content. Step 4 (scoring) compares q with every token's k. All three come from the same X, each multiplied by its own matrix:"),
  body:()=>`<div class="flow"><span class="st">X</span><span class="ar">→</span><span class="st">× W<sub>Q</sub> = <b>Q</b><br><small>${t("q：我想找什么（query 查询）","q: what I'm looking for (query)")}</small></span><span class="st">× W<sub>K</sub> = <b>K</b><br><small>${t("k：我有什么标签（key 键）","k: my label (key)")}</small></span><span class="st">× W<sub>V</sub> = <b>V</b><br><small>${t("v：被选中后交出的内容（value 值）","v: content handed over (value)")}</small></span></div>`+
   ["Q","K","V"].map(m=>`<p class="muted" style="margin:0">${m} = X · W<sub>${m}</sub>　${t("（每行是一个词的 "+m.toLowerCase()+"）","(each row is one token's "+m.toLowerCase()+")")}</p>`+tbl(P[m],tk(),vd(),{hr:who,dim:true,max:1})).join("")},
 {nav:()=>t("投影","Project"),
  title:()=>{const r=P[mat][who][col];return t(`怎么算出来的：「${W_()}」的 ${mat.toLowerCase()} 第 ${col+1} 个数 = 它的 x 与 W<sub>${mat}</sub> 第 ${col+1} 列的点积 = ${num(r,3)}`,`How it is computed: number ${col+1} of “${W_()}”’s ${mat.toLowerCase()} = its x · column ${col+1} of W<sub>${mat}</sub> = ${num(r,3)}`)},
  cond:()=>t("上一步那三张表里的每个数，都是这样算的。从上往下看：整张表怎么批量算，和其中一格怎么算。W 是随机初始化的 8×8 矩阵（seed 42），还没训练，所以 q、k、v 里的数暂时没有实际含义。切换矩阵或列：","Every number in the last step's three tables is computed like this. Read top to bottom: the whole table at once, and one cell of it. W is a randomly initialized 8×8 matrix (seed 42), not yet trained, so the numbers in q, k, v carry no meaning yet. Switch matrix or column:"),
  body:()=>{const x=X[who],Wm=W[mat],r=P[mat][who],lc=mat.toLowerCase(),M=mat;
   const lab=(z,e)=>`<p class="muted" style="margin:4px 0 0">${t(z,e)}</p>`;
   return `<div class="row">${["Q","K","V"].map(m=>`<button data-m="${m}" class="${m===mat?"sel":""}">W<sub>${m}</sub></button>`).join("")}<label>${t("列","column")} <input type="range" id="col" min="0" max="7" step="1" value="${col}"></label><b>${col+1}</b></div>`+
   lab(`① 输入 X（4 个词 × 8 维）：「${W_()}」这一行`,`① Input X (4 tokens × 8 dims): the “${W_()}” row`)+tbl(X,tk(),dims(),{hr:who,dim:true,max:1})+
   lab(`② × W<sub>${M}</sub>（8 × 8）：第 ${col+1} 列`,`② × W<sub>${M}</sub> (8 × 8): column ${col+1}`)+tbl(Wm,dims(),vd(),{hc:col,max:0.4})+
   lab(`③ 这一行和这一列逐个相乘再相加，得到一个数：`,`③ Multiply that row and column element by element, then add: one number`)+
   `<div class="calc">${lc}[${col+1}] = ${x.map((xi,i)=>`${xi.toFixed(1)}×${num(Wm[i][col])}`).join(" + ")}\n      = ${num(r[col],3)}</div>`+
   lab(`④ = ${M}（4 × 8）：每个词的每一列都这样算一次，4 × 8 = 32 次点积，就是一次矩阵乘法 X · W<sub>${M}</sub>。刚算的那格加粗。`,`④ = ${M} (4 × 8): every token × every column, 4 × 8 = 32 dot products, i.e. one matrix multiply X · W<sub>${M}</sub>. The cell just computed is bold.`)+
   tbl(P[mat],tk(),vd(),{hr:who,hc:col,hx:[who,col],dim:true,max:1})},
  after:st=>{st.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{mat=b.dataset.m;S.render()});st.querySelector("#col").oninput=e=>{col=+e.target.value;S.render()}}},
 {nav:()=>t("打分","Score"),
  title:()=>{const r=raw(),j=r.indexOf(Math.max(...r));return t(`「${W_()}」的 q 和「${tk()[j]}」的 k 点积最大：${num(r[j],3)}`,`“${W_()}”'s q scores highest with “${tk()[j]}”'s k: ${num(r[j],3)}`)},
  cond:()=>t("每个词都拿自己的 q，和每个词的 k 做点积，得到一张 4×4 分数表。行 = 谁在看，列 = 被看的。","Every token dots its q with every token's k, giving a 4×4 score table. Row = who is looking, column = who is looked at."),
  body:()=>{const r=raw(),j=r.indexOf(Math.max(...r));const prod=tk().map((_,k)=>P.Q[who].map((q,i)=>q*P.K[k][i]));
   return lab(`① 全部分数 = Q · K<sup>T</sup>（4 × 4），一次矩阵乘法算完：「${W_()}」这一行`,`① All scores = Q · K<sup>T</sup> (4 × 4), one matrix multiply: the “${W_()}” row`)+
    tbl(SC,tk(),look(),{hr:who,hx:[who,j],dim:true,max:1})+
    lab(`② 这一行怎么来的：「${W_()}」的 q`,`② Where that row comes from: “${W_()}”'s q`)+tbl([P.Q[who]],["q"],vd(),{max:1})+
    lab(`③ q 和每个词的 k 逐维相乘，最后一列求和 = 上表这一行的 4 个分数`,`③ q times each token's k, per dimension; the last column sums them = the 4 scores in that row above`)+
    tbl(prod,tk().map(x=>"q · k "+x),vd(),{sum:r,sumLabel:t("分数","score"),hr:j,max:0.3})}},
 {nav:()=>"÷√8",
  title:()=>t("除以 √8 ≈ 2.83：分数整体缩小，排序不变","Divide by √8 ≈ 2.83: scores shrink, the order stays"),
  cond:()=>t("整张 4×4 表的每个数都除以 √8。维度越大点积越大，不缩放 softmax 会只盯住一个词（下一课细讲）。","Every number in the 4×4 table is divided by √8. Dot products grow with dimension; without scaling, softmax locks onto one token (next lesson)."),
  body:()=>{const r=raw();return lab(`① 全部分数 ÷ √8（4 × 4）：「${W_()}」这一行`,`① All scores ÷ √8 (4 × 4): the “${W_()}” row`)+tbl(SS,tk(),look(),{hr:who,dim:true,max:0.5})+
   lab(`② 这一行的计算：`,`② That row:`)+`<div class="calc">${tk().map((x,j)=>`${x}: ${num(r[j],3)} ÷ ${SQ.toFixed(3)} = ${num(r[j]/SQ,3)}`).join("\n")}</div>`+`<p class="muted">${t("为什么偏偏是 √8？8 维点积分数的典型大小正好约等于 √8，见","Why √8 exactly? An 8-dim dot-product score is typically about √8 in size; see")} <a href="../05-mask-multihead/#step-1">${t("第 05 课 · 分数随 √d 变大","lesson 05 · Scores grow like √d")}</a>${t("。",".")}</p>`}},
 {nav:()=>"softmax",
  title:()=>{const w=wts(),j=w.indexOf(Math.max(...w));return t(`「${W_()}」最关注「${tk()[j]}」（${w[j].toFixed(2)}），但四个权重都贴近平均线 0.25`,`“${W_()}” attends most to “${tk()[j]}” (${w[j].toFixed(2)}), yet all four weights hug the 0.25 uniform line`)},
  cond:()=>t("softmax 按行做：对每个分数取 e 的次方，再除以这一行的总和；每一行加起来 = 1。W 还没训练，所以几乎平均。","softmax works row by row: exponentiate each score, divide by the row total; every row sums to 1. W is untrained, hence near uniform."),
  body:()=>{const s=raw().map(v=>v/SQ),w=wts(),j=w.indexOf(Math.max(...w));
   return lab(`① 全部注意力权重（4 × 4），每行和 = 1：「${W_()}」这一行`,`① All attention weights (4 × 4), each row sums to 1: the “${W_()}” row`)+
    tbl(WT,tk(),look(),{hr:who,hx:[who,j],dim:true,max:0.5,sum:WT.map(r=>r.reduce((a,b)=>a+b,0)),sumLabel:t("行和","row sum")})+
    lab(`② 这一行画成横条，虚线 = 平均分配 1/4：`,`② That row as bars; dashed line = uniform 1/4:`)+
    bars(tk().map((x,k)=>({label:x,value:w[k],text:`e^${num(s[k],3)} → ${w[k].toFixed(3)}`,focus:k===j})),{max:0.5,ref:{value:0.25,label:t("平均分配 0.25","uniform 0.25")}})}},
 {nav:()=>t("混合 V","Mix V"),
  title:()=>{const w=wts();return t(`「${W_()}」的新向量 = ${w.map((x,k)=>x.toFixed(2)+"·v"+(k+1)).join(" + ")}`,`“${W_()}”'s new vector = ${w.map((x,k)=>x.toFixed(2)+"·v"+(k+1)).join(" + ")}`)},
  cond:()=>t("全部一起算：权重表（4×4）乘 V（4×8），得到每个词的新向量（4×8）。下面拆开选中的那一行。第 05 课用这一步说明 causal mask 为什么能挡住未来（<a href=\"../05-mask-multihead/#step-4\">第 05 课第 4 步</a>）。","All at once: the weight table (4×4) times V (4×8) gives every token's new vector (4×8). Below, the selected row is taken apart. Lesson 05 uses this step to show why the causal mask blocks the future (<a href=\"../05-mask-multihead/#step-4\">lesson 05, step 4</a>)."),
  body:()=>{const w=wts();const sc=tk().map((_,k)=>P.V[k].map(v=>v*w[k]));
   return lab(`① 全部新向量 = 权重 · V（4 × 8）：「${W_()}」这一行`,`① All new vectors = weights · V (4 × 8): the “${W_()}” row`)+tbl(OUT,tk(),vd(),{hr:who,dim:true,max:0.3})+
    lab(`② V（4 × 8）：每个词交出去的内容`,`② V (4 × 8): what each token hands over`)+tbl(P.V,tk(),vd(),{max:1})+
    lab(`③ 这一行怎么来的：每个词的 v 乘上「${W_()}」给它的权重，四行相加 = 上面高亮的那一行`,`③ Where that row comes from: each token's v times the weight “${W_()}” gives it; the four rows add up to the highlighted row above`)+
    tbl([...sc,OUT[who]],[...tk().map((x,k)=>w[k].toFixed(2)+" × v "+x),t("四行相加","sum of 4 rows")],vd(),{hr:4,max:0.3})}}
 ]});
