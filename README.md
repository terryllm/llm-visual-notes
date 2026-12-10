# LLM Visual Notes · 大模型可视化笔记

**中文** | [English](#english)

一个工程师学习大模型（LLM）的过程中，把每个卡住过的概念做成一张**能点、能改、能看见数字流动**的网页。不读长文，先看见。

在线浏览：**https://terryllm.github.io/llm-visual-notes/**

## 课程目录

| # | 主题 | 你会看到 |
|---|---|---|
| 01 | [Bigram：最小的语言模型](lessons/01-bigram/) | 7 步逐步演示：课本 → 编号 → 拉链配对 → 数数 → 变概率 → 抽一次 → 接龙 |
| 02 | [Self-Attention 逐步计算](lessons/02-self-attention/) | X → Q/K/V 投影、q·k 打分、÷√d、softmax、按权重混合 V，每个数字实时计算 |
| 03 | 即将更新：Causal Mask 与多头注意力 | |

## 原则

- **先看见，再读懂**：每一课都从真实数字出发，而不是从公式出发。
- **零安装**：纯静态 HTML + 原生 JavaScript，浏览器直接打开。
- **中英双语**：每页右上角切换。
- **可复现**：页面里的数值都可以用 `scripts/` 里的脚本重新生成。

## 本地预览

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

## 说明

本仓库是个人学习笔记的可视化部分，只包含原创的页面、代码和示例文本。部分小例子（如 02 课中 4 个词的 8 维手工向量）改编自所学课程的教学示例，已在对应页面注明出处；不包含任何课程讲义、原始代码或图片。

---

<a id="english"></a>
## English

Live site: **https://terryllm.github.io/llm-visual-notes/**

An engineer's journey into LLMs: every concept that once got me stuck, turned into a page you can **click, tweak, and watch the numbers flow through**. See it before you read it.

| # | Topic | What you'll see |
|---|---|---|
| 01 | [Bigram: the smallest language model](lessons/01-bigram/) | 7-step walkthrough: corpus → number → zip pairs → count → normalize → draw once → generate |
| 02 | [Self-Attention, step by step](lessons/02-self-attention/) | X → Q/K/V, q·k scores, ÷√d, softmax, weighted mix of V, all computed live |
| 03 | Coming next: causal mask and multi-head attention | |

Principles: real numbers first, zero install (static HTML + vanilla JS), bilingual (toggle top-right), reproducible (`scripts/`).

Local preview: `python3 -m http.server 8000`, then open http://localhost:8000.

This repo contains only original pages, code and sample text. A few small examples (e.g. the four 8-dim hand-made vectors in lesson 02) are adapted from a course's teaching examples and credited on the page; no course handouts, source code or figures are included.

## License

MIT
