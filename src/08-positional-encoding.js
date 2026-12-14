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
// Worked examples use the same angles and vectors as the original plots.
const fixed = x => num(Math.abs(x)<.00005 ? 0 : x,4);
const mathBox = html => `<div class="rope-math" data-beat="new">${html}</div>`;
// KaTeX renders synchronously so the equations and diagrams update together.
const tex = (parts,...args) => katex.renderToString(String.raw(parts,...args).replaceAll('−','-'), {strict:'error'});
const eq = (parts,...args) => `<div class="calc equation">${katex.renderToString(
  String.raw(parts,...args).replaceAll('−','-'), {displayMode:true,strict:'error'}
)}</div>`;
const pairText = v => '('+v.map(fixed).join(', ')+')';
function projection(p) {
  const c=Math.cos(p), s=Math.sin(p), x=116+84*c, y=112-84*s;
  const angle = p % (2*Math.PI);
  return mathBox(`<div class="projections">
    <svg viewBox="0 0 240 224" role="img" aria-label="${t('单位圆上的横坐标是余弦，纵坐标是正弦','Unit circle showing cosine horizontally and sine vertically')}">
      <circle cx="116" cy="112" r="84" fill="none" stroke="var(--grey)"/>
      <path d="M16 112H217 M116 10V214" stroke="var(--grey)" fill="none"/>
      <path d="M116 112h25A25 25 0 ${angle>Math.PI?1:0} 0 ${116+25*c} ${112-25*s}Z" fill="var(--accentBg)" stroke="var(--accent)"/>
      <path d="M116 112H${x}" stroke="var(--focus)" stroke-width="3"/>
      <path d="M${x} 112V${y}" stroke="var(--mint)" stroke-width="3"/>
      <path d="M116 112L${x} ${y}" stroke="var(--accent)" stroke-width="2"/>
      <circle cx="${x}" cy="${y}" r="4" fill="var(--accent)"/>
      <g fill="var(--sub)" font-size="13"><text x="220" y="117">x</text><text x="125" y="16">y</text><text x="99" y="128">0</text></g>
    </svg>
    <div><b>${t('紫色指针长 1，从右向逆时针转','Unit hand, counterclockwise from the right')}</b>
    <p>${t('转过','Turn')} ${p} ${t('弧度','rad')} ≈ ${num(p*180/Math.PI,1)}°</p>
    <p class="cosine">${tex`x=\cos(${p})\approx ${fixed(c)}`}</p>
    <p class="sine">${tex`y=\sin(${p})\approx ${fixed(s)}`}</p></div></div>
    <p>${t('从圆心出发，先沿蓝线左右走，再沿绿线上下走，就到了针尖。向左和向下记负数。横向走了多少叫余弦 cos，纵向走了多少叫正弦 sin。','Start at the center. Follow the blue segment horizontally, then the green segment vertically. Left and down are negative. On this circle those signed distances are cosine and sine.')}</p>
    <p>${t('试着把位置拖到 0。针尖朝右，坐标是 (1, 0)。再想象转四分之一圈，针尖朝上，坐标就变成 (0, 1)。一整圈是 360°，也就是 2π 弧度。半径为 1 时，走过的弧长正好就是弧度数。','Set the position to 0. The tip is at (1, 0). A quarter turn puts it at (0, 1). A full turn is 360° or 2π radians. On a unit circle, radians measure the arc length traveled.')}</p>
    <p>${t('坐标按照 x、y 排列，编码按原论文约定先存 sin，再存 cos。','Coordinates use x then y. The original encoding stores sine before cosine.')}</p>
    ${eq`\begin{aligned}
      (x,y)&\approx ${pairText([c,s])}\\
      (\sin ${p},\cos ${p})&\approx ${pairText([s,c])}
    \end{aligned}`}
  `);
}
function matrixLesson(){
  const a=m*TH, c=Math.cos(a), s=Math.sin(a);
  return mathBox(`<p>${t('把向量 (x, y) 看成两步路。第一步沿右方走 x，第二步沿上方走 y。转动整条路时，两步的方向一起转，步数不变。','Split (x, y) into x steps right and y steps up. Rotate both directions by the same angle, keeping the number of steps fixed.')}</p>
    <p>${t('设逆时针转角为 α，转完的坐标写作 ' + tex`(x',y')` + '。向右的单位箭头转完后，坐标就是上一节的 ' + tex`(\cos\alpha,\sin\alpha)` + '。向上的箭头始终比它多转 90°。把 (a, b) 逆时针转 90°，向右的 a 变成向上的 a，向上的 b 变成向左的 b，所以得到 ' + tex`(-b,a)` + '。这就是负号的来历。','Write α for the counterclockwise turn and ' + tex`(x',y')` + ' for the new coordinates. The rightward arrow becomes ' + tex`(\cos\alpha,\sin\alpha)` + '. The upward arrow is another quarter turn ahead. Rotating (a, b) by 90° sends right to up and up to left, giving ' + tex`(-b,a)` + '. This explains the minus sign.')}</p>
    ${eq`\begin{aligned}
      (1,0)&\longmapsto (\cos\alpha,\sin\alpha)\\
      (0,1)&\longmapsto (-\sin\alpha,\cos\alpha)\\[5pt]
      (x',y')&=x\,(\cos\alpha,\sin\alpha)\\
             &\quad +y\,(-\sin\alpha,\cos\alpha)
    \end{aligned}`}
    <p>${t('把两支箭头的横坐标加起来得到 x′，纵坐标加起来得到 y′。矩阵把每支箭头放在一列。拿一行与右边的一列对应相乘再相加，就是一个新坐标。','Add horizontal contributions for x′ and vertical ones for y′. Each matrix column is a rotated arrow. Multiply each row by the input column element by element and add to get one coordinate.')}</p>
    ${eq`\begin{bmatrix}
       \textcolor{#3259c9}{\cos\alpha}&\textcolor{#3259c9}{-\sin\alpha}\\
       \textcolor{#007967}{\sin\alpha}&\textcolor{#007967}{\cos\alpha}
      \end{bmatrix}
      \begin{bmatrix}x\\y\end{bmatrix}
      =\begin{bmatrix}\textcolor{#3259c9}{x'}\\\textcolor{#007967}{y'}\end{bmatrix}`}
    ${eq`\begin{aligned}
      x'&=x\cos\alpha-y\sin\alpha\\
      y'&=x\sin\alpha+y\cos\alpha
    \end{aligned}`}
    <p>${t('先用最容易验算的一次旋转。把 (2, 1) 转 90°，此时 ' + tex`\cos 90^\circ=0,\ \sin 90^\circ=1` + '。','Check with (2, 1) turned 90°. Cosine is 0 and sine is 1.')}</p>
    ${eq`\begin{aligned}
      x'&=2\times0-1\times1=-1\\
      y'&=2\times1+1\times0=2
    \end{aligned}`}
    <p>${t('现在代入上面滑杆的 ' + tex`q=(1,0.35)` + '。下面显示约数，最后的结果用完整精度计算。','Now use ' + tex`q=(1,0.35)` + ' from the slider. Displayed values are rounded, calculations use full precision.')}</p>
    ${eq`\begin{aligned}
      \alpha&=${m}\times0.5=${a}\\
      \cos\alpha&\approx${fixed(c)}\\
      \sin\alpha&\approx${fixed(s)}
    \end{aligned}`}
    ${eq`\begin{aligned}
      x'&\approx${fixed(c)}-0.35\times(${fixed(s)})\\
        &\approx\mathbf{${fixed(rot(q2,a)[0])}}\\[4pt]
      y'&\approx${fixed(s)}+0.35\times(${fixed(c)})\\
        &\approx\mathbf{${fixed(rot(q2,a)[1])}}
    \end{aligned}`}
  `);
}
function dotLesson(){
  const q=rot(q2,m*TH),k=rot(k2,n*TH),delta=(m-n)*TH;
  return mathBox(`<p>${t('对 ' + tex`k=(0.8,0.6)` + ' 做同样的乘法，转角换成 ' + tex`n\times0.5` + '。再把两个新向量的横坐标相乘、纵坐标相乘，最后相加。这就是点积，这里还没做缩放和 softmax。','Rotate ' + tex`k=(0.8,0.6)` + ' by ' + tex`n\times0.5` + ' the same way. Multiply matching coordinates, then add. This dot product comes before scaling and softmax.')}</p>
    ${eq`\begin{aligned}
      q'&\approx${pairText(q)}\\
      k'&\approx${pairText(k)}\\[5pt]
      q'\cdot k'&\approx(${fixed(q[0])})\times(${fixed(k[0])})\\
        &\quad+(${fixed(q[1])})\times(${fixed(k[1])})\\
        &\approx\mathbf{${fixed(dot2(m,n))}}
    \end{aligned}`}
    <p>${t('为什么可以把两根针一起转回去？设两支箭头是 (x, y) 和 (u, v)，把同一个转角的 cos 和 sin 简写成 c 和 s。把上一节的两行式子各用一次。','Why can we rotate both arrows back together? Write the arrows as (x, y) and (u, v). Use c and s for cosine and sine of the same turn. Apply the two rows above to each arrow.')}</p>
    ${eq`\begin{aligned}
       &\phantom{=} (xc-ys)(uc-vs)\\
       &\quad +(xs+yc)(us+vc)\\[4pt]
       &=xu c^2-\textcolor{#3259c9}{xv cs}-\textcolor{#007967}{yu sc}+yv s^2\\
       &\quad +xu s^2+\textcolor{#3259c9}{xv sc}+\textcolor{#007967}{yu cs}+yv c^2\\[4pt]
       &=xu(c^2+s^2)+yv(c^2+s^2)\\
       &=\boxed{xu+yv}
    \end{aligned}`}
    <p>${t('蓝色的两项一正一负，正好抵消。绿色的两项也一样。单位圆里两条直角边的平方和等于半径的平方，所以 ' + tex`c^2+s^2=1` + '。最后一行正好是原来的点积。','The two blue terms cancel, as do the two green terms. By Pythagoras on the unit circle, ' + tex`c^2+s^2=1` + '. What remains is the original dot product.')}</p>
    <p>${t('现在把两根针一起往回转 ' + tex`n\times0.5` + '。k 回到原方向，q 还多转了两者的位置差乘以 0.5。用 ' + tex`R(\delta)` + ' 表示转过 δ 弧度。','Undo ' + tex`n\times0.5` + ' on both arrows. This restores k and leaves only the difference in turns on q. ' + tex`R(\delta)` + ' means rotation by δ radians.')}</p>
    ${eq`\begin{aligned}
      \delta&=(m-n)\times0.5\\
             &=(${m}-${n})\times0.5=${delta}\\[4pt]
      q'\cdot k'&=[R(\delta)q]\cdot k
    \end{aligned}`}
    ${eq`\begin{aligned}
      &${pairText(rot(q2,delta))}\cdot(0.8,0.6)\\
      &\approx\mathbf{${fixed(dot2(m,n))}}
    \end{aligned}`}
    <p>${t('这一步用的是带正负号的位置差。固定 q 和 k，整体平移不会改变分数。换了词，原向量也会变，所以相同间距不保证相同分数。','This is a signed offset. Shifting both positions preserves the score for fixed q and k. Different content can give different scores at the same offset.')}</p>`);
}

const AT=[{"c": ["attn"], "ph": "both", "n": ["注意力本身没有位置", "attention has no position"]}, {"c": ["pos"], "ph": "both", "n": ["可学习位置表", "learned position table"]}, {"c": ["pos"], "ph": "both", "n": ["正弦位置编码", "sinusoidal encoding"]}, {"c": ["attn"], "ph": "both", "n": ["RoPE：在注意力里旋转 q、k", "RoPE rotates q, k inside attention"]}, {"c": ["attn"], "ph": "both", "n": ["RoPE 的 32 根针", "RoPE's 32 hands"]}, {"c": ["attn"], "ph": "both", "n": ["RoPE 完整验证", "full RoPE check"]}];
const SECS=[[["原句 vs 打乱", "Original vs shuffled"], ["为什么一样", "Why identical"], ["小结", "Takeaway"]], [["工牌是什么：位置表", "What a tag is: the position table"], ["戴上工牌：同一个词，不同位置", "Wearing the tag: same word, different position"], ["再做一遍第 1 步的实验", "Step 1's experiment again"], ["局限", "Limits"]], [["从一根针读出 sin 和 cos", "Read sine and cosine from one hand"], ["一个位置怎样变成 48 个数", "From one position to 48 numbers"], ["48 × 48 热力图", "48 × 48 heatmap"], ["小结", "Takeaway"]], [["转表针（可拖动）", "Turning the hands (drag)"], ["旋转矩阵的负号从哪来？", "Why the minus sign?"], ["逐项相乘，推导出位置差", "Multiply out the dot product"], ["换一组位置验算", "Try another pair"]], [["8 根针（可拖动）", "Eight hands (drag)"], ["为什么第 8 号针慢十倍？", "Why is hand 8 ten times slower?"], ["32 根针的转速", "Speeds of 32 hands"], ["小结", "Takeaway"]], [["四组位置的分数", "Scores for four pairs"], ["旋转前后的长度", "Length before and after"], ["32 组怎样合成一个分数？", "How 32 pairs form one score"], ["小结", "Takeaway"]]];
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
  title:()=>t(`位置 ${sp} 的前两个数是 ${num(Math.sin(sp),3)} 和 ${num(Math.cos(sp),3)}，它们从哪来？`,`Where do ${num(Math.sin(sp),3)} and ${num(Math.cos(sp),3)} at position ${sp} come from?`),
  cond:()=>t("上一节给每个座位发工牌。这次用一根针现场算出工牌上的两个数。先看第一根针，从位置 0 开始，每前进一个位置就逆时针转 1 弧度，约 57.3°。","Instead of looking up a seat tag, compute two numbers from one hand. Starting at position 0, the first hand turns one radian (about 57.3°) counterclockwise per position."),
  body:()=>{const D=48,rows=[0,1,2,6,23].map(k=>{const f=theta(k,D);return[`${2*k}, ${2*k+1}`,num(f,k?4:0),`sin(${sp}×${num(f,4)}) = ${num(Math.sin(sp*f),3)}`,`cos(…) = ${num(Math.cos(sp*f),3)}`]});
   return `<div class="row"><label>${t("位置","position")} <input type="range" id="sp" min="0" max="47" step="1" value="${sp}"></label><b>${sp}</b></div>`+
   projection(sp)+
   `<div><p>${t("位置 p 乘以每格转角 θᵢ，得到第 i 根针转过的角度。PE 是位置编码。这里 d = 48，每根针提供两个数，刚好放下 24 根针，编号从 0 到 23。","Position p times the step angle θᵢ gives the turn of hand i. PE means positional encoding. Here d = 48 gives 24 pairs numbered 0 through 23.")}</p>`+
   `<p>${t("第 i 根针占第 2i 和 2i + 1 列（从 0 开始）","Hand i uses columns 2i and 2i + 1, starting at 0")}</p>
   ${eq`\begin{aligned}
      \theta_i&=10000^{-\frac{2i}{48}}\\
      \mathrm{PE}(p,2i)&=\sin(p\theta_i)\\
      \mathrm{PE}(p,2i+1)&=\cos(p\theta_i)
    \end{aligned}`}
   ${eq`\begin{aligned}
      \theta_0&=1\\
      \theta_6&=10000^{-1/4}=0.1\\
      p\theta_6&=${sp}\times0.1=${num(sp*.1,1)}
    \end{aligned}`}`+
   `<div class="scroll"><table class="mx"><tr><th>${t("维度","dims")}</th><th>θᵢ</th><th>sin</th><th>cos</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}</table></div></div>`+
   lab(t(`② 全部 48 个位置 × 48 维画成热力图（蓝正、橙负，颜色越深绝对值越大），黑框 = 位置 ${sp}：`,`② All 48 positions × 48 dims as a heatmap (blue +, orange −, darker = larger), black box = position ${sp}:`))+sinHeat(sp)+
   note(t("每一行（每个位置）的条纹组合都不同，像一个独一无二的签名；公式也能算出训练长度以外的位置，但模型未必能用好。但它是“加”在词向量上的，相对距离仍要模型自己去推。","Every row (position) has a different stripe pattern, a unique signature; the formula extends beyond training, though model quality may fall. But it is still added to the word vector, so relative distance must still be inferred."))},
  after:st=>{st.querySelector("#sp").oninput=e=>{sp=+e.target.value;S.render()}}},
 {nav:()=>t("RoPE：转表针","RoPE: rotate"),
  title:()=>t(`q 转 ${m} 格、k 转 ${n} 格：位置差 ${m-n}，分数 ${dot2(m,n).toFixed(5)}；整体平移 100 格后仍是 ${dot2(m+100,n+100).toFixed(5)}`,`Rotate q by ${m} steps and k by ${n}: offset ${m-n}, score ${dot2(m,n).toFixed(5)}; shifted by 100 it is still ${dot2(m+100,n+100).toFixed(5)}`),
  cond:()=>t("第 03 步把一对新数字加到词向量上。RoPE 直接旋转已有的查询 q 和键 k。这里 q = (1, 0.35)，k = (0.8, 0.6)。它们起初就指向不同方向。先拖滑杆，再展开下面两节，亲手算一次。","Step 03 adds position numbers to embeddings. RoPE rotates the query q and key k. Here q = (1, 0.35) and k = (0.8, 0.6) already point in different directions. Move the sliders, then work through the two derivations below."),
  body:()=>{const a=Math.atan2(q2[1],q2[0])+m*TH,b=Math.atan2(k2[1],k2[0])+n*TH;
   return lab(t("① 规则：把 2 维向量当成钟表的指针，位置 m 的 q 就转 m × 0.5 弧度，位置 n 的 k 转 n × 0.5 弧度。打分还是第 04 课的点积。","① Rule: treat a 2-D vector as a clock hand; q at position m turns m × 0.5 rad, k at position n turns n × 0.5 rad. The score is still lesson 04's dot product."))+
   `<div class="row"><label>m <input type="range" id="rm" min="0" max="12" step="1" value="${m}"></label><b>${m}</b><label>n <input type="range" id="rn" min="0" max="12" step="1" value="${n}"></label><b>${n}</b></div>`+
   lab(t(`② 左两个钟：q 在位置 ${m}、k 在位置 ${n}；右两个钟：两者都往后挪 100 格。蓝 = q，橙 = k：`,`② Left pair: q at ${m}, k at ${n}; right pair: both moved 100 places later. Blue = q, orange = k:`))+
   `<div class="row">${clock(a,"q @ "+m,true,"var(--focus)")}${clock(b,"k @ "+n,true,"var(--hot)")}<span class="muted">vs</span>${clock(a+100*TH,"q @ "+(m+100),true,"var(--focus)")}${clock(b+100*TH,"k @ "+(n+100),true,"var(--hot)")}</div>`+
   eq`\begin{aligned}
      \operatorname{score}(${m},${n})&\approx${dot2(m,n).toFixed(8)}\\
      \operatorname{score}(${m+100},${n+100})&\approx${dot2(m+100,n+100).toFixed(8)}
    \end{aligned}`+
   matrixLesson()+dotLesson()+
   note(t(`试着把 (m, n) 从 (3, 1) 改成 (5, 3)，两次位置差都是 2，点积都约为 ${fixed(dot2(3,1))}。再改成 (7, 1)，位置差变成 6，点积约为 ${fixed(dot2(7,1))}。`,`Try (3, 1) and (5, 3). Both offsets are 2 and both dots are about ${fixed(dot2(3,1))}. Try (7, 1) for an offset of 6 and a dot of about ${fixed(dot2(7,1))}.`))},
  after:st=>{st.querySelector("#rm").oninput=e=>{m=+e.target.value;S.render()};st.querySelector("#rn").oninput=e=>{n=+e.target.value;S.render()}}},
 {nav:()=>t("32 根针","32 hands"),
  title:()=>{const lp=(pos/(2*Math.PI)).toFixed(1);return t(`位置 ${pos}：最快的针已转 ${pos} 弧度（${lp} 圈），最慢的针才转了 ${(pos*theta(31)).toFixed(4)} 弧度`,`At position ${pos}: the fastest hand has turned ${pos} rad (${lp} laps), the slowest only ${(pos*theta(31)).toFixed(4)} rad`)},
  cond:()=>t("真实的 q、k 不是 2 维。head_dim = 64 时，把 64 个数两两配对，得到 32 根针。每根针转速不同：第 i 根每个 token 转 θᵢ 弧度。拖动位置：","Real q and k aren't 2-D. With head_dim = 64, the 64 numbers pair up into 32 hands. Each turns at its own speed: hand i turns θᵢ rad per token. Drag the position:"),
  body:()=>`<div class="row"><input type="range" id="pp" min="0" max="2000" step="1" value="${pos}" style="flex:1"><b>${t("位置","position")} ${pos}</b></div>`+
   lab(t(`① 8 根针（i = 0, 4, …, 28）在位置 ${pos} 的样子。这 8 根里最快的 i = 0 和最慢的 i = 28 标蓝：`,`① Eight hands (i = 0, 4, …, 28) at position ${pos}. Fastest (i = 0) and slowest (i = 28) of these eight in blue:`))+
   `<div class="row">${[0,4,8,12,16,20,24,28].map(i=>clock(pos*theta(i),"i="+i,i===0||i===28)).join("")}</div>`+
   eq`\begin{aligned}
      \theta_0&=10000^0=1\\
      p\theta_0&=${pos}\times1=${pos}\\[4pt]
      \theta_{31}&=10000^{-62/64}\\
                 &\approx${(theta(31)*1e4).toFixed(2)}\times10^{-4}\\
      \frac{2\pi}{\theta_{31}}&\approx${Math.round(2*Math.PI/theta(31))}\ \mathrm{tokens}
    \end{aligned}`+

   mathBox(`<p>${t("每根针占两维，所以第 i 根针的起始维度是 2i。用 10000 作为这组示例的底数，按维度比例均匀改变指数，就能让转速按固定倍数下降。这个底数是设计选择。","Each hand occupies two dimensions, starting at 2i. This example chooses base 10000. Equal changes in the exponent give a constant ratio between speeds.")}</p>
   ${eq`\theta_i=10000^{-\frac{2i}{64}}=10^{-\frac{i}{8}}`}
   ${eq`\begin{aligned}
      p\theta_0&=${pos}\times1=${pos}\\
      p\theta_8&=${pos}\times0.1=${num(pos/10,1)}\\
      p\theta_{16}&=${pos}\times0.01=${num(pos/100,2)}
    \end{aligned}`}
   <p>${t("因为 " + tex`10000=10^4` + "，指数乘以 4 后，" + tex`-2i/64` + " 就变成 " + tex`-i/8` + "。编号每增加 8，指数减 1，转速就除以 10。","Since " + tex`10000=10^4` + ", multiply the exponent by 4 to get " + tex`-i/8` + ". Increasing i by 8 subtracts 1 from the exponent, dividing speed by ten.")}</p>`)+
   lab(t("② 32 根针的转速：横轴 = 第 i 根针，纵轴 = 每个 token 转多少弧度（对数轴）：","② Speeds of all 32 hands: x = hand i, y = radians per token (log axis):"))+
   lineChart([{name:"θᵢ",xs:Array.from({length:32},(_,i)=>i),ys:Array.from({length:32},(_,i)=>theta(i)),focus:true,dots:true}],{logy:true,yticks:[1e-4,1e-3,1e-2,0.1,1],yfmt:v=>v>=0.01?String(v):v.toExponential(0),xticks:[0,8,16,24,31],xlabel:t("第 i 根针","hand i"),ylabel:t("弧度/token（对数轴）","rad/token (log)"),h:220})+
   note(t("快针几个 token 就转一圈，用来分辨近处；慢针转一圈要 4 万多个 token，负责远处的大致位置。第 12 课的长上下文外推（PI、NTK、YaRN），改的就是这些转速。","Fast hands lap in a few tokens and resolve nearby positions; the slowest needs over 40,000 tokens per lap and handles coarse long-range position. Lesson 12's long-context methods (PI, NTK, YaRN) tune exactly these speeds.")+" "+link("../12-long-context/","→ 第 12 课","→ Lesson 12")),
  after:st=>{st.querySelector("#pp").oninput=e=>{pos=+e.target.value;S.render()}}},
 {nav:()=>t("完整 RoPE 验证","Full check"),
  title:()=>t("64 维完整 RoPE：固定 q 和 k，三组位置差都是 3，点积都约为 15.32","Full 64-dim RoPE: with q and k fixed, all three pairs at offset 3 score about 15.32"),
  cond:()=>t("课程脚本把同一对 64 维的 q、k 放在不同位置，用完整的 32 根针旋转后算注意力分数。3.55e−15 是浮点数的舍入误差，可视为 0。","The course script puts the same 64-dim q and k at different positions, rotates them with all 32 hands and computes the score. 3.55e−15 is floating-point rounding, i.e. zero."),
  body:()=>lab(t("① 四组位置的注意力分数。蓝 = 距离 3 的三组，灰 = 距离 6：","① Scores for four position pairs. Blue = the three at distance 3, grey = distance 6:"))+
   bars([[5,2,3,15.320041401022],[105,102,3,15.320041401022],[1005,1002,3,15.320041401022],[8,2,6,20.286283747107]].map(([a,b,d,v],k)=>({label:`(${a}, ${b})`,value:v,text:`${t("距离","dist")} ${d} · ${v.toFixed(9)}`,focus:d===3})),{max:22})+
   lab(t("② 旋转前后 q 的向量长度（L2 范数，第 07 课讲过）：","② Length of q before and after rotation (the L2 norm from lesson 07):"))+
   bars([{label:t("旋转前","before"),value:8.378067795357,text:"8.378067795357"},{label:t("旋转后","after"),value:8.378067795357,text:"8.378067795357",focus:true}],{max:10})+
   mathBox(`<p>${t("先把 64 维缩小到 4 维。下面是旋转后的两支向量。点积就是对应位置相乘，所有乘积相加。","Try four dimensions first. These vectors are already rotated. Multiply matching entries and add.")}</p>
   ${eq`\begin{aligned}
      q'&=(1,2,3,4)\\
      k'&=(2,1,0,2)\\[4pt]
      q'\cdot k'&=(1\times2+2\times1)\\
                &\quad+(3\times0+4\times2)\\
                &=4+8=12
    \end{aligned}`}
   <p>${t("每个括号都是第 04 步算过的二维点积。换回 64 维，只要把 2 个括号变成 32 个。每组用自己的转速 θᵢ，位置只通过 " + tex`(m-n)\theta_i` + " 进入这一组。整体平移时，每组都不变，总和也不变。","Each parenthesis is one 2-D dot product from step 04. With 64 dimensions there are 32 such terms. In each term position enters as " + tex`(m-n)\theta_i` + ". A common shift leaves each term and their sum unchanged.")}</p>`)+
   note(t("旋转只改方向，不改长度：位置信息不会把向量“放大”或“压小”，只体现在夹角里。","Rotation changes direction, not length: position never inflates or shrinks the vector; it lives only in the angles."))}
]});
