/* CS650 machine-learning calculator (Chapter 19). Every function shows its working, step by step.
   Language:   // comment      name = expression      ? expression      (one per line)
   Numbers can be decimals (0.25), fractions (6/10) or percents (75%). Lists use [ ]. */
(function () {
  "use strict";
  const fmt = (x) => {
    if (typeof x === "string") return x;
    if (Array.isArray(x)) return "[" + x.map(fmt).join(", ") + "]";
    if (!isFinite(x)) return String(x);
    if (Number.isInteger(x)) return x.toLocaleString("en-US");
    const a = Math.abs(x);
    if (a >= 1000) return (Math.round(x * 10) / 10).toLocaleString("en-US");
    if (a >= 1) return String(+x.toFixed(3));
    if (a >= 0.001) return String(+x.toFixed(4));
    return x.toExponential(2);
  };
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const L2 = (x) => Math.log(x) / Math.LN2;

  /* ---------------- tokenizer + parser ---------------- */
  function tokens(s) {
    const out = []; let i = 0;
    s = s.replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-");
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      const num = /^(\d+(?:\.\d+)?|\.\d+)(%?)/.exec(s.slice(i));
      if (num) { out.push({ t: "num", v: parseFloat(num[1]) / (num[2] ? 100 : 1) }); i += num[0].length; continue; }
      const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i));
      if (id) { out.push({ t: "id", v: id[0] }); i += id[0].length; continue; }
      const str = /^"([^"]*)"/.exec(s.slice(i));
      if (str) { out.push({ t: "str", v: str[1] }); i += str[0].length; continue; }
      if ("+-*/^(),[]".includes(c)) { out.push({ t: c }); i++; continue; }
      throw new Error(`I don't understand the symbol “${c}”.`);
    }
    return out;
  }
  function parse(src) {
    const T = tokens(src); let p = 0;
    const peek = () => T[p] || { t: "end" }, eat = (t) => { if (peek().t !== t) throw new Error(t === "end" ? "Something extra is left at the end of the line." : `Expected “${t}”.`); return T[p++]; };
    function prim() {
      const k = peek();
      if (k.t === "num") { p++; return { k: "num", v: k.v }; }
      if (k.t === "str") { p++; return { k: "str", v: k.v }; }
      if (k.t === "-") { p++; return { k: "neg", a: unary() }; }
      if (k.t === "(") { p++; const e = expr(); eat(")"); return e; }
      if (k.t === "[") { p++; const items = []; if (peek().t !== "]") { items.push(expr()); while (peek().t === ",") { p++; items.push(expr()); } } eat("]"); return { k: "list", items }; }
      if (k.t === "id") {
        p++;
        if (peek().t === "(") { p++; const args = []; if (peek().t !== ")") { args.push(expr()); while (peek().t === ",") { p++; args.push(expr()); } } eat(")"); return { k: "call", f: k.v, args }; }
        return { k: "var", v: k.v };
      }
      throw new Error("A number, a name or a bracket was expected here.");
    }
    function unary() { return prim(); }
    function pow() { const a = unary(); if (peek().t === "^") { p++; return { k: "bin", op: "^", a, b: pow() }; } return a; }
    function term() { let a = pow(); while (peek().t === "*" || peek().t === "/") { const op = T[p++].t; a = { k: "bin", op, a, b: pow() }; } return a; }
    function expr() { let a = term(); while (peek().t === "+" || peek().t === "-") { const op = T[p++].t; a = { k: "bin", op, a, b: term() }; } return a; }
    const e = expr(); eat("end"); return e;
  }

  /* ---------------- functions, each with its working ---------------- */
  const num = (x, name) => { if (typeof x !== "number" || !isFinite(x)) throw new Error(`${name} needs a number here.`); return x; };
  const counts = (args, name) => { if (!args.length) throw new Error(`${name}( ) needs at least one count, e.g. ${name}(6, 4).`); return args.map((a) => num(a, name)); };
  function entWork(cs, W, label) {
    const n = cs.reduce((a, b) => a + b, 0);
    if (n <= 0) throw new Error("The counts add up to 0.");
    const ps = cs.map((c) => c / n);
    const terms = ps.map((q) => (q === 0 || q === 1 ? 0 : -q * L2(q)));
    const H = terms.reduce((a, b) => a + b, 0);
    if (W) {
      W.push(`${label || "Group"} ${cs.map(fmt).join(" / ")}: total ${fmt(n)}, so the proportions are ${ps.map((q, i) => `${fmt(cs[i])}/${fmt(n)} = ${fmt(q)}`).join(", ")}.`);
      W.push(`H = ${ps.map((q) => (q === 0 ? "0" : `−${fmt(q)} × log₂(${fmt(q)})`)).join(" + ").replace(/\+ −/g, "− ")} = ${terms.map(fmt).join(" + ")} = <b>${fmt(H)} bit${H === 1 ? "" : "s"}</b>.` + (ps.some((q) => q === 0) ? " (A proportion of 0 contributes 0, and a pure group has entropy 0.)" : ""));
    }
    return { H, n };
  }
  const F = {
    log2: { n: "log₂(x)", f: (W, x) => { num(x, "log2"); if (x <= 0) throw new Error("log₂ needs a number above 0."); const v = L2(x); W.push(`log₂(${fmt(x)}) asks: 2 to what power gives ${fmt(x)}? Answer: ${fmt(v)}${x < 1 ? " (negative, because the number is below 1)" : ""}.`); return v; } },
    ln: { f: (W, x) => { num(x, "ln"); if (x <= 0) throw new Error("ln needs a number above 0."); const v = Math.log(x); W.push(`ln(${fmt(x)}) = ${fmt(v)} (natural log, base e ≈ 2.718).`); return v; } },
    sqrt: { f: (W, x) => { const v = Math.sqrt(num(x, "sqrt")); W.push(`√${fmt(x)} = ${fmt(v)}`); return v; } },
    round: { f: (W, x, d = 0) => Math.round(num(x, "round") * 10 ** d) / 10 ** d },
    entropy: { f: (W, ...a) => entWork(counts(a, "entropy"), W).H },
    gini: { f: (W, ...a) => {
      const cs = counts(a, "gini"); const n = cs.reduce((x, y) => x + y, 0); const ps = cs.map((c) => c / n); const sq = ps.map((q) => q * q); const g = 1 - sq.reduce((x, y) => x + y, 0);
      W.push(`Proportions: ${ps.map((q, i) => `${fmt(cs[i])}/${fmt(n)} = ${fmt(q)}`).join(", ")}.`);
      W.push(`Squares: ${sq.map(fmt).join(" + ")} = ${fmt(1 - g)}.`);
      W.push(`Gini = 1 − ${fmt(1 - g)} = <b>${fmt(g)}</b>. (0 = pure, 0.5 = a 50/50 mix of two classes.)`);
      return g; } },
    remainder: { f: (W, ...groups) => {
      if (!groups.length || groups.some((g) => !Array.isArray(g))) throw new Error("remainder( ) takes the child groups as lists, e.g. remainder([4, 0], [2, 4]).");
      const tot = groups.reduce((s, g) => s + g.reduce((a, b) => a + b, 0), 0); let R = 0; const parts = [];
      groups.forEach((g, i) => { const { H, n } = entWork(g.map((x) => num(x, "remainder")), W, `Child ${i + 1}`); R += (n / tot) * H; parts.push(`${fmt(n)}/${fmt(tot)} × ${fmt(H)}`); });
      W.push(`Remainder = weighted average = ${parts.join(" + ")} = <b>${fmt(R)} bits</b>.`); return R; } },
    gain: { f: (W, parent, ...kids) => {
      if (!Array.isArray(parent) || !kids.length || kids.some((g) => !Array.isArray(g))) throw new Error("gain( ) takes the parent first, then each child, all as lists: gain([6, 4], [4, 0], [2, 4]).");
      const P = entWork(parent.map((x) => num(x, "gain")), W, "Parent");
      const tot = kids.reduce((s, g) => s + g.reduce((a, b) => a + b, 0), 0);
      if (Math.abs(tot - P.n) > 1e-9) throw new Error(`The children hold ${fmt(tot)} examples but the parent holds ${fmt(P.n)}. Every example must go to exactly one child.`);
      let R = 0; const parts = [];
      kids.forEach((g, i) => { const { H, n } = entWork(g.map((x) => num(x, "gain")), W, `Child ${i + 1}`); R += (n / tot) * H; parts.push(`${fmt(n)}/${fmt(tot)} × ${fmt(H)}`); });
      W.push(`Remainder (weighted entropy of the children) = ${parts.join(" + ")} = ${fmt(R)}.`);
      W.push(`Gain = parent − remainder = ${fmt(P.H)} − ${fmt(R)} = <b>${fmt(P.H - R)} bits</b>.`);
      return P.H - R; } },
    mean: { f: (W, ...a) => { const xs = a.flat().map((x) => num(x, "mean")); const v = xs.reduce((s, x) => s + x, 0) / xs.length; W.push(`(${xs.map(fmt).join(" + ")}) / ${xs.length} = <b>${fmt(v)}</b>`); return v; } },
    sse: { f: (W, ...a) => { const xs = a.flat().map((x) => num(x, "sse")); const sq = xs.map((x) => x * x); const v = sq.reduce((s, x) => s + x, 0);
      W.push(`Square each miss: ${xs.map((x, i) => `(${fmt(x)})² = ${fmt(sq[i])}`).join(", ")}.`); W.push(`Add them: ${sq.map(fmt).join(" + ")} = <b>${fmt(v)}</b>. No miss can cancel another, and big misses count most.`); return v; } },
    mae: { f: (W, ...a) => { const xs = a.flat().map((x) => num(x, "mae")); const v = xs.reduce((s, x) => s + Math.abs(x), 0); W.push(`Absolute misses: ${xs.map((x) => fmt(Math.abs(x))).join(" + ")} = <b>${fmt(v)}</b>.`); return v; } },
    predict: { f: (W, w1, w0, x) => { const v = num(w1, "predict") * num(x, "predict") + num(w0, "predict"); W.push(`h(x) = w₁·x + w₀ = ${fmt(w1)} × ${fmt(x)} + ${fmt(w0)} = <b>${fmt(v)}</b>.`); return v; } },
    step: { f: (W, w, alpha, slope) => { num(w, "step"); num(alpha, "step"); num(slope, "step"); const d = alpha * slope, v = w - d;
      W.push(`Step size × slope = ${fmt(alpha)} × ${fmt(slope)} = ${fmt(d)}.`);
      W.push(`New weight = old − that = ${fmt(w)} − ${fmt(d)} = <b>${fmt(v)}</b>. ${slope > 0 ? "The slope is positive (loss rises to the right), so the weight moves left." : slope < 0 ? "The slope is negative (loss falls to the right), so the weight moves right." : "The slope is 0: we are at the bottom, so nothing moves."}`); return v; } },
    sigmoid: { f: (W, z) => { num(z, "sigmoid"); const e = Math.exp(-z), v = 1 / (1 + e);
      W.push(`e^(−${fmt(z)}) = ${fmt(e)}.`); W.push(`σ(${fmt(z)}) = 1 / (1 + ${fmt(e)}) = <b>${fmt(v)}</b>, a confidence between 0 and 1.${z === 0 ? " A score of 0 sits exactly on the boundary." : ""}`); return v; } },
    dist: { f: (W, a, b) => { if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) throw new Error("dist( ) takes two lists of the same length: dist([38.5, 14], [37.9, 11])."); const d = a.map((x, i) => num(x, "dist") - num(b[i], "dist")); const sq = d.map((x) => x * x); const v = Math.sqrt(sq.reduce((s, x) => s + x, 0));
      W.push(`Differences: ${d.map(fmt).join(", ")}. Squares: ${sq.map(fmt).join(" + ")} = ${fmt(sq.reduce((s, x) => s + x, 0))}.`); W.push(`Distance = √${fmt(sq.reduce((s, x) => s + x, 0))} = <b>${fmt(v)}</b>.` + (sq.length > 1 && Math.max(...sq) > 0.9 * sq.reduce((s, x) => s + x, 0) ? " One feature supplies almost all of the distance: check its scale." : "")); return v; } },
    knn: { f: (W, k, ...pts) => { num(k, "knn"); if (!pts.length || pts.some((p) => !Array.isArray(p) || p.length !== 2)) throw new Error("knn( ) takes k, then one [distance, Label] per stored case: knn(3, [0.8, Yes], [1.3, No]).");
      const s = pts.map((p) => ({ d: num(p[0], "knn"), y: String(p[1]) })).sort((a, b) => a.d - b.d); const near = s.slice(0, k); const tally = {}; near.forEach((x) => (tally[x.y] = (tally[x.y] || 0) + 1));
      const best = Object.entries(tally).sort((a, b) => b[1] - a[1]); const tie = best.length > 1 && best[0][1] === best[1][1];
      W.push(`Sorted by distance: ${s.map((x, i) => (i < k ? `<b>${fmt(x.d)} ${x.y}</b>` : `${fmt(x.d)} ${x.y}`)).join(", ")}.`);
      W.push(`The ${k} nearest vote: ${best.map(([y, c]) => `${y} ${c}`).join(", ")}. ${tie ? "It's a tie, so use an odd k or break ties by distance." : `Prediction: <b>${best[0][0]}</b>.`}`);
      return tie ? "tie" : best[0][0]; } },
    majority: { f: (W, n, p) => { num(n, "majority"); num(p, "majority"); if (n % 2 === 0) throw new Error("Use an odd number of voters so there is always a majority."); let s = 0; const need = (n + 1) / 2; const C = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = (r * (a - b + i)) / i; return r; };
      const rows = []; for (let j = need; j <= n; j++) { const t = C(n, j) * p ** j * (1 - p) ** (n - j); s += t; rows.push(`${j} right: ${fmt(t)}`); }
      W.push(`${n} independent voters, each right with probability ${fmt(p)}. The vote is right when at least ${need} of them are right.`); W.push(rows.join(" · ")); W.push(`Total = <b>${fmt(s)}</b>, versus ${fmt(p)} for one voter alone.`); return s; } },
    precision: { f: (W, tp, fp) => { const v = tp / (tp + fp); W.push(`Of the ${fmt(tp + fp)} cases flagged, ${fmt(tp)} were real: ${fmt(tp)} ÷ ${fmt(tp + fp)} = <b>${fmt(v)}</b>.`); return v; } },
    recall: { f: (W, tp, fn) => { const v = tp / (tp + fn); W.push(`Of the ${fmt(tp + fn)} real cases, ${fmt(tp)} were caught: ${fmt(tp)} ÷ ${fmt(tp + fn)} = <b>${fmt(v)}</b>.`); return v; } },
    accuracy: { f: (W, tp, fp, fn, tn) => { const n = tp + fp + fn + tn, v = (tp + tn) / n; W.push(`Correct = TP + TN = ${fmt(tp)} + ${fmt(tn)} = ${fmt(tp + tn)} out of ${fmt(n)}: <b>${fmt(v)}</b>.`); return v; } },
    fpr: { f: (W, fp, tn) => { const v = fp / (fp + tn); W.push(`Of the ${fmt(fp + tn)} truly negative cases, ${fmt(fp)} were wrongly flagged: ${fmt(fp)} ÷ ${fmt(fp + tn)} = <b>${fmt(v)}</b>.`); return v; } },
    pac: { f: (W, eps, delta, H) => { const a = Math.log(1 / delta), b = Math.log(H), v = (1 / eps) * (a + b);
      W.push(`1/ε = 1/${fmt(eps)} = ${fmt(1 / eps)}. ln(1/δ) = ln(${fmt(1 / delta)}) = ${fmt(a)}. ln|H| = ln(${fmt(H)}) = ${fmt(b)}.`);
      W.push(`N ≥ ${fmt(1 / eps)} × (${fmt(a)} + ${fmt(b)}) = ${fmt(v)}, so at least <b>${Math.ceil(v - 1e-9).toLocaleString("en-US")}</b> examples.`); return Math.ceil(v - 1e-9); } },
    survive: { f: (W, eps, N) => { const v = (1 - eps) ** N; W.push(`A bad rule is right on one example with probability at most 1 − ${fmt(eps)} = ${fmt(1 - eps)}. Surviving ${fmt(N)} in a row: ${fmt(1 - eps)}^${fmt(N)} = <b>${fmt(v)}</b>.`); return v; } },
    cost: { f: (W, loss, lambda, cx) => { const v = loss + lambda * cx; W.push(`Cost = loss + λ × complexity = ${fmt(loss)} + ${fmt(lambda)} × ${fmt(cx)} = ${fmt(loss)} + ${fmt(lambda * cx)} = <b>${fmt(v)}</b>.`); return v; } },
    wloss: { f: (W, misses, missCost, alarms, alarmCost) => { const v = misses * missCost + alarms * alarmCost; W.push(`${fmt(misses)} misses × ${fmt(missCost)} + ${fmt(alarms)} false alarms × ${fmt(alarmCost)} = ${fmt(misses * missCost)} + ${fmt(alarms * alarmCost)} = <b>${fmt(v)}</b>.`); return v; } },
    l1: { f: (W, ws) => { if (!Array.isArray(ws)) throw new Error("l1( ) takes a list of weights: l1([4.2, 2.5, 0.3])."); const v = ws.reduce((s, x) => s + Math.abs(x), 0); W.push(`|${ws.map(fmt).join("| + |")}| = <b>${fmt(v)}</b>.`); return v; } },
    l2: { f: (W, ws) => { if (!Array.isArray(ws)) throw new Error("l2( ) takes a list of weights: l2([4.2, 2.5, 0.3])."); const sq = ws.map((x) => x * x), v = sq.reduce((s, x) => s + x, 0); W.push(`${ws.map((x) => `${fmt(x)}²`).join(" + ")} = ${sq.map(fmt).join(" + ")} = <b>${fmt(v)}</b>.`); return v; } }
  };
  const HELP = Object.keys(F).join(", ");

  function evaluate(e, env, W) {
    switch (e.k) {
      case "num": return e.v;
      case "str": return e.v;
      case "neg": return -num(evaluate(e.a, env, W), "minus");
      case "list": return e.items.map((x) => evaluate(x, env, W));
      case "var": if (e.v in env) return env[e.v]; if (/^[A-Z]/.test(e.v)) return e.v; throw new Error(`“${e.v}” has no value yet. Set it on an earlier line, e.g. ${e.v} = 0.5.`);
      case "bin": { const a = num(evaluate(e.a, env, W), e.op), b = num(evaluate(e.b, env, W), e.op);
        return e.op === "+" ? a + b : e.op === "-" ? a - b : e.op === "*" ? a * b : e.op === "/" ? (b === 0 ? (() => { throw new Error("Division by 0."); })() : a / b) : a ** b; }
      case "call": { const fn = F[e.f]; if (!fn) throw new Error(`There is no function called ${e.f}( ). Available: ${HELP}.`);
        const args = e.args.map((x) => evaluate(x, env, W)); return fn.f(W, ...args); }
    }
  }

  function calc(text) {
    const env = {}, answers = [];
    text.split(/\r?\n/).forEach((raw, i) => {
      const line = raw.replace(/\/\/.*$/, "").trim(); if (!line) return;
      try {
        if (line.startsWith("?")) {
          const src = line.slice(1).trim(); const W = []; const v = evaluate(parse(src), env, W);
          answers.push({ q: src, v, show: fmt(v), work: W });
        } else {
          const m = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/.exec(line);
          if (!m) throw new Error("Each line is either name = value, or a question that starts with ?.");
          env[m[1]] = evaluate(parse(m[2]), env, []);
        }
      } catch (err) { throw new Error(`Line ${i + 1}: ${err.message}`); }
    });
    if (!answers.length) throw new Error("Add a question line that starts with ?, for example: ? entropy(6, 4)");
    const last = answers[answers.length - 1].v;
    return { kind: "ml", answers, vars: env, value: typeof last === "number" ? r3(last) : last, count: answers.length };
  }

  const api = { calc, fmt, parse };
  if (typeof window !== "undefined") window.MLEngine = api;
  if (typeof module !== "undefined") module.exports = api;
})();
