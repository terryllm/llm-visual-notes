// Shared lesson toolkit. Design rules (see README "Design"):
// - step title = the takeaway; subtitle = the conditions (data, seed, sizes)
// - one focal colour (blue); context is grey; orange only for "attention / risk / negative"
// - numbers on position/length; heatmaps show colour AND the number; reference lines are light and dashed
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v, d = 2) => {
    if (v === null || v === undefined || Number.isNaN(v)) return "–";
    if (v === Infinity) return "∞";
    if (v === -Infinity) return "−∞";
    return (v < 0 ? "−" : "") + Math.abs(v).toFixed(d);
  };
  const big = (v) => Math.round(v).toLocaleString("en-US");
  // signed values: blue (+) / orange (−); sequential: blue only
  function cellBg(v, mode, max) {
    if (v === -Infinity || v === Infinity || v === null || Number.isNaN(v)) return "background:var(--panel)";
    const m = max || 1;
    const a = Math.min(Math.abs(v) / m, 1) * 0.55;
    if (mode === "seq") return `background:rgba(var(--pos),${(0.04 + a).toFixed(2)})`;
    return `background:rgba(var(${v >= 0 ? "--pos" : "--neg"}),${a.toFixed(2)})`;
  }
  // table / heatmap. o: {hr, hc, mode:'div'|'seq'|'none', max, d, sum, sumLabel, dim:true (grey non-focus rows), fmt}
  function tbl(M, rl, cl, o = {}) {
    const mode = o.mode || "div", d = o.d === undefined ? 2 : o.d, fmt = o.fmt || ((v) => num(v, d));
    const max = o.max || Math.max(...M.flat().filter((v) => Number.isFinite(v)).map(Math.abs), 1e-9);
    let h = '<div class="scroll"><table class="mx"><tr><th></th>' + cl.map((c) => `<th>${esc(c)}</th>`).join("") + (o.sum ? `<th>${esc(o.sumLabel || "Σ")}</th>` : "") + "</tr>";
    M.forEach((r, i) => {
      const dim = o.dim && o.hr !== undefined && o.hr !== i;
      h += `<tr class="${o.hr === i ? "hr" : ""}${dim ? " dimrow" : ""}"><td class="rl">${esc(rl[i])}</td>` +
        r.map((v, j) => `<td class="${o.hx && o.hx[0] === i && o.hx[1] === j ? "hx" : o.hc === j ? "hc" : ""}" style="${mode === "none" ? "" : cellBg(v, mode, max)}">${fmt(v, i, j)}</td>`).join("") +
        (o.sum ? `<td class="sum">${fmt(o.sum[i])}</td>` : "") + "</tr>";
    });
    return h + "</table></div>";
  }
  // horizontal bars on a shared zero baseline. items: [{label, value, text, focus, warn}], o: {max, ref:{value,label}}
  function bars(items, o = {}) {
    const max = o.max || Math.max(...items.map((x) => x.value), 1e-9);
    const ref = o.ref ? `<i class="ref" style="left:${Math.min(o.ref.value / max * 100, 100).toFixed(1)}%" title="${esc(o.ref.label || "")}"></i>` : "";
    const rows = items.map((x) => `<div class="bar${x.focus ? " hit" : ""}${x.warn ? " warn" : ""}"><span>${esc(x.label)}</span><span class="b">${ref}<i style="width:${Math.max(0, Math.min(x.value / max * 100, 100)).toFixed(1)}%"></i></span><span class="v">${x.text !== undefined ? x.text : num(x.value)}</span></div>`).join("");
    const lg = o.ref && o.ref.label ? `<p class="muted reflabel">┆ ${esc(o.ref.label)}</p>` : "";
    return `<div class="bars">${rows}${lg}</div>`;
  }
  // SVG line chart. series: [{name, xs, ys, focus, warn, dash}], o: {w,h,xlabel,ylabel,logx,logy,refs:[{y,label}],xrefs:[{x,label}],yfmt,xfmt,ymin,ymax}
  function lineChart(series, o = {}) {
    const W = o.w || 720, H = o.h || 300, L = 56, R = 120, T = 16, B = 40;
    const tx = (v) => (o.logx ? Math.log10(v) : v), ty = (v) => (o.logy ? Math.log10(v) : v);
    const xs = series.flatMap((s) => s.xs).map(tx), ys = series.flatMap((s) => s.ys).filter(Number.isFinite).map(ty);
    (o.refs || []).forEach((r) => ys.push(ty(r.y)));
    let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = o.ymin !== undefined ? ty(o.ymin) : Math.min(...ys), y1 = o.ymax !== undefined ? ty(o.ymax) : Math.max(...ys);
    if (o.ymin === undefined && !o.logy && y0 > 0 && y0 < (y1 - y0) * 0.6) y0 = 0;
    if (y1 === y0) y1 = y0 + 1;
    const px = (v) => L + (tx(v) - x0) / (x1 - x0 || 1) * (W - L - R), py = (v) => T + (1 - (ty(v) - y0) / (y1 - y0)) * (H - T - B);
    const yf = o.yfmt || ((v) => (Math.abs(v) >= 100 ? Math.round(v) : +v.toFixed(2))), xf = o.xfmt || ((v) => v);
    let g = "";
    if (o.yticks) o.yticks.forEach((val) => { const y = py(val); g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text class="tick" x="${L - 6}" y="${y + 4}" text-anchor="end">${esc(yf(val))}</text>`; });
    else for (let k = 0; k <= 4; k++) { const vv = y0 + (y1 - y0) * k / 4, val = o.logy ? 10 ** vv : vv, y = T + (1 - k / 4) * (H - T - B); g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text class="tick" x="${L - 6}" y="${y + 4}" text-anchor="end">${esc(yf(val))}</text>`; }
    const xt = o.xticks || (() => { const a = []; for (let k = 0; k <= 4; k++) { const vv = x0 + (x1 - x0) * k / 4; a.push(o.logx ? 10 ** vv : vv); } return a; })();
    xt.forEach((v) => { g += `<text class="tick" x="${px(v)}" y="${H - B + 16}" text-anchor="middle">${esc(xf(v))}</text>`; });
    (o.refs || []).forEach((r) => { g += `<line class="refl" x1="${L}" x2="${W - R}" y1="${py(r.y)}" y2="${py(r.y)}"/><text class="reft" x="${W - R + 4}" y="${py(r.y) + 4}">${esc(r.label)}</text>`; });
    (o.xrefs || []).forEach((r) => { g += `<line class="refl" x1="${px(r.x)}" x2="${px(r.x)}" y1="${T}" y2="${H - B}"/><text class="reft" x="${px(r.x) + 4}" y="${T + 10}">${esc(r.label)}</text>`; });
    const cid = "c" + Math.random().toString(36).slice(2, 8);
    g += `<clipPath id="${cid}"><rect x="${L}" y="${T - 2}" width="${W - L - R + 2}" height="${H - T - B + 4}"/></clipPath>`;
    const ord = series.slice().sort((a, b) => (a.focus ? 1 : 0) - (b.focus ? 1 : 0));
    const ends = [];
    ord.forEach((s) => {
      const pts = s.xs.map((x, i) => [x, s.ys[i]]).filter((p) => Number.isFinite(p[1]));
      const d = pts.map((p, i) => `${i ? "L" : "M"}${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join("");
      const cls = s.focus ? "ln focus" : s.warn ? "ln warn" : "ln";
      g += `<path clip-path="url(#${cid})" class="${cls}${s.dash ? " dash" : ""}" d="${d}"/>`;
      if (s.dots) pts.forEach((p) => { g += `<circle clip-path="url(#${cid})" class="${cls}" cx="${px(p[0])}" cy="${py(p[1])}" r="3"/>`; });
      const last = pts[pts.length - 1]; if (last) ends.push({ y: Math.max(T, Math.min(H - B, py(last[1]))), x: px(last[0]), s, cls });
    });
    ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 13) ends[i].y = ends[i - 1].y + 13;
    ends.forEach((e) => { g += `<text class="lab ${e.cls.replace("ln", "").trim()}" x="${e.x + 6}" y="${e.y + 4}">${esc(e.s.name)}</text>`; });
    g += `<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`;
    if (o.xlabel) g += `<text class="axl" x="${(L + W - R) / 2}" y="${H - 4}" text-anchor="middle">${esc(o.xlabel)}</text>`;
    if (o.ylabel) g += `<text class="axl" x="12" y="${T + (H - T - B) / 2}" transform="rotate(-90 12 ${T + (H - T - B) / 2})" text-anchor="middle">${esc(o.ylabel)}</text>`;
    return `<div class="fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "chart")}">${g}</svg></div>`;
  }
  // vector chips: one row of numbers with optional highlight
  const vec = (v, d = 2, hi) => `<span class="vec">[${v.map((x, i) => `<b class="${hi === i ? "hc" : ""}">${num(x, d)}</b>`).join(", ")}]</span>`;
  const softmax = (a) => { const m = Math.max(...a.filter(Number.isFinite)); const e = a.map((x) => (Number.isFinite(x) ? Math.exp(x - m) : 0)); const z = e.reduce((p, q) => p + q, 0); return e.map((x) => x / z); };

  // Stepper. cfg: {steps:[{nav:()=>label, title:()=>takeaway, cond:()=>conditions, body:()=>html, after:()=>void}], mount:'#id', focus:{label:()=>str, items:()=>[{id,label}], get:()=>id, set:(id)=>void}}
  // Pre-norm Transformer block: main path left→right, residual arcs over each workshop.
  // Parts are clickable via data-b (0 x, 1 Norm, 2 Attention, 3 ⊕, 4 Norm, 5 FFN, 6 ⊕); sel = highlighted part.
  function blockSvg(sel) {
    const F = "var(--focus)", G = "var(--grey)", S = "var(--sub)", K = "var(--ink)", on = (k) => sel === k;
    const box = (k, x, w, label, big) => { const c = on(k); return `<g data-b="${k}" role="button" tabindex="0" style="cursor:pointer"><rect x="${x}" y="${big ? 96 : 102}" width="${w}" height="${big ? 48 : 36}" rx="8" fill="${c ? "var(--accentBg)" : "var(--panel)"}" stroke="${c ? F : G}" stroke-width="${c ? 2 : 1.2}"/><text x="${x + w / 2}" y="${big ? 126 : 125}" font-size="${big ? 16 : 13}" font-weight="${big ? 600 : 400}" text-anchor="middle" fill="${c ? F : (big ? K : S)}">${label}</text></g>`; };
    const plus = (k, cx) => { const c = on(k); return `<g data-b="${k}" role="button" tabindex="0" style="cursor:pointer"><circle cx="${cx}" cy="120" r="14" fill="${c ? "var(--accentBg)" : "var(--bg)"}" stroke="${c ? F : S}" stroke-width="${c ? 2 : 1.5}"/><text x="${cx}" y="126" font-size="18" text-anchor="middle" fill="${c ? F : S}">+</text></g>`; };
    const arr = (x1, x2) => `<line x1="${x1}" y1="120" x2="${x2 - 6}" y2="120" stroke="${S}" stroke-width="1.5"/><path d="M${x2 - 7} 115 L${x2} 120 L${x2 - 7} 125 Z" fill="${S}"/>`;
    const arc = (k, x1, x2, txt) => { const c = on(k), col = c ? F : S; return `<path d="M${x1} 120 V44 Q${x1} 34 ${x1 + 10} 34 H${x2 - 10} Q${x2} 34 ${x2} 44 V99" fill="none" stroke="${col}" stroke-width="${c ? 2.5 : 1.5}"/><path d="M${x2 - 5} 97 L${x2} 105 L${x2 + 5} 97" fill="none" stroke="${col}" stroke-width="${c ? 2.5 : 1.5}"/><text x="${(x1 + x2) / 2}" y="26" font-size="12.5" text-anchor="middle" fill="${col}">${txt}</text>`; };
    const frame = (x, w, txt) => `<rect x="${x}" y="80" width="${w}" height="80" rx="12" fill="none" stroke="${G}" stroke-dasharray="5 4"/><text x="${x + w / 2}" y="180" font-size="12.5" text-anchor="middle" fill="${S}">${txt}</text>`;
    return `<div class="fig"><svg viewBox="0 0 820 196" role="img" aria-label="${esc(t("Block 结构图", "Block diagram"))}">` +
      frame(84, 262, t("车间 1：token 之间交流", "workshop 1: tokens talk")) + frame(434, 262, t("车间 2：每个 token 各自加工", "workshop 2: each token alone")) +
      arc(3, 60, 400, t("残差：x 绕过车间 1，直接加到 ⊕", "residual: x skips workshop 1, added at ⊕")) + arc(6, 420, 750, t("残差：绕过车间 2，直接加到 ⊕", "residual: skips workshop 2, added at ⊕")) +
      box(0, 14, 40, "x", false) + arr(54, 96) + box(1, 96, 70, "Norm", false) + arr(166, 186) + box(2, 186, 150, "Attention", true) + arr(336, 386) + plus(3, 400) +
      arr(414, 446) + box(4, 446, 70, "Norm", false) + arr(516, 536) + box(5, 536, 150, "FFN", true) + arr(686, 736) + plus(6, 750) + arr(764, 810) +
      `</svg></div>`;
  }
  // wire clicks/keys on [data-b] parts to pick(k)
  function pickable(root, pick) {
    root.querySelectorAll("[data-b]").forEach((e) => { const go = () => pick(+e.dataset.b); e.onclick = go; e.onkeydown = (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ev.stopPropagation(); go(); } }; });
  }
  // "You are here": a compact Transformer strip above each step title. at = {c:[part ids], ph:"train|infer|both|eval", n:[zh,en]}.
  const PARTS = [["text", "文本", "Text"], ["tok", "Tokenizer", "Tokenizer"], ["emb", "Embedding", "Embedding"], ["pos", "位置", "Position"],
    ["|"], ["norm1", "Norm", "Norm"], ["attn", "Attention", "Attention"], ["kv", "KV Cache", "KV Cache"], ["res1", "⊕", "⊕"], ["norm2", "Norm", "Norm"], ["ffn", "FFN", "FFN"], ["res2", "⊕", "⊕"], ["|"],
    ["lnf", "Norm", "Norm"], ["head", "LM Head", "LM Head"], ["soft", "softmax", "softmax"], ["dec", "解码", "Decoding"], ["loss", "loss", "loss"]];
  const EXPAND = { block: ["norm1", "attn", "res1", "norm2", "ffn", "res2"], norm: ["norm1", "norm2", "lnf"], res: ["res1", "res2"] };
  const explicitIndex = () => location.protocol === "file:" || /index\.html$/.test(location.pathname);
  let stripOpen = false; try { stripOpen = localStorage.getItem("lvn-strip-open") === "1"; } catch (e) {}
  function miniStrip(at) {
    if (!at) return "";
    const on = new Set(); (at.c || []).forEach((c) => (EXPAND[c] || [c]).forEach((x) => on.add(x)));
    const first = (at.c || [])[0] || "", mp = `../../map/${explicitIndex() ? "index.html" : ""}`;
    const ph = { train: t("训练时", "in training"), infer: t("推理时", "at inference"), both: t("训练和推理都会走", "in training and inference"), eval: t("评估模型时", "when evaluating") }[at.ph] || "";
    const inB = new Set(EXPAND.block.concat(["kv"]));
    const names = []; let block = false;
    PARTS.forEach((p) => { if (p[0] !== "|" && on.has(p[0])) { if (inB.has(p[0])) block = true; const nm = t(p[1], p[2]); if (!names.includes(nm)) names.push(nm); } });
    const allBlock = EXPAND.block.every((x) => on.has(x));
    const crumb = (block ? `<span>Block</span><span class="sepc">›</span>` : "") + `<span class="cur">${esc(allBlock ? t("整个 Block", "the whole block") : names.join(t("、", ", ")))}</span>`;
    let inBlock = false, h = "";
    PARTS.forEach((p) => {
      if (p[0] === "|") { h += inBlock ? `</span><span class="mx-n">× N</span>` : `<span class="mblk">`; inBlock = !inBlock; return; }
      h += `<a class="mp${on.has(p[0]) ? " on" : ""}${p[0] === "kv" || p[0] === "loss" || p[0] === "pos" ? " side" : ""}" href="${mp}#${p[0]}" title="${esc(t(p[1], p[2]))}">${esc(t(p[1], p[2]))}</a>`;
    });
    return `<div class="mini${stripOpen ? " open" : ""}" aria-label="${esc(t("你在这里", "You are here"))}"><div class="mhead"><b>${t("你在这里", "You are here")}</b>${crumb}${ph ? `<span class="mph">· ${ph}</span>` : ""}${at.n ? `<span class="mph">· ${esc(t(at.n[0], at.n[1]))}</span>` : ""}<button type="button" class="mtog" data-strip="1" aria-expanded="${stripOpen}">${stripOpen ? t("收起", "Hide") : t("展开流程条", "Show strip")}</button></div><div class="mrow">${h}<a class="mmap" href="${mp}#${first}">${t("全景图 ↗", "Full map ↗")}</a></div></div>`;
  }
  // Step-by-step lesson with progressive reveal.
  // Each step opens with its takeaway, conditions and first section; the body's
  // chunks ("beats") are revealed one at a time with the Continue bar, Space, Enter or →.
  // A caption (p.muted ending in a colon) or a control row (.row) joins the chunk after it;
  // an element with data-join="next" does too; data-beat="new" forces a new chunk.
  function stepper(cfg) {
    const root = document.querySelector(cfg.mount || "#lesson");
    let i = 0;
    const rev = {}, lastShown = {};
    let all = false;
    try { all = localStorage.getItem("lvn-reveal-all") === "1"; } catch (e) {}
    try { const h = +location.hash.replace("#step-", ""); if (h >= 1 && h <= cfg.steps.length) i = h - 1; } catch (e) {}
    root.innerHTML = '<div class="focusbar row"></div><div class="rail"><button class="skip" data-nav="-1">‹</button><div class="steps"></div><button class="skip" data-nav="1">›</button></div><div class="stage"></div><div class="reveal"></div><div class="row nav"><button data-nav="-1"></button><button data-nav="1"></button><span class="muted cnt"></span></div>';
    const fb = root.querySelector(".focusbar"), sb = root.querySelector(".steps"), st = root.querySelector(".stage"), cnt = root.querySelector(".cnt"), rb = root.querySelector(".reveal");
    let beats = [];
    const joins = (el) => {
      if (el.dataset.join === "next") return true;
      if (el.classList.contains("row") && el.querySelector("button,input,select,label")) return true;
      if (el.tagName === "P" && !el.classList.contains("note")) {
        const tx = el.textContent.trim(), nx = el.nextElementSibling;
        if (!nx || nx.tagName === "P") return false;
        return /[:：]$/.test(tx) || /^[①②③④⑤⑥⑦⑧⑨⑩]/.test(tx) || tx.length <= 50 || !!el.querySelector("button,input,select");
      }
      return false;
    };
    function group(stage) {
      const body = stage.querySelector(".body"); beats = [];
      if (!body) return;
      let cur = [];
      let prevEl = null;
      [...body.children].forEach((el) => {
        const follows = !cur.length && beats.length && el.dataset.beat !== "new" &&
          (el.classList.contains("calc") || (prevEl && prevEl.classList.contains("calc") && el.tagName !== "P"));
        prevEl = el;
        if (follows) { beats[beats.length - 1].push(el); return; }
        if (el.dataset.beat === "new" && cur.length && !cur.every(joins)) { beats.push(cur); cur = []; }
        cur.push(el);
        if (!joins(el)) { beats.push(cur); cur = []; }
      });
      if (cur.length) { if (beats.length) beats[beats.length - 1].push(...cur); else beats.push(cur); }
    }
    const CIRC = "①②③④⑤⑥⑦⑧⑨⑩";
    let secs = [];
    function topicOf(g, k, n, s) {
      const ov = (s.secs && s.secs()) || (cfg.secs && cfg.secs[i] && cfg.secs[i].length === n ? cfg.secs[i] : null);
      if (ov && ov[k]) return Array.isArray(ov[k]) ? t(ov[k][0], ov[k][1]) : ov[k];
      const cap = g.find((el) => el.tagName === "P" && !el.classList.contains("note"));
      if (cap) {
        const tx = cap.textContent.replace(/\s+/g, " ").trim().replace(/^[①-⑩]\s*/, "");
        let m = tx.match(/^(.{1,26}?)[：:，,。（(；;]/);
        let tp = m ? m[1] : tx.slice(0, 22) + (tx.length > 22 ? "…" : "");
        return tp.replace(/\s+$/, "");
      }
      const hd = g.find((el) => /^H[1-6]$/.test(el.tagName)); if (hd) return hd.textContent.trim().slice(0, 24);
      if (k === n - 1 && g.every((el) => el.tagName === "P")) return t("小结", "Takeaway");
      return k === 0 ? t("看图", "The figure") : t("接着看", "Next");
    }
    function stripCaption(g) {
      const cap = g.find((el) => el.tagName === "P" && !el.classList.contains("note")); if (!cap) return;
      const tn = cap.firstChild; if (!tn || tn.nodeType !== 3) return;
      const m = tn.nodeValue.match(/^\s*[①-⑩]\s*([^：:，,。（(；;]{1,26})[：:]\s*/);
      if (m) { tn.nodeValue = tn.nodeValue.slice(m[0].length); if (!cap.textContent.trim()) cap.remove(); }
      else tn.nodeValue = tn.nodeValue.replace(/^\s*[①-⑩]\s*/, "");
    }
    function sectionize(s, stage) {
      const body = stage.querySelector(".body"); secs = [];
      if (!body || !beats.length) return;
      const n = beats.length;
      beats.forEach((g, k) => {
        const title = topicOf(g, k, n, s);
        const sec = document.createElement("section"); sec.className = "sec";
        sec.innerHTML = `<h3><button type="button" class="sech" data-sec="${k}" aria-expanded="false"><span class="secn">${CIRC[k] || k + 1}</span><span class="sect">${esc(title)}</span><span class="secc" aria-hidden="true"></span></button></h3><div class="secb"></div>`;
        body.insertBefore(sec, g[0]);
        const sb2 = sec.querySelector(".secb");
        stripCaption(g);
        g.forEach((el) => sb2.appendChild(el));
        secs.push({ sec, title });
      });
    }
    function openSet() { return rev[i] || (rev[i] = new Set([0])); }
    function apply(animate, justOpened) {
      const n = secs.length, os = openSet();
      secs.forEach((x, k) => {
        const on = all || os.has(k);
        x.sec.classList.toggle("open", on);
        x.sec.querySelector(".sech").setAttribute("aria-expanded", String(on));
        x.sec.querySelector(".secb").classList.toggle("beat-in", !!animate && k === justOpened);
      });
      if (n === 0) { rb.innerHTML = ""; return; }
      const nxt = all ? -1 : secs.findIndex((_, k) => !os.has(k));
      const last = i === cfg.steps.length - 1;
      const main = nxt >= 0
        ? `<button class="go" data-rev="1">${t("展开", "Open")} ${CIRC[nxt] || nxt + 1} ${esc(secs[nxt].title)}</button><span class="muted keys">${t("空格 / → 展开下一节", "Space / → opens the next section")}</span>`
        : (last ? `<span class="muted">${t("这一课的最后一步", "Last step of this lesson")}</span>` : `<button class="go" data-nav="1">${t("下一步 →", "Next step →")}</button>`);
      rb.innerHTML = `${main}<label class="allbox"><input type="checkbox" data-all ${all ? "checked" : ""}> ${t("全部展开", "Open all")}</label>`;
    }
    function reveal() {
      if (all) return false;
      const os = openSet(), k = secs.findIndex((_, j) => !os.has(j));
      if (k < 0) return false;
      os.add(k); apply(true, k);
      try { secs[k].sec.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } catch (e) {}
      return true;
    }
    function toggleSec(k) { const os = openSet(); if (os.has(k)) os.delete(k); else os.add(k); if (all) { all = false; try { localStorage.setItem("lvn-reveal-all", "0"); } catch (e) {} secs.forEach((_, j) => os.add(j)); os.delete(k); } apply(!all && os.has(k), k); }
    // Keep the native range input and its ancestors attached for pointer capture.
    // A rerender replaces only the siblings on the path to the slider.
    let slider=null;
    st.addEventListener("input", event=>{
      if (!event.target.matches('input[type="range"][id]')) return;
      slider=event.target;
    },true);
    st.addEventListener("input",()=>{slider=null;});
    function mergeRange(next) {
      let live=slider, fresh=next.querySelector("#"+CSS.escape(slider.id));
      if (!fresh) { st.replaceChildren(...next.childNodes); return; }
      while (live!==st) {
        const parent=live.parentNode, source=fresh.parentNode;
        while (live.previousSibling) live.previousSibling.remove();
        while (live.nextSibling) live.nextSibling.remove();
        while (fresh.previousSibling) live.before(source.firstChild);
        while (fresh.nextSibling) live.after(source.lastChild);
        live=parent;
        fresh=source;
      }
      st.querySelectorAll(".body > .sec").forEach((sec,k)=>{secs[k].sec=sec;});
    }
    function render() {
      const s = cfg.steps[i];
      if (cfg.focus && !s.noFocus) { fb.style.display = ""; fb.innerHTML = `<span class="muted">${esc(cfg.focus.label())}</span>` + cfg.focus.items().map((x) => `<button data-focus="${esc(x.id)}" class="${x.id === cfg.focus.get() ? "sel" : ""}">${esc(x.label)}</button>`).join(""); } else fb.style.display = "none";
      // Leave the step rail untouched during parameter changes and playback.
      const railKey=L()+"-"+i;
      if (sb.dataset.current!==railKey) {
        sb.dataset.current=railKey;
        sb.innerHTML = cfg.steps.map((x, k) => `<button data-step="${k}" class="${k === i ? "sel" : ""}"><span>${String(k+1).padStart(2,"0")}</span> ${esc(x.nav())}</button>`).join("");
        const current = sb.querySelector('.sel');
        current.setAttribute('aria-current','step');
        sb.scrollLeft = current.offsetLeft - (sb.clientWidth - current.offsetWidth)/2;
        root.querySelectorAll('button[data-nav]').forEach(btn=>{
          const back=btn.dataset.nav==="-1";
          btn.disabled=back?i===0:i===cfg.steps.length-1;
          btn.ariaLabel=back?t("上一步","Previous step"):t("下一步","Next step");
        });
      }
      const stage=slider ? document.createElement("div") : st;
      stage.innerHTML = `${miniStrip(cfg.at && cfg.at[i])}<div class="brief"><div class="stepno">${s.experiment?s.experiment.caption():t("第 "+(i+1)+" 步","STEP "+(i+1))+ "　/　"+cfg.steps.length}</div><h2 class="take">${s.title()}</h2>${s.cond ? `<p class="cond">${s.cond()}</p>` : ""}</div><div class="body">${s.body()}</div>`;
      root.querySelector('.nav [data-nav="-1"]').textContent = t("← 上一步", "← Back");
      root.querySelector('.nav [data-nav="1"]').textContent = t("下一步 →", "Next →");
      cnt.textContent = `${i + 1} / ${cfg.steps.length}`;
      const demo=root.querySelector(".demo");
      if (!s.experiment) demo?.remove();
      else if (!demo || demo.lang!==L()) {
        demo?.remove();
        const frame=document.createElement("iframe");
        frame.className="demo";
        frame.lang=L();
        frame.title=s.experiment.title();
        frame.src=s.experiment.url();
        frame.addEventListener("variant",e=>s.experiment.select(e.detail));
        st.before(frame);
      }
      if (!slider) s.after?.(st);
      group(stage);
      sectionize(s,stage);
      if (slider) {
        mergeRange(stage);
        s.after?.(st);
      }
      apply(false);
      try { st.dispatchEvent(new CustomEvent("lv:render", { bubbles: true })); } catch (e) {}
    }
    function goStep(k) {
      i = Math.max(0, Math.min(cfg.steps.length - 1, k));
      try { history.replaceState(null, "", "#step-" + (i + 1)); } catch (err) {}
      render();
      try { root.scrollIntoView({ block: "start", behavior: "auto" }); } catch (e) {}
    }
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || !root.contains(b)) return;
      if (b.dataset.rev) { reveal(); return; }
      if (b.dataset.sec !== undefined) { toggleSec(+b.dataset.sec); return; }
      if (b.dataset.strip) { stripOpen = !stripOpen; try { localStorage.setItem("lvn-strip-open", stripOpen ? "1" : "0"); } catch (err) {} const m = st.querySelector(".mini"); if (m) { m.classList.toggle("open", stripOpen); b.setAttribute("aria-expanded", String(stripOpen)); b.textContent = stripOpen ? t("收起", "Hide") : t("展开流程条", "Show strip"); } return; }
      if (b.dataset.step) { goStep(+b.dataset.step); return; }
      if (b.dataset.nav) { goStep(i + +b.dataset.nav); return; }
      if (b.dataset.focus !== undefined && cfg.focus) { cfg.focus.set(b.dataset.focus); render(); }
    });
    root.addEventListener("change", (e) => {
      if (e.target.matches("[data-all]")) { all = e.target.checked; try { localStorage.setItem("lvn-reveal-all", all ? "1" : "0"); } catch (err) {} apply(false); }
    });
    document.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("a,summary")) return;
      const tg = e.target, tag = tg && tg.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (tg && tg.isContentEditable)) return;
      const onButton = tag === "BUTTON";
      if (tg && tg.getAttribute && tg.getAttribute("role") === "button" && tag !== "BUTTON") return;
      if (e.key === " ") { if(onButton)return; e.preventDefault(); if (!reveal() && i < cfg.steps.length - 1) goStep(i + 1); }
      else if (e.key === "Enter") { if (onButton) return; e.preventDefault(); reveal(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); if (!reveal() && i < cfg.steps.length - 1) goStep(i + 1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); if (i > 0) goStep(i - 1); }
    });
    window.addEventListener("langchange", render);
    window.addEventListener("hashchange", () => { const h = +location.hash.replace("#step-", ""); if (h >= 1 && h <= cfg.steps.length && h - 1 !== i) goStep(h - 1); });
    render();
    return { render, go: goStep };
  }
  // In the private copy pages are addressed as .../index.html; make directory links generated at runtime follow suit.
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (!explicitIndex()) return;
    const h = a.getAttribute("href"); if (!h || /^(https?:|mailto:|#|data:)/.test(h)) return;
    const m = h.match(/^([^#?]*\/)(#.*)?$/); if (!m) return;
    e.preventDefault(); location.href = m[1] + "index.html" + (m[2] || "");
  });
  window.LV = { esc, num, big, tbl, bars, lineChart, vec, softmax, stepper, cellBg, blockSvg, pickable };
})();
