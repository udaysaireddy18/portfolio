"""Trains the tiny word-level transformer shown in AI LAB > Transformer.

One block, two heads, d_model 32. It learns a small templated corpus, so its
predictions are real model output, but it knows nothing outside that corpus.
Run:  pip install torch numpy && python tools/train_tiny_transformer.py
"""
import itertools, json, random, re, math, pathlib
import torch, torch.nn as nn, torch.nn.functional as F

random.seed(7); torch.manual_seed(7)
SUBJ = {
    "photographer": ("frames", "with a lens", ["light", "shadow"]),
    "programmer": ("writes", "with a keyboard", ["code", "software"]),
    "compiler": ("reads", "with a parser", ["syntax", "code"]),
    "database": ("stores", "with a schema", ["records", "tables"]),
    "camera": ("captures", "with a sensor", ["light", "moments"]),
    "network": ("sends", "with a protocol", ["packets", "messages"]),
    "student": ("studies", "with a notebook", ["algorithms", "systems"]),
    "scheduler": ("orders", "with a queue", ["processes", "threads"]),
}
ADJ = ["young", "quiet", "fast", "careful"]
sents = []
for s, (v, w, objs) in SUBJ.items():
    for o in objs:
        for a in [None] + ADJ:
            head = f"the {a+' ' if a else ''}{s}"
            sents += [f"{head} {v} {o} {w} .", f"{head} {v} {o} every day .", f"every day {head} {v} {o} .",
                      f"{w} {head} {v} {o} ."]
vocab = ["<pad>"] + sorted({t for s in sents for t in s.split()})
ix = {t: i for i, t in enumerate(vocab)}
T, D, H = 12, 32, 2
def enc(s):
    ids = [ix[t] for t in s.split()][:T]
    return ids + [0] * (T - len(ids))
X = torch.tensor([enc(s) for s in sents])

class Tiny(nn.Module):
    def __init__(s):
        super().__init__()
        V = len(vocab)
        s.tok, s.pos = nn.Embedding(V, D), nn.Embedding(T, D)
        s.ln1, s.ln2, s.lnf = nn.LayerNorm(D), nn.LayerNorm(D), nn.LayerNorm(D)
        s.q, s.k, s.v, s.o = (nn.Linear(D, D, bias=False) for _ in range(4))
        s.f1, s.f2 = nn.Linear(D, 64), nn.Linear(64, D)
        s.head = nn.Linear(D, V, bias=False)
        for p in s.parameters():
            if p.dim() > 1: nn.init.normal_(p, 0, 0.08)
    def forward(s, x):
        B, L = x.shape
        h = s.tok(x) + s.pos(torch.arange(L))
        n = s.ln1(h)
        sp = lambda t: t.view(B, L, H, D // H).transpose(1, 2)
        q, k, v = sp(s.q(n)), sp(s.k(n)), sp(s.v(n))
        a = (q @ k.transpose(-1, -2)) / math.sqrt(D // H)
        a = a.masked_fill(torch.triu(torch.ones(L, L), 1).bool(), -1e9).softmax(-1)
        h = h + s.o((a @ v).transpose(1, 2).reshape(B, L, D))
        h = h + s.f2(F.relu(s.f1(s.ln2(h))))
        return s.head(s.lnf(h)), a
m = Tiny(); opt = torch.optim.AdamW(m.parameters(), lr=3e-3, weight_decay=0.02)
for step in range(1500):
    idx = torch.randint(0, len(X), (64,)); b = X[idx]
    lo, _ = m(b[:, :-1]); loss = F.cross_entropy(lo.reshape(-1, len(vocab)), b[:, 1:].reshape(-1), ignore_index=0)
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 300 == 0: print(step, round(loss.item(), 3))
r = lambda t: [round(float(z), 3) for z in t.detach().flatten()]
sd = m.state_dict()
out = {"vocab": vocab, "d": D, "heads": H, "ctx": T, "ff": 64, "trainedOn": len(sents), "finalLoss": round(loss.item(), 3),
       "w": {k: r(v) for k, v in sd.items()}}
x = torch.tensor([[ix[t] for t in "the quiet database stores".split()]])
lo, a = m(x); p = lo[0, -1].softmax(-1); top = p.topk(3)
out["check"] = {"text": "the quiet database stores", "top": [[vocab[i], round(float(v), 4)] for v, i in zip(top.values, top.indices)]}
print(out["check"], len(vocab), sum(p.numel() for p in m.parameters()))
path = pathlib.Path(__file__).parent.parent / "src/lib/algorithms/ai/tiny-transformer.json"
path.write_text(json.dumps(out, separators=(",", ":"))); print(path.stat().st_size)
