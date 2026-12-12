import re, json
R = '/home/claude/llm-visual-notes/src/'
S = lambda *pairs: [list(p) for p in pairs]
SUM = ("小结", "Takeaway")
SECS = {
 "01-bigram": [
  S(("课本（可以自己改）", "The corpus (editable)"), ("数一数有多少个字", "Counting characters")),
  S(("字 → 编号对照表", "Character → number table"),),
  S(("错开一位配成对", "Pairs shifted by one"),),
  S(("计数表（局部）", "The count table (part)"),),
  S(("「退」之后的概率", "Probabilities after 退"),),
  S(("按概率掷骰子", "Rolling the dice"),),
  S(("一个字一个字地抽", "Drawing one character at a time"), ("当前这一行的概率", "This row's probabilities"))],
 "02-perplexity-tokenizer": [
  S(("下一个字的概率分布", "Next-character distribution"), ("换个前缀试试", "Try another prefix")),
  S(("惊讶度和困惑度", "Surprise and perplexity"), ("两个参照点", "Two reference points")),
  S(("三个模型的困惑度", "Perplexity of three models"), ("这个数怎么读", "How to read it")),
  S(("原句", "The sentence"), ("切成的 token", "The tokens")),
  S(("strawberry", "strawberry"), ("9.11", "9.11"), ("9.9", "9.9"), ("9.11 > 9.9 的真正原因", "The real cause of 9.11 > 9.9")),
  S(("这张表有多大", "How big the table is"), ("占全部参数多少", "Share of all parameters"), ("输入输出共用一张表", "One table for input and output"))],
 "03-transformer-overview": [
  S(("五站，形状怎么变（可点）", "Five stations and their shapes (clickable)"),),
  S(("Block 结构图（可点）", "Block diagram (clickable)"),),
  S(("参数都在哪", "Where the parameters are"),),
  S(("改改 config 的数字", "Edit the config"), ("参数分布", "Parameter split")),
  S(("训练：并行", "Training: parallel"), ("推理：串行（可点）", "Inference: one by one (clickable)"), SUM),
  S(("三种搭法", "Three designs"), ("为什么 Decoder-only 胜出", "Why decoder-only won"))],
 "04-self-attention": [
  S(("4 个词 × 8 维", "4 words × 8 dims"),),
  S(("q、k、v 从哪来", "Where q, k, v come from"), ("Q 表", "The Q table"), ("K 表", "The K table"), ("V 表", "The V table")),
  S(("输入 X", "Input X"), ("投影矩阵的一列", "One column of the matrix"), ("一个数怎么算", "Computing one number"), ("整张结果表", "The whole result table")),
  S(("全部分数 Q · Kᵀ", "All scores Q · Kᵀ"), ("这一行的 q", "This row's q"), ("逐维相乘再求和", "Multiply and add per dimension")),
  S(("全部分数 ÷ √8", "All scores ÷ √8"), ("这一行的计算", "This row's arithmetic"), ("为什么是 √8", "Why √8")),
  S(("全部注意力权重", "All attention weights"), ("这一行画成横条", "This row as bars")),
  S(("全部新向量", "All new vectors"), ("V 表", "The V table"), ("这一行怎么混出来", "How this row is mixed"))],
 "05-mask-multihead": [
  S(("四个维度：实测 vs √d", "Four dimensions: measured vs √d"), ("一个分数怎么来", "Where one score comes from"), ("几千次求标准差", "Std over thousands of scores"), SUM),
  S(("一次实验：16 个权重", "One trial: 16 weights"), ("几百次的平均", "Average over hundreds"), SUM),
  S(("加不加 mask", "With and without the mask"),),
  S(("填 −∞ 还是填 0", "Fill −∞ or 0"),),
  S(("两个头的注意力", "Two heads' attention"), ("拼回去", "Joining them back")),
  S(("shape 一路追踪", "Shape trace"),),
  S(("参数量", "Parameter count"), ("因果验证", "Causality check"))],
 "06-attention-variants": [
  S(("生成过程（可点）", "Generation (clickable)"), ("为什么能复用", "Why reuse works"), ("这一步要算几个", "How many to compute now"), SUM),
  S(("一个 token 的字节数", "Bytes for one token"), ("乘上长度和 batch", "Times length and batch"), ("自己改改看", "Try your own numbers")),
  S(("Q 头和 K/V 头", "Query heads and K/V heads"), ("三种方案的缓存", "Cache for the three"), SUM),
  S(("四种方案的缓存", "Cache for all four"), ("为什么不直接用 MQA", "Why not just MQA"), ("答案", "The answer")),
  S(("一种方案的总账", "One variant's total"), ("四种一起比", "All four compared")),
  S(("当前长度怎么算", "The sum at this length"), ("换不同长度", "Across lengths"), SUM)],
 "07-minigpt": [
  S(("Block 结构图（可点）", "Block diagram (clickable)"), ("写成公式", "As formulas")),
  S(("和 Qwen 并排", "Next to Qwen"), ("参数总数", "Total parameters"), ("Embedding 表有多大", "Size of the embedding table")),
  S(("字 → id", "Characters → ids"), ("向量长度一站站变", "Vector length station by station"), SUM),
  S(("前 5 名的概率", "Top-5 probabilities"), ("为什么一家独大", "Why one wins almost everything"), SUM),
  S(("loss 翻译成概率", "Loss as probability"), ("训练曲线", "Training curve"), SUM),
  S(("两种放法", "Two placements"), ("loss 对比", "Loss compared"), SUM),
  S(("左右对照", "Side by side"), SUM)],
 "08-positional-encoding": [
  S(("原句 vs 打乱", "Original vs shuffled"), ("为什么一样", "Why identical"), SUM),
  S(("位置表", "The position table"), ("能做什么、不能做什么", "What it can and can't do"), ("回顾第 07 课", "Back to lesson 07")),
  S(("公式和几组维度", "Formula and some dims"), ("48 × 48 热力图", "48 × 48 heatmap"), SUM),
  S(("转表针（可拖动）", "Turning the hands (drag)"), SUM),
  S(("8 根针（可拖动）", "Eight hands (drag)"), ("32 根针的转速", "Speeds of 32 hands"), SUM),
  S(("四组位置的分数", "Scores for four pairs"), ("旋转前后的长度", "Length before and after"), SUM)],
 "09-kv-cache": [
  S(("哪些格子要重算", "Which cells are recomputed"), ("数一数", "Counting"), SUM),
  S(("当前这一小步", "This sub-step"),),
  S(("三项检查", "Three checks"), ("生成的文字", "The generated text"), ("误差从哪来", "Where the error comes from")),
  S(("速度曲线", "Speed curve"), ("加速倍数", "Speed-up"), SUM),
  S(("prompt 128", "prompt 128"), ("prompt 512", "prompt 512"), ("prompt 1024", "prompt 1024"), SUM),
  S(("代入公式", "Plug into the formula"), ("公式 vs 实测", "Formula vs measured"), ("回顾第 06 课", "Back to lesson 06")),
  S(("改动哪一段（可点）", "Which part to edit (clickable)"), ("结果", "Result"), ("为什么之后都要作废", "Why everything after is dropped"))],
 "10-llama3": [
  S(("5 处改动", "Five changes"), SUM),
  S(("手算 [2, 4, 6, 8]", "Work out [2, 4, 6, 8]"), ("真实对比", "Real comparison"), ("参数量", "Parameters"), SUM),
  S(("门怎么工作（可拖动）", "How the gate works (drag)"), ("三种激活函数", "Three activations"), ("参数量持平", "Same parameter count"), ("公式", "Formula")),
  S(("MiniGPT", "MiniGPT"), ("Llama 3", "Llama 3"), SUM),
  S(("投影矩阵的宽度", "Projection widths"), ("缓存的形状", "Cache shape"), ("结果不变", "Same result"), SUM),
  S(("config 里的字段", "Fields in config"), ("一块一块算", "Block by block"), ("各块占比", "Share per block"), SUM),
  S(("代入公式", "Plug into the formula"), ("并发对比", "Concurrency compared"), ("回顾第 06 课", "Back to lesson 06"))],
 "11-decoding": [
  S(("整条链（可点）", "The whole chain (clickable)"), SUM),
  S(("5 个字的概率", "Probabilities of 5 characters"), ("前两名之比", "Ratio of the top two"), ("随 T 的变化", "As T changes"), SUM),
  S(("top-k", "top-k"), ("top-p", "top-p"), ("重新归一化", "Renormalizing"), SUM),
  S(("prompt", "The prompt"), ("六种策略", "Six strategies"), ("完整输出", "Full output"), SUM),
  S(("复读的输出", "The looping output"), ("“我们”出现了几次", "How often “我们” appears"), ("惩罚怎么起作用", "How the penalty works"), SUM),
  S(("第 1 步", "Step 1"), ("9 条完整路径", "All 9 paths"), SUM),
  S(("失败率曲线", "Failure-rate curve"), ("失败率怎么算", "How the rate is computed"), SUM)],
 "12-long-context": [
  S(("PPL 怎么读", "Reading PPL"), ("PPL 随长度上升", "PPL rises with length"), SUM),
  S(("各位置段的 loss", "Loss per position band"), SUM),
  S(("10 根针（可拖动）", "Ten hands (drag)"), ("算几根针看看", "A few hands worked out"), SUM),
  S(("三种改法", "Three fixes"), ("NTK 的新底数", "NTK's new base"), ("24 根针的转速", "Speeds of 24 hands"), SUM),
  S(("PPL 曲线", "PPL curves"), ("长度 2048 的对比", "At length 2048"), SUM),
  S(("微调过程", "During fine-tuning"), ("微调后各长度", "After fine-tuning"), SUM),
  S(("两类工程方法", "Two engineering approaches"),)],
 "13-moe": [
  S(("DeepSeek-V3 的两笔账", "DeepSeek-V3's two bills"), ("MiniGPT-MoE", "MiniGPT-MoE"), SUM),
  S(("8 个专家的概率", "Probabilities of 8 experts"), ("输出怎么合", "Combining the output")),
  S(("最忙专家的份额", "Busiest expert's share"), ("为什么会塌缩", "Why it collapses")),
  S(("负载表对照", "Load tables side by side"), SUM),
  S(("公式和两个极端", "Formula and two extremes"), ("训练中的实际值", "Actual values in training"), SUM),
  S(("均衡程度", "Balance"), ("效果", "Quality"), SUM),
  S(("字 × 层", "Characters × layers"), SUM)],
}
for slug, secs in SECS.items():
    p = R + slug + '.js'; s = open(p, encoding='utf-8').read()
    assert s.count('{nav:') == len(secs), (slug, s.count('{nav:'), len(secs))
    s = re.sub(r'^const SECS=.*\n', '', s, flags=re.M)
    if 'stepper({at:AT,secs:SECS,' not in s:
        s = s.replace('stepper({at:AT,', 'stepper({at:AT,secs:SECS,', 1)
    i = s.index('stepper({at:AT,secs:SECS,'); j = s.rindex('\n', 0, i) + 1
    s = s[:j] + 'const SECS=' + json.dumps(secs, ensure_ascii=False) + ';\n' + s[j:]
    open(p, 'w', encoding='utf-8').write(s)
print('ok')
