"""Regenerate the numbers used in lessons/02-self-attention (PyTorch).

pip install torch
python scripts/02_self_attention_values.py
"""
import json
import torch
import torch.nn as nn
import torch.nn.functional as F

torch.manual_seed(42)
TOKENS = ["输送泵", "承诺送达", "没到", "退款"]
# 8 dims: product, promise, delay, request, money, logistics, emotion, noun-ness
X = torch.tensor([
    [1.0, 0.0, 0.0, 0.0, 0.3, 0.3, 0.0, 1.0],
    [0.2, 1.0, 0.3, 0.1, 0.0, 0.8, 0.0, 0.4],
    [0.1, 0.5, 1.0, 0.3, 0.0, 0.7, 0.6, 0.0],
    [0.2, 0.1, 0.8, 1.0, 0.9, 0.1, 0.5, 0.3],
])
d = X.shape[1]
W_q, W_k, W_v = (nn.Linear(d, d, bias=False) for _ in range(3))
with torch.no_grad():
    Q, K, V = W_q(X), W_k(X), W_v(X)
    attn = F.softmax(Q @ K.T / d ** 0.5, dim=-1)
    out = attn @ V

def r(t):
    return [[round(float(v), 4) for v in row] for row in t]

print(json.dumps({
    "Wq (x·W)": r(W_q.weight.T), "Wk (x·W)": r(W_k.weight.T), "Wv (x·W)": r(W_v.weight.T),
    "attn": r(attn), "out": r(out),
}, ensure_ascii=False, indent=1))
