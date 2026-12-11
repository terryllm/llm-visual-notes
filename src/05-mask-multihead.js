function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function gauss(r){let u=0,v=0;while(!u)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
let SIM=null;
function simulate(){if(SIM)return SIM;const r=rng(7),D=[8,64,512,4096],out=[];
 for(const d of D){const N=d>=512?600:3000;let s=0,s2=0;const ex=[],qq=[],kk=[];for(let n=0;n<N;n++){let dot=0;for(let i=0;i<d;i++){const a=gauss(r),c=gauss(r);if(n===0&&d===8){qq.push(a);kk.push(c)}dot+=a*c}s+=dot;s2+=dot*dot;if(n<5)ex.push(dot)}const sd=Math.sqrt(s2/N-(s/N)**2);
  const M=d>=512?150:400;let mu=0,ms=0;for(let m=0;m<M;m++){const q=Array.from({length:d},()=>gauss(r));const sc=[];for(let k=0;k<16;k++){let dot=0;for(let i=0;i<d;i++)dot+=q[i]*gauss(r);sc.push(dot)}mu+=Math.max(...softmax(sc));ms+=Math.max(...softmax(sc.map(x=>x/Math.sqrt(d))))}
  out.push({d,sd,sq:Math.sqrt(d),un:mu/M,sc:ms/M,ex,qq,kk,N})}return SIM=out}
const pair=x=>{const m=x.sq*1.15,row=(l,v,c,tc)=>`<i style="font-style:normal;font-size:12.5px;color:var(--sub)">${l}</i><i style="display:block;height:12px;background:var(--line);border-radius:3px;overflow:hidden"><i style="display:block;width:${(v/m*100).toFixed(1)}%;height:100%;background:${c}"></i></i><i style="font:600 12.5px var(--mono);font-style:normal;color:${tc}">${v.toFixed(2)}</i>`;
 return `<p style="display:grid;grid-template-columns:auto 1fr auto;gap:6px 8px;align-items:center;margin:10px 0 6px">${row(t("实测","measured"),x.sd,"var(--focus)","var(--focus)")}${row("√"+x.d,x.sq,"var(--grey)","var(--ink)")}</p>`};
const lab=h=>`<p class="muted" style="margin:6px 0 0">${h}</p>`;
const TOK={zh:["输送泵","承诺送达","没到","退款"],en:["pump","promised","not arrived","refund"]};const tk=()=>TOK[L()];
const SCORES=[[0.77,0.30,0.11,0.28],[0.30,0.69,0.50,0.24],[0.11,0.50,0.78,0.54],[0.28,0.24,0.54,1.01]];
const masked=SCORES.map((r,i)=>r.map((v,j)=>j<=i?v:-Infinity));
let maskOn=true,fillZero=false;
// lesson 04 Q,K (x·W, seed 42) for the two-head view
const Q=[[0.4761,0.3545,0.4458,-0.6742,0.2637,0.1732,0.3317,-0.0757],[0.4953,-0.0799,0.1269,-0.6695,0.2848,-0.099,-0.0076,-0.1677],[0.135,0.3644,-0.1998,-0.3259,0.2306,0.2193,-0.2166,0.1059],[0.2556,0.6586,-0.1344,-0.2999,0.2511,0.7336,-0.5224,0.0058]];
const K=[[0.0996,0.6056,-0.4181,-0.2318,0.0329,-0.0853,-0.1795,-0.4128],[-0.1065,-0.1245,-0.4126,0.2023,-0.1584,-0.5027,-0.7229,-0.4393],[0.2476,-0.3693,0.0686,0.0982,-0.2214,-0.4238,-0.7307,-0.3791],[0.0228,-0.5666,0.15,-0.0264,-0.6633,-0.5614,-0.4357,-0.6554]];
const head=(h)=>Q.map((q,i)=>softmax(K.map((k,j)=>j>i?-Infinity:q.slice(h*4,h*4+4).reduce((s,x,a)=>s+x*k[h*4+a],0)/2)));
const pct=v=>Number.isFinite(v)?v.toFixed(2):"−∞";
const S=stepper({steps:[
 {nav:()=>t("为什么除以 √d","Why ÷√d"),
  title:()=>{const s=simulate();return t(`维度 4096 时，不缩放的 softmax 平均把 ${(s[3].un*100).toFixed(0)}% 的权重押给一个词`,`At 4096 dims, unscaled softmax puts ${(s[3].un*100).toFixed(0)}% of the weight on one token on average`)},
  cond:()=>t("浏览器实时实验：随机生成很多对 q、k，算点积。上面四组：蓝条 = 实测的分数典型大小（标准差），灰条 = √d，两条几乎一样长。下图：16 个候选词时最大权重的平均值，平均分配应为 1/16 = 0.0625。","Live experiment: many random q, k pairs, dot-producted. Top: blue = measured typical score size (std), grey = √d; the two bars are almost equal. Chart: average largest weight among 16 candidates (uniform would be 1/16 = 0.0625)."),
  body:()=>{const s=simulate();return `<div class="kv">${s.map(x=>`<div><b style="font-size:15px">${t(`q、k 各 ${x.d} 维`,`q, k: ${x.d} dims each`)}</b><span style="overflow-wrap:anywhere">${t("抽到的几个分数：","a few sampled scores: ")}${x.ex.map(v=>num(v,1)).join(t("、",", "))}…</span>`+
   pair(x)+
   `<span>${t("实测 ÷ √d = ","measured ÷ √d = ")}<b style="display:inline;font-size:13px">${(x.sd/x.sq).toFixed(2)}</b></span></div>`).join("")}</div>`+
   lineChart([{name:t("不缩放","unscaled"),xs:s.map(x=>x.d),ys:s.map(x=>x.un),warn:true,dots:true},{name:t("除以 √d","÷ √d"),xs:s.map(x=>x.d),ys:s.map(x=>x.sc),focus:true,dots:true}],{logx:true,xticks:[8,64,512,4096],ymin:0,ymax:1,refs:[{y:0.0625,label:t("平均 1/16","uniform 1/16")}],xlabel:t("维度 d（对数轴）","dimension d (log axis)"),ylabel:t("最大权重","max weight"),h:260})+
   `<p class="muted">${t("标准差几乎正好是 √d：维度越大分数越极端。除以 √d 后，无论多少维，最大权重都稳在约 0.25，模型保留了“综合参考多个词”的能力；softmax 饱和时梯度趋近 0，训练也会停滞。","The std is almost exactly √d: higher dimensions give more extreme scores. After ÷√d the largest weight stays near 0.25 at any size, so the model can still blend several tokens; a saturated softmax also has near-zero gradients and stalls training.")}</p>`}},
 {nav:()=>t("2.81 怎么算","How 2.81 is computed"),
  title:()=>{const x=simulate()[0];return t(`${x.sd.toFixed(2)} 怎么来的：几千个点积分数，先平方、再求平均、最后开根号`,`Where ${x.sd.toFixed(2)} comes from: thousands of dot-product scores, squared, averaged, square-rooted`)},
  cond:()=>t("以 8 维为例，用的是这个页面实时抽到的数。第 04 课的 q、k 也是 8 维：它的“打分”和这里是同一种点积，所以它在“÷√8”那一步除的正是 √8 ≈ 2.83。","The 8-dim case, using numbers sampled live on this page. Lesson 04's q and k are 8-dim too: its scoring is the same dot product, which is why its ÷√8 step divides by √8 ≈ 2.83."),
  body:()=>{const x=simulate()[0],ex=x.ex,sqs=ex.map(v=>v*v),m=sqs.reduce((a,b)=>a+b,0)/ex.length,d8=[1,2,3,4,5,6,7,8].map(i=>t("维","d")+i);
   return lab(t("① 一个分数：随机造一对 8 维的 q、k，做点积（和第 04 课第 4 步“打分”是同一种计算）","① One score: a random pair of 8-dim q and k, dot-producted (the same computation as lesson 04's scoring step)"))+
    tbl([x.qq,x.kk],["q","k"],d8,{max:2})+
    `<div class="calc">q · k = ${x.qq.map((v,i)=>`${num(v,2)}×${num(x.kk[i],2)}`).join(" + ")}\n      = ${num(ex[0],2)}</div>`+
    lab(t(`② 换新的随机 q、k，重复 ${x.N} 次，得到 ${x.N} 个分数。前 5 个和它们的平方：`,`② Repeat with fresh random q, k ${x.N} times for ${x.N} scores. The first 5 and their squares:`))+
    tbl([ex,sqs],[t("分数","score"),t("平方","squared")],["#1","#2","#3","#4","#5"],{max:Math.max(...sqs),fmt:v=>num(v,2)})+
    lab(t("③ 分数有正有负，直接平均会互相抵消；所以先平方去掉正负号，求平均，再开根号：","③ Scores are positive and negative, so a plain average cancels out; square them, average, then take the square root:"))+
    `<div class="calc">${t("5 个分数","5 scores")}:   √((${sqs.map(v=>num(v,2)).join(" + ")}) ÷ 5) = √${num(m,2)} = ${num(Math.sqrt(m),2)}\n${t(`全部 ${x.N} 个`,`all ${x.N}`)}: ${x.sd.toFixed(2)}   ≈   √8 = ${x.sq.toFixed(2)}</div>`+
    lab(t(`④ 所以 8 维的点积分数，典型大小就是 √8。除以 √8 正好把它拉回 1 左右：这就是第 04 课“÷√8”那一步的来由。64、512、4096 维照此类推，得到上一步的 7.92、22.81、62.59。`,`④ So an 8-dim dot product is typically about √8 in size, and dividing by √8 brings it back to about 1: that is lesson 04's ÷√8 step. 64, 512 and 4096 dims work the same way and give the previous step's other numbers.`))+
    `<p><a href="../04-self-attention/#step-4">${t("→ 第 04 课 · 打分","→ Lesson 04 · Score")}</a>　<a href="../04-self-attention/#step-5">${t("→ 第 04 课 · ÷√8","→ Lesson 04 · ÷√8")}</a></p>`}},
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
