const GIB=1024**3;
const C={layers:32,kv:8,hd:128,bytes:2,batch:32,seq:8192};
let nT=5,qv="GQA";
const per=(c)=>2*c.layers*c.kv*c.hd*c.bytes;
const VAR=[["MHA",8192,t=>t("每个 Q 头一套 K/V：32 套","one K/V per query head: 32 sets")],["GQA",2048,t=>t("4 个 Q 头一组共用：8 套","groups of 4 query heads share: 8 sets")],["MLA",576,t=>t("存一个 512 维压缩向量 + 64 维位置","store a 512-dim latent + 64 rope dims")],["MQA",256,t=>t("所有 Q 头共用 1 套","all query heads share 1 set")]];
const tot=(e)=>e*32*2*32*8192/GIB;
const S=stepper({steps:[
 {nav:()=>t("为什么要缓存","Why cache"),
  title:()=>t(`生成第 ${nT+1} 个 token 时，它要和前面全部 ${nT} 个 token 的 K、V 打分：存下来就不用重算`,`To generate token ${nT+1}, it must score against the K and V of all ${nT} earlier tokens: store them and skip recomputing`),
  cond:()=>t("因果 mask 保证旧 token 的 K、V 算一次就永远不变（它们看不到后面），所以可以缓存。蓝 = 本步新算，灰 = 从缓存读出。","The causal mask guarantees old tokens' K and V never change (they can't see later tokens), so they can be cached. Blue = computed this step, grey = read from cache."),
  body:()=>`<div class="row"><button data-act="add">${t("生成下一个 token","Generate next token")}</button><button data-act="rst">${t("重来","Reset")}</button></div>
   <div class="scroll"><table class="mx"><tr><th></th>${Array.from({length:nT+1},(_,i)=>`<th>t${i+1}</th>`).join("")}</tr>${["K","V"].map(r=>`<tr><td class="rl">${r}</td>${Array.from({length:nT+1},(_,i)=>`<td style="background:${i===nT?"rgba(var(--pos),.55)":"var(--panel)"}">${i===nT?t("新","new"):t("缓存","cache")}</td>`).join("")}</tr>`).join("")}</table></div>
   <p class="muted">${t(`缓存里已有 ${nT} 个 token 的 K、V；这一步只新算 1 个。`,`The cache holds K, V for ${nT} tokens; this step computes just 1 new one.`)}</p>`,
  after:st=>{st.querySelector('[data-act="add"]').onclick=()=>{nT=Math.min(14,nT+1);S.render()};st.querySelector('[data-act="rst"]').onclick=()=>{nT=5;S.render()}}},
 {nav:()=>t("显存计算器","Calculator"),
  title:()=>{const p=per(C),tot=p*C.batch*C.seq;return t(`每个 token 缓存 ${(p/1024).toFixed(0)} KiB；${C.batch} 条 × ${C.seq.toLocaleString()} token 共 ${(tot/GIB).toFixed(2)} GiB`,`${(p/1024).toFixed(0)} KiB per token; ${C.batch} requests × ${C.seq.toLocaleString()} tokens = ${(tot/GIB).toFixed(2)} GiB`)},
  cond:()=>t("默认值是 Llama-3-8B 的真实 GQA 配置（32 层、8 个 KV 头、head_dim 128、BF16 = 2 字节）。改任意一项实时重算。","Defaults are Llama-3-8B's real GQA config (32 layers, 8 KV heads, head_dim 128, BF16 = 2 bytes). Edit any field to recompute."),
  body:()=>{const f=[["layers",t("层数","layers")],["kv",t("KV 头数","KV heads")],["hd","head_dim"],["bytes",t("每元素字节","bytes/elem")],["batch","batch"],["seq",t("序列长度","seq len")]];const p=per(C);
   return `<div class="kv">${f.map(([k,n])=>`<div><span>${n}</span><input type="number" data-c="${k}" value="${C[k]}" style="width:100%"></div>`).join("")}</div>
   <div class="calc">2 × ${C.layers} × ${C.kv} × ${C.hd} × ${C.bytes} = ${big(p)} ${t("字节/token","bytes/token")} = ${(p/1024).toFixed(1)} KiB
${t("单条请求","one request")} (seq ${C.seq.toLocaleString()}): ${(p*C.seq/GIB).toFixed(2)} GiB
${t("整个 batch","whole batch")} (× ${C.batch}): ${(p*C.seq*C.batch/GIB).toFixed(2)} GiB</div>
   <div class="row"><button data-act="r">${t("恢复 Llama-3-8B","Reset to Llama-3-8B")}</button><button data-act="mha">${t("假设它用 MHA（32 个 KV 头）","Pretend it used MHA (32 KV heads)")}</button></div>`},
  after:st=>{st.querySelectorAll("[data-c]").forEach(e=>e.onchange=()=>{C[e.dataset.c]=Math.max(1,+e.value||1);S.render()});
   st.querySelector('[data-act="r"]').onclick=()=>{Object.assign(C,{layers:32,kv:8,hd:128,bytes:2,batch:32,seq:8192});S.render()};
   st.querySelector('[data-act="mha"]').onclick=()=>{C.kv=32;S.render()}}},
 {nav:()=>"MHA · GQA · MQA",
  title:()=>({MHA:t("MHA：32 个 Q 头各配一套 K/V，最贵的起点","MHA: each of 32 query heads has its own K/V, the expensive starting point"),GQA:t("GQA：每 4 个 Q 头共用一套 K/V，缓存缩到 1/4","GQA: every 4 query heads share one K/V, cache cut to 1/4"),MQA:t("MQA：32 个 Q 头共用 1 套 K/V，缓存缩到 1/32","MQA: all 32 query heads share one K/V, cache cut to 1/32")})[qv],
  cond:()=>t("上排 = 32 个查询头（一个都没少）；下排 = 需要缓存的 K/V 头。蓝色标出第 1 组：这些 Q 头共用 kv1。","Top row = 32 query heads (none removed); bottom row = cached K/V heads. Blue marks group 1: these query heads all share kv1."),
  body:()=>{const g={MHA:32,GQA:8,MQA:1}[qv],per=32/g;const col=(i)=>i===0?"var(--focus)":"var(--grey)";
   return `<div class="row">${["MHA","GQA","MQA"].map(v=>`<button data-v="${v}" class="${v===qv?"sel":""}">${v}</button>`).join("")}</div>
   <p class="muted">Q × 32</p><div class="chips">${Array.from({length:32},(_,i)=>`<span style="border-color:${col(Math.floor(i/per))}">q${i+1}</span>`).join("")}</div>
   <p class="muted">K/V × ${g}</p><div class="chips">${Array.from({length:g},(_,i)=>`<span style="border-color:${col(i)};background:${col(i)};color:#fff">kv${i+1}</span>`).join("")}</div>`},
  after:st=>st.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{qv=b.dataset.v;S.render()})},
 {nav:()=>"MLA",
  title:()=>t("MLA：不存 K/V 本身，只存一个 576 维的压缩向量，用时再还原","MLA: store a 576-dim compressed vector instead of K/V, reconstruct when needed"),
  cond:()=>t("每层每个 token 需要缓存的元素个数（课程脚本的同一骨架：32 层、head_dim 128）。横条从 0 开始。","Elements cached per layer per token (course script's shared skeleton: 32 layers, head_dim 128). Bars start at 0."),
  body:()=>bars(VAR.map(([n,e,d],k)=>({label:n,value:e,text:`${big(e)} · ${d(t)}`,focus:n==="MLA"})),{max:8192})+
   `<p class="muted">${t("MHA：2 × 32 头 × 128 = 8192；GQA：2 × 8 × 128 = 2048；MLA：512 + 64 = 576；MQA：2 × 1 × 128 = 256。MLA 比 MQA 存得多，但保留了每个头不同的 K/V（还原后），效果通常更好。","MHA: 2 × 32 × 128 = 8192; GQA: 2 × 8 × 128 = 2048; MLA: 512 + 64 = 576; MQA: 2 × 1 × 128 = 256. MLA stores more than MQA but keeps per-head K/V after reconstruction, usually with better quality.")}</p>`},
 {nav:()=>t("四种放在一起","All four"),
  title:()=>t("batch 32 × 8K 上下文：MHA 要 128 GiB，超出一张 H100；GQA 32 GiB，MQA 只要 4 GiB","batch 32 × 8K context: MHA needs 128 GiB, more than one H100; GQA 32 GiB; MQA only 4 GiB"),
  cond:()=>t("同一骨架：32 层、head_dim 128、BF16、batch 32、seq 8192。虚线 = H100 的 80 GB ≈ 74.5 GiB（还没算模型权重）。","Shared skeleton: 32 layers, head_dim 128, BF16, batch 32, seq 8192. Dashed = H100's 80 GB ≈ 74.5 GiB (model weights not yet counted)."),
  body:()=>bars(VAR.map(([n,e])=>({label:n,value:tot(e),text:`${tot(e).toFixed(2)} GiB · 1/${(8192/e).toFixed(1)}`,warn:tot(e)>74.5,focus:n==="GQA"})),{max:130,ref:{value:74.5,label:"H100 80 GB ≈ 74.5 GiB"}})},
 {nav:()=>t("并发账","Concurrency"),
  title:()=>{const free=(80e9-8.03e9*2)/GIB,g=Math.floor(free/(per({...C,kv:8,layers:32,hd:128,bytes:2})*C.seq/GIB)),m=Math.floor(free/(2*32*32*128*2*C.seq/GIB));return t(`一张 H100 跑 Llama-3-8B、每条 ${C.seq.toLocaleString()} token：GQA 能同时服务 ${g} 条，换成 MHA 只剩 ${m} 条`,`One H100 running Llama-3-8B at ${C.seq.toLocaleString()} tokens each: GQA serves ${g} requests at once, MHA only ${m}`)},
  cond:()=>t("估算：80 GB 减去 BF16 权重（8.03B × 2 字节 ≈ 16 GB），剩余全给 KV Cache；忽略激活值等其他开销。拖动改变每条请求的长度。","Estimate: 80 GB minus BF16 weights (8.03B × 2 bytes ≈ 16 GB), the rest all for KV cache; activations and other overhead ignored. Drag to change request length."),
  body:()=>{const free=(80e9-8.03e9*2)/GIB;const L=[1024,2048,4096,8192,16384,32768,65536,131072];const g=L.map(s=>free/(2*32*8*128*2*s/GIB)),m=L.map(s=>free/(2*32*32*128*2*s/GIB));
   return `<div class="row"><input type="range" id="sq" min="0" max="${L.length-1}" step="1" value="${Math.max(0,L.indexOf(C.seq))}" style="flex:1"><b>${C.seq.toLocaleString()} tokens</b></div>`+
   lineChart([{name:"GQA",xs:L,ys:g,focus:true,dots:true},{name:"MHA",xs:L,ys:m,warn:true,dots:true}],{logx:true,logy:true,xticks:[1024,8192,131072],xfmt:v=>v>=1024?(v/1024)+"K":v,yfmt:v=>v>=1?Math.round(v):v.toFixed(2),yticks:[1,10,100],xrefs:[{x:C.seq,label:C.seq>=1024?(C.seq/1024)+"K":String(C.seq)}],xlabel:t("每条请求的 token 数（对数轴）","tokens per request (log)"),ylabel:t("可同时服务的请求数","concurrent requests"),h:260})},
  after:st=>{const L=[1024,2048,4096,8192,16384,32768,65536,131072];st.querySelector("#sq").oninput=e=>{C.seq=L[+e.target.value];S.render()}}}
]});
