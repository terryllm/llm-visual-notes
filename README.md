# LLM Visual Notes · 大模型可视化笔记

**中文** | [English](#english)

在线浏览：**https://terryllm.github.io/llm-visual-notes/**

一个工程师学习大模型（LLM）的过程中，把每个卡住过的概念做成一张**能点、能改、能看见数字流动**的网页。不读长文，一步一步点“下一步”。

## 课程目录

| # | 课程章节 | 主题 |
|---|---|---|
| 01 | 1.3.1 | [最小的语言模型：数数、变概率、抽签](lessons/01-bigram/) |
| 02 | 1.3.1 | [困惑度与 Tokenizer：模型眼里的“字”](lessons/02-perplexity-tokenizer/) |
| 03 | 1.3.2 | [一个 token 的旅行，参数都去哪了](lessons/03-transformer-overview/) |
| 04 | 1.3.3 | [Self-Attention 逐步计算](lessons/04-self-attention/) |
| 05 | 1.3.3 | [缩放、Causal Mask 与多头注意力](lessons/05-mask-multihead/) |
| 06 | 1.3.4 | [MHA / MQA / GQA / MLA 与 KV 显存账](lessons/06-attention-variants/) |
| 07 | 1.3.5 | [Transformer Block 与最小 GPT](lessons/07-minigpt/) |
| 08 | 1.3.6 | [位置编码：RoPE 的表针](lessons/08-positional-encoding/) |
| 09 | 1.4.1 | [KV Cache：每个字不再重抄前文](lessons/09-kv-cache/) |
| 10 | 1.4.2 | [Llama 3：从 MiniGPT 只差 5 个改动](lessons/10-llama3/) |
| 11 | 1.4.3 | [解码策略：模型打分，你来挑字](lessons/11-decoding/) |
| 12 | 1.4.4 | [长上下文与外推](lessons/12-long-context/) |
| 13 | 1.4.5 | [MoE：参数和算力两笔账](lessons/13-moe/) |

## 学习辅助

- **分节目录**：每一步的内容分成带主题名的小节（像目录），点小节标题或按空格 / → 依次展开；勾“全部展开”一次看完。“你在这里”默认收成一行，需要时展开。
- **你在这里**：每一步标题上方的迷你流程条，高亮这一步讲的是 Transformer 的哪个部件、发生在训练还是推理时；点它跳到全景图。
- **术语卡**：带虚线下划线的词点一下就有解释和“细讲在第几课”；在 Claude 里打开时可以“问 Claude”（也可以选中任意文字），回答结合当前这一步。
- **终章 · 全景图**（`map/`）：把 13 课拼回一张 Transformer 流程图，点任意部件放大，看它内部每个环节在哪一课讲。

更新记录和回退方法见 [CHANGELOG.md](CHANGELOG.md)。

## 设计原则

- **标题即结论**：每一步的标题写结论，副标题写数据与条件（种子、维度、样本量）。
- **一个焦点**：蓝色 = 焦点，灰色 = 背景，橙色 = 风险 / 负值；虚线 = 参照线（均匀分布、训练长度、显存上限……）。
- **数字来自真实运行**：课程配套代码的运行记录，或页面按公式实时计算；每页底部注明来源。
- **零安装**：纯静态 HTML + 原生 JavaScript；中英双语，右上角切换。

## 本地预览与修改

```bash
python3 -m http.server 8000          # 打开 http://localhost:8000
python3 tools/mk.py 07-minigpt       # 修改 src/07-minigpt.* 后重新生成 lessons/07-minigpt/index.html
```

`src/NN-slug.json` 是页面文字（标题、导语、要点、来源），`src/NN-slug.js` 是逐步交互逻辑，共用 `assets/lesson.js`（表格、横条、折线图、步进器）。

## 说明

本仓库只包含原创的页面、代码与示例文本。部分小例子与数值（如第 04 课的 4 个词 × 8 维手工向量、各课引用的运行结果）来自所学课程配套代码的运行记录，已在对应页面注明出处；不包含任何课程讲义原文、源代码或图片。

---

<a id="english"></a>
## English

Live site: **https://terryllm.github.io/llm-visual-notes/**

An engineer's journey into LLMs: every concept that once got me stuck, turned into a page you can **click, tweak and watch the numbers flow through**. No long reads: just press “Next”.

| # | Chapter | Topic |
|---|---|---|
| 01 | 1.3.1 | [The smallest language model: count, normalize, draw](lessons/01-bigram/) |
| 02 | 1.3.1 | [Perplexity and the tokenizer](lessons/02-perplexity-tokenizer/) |
| 03 | 1.3.2 | [One token's journey and where the parameters live](lessons/03-transformer-overview/) |
| 04 | 1.3.3 | [Self-attention, step by step](lessons/04-self-attention/) |
| 05 | 1.3.3 | [Scaling, causal mask, multi-head](lessons/05-mask-multihead/) |
| 06 | 1.3.4 | [MHA / MQA / GQA / MLA and the KV bill](lessons/06-attention-variants/) |
| 07 | 1.3.5 | [The Transformer block and a minimal GPT](lessons/07-minigpt/) |
| 08 | 1.3.6 | [Positional encoding: RoPE's clock hands](lessons/08-positional-encoding/) |
| 09 | 1.4.1 | [KV cache: stop re-reading the prefix](lessons/09-kv-cache/) |
| 10 | 1.4.2 | [Llama 3: five diffs from MiniGPT](lessons/10-llama3/) |
| 11 | 1.4.3 | [Decoding: the model scores, you choose](lessons/11-decoding/) |
| 12 | 1.4.4 | [Long context and extrapolation](lessons/12-long-context/) |
| 13 | 1.4.5 | [MoE: two separate bills](lessons/13-moe/) |

Design: the step title is the takeaway and the subtitle states the conditions; blue = focus, grey = context, orange = risk / negative; dashed = reference. Numbers come from real runs (recorded runs of the course code, or live in-page computation), credited on every page. Zero install: static HTML + vanilla JS, bilingual.

Edit `src/NN-slug.json` / `src/NN-slug.js`, then `python3 tools/mk.py NN-slug`. Shared helpers live in `assets/lesson.js`.

This repo contains only original pages, code and sample text. A few small examples and recorded results come from a course's companion code and are credited on each page; no course handouts, source code or figures are included.

Learning aids: each step split into titled, collapsible sections (click a header, or Space / → for the next), a collapsible “You are here” breadcrumb above every step, tap-to-explain term cards with “Ask Claude” when opened inside Claude, and a final zoomable Transformer map (`map/`). See [CHANGELOG.md](CHANGELOG.md).

## License

MIT
