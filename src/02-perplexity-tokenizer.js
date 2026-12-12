const ROW={"退":[["款",0.609],["回",0.193],["到",0.142],["货",0.034]],"款":[["。",0.200],["的",0.183],["是",0.183],["】",0.155],["申",0.072]]};
const PPL=[["均匀乱猜","uniform guess",524.0],["unigram（只看字频）","unigram (frequency only)",180.5],["bigram（看前 1 个字）","bigram (previous char)",4.3]];
const TICKET="X200 输送泵承诺送达日过了五天，我要退款。";
const TOK=["X","2","0","0"," 输","送","泵","承诺","送达","日","过了","五","天","，","我要","退款","。"];
let pre="退",p=0.609;
function ppOut(){return `<div class="kv"><div class="focus"><b>${(-Math.log(p)).toFixed(2)}</b><span>${t("惊讶度 −ln p","surprise −ln p")}</span></div><div><b>${(1/p).toFixed(1)}</b><span>${t("若每步都这样，困惑度 = 1/p","if every step were like this, perplexity = 1/p")}</span></div><div><b>${p.toFixed(3)}</b><span>p</span></div></div>`}
const show=s=>s.replace(/ /g,"␣");
const AT=[{"c": ["soft"], "ph": "both", "n": ["模型输出的概率分布", "the output distribution"]}, {"c": ["loss"], "ph": "eval", "n": ["惊讶度 → 困惑度", "surprise → perplexity"]}, {"c": ["loss"], "ph": "eval", "n": ["用困惑度比较模型", "compare models by perplexity"]}, {"c": ["tok"], "ph": "both"}, {"c": ["tok"], "ph": "both", "n": ["切分的副作用", "side effects of tokenization"]}, {"c": ["emb"], "ph": "both", "n": ["编号 → 向量", "number → vector"]}];
const SECS=[[["下一个字的概率分布", "Next-character distribution"], ["换个前缀试试", "Try another prefix"]], [["惊讶度和困惑度", "Surprise and perplexity"], ["两个参照点", "Two reference points"]], [["三个模型的困惑度", "Perplexity of three models"], ["这个数怎么读", "How to read it"]], [["原句", "The sentence"], ["切成的 token", "The tokens"]], [["strawberry", "strawberry"], ["9.11", "9.11"], ["9.9", "9.9"], ["9.11 > 9.9 的真正原因", "The real cause of 9.11 > 9.9"]], [["这张表有多大", "How big the table is"], ["占全部参数多少", "Share of all parameters"], ["输入输出共用一张表", "One table for input and output"]]];
stepper({at:AT,secs:SECS,
 focus:{label:()=>t("前缀：","Prefix: "),items:()=>[{id:"退",label:"退"},{id:"款",label:"款"}],get:()=>pre,set:v=>{pre=v}},
 steps:[
 {nav:()=>t("一张分布","A distribution"),
  title:()=>pre==="退"?t("「退」之后几乎押注「款」（0.61）：分布很尖","After “退” the model bets mostly on “款” (0.61): a sharp distribution"):t("「款」之后很分散，最高也只有 0.20：分布很平","After “款” the bets are spread out, the top is only 0.20: a flat distribution"),
  cond:()=>t("bigram 模型，训练语料 27,441 字，词表 524；只列出概率最高的几项，其余合并为“其他”。","Bigram model, 27,441 training characters, vocabulary 524; top entries shown, the rest grouped as “other”."),
  body:()=>{const r=ROW[pre];const rest=Math.max(0,1-r.reduce((a,b)=>a+b[1],0));
   return bars([...r.map(([c,v],k)=>({label:c,value:v,text:v.toFixed(3),focus:k===0})),{label:t("其他","other"),value:rest,text:rest.toFixed(3)}],{max:1})+
   `<p class="muted">${t("切换上面的前缀：同一个模型，前一个字不同，下一个字的分布完全不同。","Switch the prefix above: same model, different previous character, entirely different distribution.")}</p>`}},
 {nav:()=>t("惊讶度","Surprise"),noFocus:true,
  title:()=>t(`给正确答案 ${p.toFixed(3)} 的概率，惊讶度是 −ln p = ${(-Math.log(p)).toFixed(2)}`,`Giving the right answer probability ${p.toFixed(3)} means a surprise of −ln p = ${(-Math.log(p)).toFixed(2)}`),
  cond:()=>t("拖动滑块改变模型给“正确的下一个字”的概率。困惑度 = e^(平均惊讶度)。","Drag to change the probability the model gives the correct next character. Perplexity = e^(average surprise)."),
  body:()=>`<div class="row"><input type="range" id="pp" min="0.002" max="1" step="0.001" value="${p}" style="flex:1" aria-label="p"></div><div id="ppout">${ppOut()}</div>
   <p class="muted">${t("参照：p = 0.609 是「退→款」的真实概率（困惑度≈1.6）；p = 1/524 ≈ 0.002 是闭眼乱猜（困惑度 = 524）。","Reference: p = 0.609 is the real probability of 退→款 (perplexity ≈ 1.6); p = 1/524 ≈ 0.002 is a blind guess (perplexity = 524).")}</p>`,
  after:st=>{st.querySelector("#pp").oninput=e=>{p=+e.target.value;st.querySelector("#ppout").innerHTML=ppOut();st.querySelector("h3.take").textContent=t(`给正确答案 ${p.toFixed(3)} 的概率，惊讶度是 −ln p = ${(-Math.log(p)).toFixed(2)}`,`Giving the right answer probability ${p.toFixed(3)} means a surprise of −ln p = ${(-Math.log(p)).toFixed(2)}`)}}},
 {nav:()=>t("三个模型同考一张卷","Same exam, three models"),noFocus:true,
  title:()=>t("只看前 1 个字，困惑度就从 524 降到 4.3","Looking at just one previous character drops perplexity from 524 to 4.3"),
  cond:()=>t("考卷：训练时没见过的 3,049 个字（语料后 10%）。困惑度越低越好；横条从 0 开始。","Exam: 3,049 held-out characters (last 10% of the corpus). Lower is better; bars start at 0."),
  body:()=>bars(PPL.map((x,k)=>({label:t(x[0],x[1]),value:x[2],text:x[2].toFixed(1),focus:k===2})),{max:524})+
   `<p class="muted">${t("可以读成：bigram 平均只在约 4 个字之间犹豫；乱猜要在 524 个字之间犹豫。","Read it as: the bigram model is torn between about 4 characters on average; a blind guess, between 524.")}</p>`},
 {nav:()=>t("Tokenizer 切分","Tokenization"),noFocus:true,
  title:()=>t(`这句工单 ${[...TICKET].length} 个字符，模型看到的是 ${TOK.length} 个 token`,`This ${[...TICKET].length}-character ticket reaches the model as ${TOK.length} tokens`),
  cond:()=>t("Qwen2.5 tokenizer，词表 151,643。蓝色 = 一个 token 包含多个字。","Qwen2.5 tokenizer, vocabulary 151,643. Blue = one token holding several characters."),
  body:()=>`<div class="calc">${esc(TICKET)}</div><div class="chips">${TOK.map(x=>`<span class="${[...x.trim()].length>1?"hit":""}">${esc(show(x))}</span>`).join("")}</div>
   <p class="muted">${t("常见词（承诺、送达、退款、我要）被合成一个 token；数字 200 被拆成单个数字；“输”前面的空格也被并进了 token。","Frequent words (承诺, 送达, 退款, 我要) become one token; the number 200 is split into digits; the space before “输” is merged into that token.")}</p>`},
 {nav:()=>t("切分带来的坑","Pitfalls"),noFocus:true,
  title:()=>t("模型看到的是 token，不是字母和数位：strawberry 是 3 块，9.11 是 4 块","The model sees tokens, not letters or digit places: strawberry is 3 pieces, 9.11 is 4"),
  cond:()=>t("同一个 Qwen2.5 tokenizer 的真实切分结果。","Real splits from the same Qwen2.5 tokenizer."),
  body:()=>[["strawberry",["str","aw","berry"],t("问“有几个 r”，模型面对的是 3 块，不是 10 个字母","Asked how many r's, the model faces 3 chunks, not 10 letters")],["9.11",["9",".","1","1"],t("“11”被拆成两个“1”：小数位的大小要靠模型自己拼出来","“11” is split into two “1”s: the model has to work out the decimal value itself")],["9.9",["9",".","9"],t("3 个 token","3 tokens")]].map(([s,ts,note])=>`<div class="row"><code>${s}</code><span class="chips" style="margin:0">${ts.map(x=>`<span class="hot">${esc(x)}</span>`).join("")}</span><span class="muted">${note}</span></div>`).join("")+
   `<p class="muted">${t("token 数量多少不是“9.11 &gt; 9.9”这个错误的原因。研究发现，模型把它当成了版本号、日期或圣经章节（这些语境里 9.11 确实排在 9.9 之后）；换一种提问格式，同一个模型的错误率能从 95% 降到 0%。","Token count is not why models say “9.11 &gt; 9.9”. Research found the model reads it like a version number, a date or a Bible verse (where 9.11 does come after 9.9); with a different prompt format, the same model’s error rate drops from 95% to 0%.")}</p>`},
 {nav:()=>t("Embedding 查表","Embedding lookup"),noFocus:true,
  title:()=>t("一张 151,936 × 1536 的查表，就占 Qwen2.5-1.5B 参数的 15.1%","One 151,936 × 1536 lookup table is 15.1% of Qwen2.5-1.5B's parameters"),
  cond:()=>t("token id 先查 Embedding 表得到向量；输出端 LM Head 与它共用同一张表（权重绑定），只算一次。数据：Qwen2.5-1.5B-Instruct 的 config。","A token id first looks up a vector in the embedding table; the output LM head shares the same table (weight tying), so it is counted once. Data: Qwen2.5-1.5B-Instruct config."),
  body:()=>`<div class="kv"><div><b>151,936</b><span>${t("词表大小（行）","vocabulary (rows)")}</span></div><div><b>1,536</b><span>${t("向量维度（列）","hidden size (columns)")}</span></div><div class="focus"><b>233,373,696</b><span>${t("Embedding 参数","embedding parameters")}</span></div></div>`+
   bars([{label:"Embedding",value:15.1,text:"15.1%",focus:true},{label:"Attention",value:10.0,text:"10.0%"},{label:"FFN",value:74.9,text:"74.9%"},{label:"Norm",value:0.006,text:"0.0%"}],{max:100})+
   `<p class="muted">${t("如果输入、输出各用一张表，就要再多 2.3 亿参数。下一课细看参数都去了哪里。","Without tying, input and output would each need a table: another 233M parameters. The next lesson looks at where all the parameters go.")}</p>`}
 ]});

