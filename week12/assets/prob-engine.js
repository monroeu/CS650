/* CS650 probability engine (Chapter 12) for the Try it workspace.  window.PREngine
   A small language for discrete probability models:

     Var Weather: sun, rain, cloud, snow     multi-valued variable (Boolean variables need no declaration)
     P(cavity, toothache, catch) = 0.108     a full-joint entry (every variable assigned), or …
     P(cavity) = 0.2                         a prior, and …
     P(toothache | cavity) = 0.6             a conditional (the model becomes a product of these)
     Known: pit13 ∨ pit22                    a logical fact that is certainly true (conditions every query)
     ? P(Cavity | toothache)                 a distribution (Capitalized variable on the left)
     ? P(cavity ∨ toothache)                 a number
     ? independent(Toothache, Catch | Cavity)
     ? odds(cavity | test)

   Literals: cavity means Cavity = true, ¬cavity means Cavity = false; Weather = rain for other variables.
   Keyboard: ~ or ! for ¬, & or "and" for ∧ (a comma also means ∧), "or" for ∨, => for ⇒, <=> for ⇔. */
(function () {
  "use strict";
  const EPS = 1e-9;
  const r3 = (x) => (x !== 0 && Math.abs(x) < 0.01 && isFinite(x)) ? +x.toPrecision(2) : Math.round(x * 1000) / 1000;
  const fmt = (x) => { if (!isFinite(x)) return String(x); const a = Math.abs(x);
    if (a !== 0 && a < 0.001) return x.toPrecision(3); return String(Math.round(x * 10000) / 10000); };

  /* ---------------- numbers: 0.2 · .2 · 1/50000 · 2% · 1e-3 ---------------- */
  function num(s) {
    s = s.trim().replace(/,/g, "");
    let m;
    if ((m = s.match(/^([0-9.eE+-]+)\s*%$/))) return +m[1] / 100;
    if ((m = s.match(/^([0-9.eE+-]+)\s*\/\s*([0-9.eE+-]+)$/))) return +m[1] / +m[2];
    if (/^[0-9.eE+-]+$/.test(s) && !isNaN(+s)) return +s;
    throw new Error(`“${s}” is not a number. Write a decimal (0.2), a fraction (1/50000) or a percent (2%).`);
  }

  /* ---------------- tokenizer ---------------- */
  function tokenize(s) {
    const out = []; let i = 0;
    const two = { "=>": "⇒", "<=>": "⇔", "->": "⇒", "!=": "≠" };
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (s.startsWith("<=>", i)) { out.push("⇔"); i += 3; continue; }
      if (s.startsWith("=>", i) || s.startsWith("->", i)) { out.push(two[s.slice(i, i + 2)]); i += 2; continue; }
      if ("¬~!".includes(c)) { out.push("¬"); i++; continue; }
      if ("∧&,".includes(c)) { out.push("∧"); i++; continue; }
      if ("∨".includes(c)) { out.push("∨"); i++; continue; }
      if ("()|=⇒⇔".includes(c)) { out.push(c); i++; continue; }
      const m = s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
      if (m) { const w = m[0]; const lw = w.toLowerCase();
        if (lw === "and") out.push("∧"); else if (lw === "or") out.push("∨"); else if (lw === "not") out.push("¬"); else out.push({ id: w });
        i += w.length; continue; }
      throw new Error(`Unexpected character “${c}” in: ${s}`);
    }
    return out;
  }

  /* ---------------- model: variables and literals ---------------- */
  function Model() { this.vars = []; this.byKey = {}; this.valueOwner = {}; }
  Model.prototype.declare = function (name, values) {
    const k = name.toLowerCase();
    if (this.byKey[k]) { const v = this.byKey[k]; if (values) { v.values = values; v.bool = false; } return v; }
    const v = { name: name[0].toUpperCase() + name.slice(1), values: values || [true, false], bool: !values };
    this.byKey[k] = v; this.vars.push(v);
    return v;
  };
  Model.prototype.reindexValues = function () {
    this.valueOwner = {};
    this.vars.forEach((v) => { if (!v.bool) v.values.forEach((x) => { const k = String(x).toLowerCase(); this.valueOwner[k] = this.valueOwner[k] ? "?" : v; }); });
  };
  const showLit = (v, val) => v.bool ? (val ? v.name.toLowerCase() : "¬" + v.name.toLowerCase()) : `${v.name} = ${val}`;

  /* formula AST: {t:"lit", v, val} | {t:"not", a} | {t:"and"|"or"|"imp"|"iff", a, b} | {t:"true"} */
  function parseFormula(tokens, M, create) {
    let i = 0;
    const peek = () => tokens[i], eat = (x) => { if (tokens[i] !== x) throw new Error(`Expected “${x}”`); i++; };
    function atom() {
      const t = peek();
      if (t === "¬") { i++; return { t: "not", a: atom() }; }
      if (t === "(") { i++; const e = iff(); eat(")"); return e; }
      if (t && t.id) {
        i++;
        if (tokens[i] === "=") { i++; const val = tokens[i]; if (!val || !val.id) throw new Error(`Write a value after “${t.id} =”`); i++;
          let v = M.byKey[t.id.toLowerCase()];
          if (!v) { if (!create) throw new Error(`Unknown variable ${t.id}.`); v = M.declare(t.id); }
          if (v.bool) { const b = /^(true|t|yes|1)$/i.test(val.id) ? true : /^(false|f|no|0)$/i.test(val.id) ? false : null;
            if (b === null) throw new Error(`${v.name} is true/false, so write ${v.name} = true or ${v.name} = false.`); return { t: "lit", v, val: b }; }
          const hit = v.values.find((x) => String(x).toLowerCase() === val.id.toLowerCase());
          if (hit == null) throw new Error(`${v.name} has no value “${val.id}”. Its values are: ${v.values.join(", ")}.`);
          return { t: "lit", v, val: hit }; }
        const k = t.id.toLowerCase();
        if (k === "true" || t.id === "⊤") return { t: "true" };
        const own = M.valueOwner[k];
        if (own && own !== "?" && !M.byKey[k]) return { t: "lit", v: own, val: own.values.find((x) => String(x).toLowerCase() === k) };
        let v = M.byKey[k];
        if (!v) { if (!create) throw new Error(`Unknown name “${t.id}”. Give it a probability first, e.g. P(${k}) = 0.5.`); v = M.declare(t.id); }
        if (!v.bool) throw new Error(`${v.name} has several values; write ${v.name} = ${v.values[0]}.`);
        return { t: "lit", v, val: true };
      }
      throw new Error(t ? `Unexpected “${t.id || t}”` : "The sentence ends too early");
    }
    function and() { let a = atom(); while (peek() === "∧") { i++; a = { t: "and", a, b: atom() }; } return a; }
    function or() { let a = and(); while (peek() === "∨") { i++; a = { t: "or", a, b: and() }; } return a; }
    function imp() { const a = or(); if (peek() === "⇒") { i++; return { t: "imp", a, b: imp() }; } return a; }
    function iff() { let a = imp(); while (peek() === "⇔") { i++; a = { t: "iff", a, b: imp() }; } return a; }
    const e = iff();
    if (i < tokens.length) throw new Error(`Unexpected “${tokens[i].id || tokens[i]}”`);
    return e;
  }
  function holds(f, w) {
    switch (f.t) {
      case "true": return true;
      case "lit": return w.get(f.v) === f.val;
      case "not": return !holds(f.a, w);
      case "and": return holds(f.a, w) && holds(f.b, w);
      case "or": return holds(f.a, w) || holds(f.b, w);
      case "imp": return !holds(f.a, w) || holds(f.b, w);
      case "iff": return holds(f.a, w) === holds(f.b, w);
    }
  }
  function show(f) {
    switch (f.t) {
      case "true": return "⊤";
      case "lit": return showLit(f.v, f.val);
      case "not": return "¬" + (f.a.t === "lit" || f.a.t === "not" ? show(f.a) : "(" + show(f.a) + ")");
      case "and": { const p = (g) => (g.t === "or" ? "(" + show(g) + ")" : show(g)); return p(f.a) + " ∧ " + p(f.b); }
      case "or": return show(f.a) + " ∨ " + show(f.b);
      case "imp": return "(" + show(f.a) + " ⇒ " + show(f.b) + ")";
      case "iff": return "(" + show(f.a) + " ⇔ " + show(f.b) + ")";
    }
  }
  /* a conjunction of literals → list of [v, val]; null if it is not a plain conjunction */
  function litList(f) {
    if (f.t === "true") return [];
    if (f.t === "lit") return [[f.v, f.val]];
    if (f.t === "not" && f.a.t === "lit" && f.a.v.bool) return [[f.a.v, !f.a.val]];
    if (f.t === "and") { const a = litList(f.a), b = litList(f.b); return a && b ? a.concat(b) : null; }
    return null;
  }

  /* split "P( A | B )" or "odds( … )" into its inside */
  function inside(s, fn) {
    const m = s.match(new RegExp("^\\s*" + fn + "\\s*\\((.*)\\)\\s*$", "i"));
    return m ? m[1] : null;
  }
  function splitBar(s) {
    let depth = 0;
    for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === "(") depth++; else if (c === ")") depth--; else if (c === "|" && depth === 0) return [s.slice(0, i), s.slice(i + 1)]; }
    return [s, null];
  }

  /* ---------------- parse a whole program ---------------- */
  function parse(text) {
    const M = new Model(); const stmts = [], known = [], queries = [];
    const lines = text.split(/\r?\n/).map((l) => l.replace(/\/\/.*$/, "").replace(/#.*$/, "").trim()).filter(Boolean);
    // first pass: declarations, so values are known before anything else is read
    lines.forEach((l) => {
      let m;
      if ((m = l.match(/^Var\s+([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.+)$/i))) {
        const vals = m[2].split(",").map((x) => x.trim()).filter(Boolean);
        if (vals.length < 2) throw new Error(`${m[1]} needs at least two values.`);
        M.declare(m[1], vals);
      } else if ((m = l.match(/^Vars\s*:\s*(.+)$/i))) m[1].split(",").map((x) => x.trim()).filter(Boolean).forEach((n) => M.declare(n));
    });
    M.reindexValues();
    lines.forEach((l) => {
      if (/^Vars?\b/i.test(l)) return;
      let m;
      if (l.startsWith("?")) { queries.push(l.slice(1).trim()); return; }
      if ((m = l.match(/^(Known|Given|Evidence)\s*:\s*(.+)$/i))) { known.push({ src: m[2], f: null }); return; }
      if ((m = l.match(/^P\s*\((.*)\)\s*=\s*(.+)$/i))) {
        const [lhs, rhs] = splitBar(m[1]);
        const L = parseFormula(tokenize(lhs), M, true), Rr = rhs != null ? parseFormula(tokenize(rhs), M, true) : { t: "true" };
        const p = num(m[2]);
        if (p < -EPS || p > 1 + EPS) throw new Error(`P(${m[1].trim()}) = ${m[2].trim()} is not between 0 and 1.`);
        stmts.push({ src: l, L, R: Rr, cond: rhs != null, p });
        return;
      }
      throw new Error(`I can't read this line: “${l}”. Lines start with P( … ) =, Var, Known:, or ? for a question.`);
    });
    known.forEach((k) => { k.f = parseFormula(tokenize(k.src), M, false); });
    return { M, stmts, known, queries };
  }

  /* ---------------- build the joint distribution ---------------- */
  function worldsOf(vars) {
    const out = [[]];
    vars.forEach((v) => { const n = out.length; for (let i = 0; i < n; i++) { const base = out.shift(); v.values.forEach((x) => out.push(base.concat([x]))); } });
    return out;
  }
  function build(P) {
    const { M, stmts } = P, V = M.vars;
    if (!V.length) throw new Error("No variables yet. Start with a line such as P(cavity) = 0.2.");
    const size = V.reduce((a, v) => a * v.values.length, 1);
    if (size > 70000) throw new Error(`${size.toLocaleString()} possible worlds is too many for this workspace. Use fewer variables.`);
    const idx = new Map(V.map((v, i) => [v, i]));
    const mk = (vals) => { const w = new Map(); V.forEach((v, i) => w.set(v, vals[i])); return w; };
    const all = worldsOf(V).map((vals) => ({ vals, w: mk(vals), p: 0 }));
    const fullJoint = V.length > 1 && stmts.length && stmts.every((s) => { if (s.cond) return false; const ls = litList(s.L); return ls && ls.length === V.length && new Set(ls.map((x) => x[0])).size === V.length; });
    const info = { mode: fullJoint ? "joint" : "network", size, jointParams: size - 1, notes: [] };
    if (fullJoint) {
      const seen = new Map();
      stmts.forEach((s) => { const ls = litList(s.L); const key = V.map((v) => ls.find((x) => x[0] === v)[1]).join("|");
        if (seen.has(key)) throw new Error(`Two entries for the same world: ${s.src}`); seen.set(key, s.p); });
      all.forEach((x) => { const k = x.vals.join("|"); if (seen.has(k)) x.p = seen.get(k); else x.missing = true; });
      const miss = all.filter((x) => x.missing);
      if (miss.length) throw new Error(`The joint table needs ${size} entries but ${miss.length} ${miss.length === 1 ? "is" : "are"} missing, for example P(${V.map((v, i) => showLit(v, miss[0].vals[i])).join(", ")}).`);
      info.params = size - 1; info.factors = null;
    } else {
      // conditional tables: each statement is P(one literal | conjunction of literals)
      const cpt = new Map(); // var -> {parents:[...], rows: Map(key -> Map(val -> p))}
      stmts.forEach((s) => {
        const L = litList(s.L); const R = litList(s.R);
        if (!L || L.length !== 1) throw new Error(`In a model built from priors and conditionals, the left side must be one variable: ${s.src}`);
        if (!R) throw new Error(`Write the condition as literals joined by ∧ (or commas): ${s.src}`);
        const [v, val] = L[0]; const par = R.map((x) => x[0]);
        if (par.includes(v)) throw new Error(`${v.name} can't depend on itself: ${s.src}`);
        let t = cpt.get(v);
        if (!t) { t = { parents: par.slice().sort((a, b) => idx.get(a) - idx.get(b)), rows: new Map() }; cpt.set(v, t); }
        const same = t.parents.length === par.length && par.every((p) => t.parents.includes(p));
        if (!same) throw new Error(`Every P(${v.name.toLowerCase()} | …) must condition on the same variables. ${s.src} uses ${par.map((p) => p.name).join(", ") || "none"}, but an earlier line uses ${t.parents.map((p) => p.name).join(", ") || "none"}.`);
        const key = t.parents.map((p) => R.find((x) => x[0] === p)[1]).join("|");
        if (!t.rows.has(key)) t.rows.set(key, new Map());
        t.rows.get(key).set(val, s.p);
      });
      V.forEach((v) => { if (!cpt.has(v)) throw new Error(`There is no probability for ${v.name}. Add a line like P(${v.bool ? v.name.toLowerCase() : v.name + " = " + v.values[0]}) = … .`); });
      // check cycles
      const state = new Map(); const order = [];
      const visit = (v, path) => { if (state.get(v) === 2) return; if (state.get(v) === 1) throw new Error(`The conditionals form a loop: ${path.concat(v).map((x) => x.name).join(" → ")}.`);
        state.set(v, 1); cpt.get(v).parents.forEach((p) => visit(p, path.concat(v))); state.set(v, 2); order.push(v); };
      V.forEach((v) => visit(v, []));
      // complete and check every row
      let params = 0;
      cpt.forEach((t, v) => {
        const combos = worldsOf(t.parents);
        combos.forEach((pc) => {
          const key = pc.join("|"); const row = t.rows.get(key);
          const cond = t.parents.map((p, i) => showLit(p, pc[i])).join(", ");
          const lab = `P(${v.name.toLowerCase()}${cond ? " | " + cond : ""})`;
          if (!row) throw new Error(`Missing ${lab}. Give one number for every combination of ${t.parents.map((p) => p.name).join(" and ")}.`);
          const given = v.values.filter((x) => row.has(x));
          if (given.length === v.values.length - 1) { const rest = v.values.find((x) => !row.has(x)); row.set(rest, 1 - given.reduce((a, x) => a + row.get(x), 0)); }
          else if (given.length < v.values.length - 1) throw new Error(`For ${v.name}${cond ? " given " + cond : ""}, give probabilities for at least ${v.values.length - 1} of its values.`);
          const sum = v.values.reduce((a, x) => a + row.get(x), 0);
          if (Math.abs(sum - 1) > 1e-6) throw new Error(`The probabilities for ${v.name}${cond ? " given " + cond : ""} add up to ${fmt(sum)}, not 1.`);
          if (v.values.some((x) => row.get(x) < -EPS)) throw new Error(`A probability for ${v.name}${cond ? " given " + cond : ""} comes out negative.`);
          params += v.values.length - 1;
        });
      });
      all.forEach((x) => { let p = 1; cpt.forEach((t, v) => { const key = t.parents.map((q) => x.w.get(q)).join("|"); p *= t.rows.get(key).get(x.w.get(v)); }); x.p = p; });
      info.params = params; info.factors = V.map((v) => ({ v: v.name, parents: cpt.get(v).parents.map((p) => p.name) }));
    }
    const total = all.reduce((a, x) => a + x.p, 0);
    if (all.some((x) => x.p < -EPS)) throw new Error("A world has a negative probability. Check your numbers.");
    if (Math.abs(total - 1) > 1e-6) throw new Error(`All the worlds together add up to ${fmt(total)}, not 1. ${fullJoint ? "Check the joint entries." : ""}`);
    return { V, all, info, total };
  }

  /* ---------------- answering queries ---------------- */
  const sumWhere = (all, f) => all.reduce((a, x) => a + (f(x.w) ? x.p : 0), 0);
  function answer(P, J, qsrc) {
    const { M } = P; let s = qsrc.trim();
    const K = P.known.map((k) => k.f); const known = (w) => K.every((f) => holds(f, w));
    const knownTxt = P.known.map((k) => show(k.f));
    const wrap = (parts) => parts.length > 1 ? parts.map((x) => (/[∨⇒⇔]/.test(x) && !/^\(.*\)$/.test(x) ? "(" + x + ")" : x)) : parts;
    let m;
    if ((m = inside(s, "independent")) != null) {
      const [lhs, rhs] = splitBar(m);
      const names = lhs.split(/,/).map((x) => x.trim()).filter(Boolean);
      if (names.length !== 2) throw new Error("Write independent(X, Y) or independent(X, Y | Z) with two variables before the bar.");
      const get = (n) => { const v = M.byKey[n.toLowerCase()]; if (!v) throw new Error(`Unknown variable ${n}.`); return v; };
      const X = get(names[0]), Y = get(names[1]);
      const Z = rhs ? rhs.split(/,|∧|&/).map((x) => x.trim()).filter(Boolean).map(get) : [];
      const rows = []; let ok = true;
      worldsOf(Z).forEach((zc) => {
        const zf = (w) => known(w) && Z.every((v, i) => w.get(v) === zc[i]);
        const pz = sumWhere(J.all, zf); if (pz < EPS) return;
        X.values.forEach((xv) => Y.values.forEach((yv) => {
          const pxy = sumWhere(J.all, (w) => zf(w) && w.get(X) === xv && w.get(Y) === yv) / pz;
          const px = sumWhere(J.all, (w) => zf(w) && w.get(X) === xv) / pz, py = sumWhere(J.all, (w) => zf(w) && w.get(Y) === yv) / pz;
          const same = Math.abs(pxy - px * py) < 1e-6; if (!same) ok = false;
          rows.push({ cond: Z.map((v, i) => showLit(v, zc[i])).join(", "), x: showLit(X, xv), y: showLit(Y, yv), pxy, px, py, prod: px * py, same });
        }));
      });
      return { type: "indep", q: `independent(${X.name}, ${Y.name}${Z.length ? " | " + Z.map((v) => v.name).join(", ") : ""})`, indep: ok, value: ok, rows, known: knownTxt };
    }
    const isOdds = (m = inside(s, "odds")) != null;
    if (!isOdds) { m = inside(s, "P"); if (m == null) throw new Error(`Write the question as ? P( … ), ? odds( … ) or ? independent( … ): “${s}”`); }
    const [lhs, rhs] = splitBar(m);
    const E = rhs != null ? parseFormula(tokenize(rhs), M, false) : { t: "true" };
    const ev = (w) => known(w) && holds(E, w);
    const pe = sumWhere(J.all, ev);
    const evTxt = wrap([rhs != null ? show(E) : null].concat(knownTxt).filter(Boolean)).join(" ∧ ");
    if (pe < EPS) throw new Error(`The evidence ${evTxt || "⊤"} has probability 0, so nothing can be conditioned on it.`);
    const lt = lhs.trim(); const v = /^[A-Z][A-Za-z0-9_]*$/.test(lt) ? M.byKey[lt.toLowerCase()] : null;
    const evWorlds = J.all.filter((x) => ev(x.w));
    if (v && !isOdds) { // distribution
      const un = v.values.map((val) => ({ val, lab: showLit(v, val), p: sumWhere(J.all, (w) => ev(w) && w.get(v) === val) }));
      const tot = un.reduce((a, x) => a + x.p, 0);
      un.forEach((x) => { x.post = x.p / tot; });
      return { type: "dist", q: `𝐏(${v.name}${evTxt ? " | " + evTxt : ""})`, v: v.name, dist: un.map((x) => ({ value: String(x.val), label: x.lab, unnorm: x.p, p: x.post })),
        alpha: 1 / tot, evidence: evTxt, value: r3(un[0].post), values: un.map((x) => r3(x.post)), nEv: evWorlds.length, worlds: evWorlds.length <= 16 ? evWorlds.map((x) => ({ show: J.V.map((u) => showLit(u, x.w.get(u))).join(", "), p: x.p, hit: x.w.get(v) })) : null, prior: v.values.map((val) => r3(sumWhere(J.all, (w) => known(w) && w.get(v) === val) / sumWhere(J.all, known))) };
    }
    const Q = parseFormula(tokenize(lhs), M, false);
    const pq = sumWhere(J.all, (w) => ev(w) && holds(Q, w));
    const val = pq / pe;
    const worlds = evWorlds.length <= 16 ? evWorlds.map((x) => ({ show: J.V.map((u) => showLit(u, x.w.get(u))).join(", "), p: x.p, hit: holds(Q, x.w) })) : null;
    if (isOdds) {
      const pn = pe - pq; const o = pn < EPS ? Infinity : pq / pn;
      const qOnly = sumWhere(J.all, (w) => known(w) && holds(Q, w)), base = sumWhere(J.all, known);
      const prior = qOnly / base, priorOdds = prior / (1 - prior);
      const lr = rhs != null ? (sumWhere(J.all, (w) => known(w) && holds(Q, w) && holds(E, w)) / qOnly) / (sumWhere(J.all, (w) => known(w) && !holds(Q, w) && holds(E, w)) / (base - qOnly)) : 1;
      return { type: "odds", q: `odds(${show(Q)}${evTxt ? " | " + evTxt : ""})`, odds: o, value: r3(o), prob: r3(val), priorOdds, lr, lrR: r3(lr), prior };
    }
    return { type: "prob", q: `P(${show(Q)}${evTxt ? " | " + evTxt : ""})`, value: r3(val), exact: val, num: pq, den: pe, cond: evTxt !== "", worlds };
  }

  function ask(text) {
    const P = parse(text); const J = build(P);
    if (!P.queries.length) throw new Error("Add a question on its own line, for example: ? P(Cavity | toothache)");
    const answers = P.queries.map((q) => answer(P, J, q));
    const last = answers[answers.length - 1];
    return { kind: "prob", mode: J.info.mode, vars: J.V.map((v) => ({ name: v.name, values: v.values.map(String) })), worlds: J.info.size,
      params: J.info.params, jointParams: J.info.jointParams, factors: J.info.factors, known: P.known.map((k) => show(k.f)),
      answers, value: last.value, indep: last.indep, n: answers.length };
  }
  function table(text) {
    const P = parse(text); const J = build(P);
    if (J.info.size > 256) throw new Error(`The table would have ${J.info.size} rows; that is too many to show. Ask questions with ▶ instead.`);
    const K = P.known.map((k) => k.f);
    return { kind: "probtable", mode: J.info.mode, vars: J.V.map((v) => v.name), rows: J.all.map((x) => ({ vals: J.V.map((v) => showLit(v, x.w.get(v))), p: x.p, ok: K.every((f) => holds(f, x.w)) })),
      total: J.total, value: r3(J.total), params: J.info.params, jointParams: J.info.jointParams, worlds: J.info.size, factors: J.info.factors, known: P.known.map((k) => show(k.f)) };
  }

  const api = { ask, table, parse, fmt };
  if (typeof window !== "undefined") window.PREngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
