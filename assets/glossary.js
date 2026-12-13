/* Term cards + "Ask Claude".
   - Terms from GL below are underlined (first occurrence per step) in titles, conditions, captions and cards.
   - Tap/hover a term: a card with a one-line definition and a link to the lesson step that covers it.
   - When the notes run inside Claude (claude.ai artifact), the card has "Ask Claude": it sends the term together
     with the current lesson and step, so the answer is about this step. Selecting any text shows the same button.
   Needs common.js (t, L) loaded first. Lessons dispatch "lv:render" on the stage after each render. */
(function () {
  const BASE = (document.querySelector('meta[name="lv-base"]') || {}).content || "../";
  // [id, zh aliases, en aliases, zh definition, en definition, "NN-slug#step"]
  const GL = [
    ["token", ["token"], ["token", "tokens"], "模型处理文字的最小单位：可能是一个字、一个词或词的一部分。模型看到的是 token 的编号，看不到里面的字母。", "The smallest unit the model handles: a character, a word or part of a word. The model sees the token's number, not its letters.", "02-perplexity-tokenizer#4"],
    ["tokenizer", ["Tokenizer", "分词器"], ["tokenizer"], "把一句话切成 token、再换成编号的工具。不同模型切法不同。", "The tool that cuts text into tokens and turns them into numbers. Each model cuts differently.", "02-perplexity-tokenizer#4"],
    ["vocab", ["词表"], ["vocabulary", "vocab"], "模型认识的全部 token 的清单，每个 token 一个编号。Qwen2.5 有 151,936 个，MiniGPT 只有 491 个字。", "The list of every token the model knows, one number each. Qwen2.5 has 151,936; MiniGPT just 491 characters.", "02-perplexity-tokenizer#6"],
    ["embedding", ["Embedding", "embedding", "嵌入"], ["embedding", "Embedding"], "一张大表，每个 token 一行数字（向量）。用 token 的编号去查这一行，就得到它的向量。像一本字典：编号 → 一串描述它的数字。", "A big table with one row of numbers (a vector) per token. Look up the row by the token's number to get its vector. Like a dictionary: number → numbers describing it.", "02-perplexity-tokenizer#6"],
    ["logits", ["logits", "logit"], ["logits", "logit"], "模型给每个候选 token 打的原始分数，可正可负，还不是概率。过一遍 softmax 才变成概率。", "The raw score the model gives each candidate token; can be negative; not yet a probability. softmax turns them into probabilities.", "07-minigpt#4"],
    ["softmax", ["softmax"], ["softmax"], "把一组分数变成概率：每个分数取 e 的次方，再除以总和。结果全是正数、加起来等于 1；分数差一点，概率就差好几倍。", "Turns scores into probabilities: e to the power of each score, divided by the total. All positive, summing to 1; a small score gap becomes a big probability ratio.", "04-self-attention#6"],
    ["loss", ["交叉熵", "loss"], ["cross-entropy", "loss"], "衡量预测有多差：−ln(模型给正确答案的概率)。全猜对是 0，越大越差。训练就是想办法让它变小。", "How wrong a prediction is: −ln(probability given to the right answer). 0 when certain and right; bigger is worse. Training makes it smaller.", "07-minigpt#5"],
    ["ppl", ["困惑度", "PPL"], ["perplexity", "PPL"], "e^loss。可以读成“模型平均在几个候选之间犹豫”：1 是毫不犹豫，越大越糊涂。", "e^loss. Read it as how many candidates the model is torn between on average: 1 is certain; bigger is more confused.", "02-perplexity-tokenizer#2"],
    ["bigram", ["bigram"], ["bigram"], "只看前一个字来猜下一个字的模型：数一数每对相邻的字一起出现了多少次。", "A model that guesses the next character from the previous one only, by counting adjacent pairs.", "01-bigram#4"],
    ["transformer", ["Transformer"], ["Transformer"], "现代大模型的骨架：Embedding 查表 → 叠很多层 Block（注意力 + FFN）→ LM Head 打分。", "The skeleton of modern LLMs: embedding lookup → many stacked blocks (attention + FFN) → LM head scores.", "03-transformer-overview#1"],
    ["block", ["Block"], ["block", "Block"], "Transformer 的一层：Norm → Attention → 残差相加 → Norm → FFN → 残差相加。进出形状一样，所以能一层层叠上去。", "One Transformer layer: Norm → attention → add residual → Norm → FFN → add residual. Same shape in and out, so blocks stack.", "03-transformer-overview#2"],
    ["residual", ["残差"], ["residual"], "把一个模块的输出“加”回它的输入上（x + f(x)），而不是替换掉。像主路旁的匝道：原来的信息一路直通。", "Add a module's output back onto its input (x + f(x)) instead of replacing it. Like a ramp beside a main road: the original signal runs straight through.", "03-transformer-overview#2"],
    ["norm", ["LayerNorm", "Norm", "归一化"], ["LayerNorm", "Norm", "normalization"], "给每个 token 的一串数字“调音量”：缩放到稳定的范围，再送进下一个模块。", "Sets the volume of each token's numbers: rescales them to a stable range before the next module.", "03-transformer-overview#2"],
    ["rmsnorm", ["RMSNorm"], ["RMSNorm"], "只除以均方根、不减均值的 Norm。Llama、Qwen 都用它，参数少一半。", "A Norm that only divides by the root mean square, without subtracting the mean. Used by Llama and Qwen; half the parameters.", "10-llama3#2"],
    ["attention", ["Self-Attention", "自注意力", "注意力", "Attention"], ["self-attention", "attention", "Attention"], "让每个 token 去看其他 token，按相关程度收集它们的信息。Block 里只有它让 token 之间互相交流。", "Lets each token look at the others and gather their information by relevance. The only part of a block where tokens talk to each other.", "04-self-attention#1"],
    ["qkv", ["Q、K、V", "q、k、v", "Q/K/V", "QKV"], ["Q, K, V", "q, k, v", "Q/K/V", "QKV"], "每个 token 分出的三个向量：q = 我想找什么，k = 我有什么标签，v = 被选中后交出的内容。由 x 分别乘 W_Q、W_K、W_V 得到。", "Three vectors per token: q = what I'm looking for, k = my label, v = what I hand over when chosen. x times W_Q, W_K, W_V.", "04-self-attention#2"],
    ["dot", ["点积"], ["dot product"], "两串数逐个相乘再相加。两个向量方向越一致，点积越大。注意力用它给 q 和 k 打分。", "Multiply two lists element by element and add. The more two vectors point the same way, the bigger it is. Attention uses it to score q against k.", "04-self-attention#4"],
    ["sqrtd", ["÷√d", "÷√8", "√d"], ["÷√d", "÷√8", "√d"], "打分之后除以 √d（d = q、k 的维数）。点积的典型大小约等于 √d，除掉后分数回到 1 左右，softmax 就不会一边倒。", "Divide scores by √d (d = q, k dims). Dot products are typically about √d in size; dividing brings them back near 1 so softmax doesn't go all-in.", "05-mask-multihead#1"],
    ["std", ["标准差"], ["standard deviation"], "一组数离平均值有多远的典型大小：各数减平均值、平方、求平均，再开根号。", "The typical distance of numbers from their mean: subtract the mean, square, average, take the square root.", "05-mask-multihead#1"],
    ["causal", ["Causal Mask", "Causal mask", "causal mask", "因果遮罩"], ["causal mask"], "规定每个 token 只能看自己和前面的 token：把“看后面”的分数改成 −∞，softmax 之后权重就是 0。", "Each token may see only itself and earlier tokens: scores for later ones become −∞, so their weight after softmax is 0.", "05-mask-multihead#3"],
    ["head", ["注意力头"], ["attention head"], "一整套注意力计算：q·k 打分 → ÷√d → mask → softmax → 加权求和 v。一个头给每个词一行权重，也就是一种“看法”。", "One full attention pass: q·k scores → ÷√d → mask → softmax → weighted sum of v. One head gives each token one row of weights, i.e. one way of looking.", "05-mask-multihead#5"],
    ["multihead", ["多头注意力", "多头"], ["multi-head"], "同时做几套注意力：每个头用自己的投影矩阵，从完整向量里压出一小段 q、k、v（如 128 维），各做一遍，最后拼回来。训练后不同的头往往关注不同的东西。", "Several attention passes at once: each head uses its own projections to compress the full vector into a small q, k, v (e.g. 128 dims), runs attention, and the results are joined. After training, heads often attend to different things.", "05-mask-multihead#5"],
    ["ffn", ["FFN", "前馈网络"], ["FFN", "feed-forward"], "Block 里的车间 2：每个 token 各自过一个“先放大、再压回”的小网络。参数最多的部分（约 3/4）。", "Workshop 2 of a block: each token goes through its own expand-then-shrink network. Holds most parameters (about 3/4).", "03-transformer-overview#2"],
    ["swiglu", ["SwiGLU"], ["SwiGLU"], "带“门”的 FFN：一条支路经过 SiLU 当阀门，乘上另一条内容支路，再压回。共 3 个矩阵。", "A gated FFN: one branch through SiLU acts as a valve on a content branch, then shrinks back. Three matrices.", "10-llama3#3"],
    ["activation", ["激活函数", "GELU", "SiLU", "ReLU"], ["activation", "GELU", "SiLU", "ReLU"], "放在 FFN 中间的弯曲函数，让网络能表达直线表达不了的关系。GELU、SiLU 是平滑版的 ReLU。", "A bent function inside the FFN that lets the network express non-linear relations. GELU and SiLU are smooth versions of ReLU.", "10-llama3#3"],
    ["params", ["参数量", "参数"], ["parameters"], "模型里靠训练学出来的数字（各个矩阵和表里的数）。“1.5B”就是约 15 亿个。", "The numbers the model learns in training (all matrix and table entries). “1.5B” means about 1.5 billion.", "03-transformer-overview#3"],
    ["lmhead", ["LM Head"], ["LM head", "LM Head"], "最后一步：把每个位置的向量，变成词表里每个 token 的分数（logits）。Qwen 和 Embedding 共用同一张表。", "The last step: turns each position's vector into a score (logit) for every token in the vocabulary. Qwen shares this table with the embedding.", "03-transformer-overview#1"],
    ["mha", ["MHA"], ["MHA"], "原版多头注意力：每个 Q 头都有自己的一套 K、V。KV Cache 最大。", "Original multi-head attention: every query head has its own K, V. The largest KV cache.", "06-attention-variants#3"],
    ["gqa", ["GQA"], ["GQA"], "分组查询注意力：几个 Q 头共用一套 K、V，KV Cache 跟着变小。Llama 3、Qwen 都用它。", "Grouped-query attention: several query heads share one K, V, shrinking the KV cache. Used by Llama 3 and Qwen.", "06-attention-variants#3"],
    ["mqa", ["MQA"], ["MQA"], "所有 Q 头共用 1 套 K、V：最省显存，但效果会下降。", "All query heads share one K, V: the least memory, at some cost in quality.", "06-attention-variants#3"],
    ["mla", ["MLA"], ["MLA"], "DeepSeek 的做法：把 K、V 压缩成一个小向量存起来，用的时候再展开成每个头的 K、V。", "DeepSeek's approach: store K, V compressed into a small vector and unpack per-head K, V when needed.", "06-attention-variants#4"],
    ["kvcache", ["KV Cache", "KV 缓存", "KV cache"], ["KV cache", "KV Cache"], "推理时把前面 token 算好的 K、V 存起来，生成新 token 时直接读，不用重算。省计算，占显存。", "At inference, keep the K, V already computed for earlier tokens and reuse them for each new token. Saves compute, costs memory.", "09-kv-cache#1"],
    ["prefill", ["Prefill", "预填充"], ["prefill", "Prefill"], "推理的第一阶段：把整段 prompt 一次读完、建好 KV Cache，然后才吐出第 1 个字。", "Phase one of inference: read the whole prompt at once and build the KV cache before the first token comes out.", "09-kv-cache#5"],
    ["decodephase", ["Decode"], ["decode phase"], "推理的第二阶段：每步只处理 1 个新 token，一个字一个字地往外生成。", "Phase two of inference: one new token per step, generating text token by token.", "09-kv-cache#5"],
    ["ttft", ["TTFT", "首字延迟"], ["TTFT", "time to first token"], "从发出请求到看到第 1 个字的时间，主要花在 Prefill 上。", "Time from sending a request to seeing the first token; mostly prefill.", "09-kv-cache#5"],
    ["pe", ["位置编码"], ["positional encoding"], "告诉模型每个 token 在第几个位置的信息。注意力本身分不清词序，必须另外加。", "Information telling the model where each token sits. Attention alone can't see word order.", "08-positional-encoding#1"],
    ["rope", ["RoPE", "旋转位置编码"], ["RoPE", "rotary position embedding"], "把位置变成旋转角度：位置 m 的 q、k 转 m × θ。两个 token 的分数只取决于它们相隔多远。", "Turns position into a rotation angle: q, k at position m turn by m × θ. A pair's score depends only on how far apart they are.", "08-positional-encoding#4"],
    ["extrap", ["外推"], ["extrapolation"], "推理时喂给模型的文本，比训练时见过的更长。", "Feeding the model longer text at inference than it saw in training.", "12-long-context#1"],
    ["pi", ["位置插值", "PI"], ["position interpolation", "PI"], "把位置压缩 s 倍（所有表针一起变慢），让长文本也落在训练见过的角度里。要配合微调用。", "Squeeze positions by s (every hand slower) so long text stays within angles seen in training. Meant to be used with fine-tuning.", "12-long-context#4"],
    ["ntk", ["NTK"], ["NTK"], "调大 RoPE 的底数：快针几乎不变，慢针变慢。不微调时比 PI 好。", "Raise RoPE's base: fast hands barely change, slow ones slow down. Better than PI without fine-tuning.", "12-long-context#4"],
    ["yarn", ["YaRN"], ["YaRN"], "分组改转速：快针不动、慢针按 PI、中间平滑过渡，再加温度修正。Qwen2.5、DeepSeek-V3 用它扩上下文。", "Changes speeds by group: fast hands untouched, slow ones like PI, smooth in between, plus a temperature fix. Used by Qwen2.5 and DeepSeek-V3.", "12-long-context#4"],
    ["finetune", ["微调"], ["fine-tuning", "fine-tune"], "在已经训练好的模型上，用新数据再训练一小会儿。", "Training an already-trained model a little more on new data.", "12-long-context#6"],
    ["temperature", ["温度"], ["temperature"], "softmax 之前把分数除以 T：T 小，分布尖（更确定）；T 大，分布平（更随机）。顺序不变。", "Divide scores by T before softmax: small T sharpens (more certain), large T flattens (more random). Order unchanged.", "11-decoding#2"],
    ["topk", ["top-k"], ["top-k"], "抽签前只留概率最高的 k 个候选，其余全部砍掉。", "Before drawing, keep only the k most likely candidates.", "11-decoding#3"],
    ["topp", ["top-p"], ["top-p"], "从概率最高的开始累加，加够 p 就停，只在这些候选里抽。分布尖时留得少，平时留得多。", "Add probabilities from the top until they reach p and draw only among those. Few when sharp, many when flat.", "11-decoding#3"],
    ["greedy", ["greedy", "贪心"], ["greedy"], "每一步都直接选概率最高的那个，不抽签。", "Always take the most likely candidate, no drawing.", "11-decoding#6"],
    ["beam", ["Beam search", "beam search", "束搜索"], ["beam search"], "每步保留几条最好的候选路径，看完整条路的总概率再决定。", "Keep a few best partial paths each step and decide on the whole path's probability.", "11-decoding#6"],
    ["reppen", ["重复惩罚"], ["repetition penalty"], "已经生成过的字，下次打分时打折，让它更难再被选中，防止复读。", "Characters already generated get their score discounted next time, so the model stops looping.", "11-decoding#5"],
    ["decoding", ["解码策略", "解码"], ["decoding"], "把模型给的分数变成最终选中的那个字的整套规则：温度、截断、抽签或取最大。", "The rules that turn the model's scores into the chosen token: temperature, truncation, drawing or taking the max.", "11-decoding#1"],
    ["moe", ["MoE", "混合专家"], ["MoE", "mixture of experts"], "把 FFN 换成好几个并排的 FFN（专家），每个 token 只送去其中 1～2 个。参数多、算得少。", "Replace the FFN with several parallel FFNs (experts); each token goes to only 1–2. Many parameters, little compute.", "13-moe#1"],
    ["expert", ["专家"], ["expert", "experts"], "MoE 里的一个 FFN。", "One FFN inside an MoE layer.", "13-moe#1"],
    ["router", ["路由器"], ["router"], "MoE 里给专家打分的小线性层，决定每个 token 去哪几个专家。", "The small linear layer in MoE that scores experts and picks where each token goes.", "13-moe#2"],
    ["balance", ["负载均衡"], ["load balancing", "balancing loss"], "额外加一项 loss，专家分工越不均就越大，逼路由器把 token 摊开。", "An extra loss that grows with uneven expert load, pushing the router to spread tokens.", "13-moe#5"],
    ["overfit", ["过拟合"], ["overfitting"], "训练集越练越好，没见过的数据却不再变好：模型在背答案。", "Better and better on the training set but no better on unseen data: memorizing.", "07-minigpt#5"],
    ["l2", ["L2 范数", "向量长度"], ["L2 norm", "vector length"], "一串数各自平方、相加、再开根号，就是这个向量的长度。", "Square each number, add them up, take the square root: the vector's length.", "07-minigpt#3"],
    ["batch", ["batch"], ["batch"], "一次同时处理的样本（或请求）条数。", "How many samples (or requests) are processed at once.", "06-attention-variants#2"],
    ["bf16", ["BF16", "FP32"], ["BF16", "FP32"], "数字的存储格式：BF16 每个数 2 字节，FP32 每个数 4 字节。", "Number formats: BF16 takes 2 bytes per number, FP32 takes 4.", "06-attention-variants#2"],
    ["headdim", ["head_dim"], ["head_dim"], "每个注意力头里 q、k、v 向量的维数，例如 128。", "The size of q, k, v vectors inside one attention head, e.g. 128.", "06-attention-variants#2"],
    ["decoderonly", ["Decoder-only"], ["decoder-only", "Decoder-only"], "只让每个 token 看左边（前面）的 Transformer。GPT、Llama、Qwen 都是这一类，什么任务都写成“续写”。", "A Transformer where each token sees only what comes before. GPT, Llama and Qwen are this kind; every task becomes continuation.", "03-transformer-overview#6"]
  ];
  const BY = {}; GL.forEach((g) => (BY[g[0]] = g));
  const lang = () => (typeof L === "function" ? L() : (document.documentElement.dataset.lang || "zh"));
  const tt = (z, e) => (lang() === "en" ? e : z);
  const escH = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const RX = {};
  function regex(lg) {
    if (RX[lg]) return RX[lg];
    const pairs = [];
    GL.forEach((g) => (lg === "en" ? g[2] : g[1]).forEach((a) => pairs.push([a, g[0]])));
    pairs.sort((a, b) => b[0].length - a[0].length);
    const map = {}; pairs.forEach(([a, id]) => (map[a] = id));
    const src = pairs.map(([a]) => { const e = reEsc(a); return /^[A-Za-z]/.test(a) ? `(?<![A-Za-z_])${e}(?![A-Za-z_])` : e; }).join("|");
    return (RX[lg] = { re: new RegExp(src, "g"), map });
  }
  const SKIP = "a,button,.calc,svg,code,abbr,.gl,table,input,textarea,select,label,.chips,.mini,.glc,.nav,.steps,.reveal,.focusbar";
  function annotate(root, sel) {
    if (!root) return;
    const { re, map } = regex(lang()), used = new Set();
    const targets = root.querySelectorAll(sel || ".take, p.cond, .body p, .body .kv span, .body .flow");
    targets.forEach((el) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach((n) => {
        const s = n.nodeValue; re.lastIndex = 0; let m, last = 0; const frag = []; let hit = false;
        while ((m = re.exec(s))) {
          const id = map[m[0]]; if (!id || used.has(id)) continue;
          used.add(id); hit = true;
          frag.push(document.createTextNode(s.slice(last, m.index)));
          const ab = document.createElement("abbr"); ab.className = "gl"; ab.dataset.g = id; ab.tabIndex = 0; ab.textContent = m[0]; frag.push(ab);
          last = m.index + m[0].length;
        }
        if (!hit) return;
        frag.push(document.createTextNode(s.slice(last)));
        const p = n.parentNode; frag.forEach((f) => p.insertBefore(f, n)); p.removeChild(n);
      });
    });
  }
  // ---- card ----
  let card = null, abort = null;
  function context() {
    const h1 = document.querySelector(lang() === "en" ? "h1 .en" : "h1 .zh") || document.querySelector("h1"), tk = document.querySelector(".stage .take"), cd = document.querySelector(".stage p.cond");
    const cut = (s, n) => (s || "").replace(/\s+/g, " ").trim().slice(0, n);
    return { lesson: cut(h1 && h1.textContent, 80), step: cut(tk && tk.textContent, 160), cond: cut(cd && cd.textContent, 240) };
  }
  function close() { if (abort) { try { abort.abort(); } catch (e) {} abort = null; } if (card) { card.remove(); card = null; } }
  function place(el, x, y) {
    const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    let left = Math.min(Math.max(8, x - r.width / 2), W - r.width - 8), top = y + 10;
    if (top + r.height > H - 8) top = Math.max(8, y - r.height - 28);
    el.style.left = left + "px"; el.style.top = top + "px";
  }
  const EXPL = () => location.protocol === "file:" || /index\.html$/.test(location.pathname);
  function href(ref) { const [slug, st] = ref.split("#"); return `${BASE}${slug}/${EXPL() ? "index.html" : ""}#step-${st}`; }
  function canAsk() { return !!(window.claude && typeof window.claude.use === "function"); }
  function open(x, y, opts) {
    close();
    card = document.createElement("div"); card.className = "glc"; card.setAttribute("role", "dialog");
    const g = opts.id && BY[opts.id];
    const name = opts.text || (g ? (lang() === "en" ? g[2][0] : g[1][0]) : "");
    let html = `<button class="x" aria-label="close">×</button><b>${escH(name)}</b>`;
    if (g) {
      html += `<p>${escH(tt(g[3], g[4]))}</p>`;
      const here = location.pathname.indexOf(g[5].split("#")[0]) >= 0 && (location.hash || "#step-1") === "#step-" + g[5].split("#")[1];
      if (!here) html += `<a class="more" href="${href(g[5])}">${tt("细讲：第 " + g[5].slice(0, 2) + " 课 →", "In depth: lesson " + g[5].slice(0, 2) + " →")}</a>`;
    }
    if (canAsk()) html += `<div class="ask"><button class="askb">${tt(g ? "问 Claude：结合这一步讲讲" : "问 Claude：这在这一步是什么意思", g ? "Ask Claude about it in this step" : "Ask Claude what this means here")}</button><div class="ans" aria-live="polite"></div></div>`;
    card.innerHTML = html;
    document.body.appendChild(card); place(card, x, y);
    card.querySelector(".x").onclick = close;
    const b = card.querySelector(".askb"); if (b) b.onclick = () => ask(name, !!g, card.querySelector(".ans"), b);
    if (opts.auto && b) b.click();
  }
  async function ask(term, known, out, btn) {
    btn.disabled = true; out.textContent = tt("Claude 正在想…", "Claude is thinking…");
    let sample = null;
    try { sample = await window.claude.use("sample"); } catch (e) {}
    if (!sample) { out.textContent = tt("这里暂时用不了 Claude（需要在 Claude 里打开这份笔记，并允许它调用 Claude）。", "Claude isn't available here (open these notes inside Claude and allow it to ask Claude)."); btn.disabled = false; return; }
    const c = context(), zh = lang() !== "en";
    const prompt = zh
      ? `你在帮一位正在自学大模型的工程师读一份可视化笔记。他读长文吃力，喜欢先抓住一句话的直觉，再看例子。\n当前课：${c.lesson}\n当前这一步的标题：${c.step}\n这一步的说明：${c.cond}\n\n请解释「${term}」${known ? "在这一步里是什么意思、起什么作用" : "这段话在这一步里是什么意思"}。要求：总共不超过 150 字；第一句就是结论；然后用一个和这一步内容直接相关的小例子说明；尽量不用新术语，非用不可时顺手解释；不要用 Markdown 标题或列表。只输出解释本身。`
      : `You are helping a self-taught engineer read visual notes on LLMs. Long texts are hard for them; they want the intuition in one sentence first, then an example.\nLesson: ${c.lesson}\nThis step's title: ${c.step}\nThis step's note: ${c.cond}\n\nExplain “${term}”${known ? " — what it means and does in this step" : " — what this text means in this step"}. Rules: at most 90 words; the first sentence is the takeaway; then one small example tied directly to this step; avoid new jargon or explain it in passing; no headings or lists. Output only the explanation.`;
    abort = new AbortController();
    try {
      await sample(prompt, { modelTier: "quick", signal: abort.signal, onText: ({ text }) => { out.textContent = text; } });
    } catch (e) {
      if (e && e.name === "AbortError") return;
      out.textContent = e && e.code === "rate_limited" ? tt("问得太快了，稍等几秒再试。", "Too many questions at once; try again in a few seconds.") : e && e.code === "not_granted" ? tt("没有获得调用 Claude 的许可。", "Permission to ask Claude was not granted.") : tt("没问成功，可以再点一次。", "That didn't work; try again.");
    }
    btn.disabled = false;
  }
  document.addEventListener("click", (e) => {
    const ab = e.target.closest && e.target.closest("abbr.gl");
    if (ab) { e.preventDefault(); const r = ab.getBoundingClientRect(); open(r.left + r.width / 2, r.bottom, { id: ab.dataset.g }); return; }
    const sb = e.target.closest && e.target.closest(".selask");
    if (sb) { const s = sb.dataset.text; sb.remove(); const r = sb.getBoundingClientRect(); open(r.left + r.width / 2, r.bottom, { text: s, auto: true }); return; }
    if (card && !card.contains(e.target)) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { close(); return; }
    if (e.key === "Enter" && e.target.matches && e.target.matches("abbr.gl")) { e.preventDefault(); e.stopPropagation(); const r = e.target.getBoundingClientRect(); open(r.left + r.width / 2, r.bottom, { id: e.target.dataset.g }); }
  }, true);
  // select any text → "Ask Claude"
  let selBtn = null;
  function onSelect() {
    if (selBtn) { selBtn.remove(); selBtn = null; }
    if (!canAsk()) return;
    const sel = window.getSelection(); if (!sel || sel.isCollapsed) return;
    const s = sel.toString().replace(/\s+/g, " ").trim(); if (s.length < 1 || s.length > 120) return;
    const node = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    if (!node || !node.closest("main") || node.closest(".glc,input,textarea")) return;
    const r = sel.getRangeAt(0).getBoundingClientRect(); if (!r.width && !r.height) return;
    selBtn = document.createElement("button"); selBtn.className = "selask"; selBtn.dataset.text = s; selBtn.textContent = tt("问 Claude", "Ask Claude");
    document.body.appendChild(selBtn);
    selBtn.style.left = Math.min(Math.max(8, r.left + r.width / 2 - 40), innerWidth - 96) + "px"; selBtn.style.top = Math.min(innerHeight - 40, r.bottom + 6) + "px";
  }
  document.addEventListener("mouseup", () => setTimeout(onSelect, 0));
  document.addEventListener("touchend", () => setTimeout(onSelect, 250));
  window.addEventListener("scroll", () => { if (selBtn) { selBtn.remove(); selBtn = null; } }, { passive: true });
  // annotate on every step render and once for static parts
  document.addEventListener("lv:render", (e) => { close(); annotate(e.target); });
  const STATIC = "main > p.lead, .banner > p.lead, main > ul > li, .glstatic";
  window.addEventListener("langchange", () => { close(); annotate(document.querySelector("main"), STATIC); });
  window.LVG = { annotate, GL, close };
  const first = () => annotate(document.querySelector("main"), STATIC);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", first); else first();
})();
