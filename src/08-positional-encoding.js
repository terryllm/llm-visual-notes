const W0={zh:["输送泵","承诺送达","没到","退款"],en:["pump","promised","not arrived","refund"]};const tw=()=>W0[L()];
let shuf=false,m=3,n=1,pos=10;
const theta=(i,d=64,b=10000)=>Math.pow(b,-2*i/d);
function sinHeat(){const P=48,D=48,cw=12,ch=6;let g="";for(let p=0;p<P;p++)for(let i=0;i<D;i++){const k=Math.floor(i/2),v=i%2?Math.cos(p*theta(k,D)):Math.sin(p*theta(k,D));g+=`<rect x="${40+i*cw}" y="${10+p*ch}" width="${cw}" height="${ch}" fill="rgba(var(${v>=0?"--pos":"--neg"}),${(Math.abs(v)*0.85).toFixed(2)})"/>`}
 return `<div class="fig"><svg viewBox="0 0 ${50+D*cw+10} ${30+P*ch}" role="img" aria-label="sinusoidal">${g}<text class="tick" x="36" y="16" text-anchor="end">0</text><text class="tick" x="36" y="${10+P*ch}" text-anchor="end">${P-1}</text><text class="axl" x="${40+D*cw/2}" y="${24+P*ch}" text-anchor="middle">${t("维度 i（左快右慢）","dimension i (fast → slow)")}</text></svg></div>`}
function clock(ang,lab,hi,col){const cx=34,cy=34,r=28;const x2=cx+r*Math.cos(-ang),y2=cy+r*Math.sin(-ang);return `<svg viewBox="0 0 68 86" width="86"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)" stroke-width="2"/><line x1="${cx}" y1="${cy}" x2="${(cx+r).toFixed(1)}" y2="${cy}" stroke="var(--line)" stroke-width="1" stroke-dasharray="2 2"/><line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col||(hi?"var(--focus)":"var(--grey)")}" stroke-width="3" stroke-linecap="round"/><text class="tick" x="${cx}" y="80" text-anchor="middle">${lab}</text></svg>`}
const q2=[1,0.35],k2=[0.8,0.6],TH=0.5;
const rot=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const dot2=(mm,nn)=>{const a=rot(q2,mm*TH),b=rot(k2,nn*TH);return a[0]*b[0]+a[1]*b[1]};
const S=stepper({steps:[
 {nav:()=>t("注意力是词袋","A bag of words"),
  title:()=>t("打乱语序后，每个词的输出向量一模一样：最大差异 0.0000000000","After shuffling, every token's output is identical: max difference 0.0000000000"),
  cond:()=>t("Q = K = V = X 的完整注意力（含加权求和），没有任何位置信息。课程脚本输出。","Full attention with Q = K = V = X (including the weighted sum), no position information. Course script output."),
  body:()=>{const ord=shuf?[3,1,2,0]:[0,1,2,3];return `<div class="row"><button data-act="s0" class="${shuf?"":"sel"}">${t("原句","original")}</button><button data-act="s1" class="${shuf?"sel":""}">${t("打乱","shuffled")}</button></div><div class="chips">${ord.map(i=>`<span class="${i===3?"hit":""}">${tw()[i]}</span>`).join("")}</div>
   <div class="calc">${t("「退款」的输出（前 4 维）","output of “refund” (first 4 dims)")}: [0.3259, 0.3409, 0.6084, 0.4791]</div><p class="muted">${t("位置换了，输出却没变：模型分不清“退款没到”和“没到退款”。","Positions changed, output didn't: the model can't tell different word orders apart.")}</p>`},
  after:st=>{st.querySelector('[data-act="s0"]').onclick=()=>{shuf=false;S.render()};st.querySelector('[data-act="s1"]').onclick=()=>{shuf=true;S.render()}}},
 {nav:()=>t("工牌：可学习位置表","Name tags"),
  title:()=>t("可学习的绝对位置表只认识训练过的 128 个位置，第 129 个位置没有工牌","A learned absolute position table only knows the 128 positions seen in training; position 129 has no tag"),
  cond:()=>t("第 07 课的 MiniGPT：一张 128 × 192 的位置表，与 token 向量相加。","Lesson 07's MiniGPT: a 128 × 192 position table added to the token vectors."),
  body:()=>`<div class="kv"><div><b>128 × 192</b><span>${t("位置表大小（可训练参数）","table size (trainable)")}</span></div><div class="focus"><b>${t("记得住","remembers")}</b><span>${t("“我在第 5 个位置”","“I am at position 5”")}</span></div><div class="hot"><b>${t("说不清","can't say")}</b><span>${t("“我们相隔 3 个字”；也没法外推到 128 之后","“we are 3 apart”, and can't go past 128")}</span></div></div>`},
 {nav:()=>t("正弦签名","Sinusoidal"),
  title:()=>t("正弦编码：每个位置一枚不用训练的“签名”，左边几维变得快，右边几维变得慢","Sinusoidal encoding: a training-free signature per position; left dims change fast, right dims slowly"),
  cond:()=>t("PE(p, 2i) = sin(p · 10000^(−2i/d))，PE(p, 2i+1) = cos(…)。行 = 位置 0–47，列 = 维度 0–47（d = 48）。蓝正橙负。","PE(p, 2i) = sin(p · 10000^(−2i/d)), PE(p, 2i+1) = cos(…). Rows = positions 0–47, columns = dims 0–47 (d = 48). Blue +, orange −."),
  body:()=>sinHeat()},
 {nav:()=>t("RoPE：转表针","RoPE: rotate"),
  title:()=>t(`q 转 ${m} 格、k 转 ${n} 格：相对距离 ${m-n}，分数 ${dot2(m,n).toFixed(5)}；整体平移 100 格后仍是 ${dot2(m+100,n+100).toFixed(5)}`,`Rotate q by ${m} steps and k by ${n}: distance ${m-n}, score ${dot2(m,n).toFixed(5)}; shifted by 100 it is still ${dot2(m+100,n+100).toFixed(5)}`),
  cond:()=>t("2 维示意：把向量当表针，位置 m 就转 m × 0.5 弧度。蓝 = q，橙 = k。拖动滑块：只要 m − n 不变，分数就不变。","2-D illustration: treat a vector as a clock hand; position m rotates it by m × 0.5 rad. Blue = q, orange = k. Drag: as long as m − n is fixed, the score is fixed."),
  body:()=>{const a=Math.atan2(q2[1],q2[0])+m*TH,b=Math.atan2(k2[1],k2[0])+n*TH;
   return `<div class="row"><label>m <input type="range" id="rm" min="0" max="12" step="1" value="${m}"></label><b>${m}</b><label>n <input type="range" id="rn" min="0" max="12" step="1" value="${n}"></label><b>${n}</b></div>
   <div class="row">${clock(a,"q @ m="+m,true,"var(--focus)")}${clock(b,"k @ n="+n,true,"var(--hot)")}${clock(a,"q @ "+(m+100),true,"var(--focus)").replace(/q @ m=/,"q @ ")}${clock(b,"k @ "+(n+100),true,"var(--hot)")}</div>
   <div class="calc">score(m=${m}, n=${n}) = ${dot2(m,n).toFixed(8)}\nscore(m=${m+100}, n=${n+100}) = ${dot2(m+100,n+100).toFixed(8)}</div>
   <p class="muted">${t("课程脚本的 2 维验证：(3,1) 与 (103,101) 点积都是 0.497975；(7,1) 相对距离变成 6，点积变为 0.1412。","Course's 2-D check: (3,1) and (103,101) both give 0.497975; (7,1) has distance 6 and gives 0.1412.")}</p>`},
  after:st=>{st.querySelector("#rm").oninput=e=>{m=+e.target.value;S.render()};st.querySelector("#rn").oninput=e=>{n=+e.target.value;S.render()}}},
 {nav:()=>t("32 根针","32 hands"),
  title:()=>{const lp=(pos/(2*Math.PI)).toFixed(1);return t(`位置 ${pos}：最快的针已转 ${pos} 弧度（${lp} 圈），最慢的针才转了 ${(pos*theta(31)).toFixed(4)} 弧度`,`At position ${pos}: the fastest hand has turned ${pos} rad (${lp} laps), the slowest only ${(pos*theta(31)).toFixed(4)} rad`)},
  cond:()=>t("head_dim = 64 → 32 对维度，每对一根针，转速 θᵢ = 10000^(−2i/64)。下面画出 8 根（i = 0, 4, …, 28）。拖动位置。","head_dim = 64 → 32 pairs, one hand each, speed θᵢ = 10000^(−2i/64). Eight hands shown (i = 0, 4, …, 28). Drag the position."),
  body:()=>`<div class="row"><input type="range" id="pp" min="0" max="2000" step="1" value="${pos}" style="flex:1"><b>${t("位置","position")} ${pos}</b></div><div class="row">${[0,4,8,12,16,20,24,28].map(i=>clock(pos*theta(i),"i="+i,i===0||i===28)).join("")}</div>`+
   lineChart([{name:"θᵢ",xs:Array.from({length:32},(_,i)=>i),ys:Array.from({length:32},(_,i)=>theta(i)),focus:true,dots:true}],{logy:true,yticks:[1e-4,1e-3,1e-2,0.1,1],yfmt:v=>v>=0.01?String(v):v.toExponential(0),xticks:[0,8,16,24,31],xlabel:t("第 i 根针","hand i"),ylabel:t("每个 token 转多少弧度（对数轴）","radians per token (log)"),h:220})+
   `<p class="muted">${t("快针几个 token 就转一圈，适合分辨近处；慢针转一圈要 6 万多个 token，负责远处的大致位置。","Fast hands lap in a few tokens and resolve nearby positions; the slowest needs over 60,000 tokens per lap and handles coarse long-range position.")}</p>`,
  after:st=>{st.querySelector("#pp").oninput=e=>{pos=+e.target.value;S.render()}}},
 {nav:()=>t("完整 RoPE 验证","Full check"),
  title:()=>t("64 维完整 RoPE：距离同为 3 的三组位置，分数完全相同（差异 3.55e−15）","Full 64-dim RoPE: three pairs at distance 3 give identical scores (difference 3.55e−15)"),
  cond:()=>t("课程脚本输出：同一对 q、k 放在不同位置，算注意力分数；以及旋转前后的向量长度。","Course script output: the same q, k placed at different positions; plus vector length before and after rotation."),
  body:()=>bars([[5,2,3,15.320041401022],[105,102,3,15.320041401022],[1005,1002,3,15.320041401022],[8,2,6,20.286283747107]].map(([a,b,d,v],k)=>({label:`(${a}, ${b})`,value:v,text:`${t("距离","dist")} ${d} · ${v.toFixed(9)}`,focus:d===3})),{max:22})+
   `<div class="kv"><div class="focus"><b>8.378067795357</b><span>${t("旋转前的长度","length before rotation")}</span></div><div class="focus"><b>8.378067795357</b><span>${t("旋转后的长度：旋转只改方向，不改长度","after rotation: rotation changes direction, not length")}</span></div></div>`}
]});
