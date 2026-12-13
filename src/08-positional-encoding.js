const W0={zh:["输送泵","承诺送达","没到","退款"],en:["pump","promised","not arrived","refund"]};const tw=()=>W0[L()];
const X0=[[1.0,0.0,0.0,0.0,0.3,0.3,0.0,1.0],[0.2,1.0,0.3,0.1,0.0,0.8,0.0,0.4],[0.1,0.5,1.0,0.3,0.0,0.7,0.6,0.0],[0.2,0.1,0.8,1.0,0.9,0.1,0.5,0.3]];
const att=X=>{const W=X.map(a=>softmax(X.map(b=>a.reduce((s,v,i)=>s+v*b[i],0)/Math.sqrt(8))));return{W,O:W.map(w=>X[0].map((_,i)=>w.reduce((s,x,k)=>s+x*X[k][i],0)))}};
const SH=[3,1,2,0];
const P0=[[0.3,-0.2,0.1,0.0,-0.1,0.2,0.3,-0.3],[-0.1,0.3,-0.2,0.2,0.1,-0.3,0.0,0.2],[0.2,0.1,0.3,-0.3,0.2,0.0,-0.2,0.1],[-0.3,0.0,-0.1,0.3,-0.2,0.1,0.2,0.0]];
const add=(a,b)=>a.map((v,k)=>v+b[k]);
const tagDiff=()=>{const back=SH.indexOf(3);const A=att(X0.map((x,k)=>add(x,P0[k]))),B=att(SH.map((wi,k)=>add(X0[wi],P0[k])));return Math.max(...A.O[3].map((v,k)=>Math.abs(v-B.O[back][k])))};

let shuf=true,m=3,n=1,pos=10,sp=5;
const theta=(i,d=64,b=10000)=>Math.pow(b,-2*i/d);
const lab=h=>`<p class="muted" style="margin:6px 0 0">${h}</p>`;
const note=h=>`<p class="muted note">${h}</p>`;
const link=(href,zh,en)=>`<a href="${href}">${t(zh,en)}</a>`;
function sinHeat(sel){const P=48,D=48,cw=12,ch=6;let g="";for(let p=0;p<P;p++)for(let i=0;i<D;i++){const k=Math.floor(i/2),v=i%2?Math.cos(p*theta(k,D)):Math.sin(p*theta(k,D));g+=`<rect x="${40+i*cw}" y="${10+p*ch}" width="${cw}" height="${ch}" fill="rgba(var(${v>=0?"--pos":"--neg"}),${(Math.abs(v)*0.85).toFixed(2)})"/>`}
 g+=`<rect x="39" y="${9+sel*ch}" width="${D*cw+2}" height="${ch+2}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;
 return `<div class="fig"><svg viewBox="0 0 ${50+D*cw+10} ${30+P*ch}" role="img" aria-label="sinusoidal">${g}<text class="tick" x="36" y="16" text-anchor="end">0</text><text class="tick" x="36" y="${14+sel*ch}" text-anchor="end">${sel}</text><text class="tick" x="36" y="${10+P*ch}" text-anchor="end">${P-1}</text><text class="axl" x="${40+D*cw/2}" y="${24+P*ch}" text-anchor="middle">${t("维度 i（左快右慢）；纵轴 = 位置 0–47","dimension i (fast → slow); rows = positions 0–47")}</text></svg></div>`}
function clock(ang,lab,hi,col){const cx=34,cy=34,r=28;const x2=cx+r*Math.cos(-ang),y2=cy+r*Math.sin(-ang);return `<svg viewBox="0 0 68 86" width="86"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)" stroke-width="2"/><line x1="${cx}" y1="${cy}" x2="${(cx+r).toFixed(1)}" y2="${cy}" stroke="var(--line)" stroke-width="1" stroke-dasharray="2 2"/><line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col||(hi?"var(--focus)":"var(--grey)")}" stroke-width="3" stroke-linecap="round"/><text class="tick" x="${cx}" y="80" text-anchor="middle">${lab}</text></svg>`}
const q2=[1,0.35],k2=[0.8,0.6],TH=0.5;
const rot=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const dot2=(mm,nn)=>{const a=rot(q2,mm*TH),b=rot(k2,nn*TH);return a[0]*b[0]+a[1]*b[1]};
const dims8=()=>[1,2,3,4,5,6,7,8].map(i=>t("维","d")+i);
const AT=[{"c": ["attn"], "ph": "both", "n": ["注意力本身没有位置", "attention has no position"]}, {"c": ["pos"], "ph": "both", "n": ["可学习位置表", "learned position table"]}, {"c": ["pos"], "ph": "both", "n": ["正弦位置编码", "sinusoidal encoding"]}, {"c": ["attn"], "ph": "both", "n": ["RoPE：在注意力里旋转 q、k", "RoPE rotates q, k inside attention"]}, {"c": ["attn"], "ph": "both", "n": ["RoPE 的 32 根针", "RoPE's 32 hands"]}, {"c": ["attn"], "ph": "both", "n": ["RoPE 完整验证", "full RoPE check"]}];
const SECS=[[["原句 vs 打乱", "Original vs shuffled"], ["为什么一样", "Why identical"], ["小结", "Takeaway"]], [["工牌是什么：位置表", "What a tag is: the position table"], ["戴上工牌：同一个词，不同位置", "Wearing the tag: same word, different position"], ["再做一遍第 1 步的实验", "Step 1's experiment again"], ["局限", "Limits"]], [["公式和几组维度", "Formula and some dims"], ["48 × 48 热力图", "48 × 48 heatmap"], ["小结", "Takeaway"]], [["转表针（可拖动）", "Turning the hands (drag)"], ["小结", "Takeaway"]], [["8 根针（可拖动）", "Eight hands (drag)"], ["32 根针的转速", "Speeds of 32 hands"], ["小结", "Takeaway"]], [["四组位置的分数", "Scores for four pairs"], ["旋转前后的长度", "Length before and after"], ["小结", "Takeaway"]]];
const S=stepper({at:AT,secs:SECS,steps:[
 {nav:()=>t("注意力是词袋","A bag of words"),
  title:()=>t("打乱语序后，每个词的输出向量一模一样：注意力本身分不清词序","After shuffling, every token's output is identical: attention by itself can't see word order"),
  cond:()=>t("用第 04 课的 4 个词，Q = K = V = X，做一遍完整的注意力（打分 ÷√8、softmax、混合），没有任何位置信息。左右对照原句和打乱后的句子：","Lesson 04's four words, Q = K = V = X, full attention (score ÷√8, softmax, mix), no position information. Original vs shuffled side by side:"),
  body:()=>{const A=att(X0),Xs=SH.map(i=>X0[i]),B=att(Xs),w=tw();const back=SH.indexOf(3);
   const col=(head,ws,O,order)=>`<div style="flex:1 1 320px;min-width:0"><p style="margin:4px 0;font-weight:600">${head}</p><div class="chips">${order.map(i=>`<span class="${i===3?"hit":""}">${w[i]}</span>`).join("")}</div>${tbl(O,order.map(i=>w[i]),dims8(),{hr:order.indexOf(3),max:1})}</div>`;
   return lab(t("① 两句话里每个词的输出向量（4 × 8），「退款」那一行加框：","① Each word's output vector in both sentences (4 × 8); the “refund” row is boxed:"))+
    `<div style="display:flex;flex-wrap:wrap;gap:12px">${col(t("原句","original"),w,A.O,[0,1,2,3])}${col(t("打乱","shuffled"),w,B.O,SH)}</div>`+
    lab(t("② 为什么一样？看「退款」给每个词的注意力权重：词的位置换了，但每个词的内容（向量）没变，所以分数、权重、混合结果都不变：","② Why identical? Look at “refund”'s attention weights: positions moved, but each word's vector didn't, so scores, weights and the mix are unchanged:"))+
    tbl([A.W[3],[0,1,2,3].map(i=>B.W[back][SH.indexOf(i)])],[t("原句","original"),t("打乱","shuffled")],w.map(x=>t("看 "+x,"→ "+x)),{max:0.5,fmt:v=>num(v,3)})+
    note(t("所以模型分不清“退款没到”和“没到退款”。位置信息必须另外加进去，下面几步就是加法的演进。","So the model can't tell different word orders apart. Position has to be added separately; the next steps show how that evolved.")+" "+link("../04-self-attention/#step-7","→ 第 04 课 · 混合 V","→ Lesson 04 · Mix V"))}},
 {nav:()=>t("工牌：可学习位置表","Name tags"),
  title:()=>{const d=tagDiff();return t(`给每个位置加一张“工牌”向量后，同一个「退款」在第 4 位和第 1 位就不一样了：打乱后它的输出最多变了 ${num(d,2)}`,`With a “name tag” vector added per position, “refund” at position 4 and at position 1 differ: after shuffling its output changes by up to ${num(d,2)}`)},
  cond:()=>t("接着第 1 步的 4 个词。最直接的补救：每个位置配一个可学习的向量（叫它“工牌”），在进注意力之前加到这个位置的词向量上。第 07 课的 MiniGPT 就是这么做的。训练和推理都会用。","Continuing step 1's four words. The direct fix: each position gets a learned vector (call it a “name tag”), added to the word vector at that position before attention. Lesson 07's MiniGPT does this. Used in training and inference."),
  body:()=>{const w=tw(),back=SH.indexOf(3);const pl=[1,2,3,4].map(k=>t("第 "+k+" 位","pos "+k));
   const xin=add(X0[3],P0[3]),xsh=add(X0[3],P0[back]);
   const A=att(X0.map((x,k)=>add(x,P0[k]))),B=att(SH.map((wi,k)=>add(X0[wi],P0[k])));const a=A.O[3],b=B.O[back],d=a.map((v,k)=>Math.abs(v-b[k]));
   return lab(t("① 工牌是什么：一张“位置表”，第几个位置就取第几行。它和 embedding 表一样是模型参数，训练时学出来；这里用一组小数字示意（4 个位置 × 8 维）：","① What a tag is: a “position table”; position p takes row p. Like the embedding table it is a model parameter learned in training; here a small illustrative one (4 positions × 8 dims):"))+
    tbl(P0,pl,dims8(),{max:0.4})+
    lab(t(`② 戴上工牌：「${w[3]}」在原句里排第 4，打乱后排第 1。词向量还是同一个，加上的工牌不同，进注意力的向量就不同了：`,`② Wearing the tag: “${w[3]}” is 4th in the original and 1st after shuffling. Same word vector, different tag added, so the vector entering attention differs:`))+
    tbl([X0[3],P0[3],xin,P0[back],xsh],[t(`「${w[3]}」的词向量`,`“${w[3]}” word vector`),t("+ 第 4 位的工牌","+ tag of pos 4"),t("= 原句里进注意力的","= input, original"),t("+ 第 1 位的工牌","+ tag of pos 1"),t("= 打乱后进注意力的","= input, shuffled")],dims8(),{hr:2,max:1.3})+
    lab(t(`③ 再做一遍第 1 步的实验：加了工牌之后，「${w[3]}」的输出向量在原句和打乱后还一样吗？（第 1 步没有工牌时，差是 0）`,`③ Step 1's experiment again: with tags, is “${w[3]}”'s output the same in both sentences? (In step 1, without tags, the difference was 0.)`))+
    `<div>`+tbl([a,b,d],[t("原句的输出","output, original"),t("打乱后的输出","output, shuffled"),t("差（绝对值）","difference (abs)")],dims8(),{hr:2,max:1})+
    `<p class="muted" style="margin:6px 0 0">${t(`最大差 ${num(Math.max(...d),2)}：模型终于能区分“退款没到”和“没到退款”了。`,`Largest difference ${num(Math.max(...d),2)}: the model can finally tell the two word orders apart.`)}</p></div>`+
    lab(t("④ 它的局限：真实的位置表有固定行数，第 07 课的 MiniGPT 是 128 行 × 192 列：","④ Its limits: a real position table has a fixed number of rows; lesson 07's MiniGPT has 128 rows × 192 columns:"))+
    `<div><div class="kv"><div class="focus"><b>${t("记得住","remembers")}</b><span>${t("“我在第 5 个位置”","“I am at position 5”")}</span></div><div class="hot"><b>${t("说不清","can't say")}</b><span>${t("“我们俩相隔 3 个字”：相对距离要模型自己从两张工牌里推","“we are 3 apart”: relative distance must be inferred from two tags")}</span></div><div class="hot"><b>${t("用不了","can't use")}</b><span>${t("第 129 个位置：训练时没见过，表里没有这一行","position 129: never seen in training, no such row")}</span></div></div>`+
    note(t("后面几步的正弦编码和 RoPE，就是为了解决“相对距离”和“超出长度”这两个问题。","The sinusoidal encoding and RoPE in the next steps address relative distance and going past the trained length.")+" "+link("../07-minigpt/#step-3","→ 第 07 课 · 一句话走一遍","→ Lesson 07 · One sentence"))+`</div>`}},
 {nav:()=>t("正弦签名","Sinusoidal"),
  title:()=>t(`正弦编码：每个位置一枚不用训练的“签名”。位置 ${sp} 的前两维是 sin(${sp}) = ${num(Math.sin(sp),3)}、cos(${sp}) = ${num(Math.cos(sp),3)}`,`Sinusoidal encoding: a training-free signature per position. Position ${sp}'s first two dims are sin(${sp}) = ${num(Math.sin(sp),3)}, cos(${sp}) = ${num(Math.cos(sp),3)}`),
  cond:()=>t("原始 Transformer 的做法：不学，直接用公式算出每个位置的向量。每两维一组，用同一个频率的 sin 和 cos；越往右，频率越低（变得越慢）。","The original Transformer's approach: nothing learned; a formula computes each position's vector. Dims come in pairs sharing one frequency (sin and cos); further right, the frequency is lower (changes more slowly)."),
  body:()=>{const D=48,rows=[0,1,2,23].map(k=>{const f=theta(k,D);return[`${2*k}, ${2*k+1}`,num(f,k?4:0),`sin(${sp}×${num(f,4)}) = ${num(Math.sin(sp*f),3)}`,`cos(…) = ${num(Math.cos(sp*f),3)}`]});
   return `<div class="row"><label>${t("位置","position")} <input type="range" id="sp" min="0" max="47" step="1" value="${sp}"></label><b>${sp}</b></div>`+
   lab(t("① 公式：PE(p, 2i) = sin(p · θᵢ)，PE(p, 2i+1) = cos(p · θᵢ)，θᵢ = 10000^(−2i/d)。以 d = 48 为例，选中位置的几组维度：","① Formula: PE(p, 2i) = sin(p · θᵢ), PE(p, 2i+1) = cos(p · θᵢ), θᵢ = 10000^(−2i/d). With d = 48, some dim pairs at the selected position:"))+
   `<div class="scroll"><table class="mx"><tr><th>${t("维度","dims")}</th><th>θᵢ</th><th>sin</th><th>cos</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}</table></div>`+
   lab(t(`② 全部 48 个位置 × 48 维画成热力图（蓝正、橙负，颜色越深绝对值越大），黑框 = 位置 ${sp}：`,`② All 48 positions × 48 dims as a heatmap (blue +, orange −, darker = larger), black box = position ${sp}:`))+sinHeat(sp)+
   note(t("每一行（每个位置）的条纹组合都不同，像一个独一无二的签名；它也能算出任意位置，不怕超过训练长度。但它是“加”在词向量上的，相对距离仍要模型自己去推。","Every row (position) has a different stripe pattern, a unique signature; it works for any position, even beyond training length. But it is still added to the word vector, so relative distance must still be inferred."))},
  after:st=>{st.querySelector("#sp").oninput=e=>{sp=+e.target.value;S.render()}}},
 {nav:()=>t("RoPE：转表针","RoPE: rotate"),
  title:()=>t(`q 转 ${m} 格、k 转 ${n} 格：相对距离 ${m-n}，分数 ${dot2(m,n).toFixed(5)}；整体平移 100 格后仍是 ${dot2(m+100,n+100).toFixed(5)}`,`Rotate q by ${m} steps and k by ${n}: distance ${m-n}, score ${dot2(m,n).toFixed(5)}; shifted by 100 it is still ${dot2(m+100,n+100).toFixed(5)}`),
  cond:()=>t("RoPE（旋转位置编码）换了个思路：不往词向量上加东西，而是把 q 和 k 按位置“转”一个角度。Llama、Qwen 都用它。先看 2 维的示意：","RoPE (rotary position embedding) takes another route: instead of adding to the word vector, it rotates q and k by an angle set by their position. Llama and Qwen use it. A 2-D illustration first:"),
  body:()=>{const a=Math.atan2(q2[1],q2[0])+m*TH,b=Math.atan2(k2[1],k2[0])+n*TH;
   return lab(t("① 规则：把 2 维向量当成钟表的指针，位置 m 的 q 就转 m × 0.5 弧度，位置 n 的 k 转 n × 0.5 弧度。打分还是第 04 课的点积。","① Rule: treat a 2-D vector as a clock hand; q at position m turns m × 0.5 rad, k at position n turns n × 0.5 rad. The score is still lesson 04's dot product."))+
   `<div class="row"><label>m <input type="range" id="rm" min="0" max="12" step="1" value="${m}"></label><b>${m}</b><label>n <input type="range" id="rn" min="0" max="12" step="1" value="${n}"></label><b>${n}</b></div>`+
   lab(t(`② 左两个钟：q 在位置 ${m}、k 在位置 ${n}；右两个钟：两者都往后挪 100 格。蓝 = q，橙 = k：`,`② Left pair: q at ${m}, k at ${n}; right pair: both moved 100 places later. Blue = q, orange = k:`))+
   `<div class="row">${clock(a,"q @ "+m,true,"var(--focus)")}${clock(b,"k @ "+n,true,"var(--hot)")}<span class="muted">vs</span>${clock(a+100*TH,"q @ "+(m+100),true,"var(--focus)")}${clock(b+100*TH,"k @ "+(n+100),true,"var(--hot)")}</div>`+
   `<div class="calc">score(m=${m}, n=${n}) = ${dot2(m,n).toFixed(8)}\nscore(m=${m+100}, n=${n+100}) = ${dot2(m+100,n+100).toFixed(8)}</div>`+
   note(t("两根针一起转，夹角不变，点积就不变：分数只取决于相对距离 m − n。改变 m − n，分数才变。课程脚本的验证：(3,1) 与 (103,101) 都是 0.497975；(7,1) 距离 6，变成 0.1412。","Both hands turn together, the angle between them stays, so the dot product stays: the score depends only on the distance m − n. Change m − n and the score changes. Course check: (3,1) and (103,101) both give 0.497975; (7,1), distance 6, gives 0.1412."))},
  after:st=>{st.querySelector("#rm").oninput=e=>{m=+e.target.value;S.render()};st.querySelector("#rn").oninput=e=>{n=+e.target.value;S.render()}}},
 {nav:()=>t("32 根针","32 hands"),
  title:()=>{const lp=(pos/(2*Math.PI)).toFixed(1);return t(`位置 ${pos}：最快的针已转 ${pos} 弧度（${lp} 圈），最慢的针才转了 ${(pos*theta(31)).toFixed(4)} 弧度`,`At position ${pos}: the fastest hand has turned ${pos} rad (${lp} laps), the slowest only ${(pos*theta(31)).toFixed(4)} rad`)},
  cond:()=>t("真实的 q、k 不是 2 维。head_dim = 64 时，把 64 个数两两配对，得到 32 根针。每根针转速不同：第 i 根每个 token 转 θᵢ = 10000^(−2i/64) 弧度。拖动位置：","Real q and k aren't 2-D. With head_dim = 64, the 64 numbers pair up into 32 hands. Each turns at its own speed: hand i turns θᵢ = 10000^(−2i/64) rad per token. Drag the position:"),
  body:()=>`<div class="row"><input type="range" id="pp" min="0" max="2000" step="1" value="${pos}" style="flex:1"><b>${t("位置","position")} ${pos}</b></div>`+
   lab(t(`① 8 根针（i = 0, 4, …, 28）在位置 ${pos} 的样子。最快的 i = 0 和最慢的 i = 28 标蓝：`,`① Eight hands (i = 0, 4, …, 28) at position ${pos}. Fastest (i = 0) and slowest (i = 28) in blue:`))+
   `<div class="row">${[0,4,8,12,16,20,24,28].map(i=>clock(pos*theta(i),"i="+i,i===0||i===28)).join("")}</div>`+
   `<div class="calc">i = 0:  θ₀ = 10000^0 = 1 ${t("弧度/token","rad/token")} → ${t("位置","position")} ${pos} ${t("转了","turned")} ${pos} ${t("弧度","rad")}
i = 31: θ₃₁ = 10000^(−62/64) ≈ ${theta(31).toExponential(2)} → ${t("转一圈要","one lap takes")} 2π ÷ θ₃₁ ≈ ${Math.round(2*Math.PI/theta(31)).toLocaleString()} token</div>`+
   lab(t("② 32 根针的转速：横轴 = 第 i 根针，纵轴 = 每个 token 转多少弧度（对数轴）：","② Speeds of all 32 hands: x = hand i, y = radians per token (log axis):"))+
   lineChart([{name:"θᵢ",xs:Array.from({length:32},(_,i)=>i),ys:Array.from({length:32},(_,i)=>theta(i)),focus:true,dots:true}],{logy:true,yticks:[1e-4,1e-3,1e-2,0.1,1],yfmt:v=>v>=0.01?String(v):v.toExponential(0),xticks:[0,8,16,24,31],xlabel:t("第 i 根针","hand i"),ylabel:t("弧度/token（对数轴）","rad/token (log)"),h:220})+
   note(t("快针几个 token 就转一圈，用来分辨近处；慢针转一圈要 4 万多个 token，负责远处的大致位置。第 12 课的长上下文外推（PI、NTK、YaRN），改的就是这些转速。","Fast hands lap in a few tokens and resolve nearby positions; the slowest needs over 40,000 tokens per lap and handles coarse long-range position. Lesson 12's long-context methods (PI, NTK, YaRN) tune exactly these speeds.")+" "+link("../12-long-context/","→ 第 12 课","→ Lesson 12")),
  after:st=>{st.querySelector("#pp").oninput=e=>{pos=+e.target.value;S.render()}}},
 {nav:()=>t("完整 RoPE 验证","Full check"),
  title:()=>t("64 维完整 RoPE：距离同为 3 的三组位置，分数完全相同（差异 3.55e−15）","Full 64-dim RoPE: three pairs at distance 3 give identical scores (difference 3.55e−15)"),
  cond:()=>t("课程脚本把同一对 64 维的 q、k 放在不同位置，用完整的 32 根针旋转后算注意力分数。3.55e−15 是浮点数的舍入误差，等于 0。","The course script puts the same 64-dim q and k at different positions, rotates them with all 32 hands and computes the score. 3.55e−15 is floating-point rounding, i.e. zero."),
  body:()=>lab(t("① 四组位置的注意力分数。蓝 = 距离 3 的三组，灰 = 距离 6：","① Scores for four position pairs. Blue = the three at distance 3, grey = distance 6:"))+
   bars([[5,2,3,15.320041401022],[105,102,3,15.320041401022],[1005,1002,3,15.320041401022],[8,2,6,20.286283747107]].map(([a,b,d,v],k)=>({label:`(${a}, ${b})`,value:v,text:`${t("距离","dist")} ${d} · ${v.toFixed(9)}`,focus:d===3})),{max:22})+
   lab(t("② 旋转前后 q 的向量长度（L2 范数，第 07 课讲过）：","② Length of q before and after rotation (the L2 norm from lesson 07):"))+
   bars([{label:t("旋转前","before"),value:8.378067795357,text:"8.378067795357"},{label:t("旋转后","after"),value:8.378067795357,text:"8.378067795357",focus:true}],{max:10})+
   note(t("旋转只改方向，不改长度：位置信息不会把向量“放大”或“压小”，只体现在夹角里。","Rotation changes direction, not length: position never inflates or shrinks the vector; it lives only in the angles."))}
]});
