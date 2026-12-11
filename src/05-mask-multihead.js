function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function gauss(r){let u=0,v=0;while(!u)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
let SIM=null;
function simulate(){if(SIM)return SIM;const r=rng(7),D=[8,64,512,4096],out=[];
 for(const d of D){const N=d>=512?600:3000;let s=0,s2=0;const ex=[],qq=[],kk=[];for(let n=0;n<N;n++){let dot=0;for(let i=0;i<d;i++){const a=gauss(r),c=gauss(r);if(n===0){qq.push(a);kk.push(c)}dot+=a*c}s+=dot;s2+=dot*dot;if(n<5)ex.push(dot)}const sd=Math.sqrt(s2/N-(s/N)**2);
  const M=d>=512?150:400;let mu=0,ms=0,trial=null;for(let m=0;m<M;m++){const q=Array.from({length:d},()=>gauss(r));const sc=[];for(let k=0;k<16;k++){let dot=0;for(let i=0;i<d;i++)dot+=q[i]*gauss(r);sc.push(dot)}if(m===0)trial=sc.slice();mu+=Math.max(...softmax(sc));ms+=Math.max(...softmax(sc.map(x=>x/Math.sqrt(d))))}
  out.push({d,sd,sq:Math.sqrt(d),un:mu/M,sc:ms/M,ex,qq,kk,N,M,trial})}return SIM=out}
const pair=x=>{const m=x.sq*1.15,row=(l,v,c,tc)=>`<i style="font-style:normal;font-size:12.5px;color:var(--sub)">${l}</i><i style="display:block;height:12px;background:var(--line);border-radius:3px;overflow:hidden"><i style="display:block;width:${(v/m*100).toFixed(1)}%;height:100%;background:${c}"></i></i><i style="font:600 12.5px var(--mono);font-style:normal;color:${tc}">${v.toFixed(2)}</i>`;
 return `<p style="display:grid;grid-template-columns:auto 1fr auto;gap:6px 8px;align-items:center;margin:10px 0 6px">${row(t("实测","measured"),x.sd,"var(--focus)","var(--focus)")}${row("√"+x.d,x.sq,"var(--grey)","var(--ink)")}</p>`};
const lab=h=>`<p class="muted" style="margin:6px 0 0">${h}</p>`;
const TOK={zh:["输送泵","承诺送达","没到","退款"],en:["pump","promised","not arrived","refund"]};const tk=()=>TOK[L()];
const SCORES=[[0.77,0.30,0.11,0.28],[0.30,0.69,0.50,0.24],[0.11,0.50,0.78,0.54],[0.28,0.24,0.54,1.01]];
const masked=SCORES.map((r,i)=>r.map((v,j)=>j<=i?v:-Infinity));
let maskOn=true,fillZero=false,di=0;
// lesson 04 Q,K (x·W, seed 42) for the two-head view
const Q=[[0.4761,0.3545,0.4458,-0.6742,0.2637,0.1732,0.3317,-0.0757],[0.4953,-0.0799,0.1269,-0.6695,0.2848,-0.099,-0.0076,-0.1677],[0.135,0.3644,-0.1998,-0.3259,0.2306,0.2193,-0.2166,0.1059],[0.2556,0.6586,-0.1344,-0.2999,0.2511,0.7336,-0.5224,0.0058]];
const K=[[0.0996,0.6056,-0.4181,-0.2318,0.0329,-0.0853,-0.1795,-0.4128],[-0.1065,-0.1245,-0.4126,0.2023,-0.1584,-0.5027,-0.7229,-0.4393],[0.2476,-0.3693,0.0686,0.0982,-0.2214,-0.4238,-0.7307,-0.3791],[0.0228,-0.5666,0.15,-0.0264,-0.6633,-0.5614,-0.4357,-0.6554]];
const head=(h)=>Q.map((q,i)=>softmax(K.map((k,j)=>j>i?-Infinity:q.slice(h*4,h*4+4).reduce((s,x,a)=>s+x*k[h*4+a],0)/2)));
const pct=v=>Number.isFinite(v)?v.toFixed(2):"−∞";
const AT=[{"c": ["attn"], "ph": "both", "n": ["为什么除以 √d", "why ÷ √d"]}, {"c": ["attn"], "ph": "both", "n": ["不缩放的后果", "what goes wrong unscaled"]}, {"c": ["attn"], "ph": "both", "n": ["因果遮罩", "causal mask"]}, {"c": ["attn"], "ph": "both", "n": ["遮罩填 −∞", "mask with −∞"]}, {"c": ["attn"], "ph": "both", "n": ["多头", "multi-head"]}, {"c": ["attn"], "ph": "both", "n": ["形状追踪", "shape trace"]}, {"c": ["attn"], "ph": "both", "n": ["参数与因果验证", "parameters and causality check"]}];
const S=stepper({at:AT,steps:[
 {nav:()=>t("分数随 √d 变大","Scores grow like √d"),
  title:()=>{const x=simulate()[di];return t(`q、k 各 ${x.d} 维时，点积分数的标准差 = ${x.sd.toFixed(2)}，几乎正好等于 √${x.d} = ${x.sq.toFixed(2)}`,`With ${x.d}-dim q and k, the dot-product scores have std ${x.sd.toFixed(2)}, almost exactly √${x.d} = ${x.sq.toFixed(2)}`)},
  cond:()=>t("浏览器实时实验：随机生成很多对 q、k，算点积，看分数一般有多大。标准差（std）= 分数一般离平均值多远；这里平均值约为 0，所以就是“平方 → 求平均 → 开根号”（均方根）。选一个维度：","Live experiment: many random q, k pairs, dot-producted; how big are the scores? Standard deviation (std) = how far scores typically sit from their mean; the mean here is about 0, so it is square → average → square root (RMS). Pick a dimension:"),
  body:()=>{const S_=simulate(),x=S_[di],ex=x.ex,sqs=ex.map(v=>v*v),m=sqs.reduce((a,b)=>a+b,0)/ex.length,n=x.d<=8?x.d:6;
   const pick=`<div class="row">${S_.map((y,i)=>`<button data-d="${i}" class="${i===di?"sel":""}">${t(y.d+" 维",y.d+" dims")}</button>`).join("")}</div>`;
   const all=`<p style="display:grid;grid-template-columns:auto auto 1fr auto auto;gap:6px 10px;align-items:center;margin:8px 0 4px">`+S_.map((y,i)=>{const on=i===di,mx=S_[3].sq*1.05,op=on?1:.4,bar=(v,c)=>`<i style="display:block;height:10px;background:var(--line);border-radius:3px;overflow:hidden;opacity:${op}"><i style="display:block;width:${(v/mx*100).toFixed(1)}%;height:100%;background:${c}"></i></i>`;
     return `<i style="font-style:normal;font-size:13px;opacity:${op};${on?"font-weight:600":""}">${t(y.d+" 维",y.d+" dims")}</i><i style="font-style:normal;font-size:12px;color:var(--sub);opacity:${op}">${t("标准差","std")}<br>√d</i><span style="display:grid;gap:3px">${bar(y.sd,"var(--focus)")}${bar(y.sq,"var(--grey)")}</span><i style="font:12px/1.35 var(--mono);font-style:normal;opacity:${op}"><b style="color:var(--focus)">${y.sd.toFixed(2)}</b><br>${y.sq.toFixed(2)}</i><i style="font-style:normal;font-size:12px;color:var(--sub);opacity:${op}">${t("比值","ratio")} ${(y.sd/y.sq).toFixed(2)}</i>`}).join("")+`</p>`;
   const terms=x.qq.slice(0,n).map((v,i)=>`${num(v,2)}×${num(x.kk[i],2)}`).join(" + ")+(x.d>n?t(` + …（共 ${x.d} 项）`,` + … (${x.d} terms)`):"");
   return pick+lab(t("① 四个维度一起看：蓝条 = 实测标准差，灰条 = √d，每组两条几乎一样长","① All four dimensions: blue = measured std, grey = √d; each pair is almost equal"))+all+
    lab(t(`② ${x.d} 维的一个分数：随机造一对 q、k，做点积（和第 04 课“打分”是同一种计算）`,`② One ${x.d}-dim score: a random q, k pair, dot-producted (the same computation as lesson 04's scoring)`))+
    `<div class="calc">q · k = ${terms}\n      = ${num(ex[0],2)}</div>`+
    lab(t(`③ 重复 ${x.N} 次得到 ${x.N} 个分数。前 5 个和它们的平方：`,`③ Repeat ${x.N} times for ${x.N} scores. The first 5 and their squares:`))+
    tbl([ex,sqs],[t("分数","score"),t("平方","squared")],["#1","#2","#3","#4","#5"],{max:Math.max(...sqs),fmt:v=>num(v,v>=100?0:2)})+
    `<div class="calc">${t("前 5 个","first 5")}:  √((${sqs.map(v=>num(v,v>=100?0:2)).join(" + ")}) ÷ 5) = √${num(m,m>=100?0:2)} = ${num(Math.sqrt(m),2)}\n${t(`全部 ${x.N} 个`,`all ${x.N}`)}: ${t("标准差","std")} = ${x.sd.toFixed(2)}  ≈  √${x.d} = ${x.sq.toFixed(2)}</div>`+
    `<p class="muted">${t("只用 5 个分数，估出来的数会有偏差；样本越多越准，所以用全部分数来算。所以分数的典型大小 ≈ √d，除以 √d 就能拉回 1 左右。第 04 课的 q、k 是 8 维，所以它除的是 √8：","Five scores give only a rough estimate; more samples make it accurate, so all of them are used. So scores are typically about √d, and dividing by √d brings them back to about 1. Lesson 04's q and k are 8-dim, hence its √8:")} <a href="../04-self-attention/#step-4">${t("第 04 课 · 打分","lesson 04 · Score")}</a>　<a href="../04-self-attention/#step-5">${t("第 04 课 · ÷√8","lesson 04 · ÷√8")}</a></p>`},
  after:st=>st.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{di=+b.dataset.d;S.render()})},
 {nav:()=>t("不缩放会怎样","Without scaling"),
  title:()=>{const x=simulate()[di],wu=softmax(x.trial),ws=softmax(x.trial.map(v=>v/x.sq));return t(`${x.d} 维的一次实验：不缩放，最大权重 ${Math.max(...wu).toFixed(2)}；除以 √${x.d}，最大权重 ${Math.max(...ws).toFixed(2)}`,`One ${x.d}-dim trial: unscaled, the largest weight is ${Math.max(...wu).toFixed(2)}; divided by √${x.d}, it is ${Math.max(...ws).toFixed(2)}`)},
  cond:()=>t("实验：一个词拿自己的 q，和 16 个候选词的 k 各做一次点积，得到 16 个分数；softmax 把它们变成 16 个权重（加起来 = 1）。看最大的那个权重有多大：平分时每个词是 1/16 = 0.0625，接近 1 就是几乎全押在一个词上。选一个维度：","Experiment: one token dots its q with the k of 16 candidate tokens, giving 16 scores; softmax turns them into 16 weights (summing to 1). How big is the largest weight? An even split gives 1/16 = 0.0625 each; close to 1 means almost everything on one token. Pick a dimension:"),
  body:()=>{const S_=simulate(),x=S_[di],wu=softmax(x.trial),sd=x.trial.map(v=>v/x.sq),ws=softmax(sd),iu=wu.indexOf(Math.max(...wu)),is=ws.indexOf(Math.max(...ws)),lb=[...Array(16)].map((_,i)=>t("词"+(i+1),"t"+(i+1)));
   const pick=`<div class="row">${S_.map((y,i)=>`<button data-d="${i}" class="${i===di?"sel":""}">${t(y.d+" 维",y.d+" dims")}</button>`).join("")}</div>`;
   const col=(head,w,sc,im,warn)=>`<div style="flex:1 1 300px;min-width:0"><p style="margin:4px 0;font-weight:600">${head}</p>`+bars(lb.map((l,k)=>({label:l,value:w[k],text:`${w[k].toFixed(3)}（${num(sc[k],1)}）`,focus:!warn&&k===im,warn:warn&&k===im})),{max:1,ref:{value:1/16,label:"1/16"}})+`</div>`;
   return pick+lab(t(`① 一次实验，16 个候选词的权重（括号里是 softmax 之前的分数）：`,`① One trial: the 16 weights (score before softmax in brackets):`))+
    `<div style="display:flex;flex-wrap:wrap;gap:16px">${col(t("不缩放：直接 softmax","Unscaled: softmax directly"),wu,x.trial,iu,true)}${col(t(`除以 √${x.d} 后再 softmax`,`Divide by √${x.d}, then softmax`),ws,sd,is,false)}</div>`+
    lab(t(`② 每个维度重复几百次，把“最大权重”取平均，画成两条线。横轴 = q、k 的维度 d，纵轴 = 最大权重的平均值，水平虚线 = 平分 1/16，竖虚线 = 当前选的维度：`,`② Repeat a few hundred times per dimension and average the largest weight. x = dimension d of q and k, y = average largest weight, horizontal dashed = even split 1/16, vertical dashed = the dimension you picked:`))+
    lineChart([{name:t("不缩放","unscaled"),xs:S_.map(y=>y.d),ys:S_.map(y=>y.un),warn:true,dots:true},{name:t("除以 √d","÷ √d"),xs:S_.map(y=>y.d),ys:S_.map(y=>y.sc),focus:true,dots:true}],{logx:true,xticks:[8,64,512,4096],xrefs:[{x:x.d,label:""}],ymin:0,ymax:1,refs:[{y:0.0625,label:t("平分 1/16","even 1/16")}],xlabel:t("q、k 的维度 d（对数轴）","dimension d of q, k (log axis)"),ylabel:t("最大权重（平均）","largest weight (avg)"),h:240})+
    `<p class="muted">${t(`不缩放时，维度越大分数越极端（上一步），softmax 就越把权重押给一个词：4096 维时平均 ${(S_[3].un*100).toFixed(0)}%。除以 √d 后，不管多少维，最大权重都稳在 0.25 左右，模型还能同时参考好几个词；softmax 押死一个词时梯度接近 0，训练也会停滞。`,`Unscaled, bigger dimensions mean more extreme scores (last step), so softmax piles weight onto one token: ${(S_[3].un*100).toFixed(0)}% on average at 4096 dims. After ÷√d the largest weight stays near 0.25 at any size, so the model can still blend several tokens; a saturated softmax also has near-zero gradients and stalls training.`)}</p>`},
  after:st=>st.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{di=+b.dataset.d;S.render()})},
 {nav:()=>"Causal mask",
  title:()=>maskOn?t("加上 mask：第 1 个词只能看自己（1.00），第 4 个词能看全部四个","With the mask: token 1 can only see itself (1.00); token 4 sees all four"):t("不加 mask：每个词都能看到后面的词，等于考试偷看答案","Without the mask: every token sees later tokens, like peeking at the answers"),
  cond:()=>t("行 = 正在看的词，列 = 被看的词。分数为 Q=K=X 时的缩放点积（课程脚本输出）。每一行加起来仍为 1。","Row = the token looking; column = the token being looked at. Scores are scaled dot products with Q=K=X (course script output). Each row still sums to 1."),
  body:()=>{const sc=maskOn?masked:SCORES,w=sc.map(r=>softmax(r));return `<div class="row"><button data-act="m1" class="${maskOn?"sel":""}">${t("加 mask","with mask")}</button><button data-act="m0" class="${maskOn?"":"sel"}">${t("不加 mask","no mask")}</button></div>
   <div class="kv"><div style="background:none;border:none;padding:0"><p class="muted">${t("分数","scores")}</p>${tbl(sc,tk(),tk(),{mode:"seq",max:1.1,fmt:pct})}</div><div style="background:none;border:none;padding:0"><p class="muted">${t("权重（softmax 后）","weights (after softmax)")}</p>${tbl(w,tk(),tk(),{mode:"seq",max:1})}</div></div>`},
  after:st=>{st.querySelector('[data-act="m1"]').onclick=()=>{maskOn=true;S.render()};st.querySelector('[data-act="m0"]').onclick=()=>{maskOn=false;S.render()}}},
 {nav:()=>t("为什么填 −∞","Why −∞"),
  title:()=>{const r=softmax(fillZero?[0.30,0.69,0,0]:[0.30,0.69,-Infinity,-Infinity]);return fillZero?t(`填 0：仍有 ${(r[2]+r[3]).toFixed(2)} 的权重漏给了“未来”的两个词`,`Filling 0: ${(r[2]+r[3]).toFixed(2)} of the weight still leaks to the two future tokens`):t("填 −∞：e^(−∞) = 0，未来的权重恰好为 0","Filling −∞: e^(−∞) = 0, so future weight is exactly 0")},
  cond:()=>t("第 2 个词（承诺送达）那一行。被遮住的位置该填什么？","The row of token 2 (promised delivery). What should masked positions hold?"),
  body:()=>{const v=fillZero?[0.30,0.69,0,0]:[0.30,0.69,-Infinity,-Infinity],w=softmax(v);return `<div class="row"><button data-act="z0" class="${fillZero?"":"sel"}">${t("填 −∞","fill −∞")}</button><button data-act="z1" class="${fillZero?"sel":""}">${t("填 0","fill 0")}</button></div>`+
   bars(tk().map((x,k)=>({label:x,value:w[k],text:`${pct(v[k])} → ${w[k].toFixed(2)}`,focus:k<2&&!fillZero,warn:k>=2&&w[k]>0})),{max:1})},
  after:st=>{st.querySelector('[data-act="z0"]').onclick=()=>{fillZero=false;S.render()};st.querySelector('[data-act="z1"]').onclick=()=>{fillZero=true;S.render()}}},
 {nav:()=>t("切成两个头","Two heads"),
  title:()=>{const a=head(0)[3],b=head(1)[3];const ia=a.indexOf(Math.max(...a)),ib=b.indexOf(Math.max(...b));return ia===ib?t(`两个头看同一张句子却分配不同：「退款」在头 1 给「${tk()[ia]}」${a[ia].toFixed(2)}，在头 2 只给 ${b[ib].toFixed(2)}`,`Two heads, two allocations: “refund” gives “${tk()[ia]}” ${a[ia].toFixed(2)} in head 1 but only ${b[ib].toFixed(2)} in head 2`):t(`同一个「退款」，头 1 最关注「${tk()[ia]}」（${a[ia].toFixed(2)}），头 2 最关注「${tk()[ib]}」（${b[ib].toFixed(2)}）`,`Same “refund”: head 1 attends most to “${tk()[ia]}” (${a[ia].toFixed(2)}), head 2 to “${tk()[ib]}” (${b[ib].toFixed(2)})`)},
  cond:()=>t("C = 8 维切成 H = 2 个头，每头 4 维；各自做一遍带 causal mask 的注意力（÷√4）。Q/K 取自第 04 课。","C = 8 dims split into H = 2 heads of 4; each runs causal attention (÷√4). Q/K from lesson 04."),
  body:()=>`<div class="kv"><div style="background:none;border:none;padding:0"><p class="muted">${t("头 1：维度 1–4","head 1: dims 1–4")}</p>${tbl(head(0),tk(),tk(),{mode:"seq",max:1,hr:3})}</div><div style="background:none;border:none;padding:0"><p class="muted">${t("头 2：维度 5–8","head 2: dims 5–8")}</p>${tbl(head(1),tk(),tk(),{mode:"seq",max:1,hr:3})}</div></div>
   <p class="muted">${t("两个头的输出各是 (T, 4)，拼接成 (T, 8)，再乘输出矩阵 W_O 混合在一起。","Each head outputs (T, 4); concatenated to (T, 8), then mixed by the output matrix W_O.")}</p>`},
 {nav:()=>t("Shape 追踪","Shape trace"),
  title:()=>t("切头、转置、算完再合并：进出 shape 都是 (2, 4, 8)","Split heads, transpose, attend, merge: shape in and out is (2, 4, 8)"),
  cond:()=>t("课程脚本输出：B=2 句、T=4 个词、C=8 维、H=2 头、每头 hs=4。","Course script output: B=2 sentences, T=4 tokens, C=8 dims, H=2 heads, head size 4."),
  body:()=>{const rows=[["输入 x","input x","(2, 4, 8)"],["Q/K/V 投影后","after Q/K/V projection","(2, 4, 8)"],["切头 + 转置","split heads + transpose","(2, 2, 4, 4)"],["分数 att","scores att","(2, 2, 4, 4)"],["加权求和后","after weighted sum","(2, 2, 4, 4)"],["合并头","merge heads","(2, 4, 8)"],["输出 y","output y","(2, 4, 8)"]];
   return `<div class="flow">${rows.map((r,k)=>`<span class="st${k===0||k===6?" hit":""}">${esc(t(r[0],r[1]))}<br><small>${r[2]}</small></span>${k<6?'<span class="ar">→</span>':""}`).join("")}</div>`}},
 {nav:()=>t("参数与因果验证","Params & check"),
  title:()=>t("多头不增加参数：仍是 4 个 C×C 矩阵；改第 4 个词，前 3 个位置的输出纹丝不动","Multi-head adds no parameters: still 4 C×C matrices; changing token 4 leaves positions 1–3 untouched"),
  cond:()=>t("课程脚本输出。","Course script output."),
  body:()=>`<div class="kv"><div><b>256</b><span>${t("玩具 MHA 参数 = 4 × 8 × 8","toy MHA params = 4 × 8 × 8")}</span></div><div><b>67,108,864</b><span>${t("C = 4096 时单层（约 67M）","one layer at C = 4096 (≈67M)")}</span></div><div><b>≈ 2.1B</b><span>${t("× 32 层","× 32 layers")}</span></div></div>
   <div class="kv"><div class="focus"><b>0.00e+00</b><span>${t("改动第 4 个词后，前 3 个位置输出的最大变化","max change at positions 1–3 after editing token 4")}</span></div><div class="hot"><b>4.18e-01</b><span>${t("第 4 个位置输出的最大变化","max change at position 4")}</span></div></div>`}
]});
