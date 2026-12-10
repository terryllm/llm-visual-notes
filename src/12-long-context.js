const LEN=[16,32,48,64,96,128,192,256,384,512,768,1024,1536,2048];
const P={none:[1.505,1.232,1.326,1.248,1.239,1.282,1.297,1.403,1.608,1.893,2.405,2.930,3.813,4.518],pi:[1.505,1.232,1.326,1.248,1.480,1.803,2.582,3.438,4.844,6.252,8.049,9.971,12.508,14.325],ntk:[1.505,1.232,1.326,1.248,1.237,1.281,1.287,1.376,1.509,1.694,2.175,2.581,3.407,3.962]};
const FT={pi:[1.637,1.274,1.333,1.282,1.228,1.243,1.219,1.229,1.213,1.212,1.217,1.255,1.394,1.572],direct:[1.555,1.260,1.341,1.259,1.248,1.258,1.237,1.237,1.225,1.224,1.224,1.229,1.247,1.266]};
const FC={step:[0,25,50,75,100,125,150,175,200,225,250,275,300],pi:[6.287,1.600,1.369,1.284,1.254,1.233,1.223,1.223,1.216,1.214,1.214,1.216,1.213],none:[1.876,1.252,1.242,1.229,1.230,1.225,1.222,1.223,1.222,1.231,1.228,1.229,1.223]};
const BAND=[["0–64",0.227,0.955,0.235],["64–128",0.220,2.038,0.270],["128–256",0.457,2.339,0.459],["256–512",0.909,2.368,0.742],["512–1024",1.525,2.457,1.348]];
const D=48,TR=64;let pos=512;
const th=(i,base=10000)=>Math.pow(base,-2*i/D);
const S=stepper({steps:[
 {nav:()=>t("超长即崩","Collapse"),
  title:()=>t("训练长度 64，喂到 2048：PPL 从 1.25 爬到 4.52，而且不报任何错","Trained at 64, fed 2048: PPL climbs from 1.25 to 4.52, with no error at all"),
  cond:()=>t("RoPE 版 MiniGPT，不做任何处理直接外推。每个长度在验证集抽 24 个窗口。虚线 = 训练长度。","RoPE MiniGPT extrapolated with no fix. 24 validation windows per length. Dashed = training length."),
  body:()=>lineChart([{name:t("直接外推","no fix"),xs:LEN,ys:P.none,focus:true,dots:true}],{logx:true,ymin:1,ymax:5,xticks:[16,64,256,1024,2048],yticks:[1,2,3,4,5],xrefs:[{x:64,label:t("训练长度 64","train len 64")}],xlabel:t("评测长度（对数轴）","eval length (log)"),ylabel:"PPL",h:250})},
 {nav:()=>t("逐位置 loss","Per position"),
  title:()=>t("越往后越糊涂：训练范围内 loss 0.23，512–1024 位置段升到 1.53","The further, the worse: loss 0.23 within training range, 1.53 at positions 512–1024"),
  cond:()=>t("一个 1024 长的窗口里，按位置分段的平均 loss（直接外推）。","Mean loss by position band in a 1,024-long window (no fix)."),
  body:()=>bars(BAND.map((b,k)=>({label:b[0],value:b[1],text:b[1].toFixed(3),focus:k===0,warn:k>=3})),{max:1.6})},
 {nav:()=>t("病根：慢针","Root cause"),
  title:()=>{const n=Array.from({length:D/2},(_,i)=>i).filter(i=>(TR-1)*th(i)<2*Math.PI&&pos*th(i)>(TR-1)*th(i)).length;return t(`位置 ${pos}：${n} 根慢针转到了训练时从没见过的角度`,`At position ${pos}: ${n} slow hands reach angles never seen in training`)},
  cond:()=>t("head_dim 48 → 24 根针。训练只见过位置 0–63：快针早已转满一圈（什么角度都见过），慢针只见过一小段弧。蓝 = 训练见过的范围，橙 = 当前位置的角度。","head_dim 48 → 24 hands. Training saw positions 0–63: fast hands lapped fully (seen every angle), slow hands only a short arc. Blue = seen range, orange = current angle."),
  body:()=>{const arc=(i)=>{const a=Math.min((TR-1)*th(i),2*Math.PI),cur=pos*th(i)%(2*Math.PI),r=26,cx=32,cy=32;const p=(ang)=>[cx+r*Math.cos(-ang),cy+r*Math.sin(-ang)];const [x1,y1]=p(0),[x2,y2]=p(a);const big=a>Math.PI?1:0;const [hx,hy]=p(cur);const seen=(TR-1)*th(i)>=2*Math.PI||cur<=a;
    return `<svg viewBox="0 0 64 82" width="78"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)" stroke-width="2"/>${a>=2*Math.PI-1e-6?`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--focus)" stroke-width="4" opacity=".5"/>`:`<path d="M${x1},${y1} A${r},${r} 0 ${big} 0 ${x2.toFixed(1)},${y2.toFixed(1)}" fill="none" stroke="var(--focus)" stroke-width="4" opacity=".5"/>`}<line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="${seen?"var(--grey)":"var(--hot)"}" stroke-width="3" stroke-linecap="round"/><text class="tick" x="${cx}" y="78" text-anchor="middle">i=${i}</text></svg>`};
   return `<div class="row"><input type="range" id="ps" min="0" max="2048" step="1" value="${pos}" style="flex:1"><b>${t("位置","position")} ${pos}</b></div><div class="row">${[0,4,8,12,14,16,18,20,22,23].map(arc).join("")}</div>`},
  after:st=>{st.querySelector("#ps").oninput=e=>{pos=+e.target.value;S.render()}}},
 {nav:()=>t("三副药方","Three fixes"),
  title:()=>t("PI 把所有针一起放慢 s 倍；NTK 快针几乎不动，只放慢慢针","PI slows every hand by s; NTK leaves fast hands almost untouched and slows the slow ones"),
  cond:()=>t("以 s = 8（想把 64 撑到 512）为例：纵轴 = 新转速 / 原转速。PI：位置 ÷ s；NTK：底数 × s^(d/(d−2))。YaRN 分组处理（快针不动、慢针按 PI、中间平滑过渡）并加温度修正。","With s = 8 (stretching 64 to 512): y = new speed / old speed. PI: position ÷ s; NTK: base × s^(d/(d−2)). YaRN handles groups (fast untouched, slow like PI, smooth in between) and adds a temperature fix."),
  body:()=>{const s=8,I=Array.from({length:D/2},(_,i)=>i),nb=10000*Math.pow(s,D/(D-2));return lineChart([{name:"PI",xs:I,ys:I.map(()=>1/s),warn:true},{name:"NTK",xs:I,ys:I.map(i=>th(i,nb)/th(i)),focus:true,dots:true}],{ymin:0,ymax:1.05,yticks:[0.125,0.25,0.5,0.75,1],xticks:[0,6,12,18,23],xlabel:t("第 i 根针（左快右慢）","hand i (fast → slow)"),ylabel:t("转速比例","speed ratio"),h:240})}},
 {nav:()=>t("不微调的效果","No fine-tune"),
  title:()=>t("不微调：NTK 在 2048 处 PPL 3.96，略好于直接外推的 4.52；PI 反而更差（14.33）","Without fine-tuning: NTK reaches 3.96 PPL at 2048, a bit better than 4.52; PI is far worse (14.33)"),
  cond:()=>t("同一个模型，三种转速设置，长度越过 64 后 s 随长度增大。PI 从来不承诺“零微调可用”。","Same model, three speed settings; beyond 64, s grows with length. PI never promised to work without fine-tuning."),
  body:()=>lineChart([{name:"PI",xs:LEN,ys:P.pi,warn:true,dots:true},{name:t("直接外推","no fix"),xs:LEN,ys:P.none,dots:true},{name:"NTK",xs:LEN,ys:P.ntk,focus:true,dots:true}],{logx:true,ymin:1,ymax:15,xticks:[16,64,256,1024,2048],yticks:[1,5,10,15],xrefs:[{x:64,label:"64"}],xlabel:t("评测长度（对数轴）","eval length (log)"),ylabel:"PPL",h:260})},
 {nav:()=>t("PI + 短微调","PI + fine-tune"),
  title:()=>t("PI 只要 25 步微调，PPL@512 就从 6.29 降到 1.60；300 步后 1.21","With PI, 25 fine-tuning steps cut PPL@512 from 6.29 to 1.60; 1.21 after 300"),
  cond:()=>t("在长度 512 上微调 300 步（PI s = 8），对照组为不插值直接微调。","Fine-tuned at length 512 for 300 steps (PI s = 8); control: fine-tune without interpolation."),
  body:()=>lineChart([{name:t("直接微调","plain FT"),xs:FC.step,ys:FC.none,dots:true},{name:"PI + FT",xs:FC.step,ys:FC.pi,focus:true,dots:true}],{logy:true,ymin:1.1,ymax:7,yticks:[1.2,1.5,2,4,6],xticks:[0,100,200,300],xlabel:t("微调步数","fine-tune step"),ylabel:"PPL@512",h:220})+
   `<p class="muted">${t("微调后再测全长度：两组在 1024 以内都稳定在约 1.2；到 2048 时 PI 组 1.57、直接微调组 1.27。这个小模型上直接微调更好，大模型上的结论请以一手论文数据为准。","Full-length eval after fine-tuning: both stay near 1.2 up to 1024; at 2048, PI 1.57 vs plain FT 1.27. Here plain fine-tuning wins; for large models rely on first-hand papers.")}</p>`},
 {nav:()=>t("工程药方","Engineering fixes"),
  title:()=>t("StreamingLLM 留住开头的“下水道”token；Flash / Ring Attention 不是少算，而是少搬","StreamingLLM keeps the first ‘sink’ tokens; Flash / Ring Attention don't compute less, they move less"),
  cond:()=>t("这两类方法不改转速，而是改“看哪些 token”和“怎么搬数据”。格子：滑动窗口 4 + 保留第 1 个 token。","These don't change speeds; they change which tokens are visible and how data moves. Grid: sliding window of 4 + keep the first token."),
  body:()=>{const N=9;return `<div class="kv"><div><b style="font-size:16px">StreamingLLM</b><span>${t("大模型常把大量注意力“倒”给第 1 个 token（attention sink）。只保留最近窗口会丢掉它而崩溃，所以窗口外也要留住开头几个。本课的小模型没长出明显 sink（第 0 层位置 0 仅为均匀基线的 1.7 倍）。","Large models often dump much attention on the first token (attention sink). A pure recent-window drops it and breaks, so keep the first few. This small model grew no strong sink (only 1.7× the uniform baseline at layer 0).")}</span><table class="mx" style="margin-top:8px">${Array.from({length:N},(_,i)=>`<tr>${Array.from({length:N},(_,j)=>`<td style="width:18px;height:16px;${j<=i&&(j===0||i-j<4)?(j===0?"background:var(--hot)":"background:rgba(var(--pos),.55)"):""}"></td>`).join("")}</tr>`).join("")}</table></div><div><b style="font-size:16px">Flash / Ring Attention</b><span>${t("Flash：把 Q/K/V 切块在片上 SRAM 里算完，不把 T×T 的分数表写回显存，省的是搬运。Ring：把长序列切给多张卡，K/V 像接力棒一样在卡之间传。","Flash: compute Q/K/V in tiles inside on-chip SRAM and never write the T×T score table to HBM; it saves data movement. Ring: split a long sequence across GPUs and pass K/V around like a relay baton.")}</span></div></div>`}}
]});
