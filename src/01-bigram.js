const SAMPLE={
zh:`客户：你好，我的订单还没到，能帮我查一下吗？
客服：您好，请提供一下订单号，我马上为您查询。
客户：订单号是 A1024。
客服：已查到，您的包裹正在配送中，预计明天送达。
客户：好的，谢谢。
客户：你好，我想申请退款。
客服：您好，请问是什么原因需要退款呢？
客户：商品有破损，我想退货退款。
客服：非常抱歉给您带来不便，请上传破损照片，我们会尽快为您处理退款。
客户：照片已经上传了。
客服：收到，退款申请已提交，预计三个工作日内到账。
客户：你好，发票什么时候能开？
客服：您好，订单完成后可以申请发票，我们会在两个工作日内发送到您的邮箱。
客户：好的，麻烦尽快处理。
客服：好的，请您耐心等待，感谢您的理解。
`,
en:`Customer: Hi, my order has not arrived yet. Can you check it for me?
Agent: Hello, please share your order number and I will check it right away.
Customer: The order number is A1024.
Agent: Found it. Your package is out for delivery and should arrive tomorrow.
Customer: Great, thank you.
Customer: Hi, I would like to request a refund.
Agent: Hello, may I ask why you need a refund?
Customer: The item arrived damaged, so I want to return it.
Agent: Sorry for the trouble. Please upload a photo and we will process the refund soon.
Customer: I have uploaded the photo.
Agent: Thanks. The refund request is submitted and should reach you within three business days.
`};const PREF={zh:["退","客","您","订","款","我"],en:["e","r","t","o","a","C"]};
const show=c=>c==="\n"?"↵":c===" "?"␣":c;
let text="",edited=false,arr=[],chars=[],stoi={},counts=[],rowTot=[],focus="",gen="",lastDraw=null;
function build(){arr=[...text];chars=[...new Set(arr)].sort();stoi={};chars.forEach((c,i)=>stoi[c]=i);
 const V=chars.length;counts=Array.from({length:V},()=>new Array(V).fill(0));
 for(let i=0;i+1<arr.length;i++)counts[stoi[arr[i]]][stoi[arr[i+1]]]++;
 rowTot=counts.map(r=>r.reduce((a,b)=>a+b,0));const top=focusChoices();if(!top.includes(focus))focus=top[0]||"";gen=focus;lastDraw=null}
const isW=c=>/[\p{L}\p{N}]/u.test(c);
function topChars(n,w){return chars.map((c,i)=>[c,rowTot[i]]).filter(x=>x[1]>0&&(!w||isW(x[0]))).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0])}
function focusChoices(){const pref=PREF[L()].filter(c=>stoi[c]!==undefined&&rowTot[stoi[c]]);return [...new Set([...pref,...topChars(12,true)])].slice(0,6)}
function rowSorted(c){const i=stoi[c];return counts[i].map((n,j)=>[chars[j],n]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])}
function rowBars(c,mark,lim=10){const tot=rowTot[stoi[c]];return bars(rowSorted(c).slice(0,lim).map(([d,n],k)=>({label:show(d),value:n/tot,text:`${n} / ${tot} = ${(n/tot).toFixed(2)}`,focus:mark?mark===d:k===0})),{max:1})}
function draw(c){const tot=rowTot[stoi[c]];if(!tot)return null;const r=Math.random();let acc=0;for(const [d,n] of rowSorted(c)){acc+=n/tot;if(r<acc)return{r,d}}const rs=rowSorted(c);return{r,d:rs[rs.length-1][0]}}
function genStep(){const g=[...gen];const d=draw(g[g.length-1]);if(!d)return false;gen+=d.d;return true}
text=SAMPLE[L()]||SAMPLE.zh;build();
const fc=()=>show(focus);
const corpusTitle=()=>t(`课本是一整条 ${arr.length} 个字符的长串：标点和换行也算“字”`,`The corpus is one long string of ${arr.length} characters: punctuation and newlines count too`);
const AT=[{"c": ["text"], "ph": "train", "n": ["训练语料", "training corpus"]}, {"c": ["tok"], "ph": "both", "n": ["字 → 编号", "characters → numbers"]}, {"c": ["text", "loss"], "ph": "train", "n": ["错一位配成（输入, 答案）", "shift by one into (input, answer) pairs"]}, {"c": ["block"], "ph": "train", "n": ["bigram 用一张计数表代替整个模型", "bigram: a count table stands in for the whole model"]}, {"c": ["soft"], "ph": "both", "n": ["计数 → 概率", "counts → probabilities"]}, {"c": ["dec"], "ph": "infer", "n": ["按概率抽一个字", "draw one character"]}, {"c": ["dec", "text"], "ph": "infer", "n": ["抽出的字接回输入，循环", "append and repeat"]}];
const SECS=[[["课本（可以自己改）", "The corpus (editable)"], ["数一数有多少个字", "Counting characters"]], [["字 → 编号对照表", "Character → number table"]], [["错开一位配成对", "Pairs shifted by one"]], [["计数表（局部）", "The count table (part)"]], [["「退」之后的概率", "Probabilities after 退"]], [["按概率掷骰子", "Rolling the dice"]], [["一个字一个字地抽", "Drawing one character at a time"], ["当前这一行的概率", "This row's probabilities"]]];
const S=stepper({at:AT,secs:SECS,
 focus:{label:()=>t("看哪个字：","Focus character: "),items:()=>focusChoices().map(c=>({id:c,label:show(c)})),get:()=>focus,set:v=>{focus=v;gen=v;lastDraw=null}},
 steps:[
 {nav:()=>t("课本","Corpus"),noFocus:true,title:corpusTitle,
  cond:()=>t("不按句子切分，换行显示为 ↵。可以换成你自己的文字，后面每一步都会重算。","No sentence splitting; newlines show as ↵. Paste your own text and every later step recomputes."),
  body:()=>`<textarea id="corpus" rows="7" spellcheck="false" aria-label="corpus">${esc(text)}</textarea><div class="row"><button data-act="rs">${t("恢复示例文本","Restore sample")}</button></div><div class="calc">${esc(arr.slice(0,60).map(show).join(""))}…</div>`,
  after:st=>{const ta=st.querySelector("#corpus");ta.oninput=()=>{edited=true;text=ta.value;build();st.querySelector("h3.take").textContent=corpusTitle()};st.querySelector('[data-act="rs"]').onclick=()=>{edited=false;text=SAMPLE[L()];build();S.render()}}},
 {nav:()=>t("编号","Number"),
  title:()=>t(`${chars.length} 种不同的字，编号 0 到 ${chars.length-1}；「${fc()}」是 ${stoi[focus]} 号`,`${chars.length} distinct characters, ids 0 to ${chars.length-1}; “${fc()}” is id ${stoi[focus]}`),
  cond:()=>t("去重、排序、依次编号（前 40 个）。模型内部只认编号。","Deduplicate, sort, number them (first 40 shown). Inside the model only ids exist."),
  body:()=>{const sh=chars.slice(0,40);return `<div class="scroll"><table class="mx"><tr><th>${t("字","char")}</th>${sh.map(c=>`<td class="${c===focus?"hc":""}">${esc(show(c))}</td>`).join("")}</tr><tr><th>id</th>${sh.map((c,i)=>`<td class="${c===focus?"hc":""}">${i}</td>`).join("")}</tr></table></div>`}},
 {nav:()=>t("拉链配对","Zip pairs"),
  title:()=>t(`zip(text, text[1:]) 配出 ${arr.length-1} 对“前一个字 → 后一个字”，其中 ${rowTot[stoi[focus]]} 对以「${fc()}」开头`,`zip(text, text[1:]) makes ${arr.length-1} “previous → next” pairs; ${rowTot[stoi[focus]]} start with “${fc()}”`),
  cond:()=>t("文本和“错开一位”的自己像拉链一样扣在一起（前 14 个字）。","The text zipped with itself shifted by one (first 14 characters)."),
  body:()=>{const a=arr.slice(0,14),b=arr.slice(1,15);return `<div class="scroll"><table class="mx"><tr><th>text</th>${a.map(c=>`<td>${esc(show(c))}</td>`).join("")}</tr><tr><th>text[1:]</th>${b.map(c=>`<td>${esc(show(c))}</td>`).join("")}</tr><tr><th>${t("配对","pair")}</th>${b.map((c,i)=>`<td class="${a[i]===focus?"hc":""}">${esc(show(a[i]))}→${esc(show(c))}</td>`).join("")}</tr></table></div>`}},
 {nav:()=>t("数数","Count"),
  title:()=>{const V=chars.length;let nz=0;counts.forEach(r=>r.forEach(v=>{if(v)nz++}));return t(`${V}×${V} = ${(V*V).toLocaleString()} 个格子里只有 ${nz} 个不是 0：表非常稀疏`,`Only ${nz} of ${(V*V).toLocaleString()} cells (${V}×${V}) are non-zero: the table is very sparse`)},
  cond:()=>t("每一对给“行 = 前一个字、列 = 后一个字”的格子 +1，这就是全部的“训练”。只截取常见字。","Each pair adds 1 to the cell (row = previous, column = next). That is all the training there is. Common characters only."),
  body:()=>{const sub=[...new Set([focus,...topChars(7,true)])].slice(0,7);const cols=[...new Set([...rowSorted(focus).slice(0,4).map(x=>x[0]),...sub])].slice(0,9);
   return tbl(sub.map(r=>cols.map(c=>counts[stoi[r]][stoi[c]])),sub.map(show),cols.map(show),{mode:"seq",max:12,hr:0,dim:true,fmt:v=>String(v)})}},
 {nav:()=>t("变概率","Normalize"),
  title:()=>{const r=rowSorted(focus),tot=rowTot[stoi[focus]];return t(`「${fc()}」之后最可能是「${show(r[0][0])}」：${r[0][1]} / ${tot} = ${(r[0][1]/tot).toFixed(2)}`,`After “${fc()}” the likeliest is “${show(r[0][0])}”: ${r[0][1]} / ${tot} = ${(r[0][1]/tot).toFixed(2)}`)},
  cond:()=>t("这一行每个数除以这一行的总数，加起来等于 1，就是“下一个字”的概率分布。横条从 0 开始。","Divide each count in the row by the row total; the row sums to 1: the next-character distribution. Bars start at 0."),
  body:()=>rowBars(focus)},
 {nav:()=>t("抽一次","Draw once"),
  title:()=>lastDraw&&lastDraw.from===focus?t(`随机数 ${lastDraw.r.toFixed(3)} 落在「${show(lastDraw.d)}」的区间里：抽中它`,`Random number ${lastDraw.r.toFixed(3)} lands in “${show(lastDraw.d)}”'s segment: it is drawn`):t("按概率掷骰子：概率越大的字，占的区间越长","Roll a weighted die: likelier characters own longer segments"),
  cond:()=>t(`在 0 到 1 之间取一个随机数，看它落在「${fc()}」这一行的哪一段。`,`Pick a random number in [0, 1) and see where it falls in the “${fc()}” row.`),
  body:()=>{let h=`<div class="row"><button data-act="roll">${t("掷一次","Roll")}</button></div>`;if(lastDraw&&lastDraw.from===focus){let acc=0;const tot=rowTot[stoi[focus]];h+=`<div class="calc">${rowSorted(focus).slice(0,8).map(([d,n])=>{const lo=acc;acc+=n/tot;const hit=lastDraw.d===d;return `${hit?"→ ":"  "}${esc(show(d))}  [${lo.toFixed(2)}, ${acc.toFixed(2)})`}).join("\n")}</div>`+rowBars(focus,lastDraw.d,8)}else h+=rowBars(focus,null,8);return h},
  after:st=>st.querySelector('[data-act="roll"]').onclick=()=>{const d=draw(focus);if(d)lastDraw={...d,from:focus};S.render()}},
 {nav:()=>t("接龙","Generate"),
  title:()=>t("抽到的字变成新的“前一个字”：模型永远只看高亮的那一个","The drawn character becomes the new “previous”: the model only ever sees the highlighted one"),
  cond:()=>t("连抽几次就会看到：相邻两个字都顺，整句却说不通。","Draw a few times: every adjacent pair is fluent, the sentence is not."),
  body:()=>{const g=[...gen],last=g[g.length-1];return `<div class="row"><button data-act="g1">${t("抽下一个字","Draw next")}</button><button data-act="g30">${t("连抽 30 个","Draw 30")}</button><button data-act="g0">${t("重新开始","Restart")}</button></div><div class="out">${g.map((c,k)=>`<span class="${k===g.length-1?"cur":""}">${esc(c==="\n"?"↵":c)}</span>`).join("")}</div>`+(rowTot[stoi[last]]?`<p class="muted" style="margin-top:10px">${t(`下一步只看「${esc(show(last))}」这一行：`,`The next draw only looks at the “${esc(show(last))}” row:`)}</p>`+rowBars(last,null,6):"")},
  after:st=>{st.querySelector('[data-act="g1"]').onclick=()=>{genStep();S.render()};st.querySelector('[data-act="g30"]').onclick=()=>{let k=0;const tm=setInterval(()=>{if(!genStep()||++k>=30)clearInterval(tm);S.render()},110)};st.querySelector('[data-act="g0"]').onclick=()=>{gen=focus;S.render()}}}
 ]});
window.addEventListener("langchange",()=>{if(!edited){text=SAMPLE[L()];build();S.render()}});
