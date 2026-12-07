/* CS650 Week 13 — step-by-step traces (Chapter 19). Each module id maps to a list of tracers (see trace.js).
   Also defines window.CH19: small drawing helpers shared by the readings, traces and cards. */
(function () {
  const H = window.LabTrace.H, T = H.table, K = window.PK;
  const L2 = (x) => Math.log(x) / Math.LN2;
  const r3 = (x) => (Math.round(x * 1000) / 1000).toFixed(3).replace(/\.?0+$/, (m) => (m.startsWith(".") ? "" : m));
  const ent = (a, b) => { const n = a + b; return [a, b].reduce((s, c) => (c === 0 || c === n ? s : s - (c / n) * L2(c / n)), 0); };

  /* ---------------- shared helpers ---------------- */
  /* a row of coloured dots: yes (green) and no (red) */
  function dots(yes, no, size) {
    size = size || 14; const g = size + 4, w = (yes + no) * g + 4;
    let s = `<svg class="dots" width="${w}" height="${size + 6}" viewBox="0 0 ${w} ${size + 6}" role="img" aria-label="${yes} yes and ${no} no">`;
    for (let i = 0; i < yes + no; i++) s += `<circle cx="${2 + g * i + size / 2}" cy="${size / 2 + 3}" r="${size / 2}" fill="${i < yes ? "#2e8b57" : "#c8492a"}"/>`;
    return s + "</svg>";
  }
  /* a group box: label, dots, counts, optional entropy */
  const grp = (label, y, n, extra, cls) => `<div class="grp ${cls || ""}"><div class="grp-l">${label}</div>${dots(y, n)}<div class="grp-c">${y} yes · ${n} no${extra ? ` · ${extra}` : ""}</div></div>`;
  const calc = (lines) => `<div class="tq">${lines.map((l) => `<div class="tq-row" style="display:block">${l}</div>`).join("")}</div>`;
  /* entropy reference table for groups of 10 */
  const entTable = (hl) => T(["Group of 10", "Proportion yes", "Entropy (bits)", "How mixed?"],
    [[10, 0, "pure"], [9, 1, "almost pure"], [8, 2, ""], [7, 3, ""], [6, 4, "quite mixed"], [5, 5, "as mixed as possible"]].map(([a, b, w]) =>
      ({ _cls: hl === a ? "hi" : "", cells: [`${a} yes / ${b} no`, (a / 10).toFixed(1), `<b>${r3(ent(a, b))}</b>`, w] })));
  /* the 12 restaurant examples (textbook Figure 19.2), reduced to the columns we use */
  const REST = [
    [1, "Some", "Yes", "French", "0–10", 1], [2, "Full", "Yes", "Thai", "30–60", 0], [3, "Some", "No", "Burger", "0–10", 1], [4, "Full", "Yes", "Thai", "10–30", 1],
    [5, "Full", "No", "French", ">60", 0], [6, "Some", "Yes", "Italian", "0–10", 1], [7, "None", "No", "Burger", "0–10", 0], [8, "Some", "Yes", "Thai", "0–10", 1],
    [9, "Full", "No", "Burger", ">60", 0], [10, "Full", "Yes", "Italian", "10–30", 0], [11, "None", "No", "Thai", "0–10", 0], [12, "Full", "Yes", "Burger", "30–60", 1]];
  const restTable = (hlRow) => T(["#", "Patrons", "Hungry", "Type", "Wait est.", "WillWait"],
    REST.map((r) => ({ _cls: hlRow && hlRow(r) ? "hi" : "", cells: [r[0], r[1], r[2], r[3], r[4], r[5] ? '<b class="vk">Yes</b>' : '<b class="vx">No</b>'] })));

  /* ---------------- the shared Northgate data card (12 past patients) ----------------
     id, fever, temp °C, WBC per µL, RLQ pain, hours since symptoms began, appendicitis (label) */
  const NG = [
    [1, 1, 38.6, 14500, 1, 18, 1], [2, 0, 37.0, 15200, 0, 20, 0], [3, 1, 38.2, 12000, 1, 12, 1], [4, 0, 36.9, 14700, 0, 48, 0],
    [5, 1, 38.9, 16500, 1, 20, 1], [6, 0, 37.1, 8200, 0, 6, 0], [7, 1, 38.4, 9000, 0, 36, 0], [8, 0, 37.3, 13800, 1, 10, 1],
    [9, 0, 36.8, 7500, 1, 72, 0], [10, 1, 38.7, 12500, 1, 30, 0], [11, 0, 37.0, 6900, 0, 4, 0], [12, 1, 38.3, 15800, 1, 16, 1]];
  const yn = (v) => (v ? "Yes" : "No");
  const ngProb = (p) => 1 / (1 + Math.exp(-(-8 + 2 * p[4] + p[1] + 0.38 * p[3] / 1000)));
  /* opts: rows (ids to show), hl (ids to highlight), split {train:[ids], test:[ids]}, roles (true = colour inputs/label),
     extra: [{h: header, f: (p) => cell}], hideLabel, labelHead */
  function ngTable(o) {
    o = o || {};
    const rows = NG.filter((p) => !o.rows || o.rows.includes(p[0]));
    const ih = (t) => (o.roles ? `<th class="in">${t}</th>` : `<th>${t}</th>`);
    const head = `<tr><th>Patient</th>${ih("Fever")}${ih("Temp °C")}${ih("WBC / µL")}${ih("RLQ pain")}${ih("Hours since symptoms")}${o.hideLabel ? "" : o.roles ? `<th class="lab">${o.labelHead || "Appendicitis? (label)"}</th>` : `<th>${o.labelHead || "Appendicitis?"}</th>`}${(o.extra || []).map((e) => `<th>${e.h}</th>`).join("")}</tr>`;
    const body = rows.map((p) => {
      const cls = o.hl && o.hl.includes(p[0]) ? "hi" : o.split ? (o.split.test.includes(p[0]) ? "tst" : "trn") : "";
      return `<tr${cls ? ` class="${cls}"` : ""}><td><b>P${p[0]}</b></td><td>${yn(p[1])}</td><td>${p[2].toFixed(1)}</td><td>${p[3].toLocaleString("en-US")}</td><td>${yn(p[4])}</td><td>${p[5]}</td>${o.hideLabel ? "" : `<td class="lab ${p[6] ? "y" : "n"}">${o.hideLabel ? "?" : yn(p[6])}</td>`}${(o.extra || []).map((e) => `<td>${e.f(p)}</td>`).join("")}</tr>`;
    }).join("");
    return `<div class="tbl-wrap"><table class="tt dc"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
  }
  function dataCard(open) {
    return `<details class="datacard"${open ? " open" : ""}><summary>📋 Data card: Northgate's 12 past patients (used in every section)</summary>
      <p class="legend">Each row is one past patient. The first five columns are what the nurse records at check-in (the <b>inputs</b>, x). The last column was confirmed later by surgery (the <b>label</b>, y). Maria Santos, the new patient, is not in the table: she's the one we want to predict.</p>
      ${ngTable({ roles: true })}
      <p class="legend">5 of the 12 had appendicitis (P1, P3, P5, P8, P12). RLQ = right-lower-quadrant pain. WBC = white-cell count. Maria: fever, 38.4 °C, WBC 15,000, RLQ pain, 14 hours.</p></details>`;
  }
  /* small scatter plot. pts: [{x, y, c (fill), t (label), ring}] in data units */
  function scatter(o) {
    const W = o.w || 360, Hh = o.h || 240, L = 46, B = 34, R = 12, Tp = 12;
    const X = (x) => L + ((x - o.xr[0]) / (o.xr[1] - o.xr[0])) * (W - L - R), Y = (y) => Hh - B - ((y - o.yr[0]) / (o.yr[1] - o.yr[0])) * (Hh - B - Tp);
    let s = `<svg viewBox="0 0 ${W} ${Hh}" class="ptree" style="max-width:${W * 1.25}px;width:100%;display:block;margin:0 auto" role="img" aria-label="${o.aria || "scatter plot"}"><line x1="${L}" y1="${Hh - B}" x2="${W - R}" y2="${Hh - B}" stroke="#7a8699"/><line x1="${L}" y1="${Hh - B}" x2="${L}" y2="${Tp}" stroke="#7a8699"/>`;
    (o.xt || []).forEach((t) => (s += `<text x="${X(t)}" y="${Hh - B + 14}" font-size="10" text-anchor="middle" fill="#6b7280">${t.toLocaleString("en-US")}</text>`));
    (o.yt || []).forEach((t) => (s += `<text x="${L - 5}" y="${Y(t) + 3}" font-size="10" text-anchor="end" fill="#6b7280">${t.toLocaleString("en-US")}</text>`));
    s += `<text x="${(L + W - R) / 2}" y="${Hh - 4}" font-size="12" text-anchor="middle" fill="#44516a">${o.xlab}</text><text x="12" y="${(Tp + Hh - B) / 2}" font-size="12" text-anchor="middle" fill="#44516a" transform="rotate(-90 12 ${(Tp + Hh - B) / 2})">${o.ylab}</text>`;
    if (o.under) s += o.under(X, Y);
    o.pts.forEach((p) => { s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.r || 7}" fill="${p.c}" ${p.ring ? `stroke="${p.ring}" stroke-width="3"` : 'stroke="#fff" stroke-width="1"'}/>`; if (p.t) s += `<text x="${X(p.x) + (p.left ? -9 : 9)}" y="${Y(p.y) + (p.below ? 16 : p.mid ? 4 : -6)}" font-size="11" fill="#17284a"${p.left ? ' text-anchor="end"' : ""}>${p.t}</text>`; });
    if (o.over) s += o.over(X, Y);
    return s + "</svg>";
  }
  const GREEN = "#2e8b57", RED = "#c8492a", GREY = "#9aa3af", AMBER = "#d08a00", BLUE = "#3b82c4", PURPLE = "#7c5cc4";
  window.CH19 = { dots, grp, calc, entTable, restTable, ent, r3, REST, NG, ngTable, dataCard, scatter, ngProb, yn, GREEN, RED, GREY, AMBER, BLUE, PURPLE };

  /* ======================================================================
     19.3 — entropy, information gain, growing the restaurant tree
     ====================================================================== */
  const ENT = { id: "ent", kicker: "Trace 1 · entropy", title: "The entropy of a group of 6 yes and 4 no",
    intro: `<p>Entropy turns “how mixed is this group?” into one number. The formula is ${K.f("H = −Σ p log₂ p")}: for each answer, take its proportion <i>p</i>, multiply by log₂ of <i>p</i>, add the results, and flip the sign. We will do it one piece at a time for 10 students: 6 passed, 4 failed.</p>`,
    steps: [
      { html: grp("Parent group", 6, 4), say: `<p>Ten students. Green passed, red failed. If you had to guess one student's result, you'd be fairly unsure. Entropy measures exactly that uncertainty.</p>` },
      { ask: "What are the two proportions?", html: grp("Parent group", 6, 4) + calc(["p(pass) = 6 / 10 = <b>0.6</b>", "p(fail) = 4 / 10 = <b>0.4</b>"]),
        say: `<p>Proportions are just fractions of the group. They always add up to 1.</p>` },
      { ask: "log₂(0.6) and log₂(0.4) are both negative. Why?", html: calc(["log₂(0.6) = <b>−0.737</b>", "log₂(0.4) = <b>−1.322</b>"]),
        say: `<p>log₂(x) asks “2 to what power gives x?”. For any number between 0 and 1 the power is negative (for example 2<sup>−1</sup> = 0.5). That's why the formula has a minus sign in front: it turns the result positive. Use a calculator for these; nobody does them in their head.</p>` },
      { ask: "Multiply each proportion by its log.", html: calc(["0.6 × (−0.737) = −0.442", "0.4 × (−1.322) = −0.529"]),
        say: `<p>Each answer contributes its own piece. The rarer answer (fail) contributes slightly more per student, because a rare answer is more surprising.</p>` },
      { ask: "Add the pieces and flip the sign.", html: calc(["−(−0.442 − 0.529) = <b>0.971 bits</b>"]),
        say: `<p><b>H = 0.971 bits.</b> That is close to 1, the maximum for two answers, so this group is quite mixed.</p>` },
      { html: entTable(6), say: `<p>Compare with other groups of 10. A pure group (10 / 0) has entropy 0: no suspense. A 50/50 group has 1 bit. Every question a tree asks tries to move its groups toward the top of this table.</p>` }
    ] };

  const IG = { id: "ig", kicker: "Trace 2 · information gain", title: "Which question should the tree ask first?",
    intro: `<p>The same 10 students (6 pass, 4 fail). Two candidate questions: <b>Completed the assignments?</b> and <b>Studied over 5 hours a week?</b> Information gain = entropy before the question − the weighted entropy of the groups after it.</p>`,
    steps: [
      { html: grp("Before any question", 6, 4, "H = 0.971"), say: `<p>Start: entropy 0.971. The best question is the one that leaves the least entropy behind.</p>` },
      { ask: "Split on “Completed the assignments?”. What does each group look like?", html: grp("Parent", 6, 4, "H = 0.971") + `<div class="two">${grp("Yes", 4, 0, "", "ok")}${grp("No", 2, 4)}</div>`,
        say: `<p>Yes: 4 students, all passed. No: 6 students, 2 passed and 4 failed.</p>` },
      { ask: "Entropy of each group?", html: `<div class="two">${grp("Yes", 4, 0, "H = 0", "ok")}${grp("No", 2, 4, "H = 0.918")}</div>`,
        say: `<p>The Yes group is pure, so its entropy is <b>0</b>. The No group (2 / 4) has entropy <b>0.918</b>.</p>` },
      { ask: "Weight each group by its size and add.", html: calc(["Yes holds 4 of 10 students: 0.4 × 0 = 0", "No holds 6 of 10 students: 0.6 × 0.918 = 0.551", "Remainder = 0 + 0.551 = <b>0.551</b>"]),
        say: `<p>Weighting matters: a big messy group should count more than a small one. This weighted total is called the <b>remainder</b>.</p>` },
      { ask: "Gain?", html: calc(["Gain = 0.971 − 0.551 = <b>0.420 bits</b>"]), say: `<p>Asking about assignments removes 0.420 bits of uncertainty.</p>` },
      { ask: "Now split on “Studied over 5 hours?”: 3 pass / 2 fail on each side. Gain?", html: `<div class="two">${grp("Yes", 3, 2, "H = 0.971")}${grp("No", 3, 2, "H = 0.971")}</div>` + calc(["Remainder = 0.5 × 0.971 + 0.5 × 0.971 = 0.971", "Gain = 0.971 − 0.971 = <b>0</b>"]),
        say: `<p>Both groups are exactly as mixed as the parent. The question tells us nothing.</p>` },
      { html: T(["Question", "Remainder", "Gain"], [{ _cls: "hi", cells: ["Completed the assignments?", "0.551", "<b>0.420</b>"] }, ["Studied over 5 hours?", "0.971", "0"]]),
        say: `<p><b>The tree asks about assignments first.</b> Then it repeats the same calculation inside the No group, which is still mixed. The Yes group is pure, so it becomes a leaf: Pass.</p>` }
    ] };

  const tree = (show) => {
    const N = { pa: [270, 30, "Patrons?"], no: [70, 120, "No", "", "bad"], so: [200, 120, "Yes", "", "ok"], hu: [380, 120, "Hungry?"],
      hn: [300, 210, "No", "", "bad"], ty: [460, 210, "Type?"], tf: [300, 300, "Yes", "French", "ok", 80], ti: [390, 300, "No", "Italian", "bad", 80],
      tt: [480, 300, "Fri/Sat?", "Thai", "", 90], tb: [570, 300, "Yes", "Burger", "ok", 80], fn: [420, 390, "No", "", "bad", 70], fy: [540, 390, "Yes", "", "ok", 70] };
    const E = [["pa", "no", "None"], ["pa", "so", "Some"], ["pa", "hu", "Full"], ["hu", "hn", "No"], ["hu", "ty", "Yes"], ["ty", "tf"], ["ty", "ti"], ["ty", "tt"], ["ty", "tb"], ["tt", "fn", "No"], ["tt", "fy", "Yes"]];
    const nodes = {}; show.forEach((k) => (nodes[k] = N[k]));
    return K.tree(640, 420, nodes, E.filter(([a, b]) => nodes[a] && nodes[b]), 100, 42);
  };
  const GROW = { id: "grow", kicker: "Trace 3 · growing a tree", title: "Growing the restaurant tree from 12 examples",
    intro: `<p>The textbook's 12 restaurant visits: did the diner wait for a table? The tree-growing recipe repeats one move: compute the gain of every attribute, ask the best one, split, and repeat inside every group that is still mixed.</p>`,
    steps: [
      { html: restTable(), say: `<p>Twelve examples: 6 waited, 6 didn't, so entropy starts at exactly <b>1 bit</b>. (The full data has ten attributes; four are shown.)</p>` },
      { ask: "Which attribute has the highest gain at the top?", html: T(["Attribute", "Groups (yes / no)", "Gain"], [
          { _cls: "hi", cells: ["Patrons", "None 0/2 · Some 4/0 · Full 2/4", "<b>0.541</b>"] }, ["Wait estimate", "0–10 4/2 · 10–30 1/1 · 30–60 1/1 · >60 0/2", "0.208"],
          ["Hungry", "Yes 5/2 · No 1/4", "0.196"], ["Price", "$ 3/4 · $$ 2/0 · $$$ 1/2", "0.196"], ["Type", "every type 50/50", "0"], ["Alternate, Bar", "3/3 and 3/3", "0"]]),
        say: `<p><b>Patrons</b> wins with 0.541 bits: two of its three groups (None and Some) are already pure.</p>` },
      { html: tree(["pa", "no", "so", "hu"]).replace("Hungry?", "?"), say: `<p>None → <b>No</b> and Some → <b>Yes</b> become leaves (case 2 of the recipe: all examples agree). Only the <b>Full</b> branch (examples 2, 4, 5, 9, 10, 12: 2 yes, 4 no) is still mixed.</p>` },
      { ask: "Inside Full, several attributes tie at 0.252. Which does the textbook pick?", html: restTable((r) => r[1] === "Full") + calc(["Hungry, Type, Price, Reservation, Wait est.: each gain 0.252"]),
        say: `<p>Five attributes tie. The textbook picks <b>Hungry</b>; ties can be broken any consistent way. Not hungry (5, 9) → both No, so that group becomes a leaf.</p>` },
      { html: tree(["pa", "no", "so", "hu", "hn", "ty"]), say: `<p>Full and hungry: examples 2, 4, 10 and 12. Asking <b>Type</b> next: Italian (10) is a No and Burger (12) is a Yes. No French example is left here, so the French branch takes the parent group's majority (case 1 of the recipe; the parent is a 2–2 tie, which the textbook breaks as Yes). Thai (2, 4) still disagrees.</p>` },
      { html: tree(["pa", "no", "so", "hu", "hn", "ty", "tf", "ti", "tt", "tb", "fn", "fy"]),
        say: `<p>The Thai pair splits on <b>Friday/Saturday</b>: the diner waited on the weekend visit and not on the weekday one. Every leaf is now pure. Four questions explain all 12 examples, and the tree never mentions rain or reservations.</p>` }
    ] };


  /* ======================================================================
     19.4 — cross-validation and the regularization dial
     ====================================================================== */
  const cvRow = (r, sc) => ({ _cls: sc ? "" : "", cells: [`Round ${r}`].concat([1, 2, 3, 4, 5].map((c) => (c === r ? "<b>quiz</b>" : "train"))).concat([sc || "?"]) });
  const SC = ["80%", "84%", "78%", "82%", "86%"];
  const CV = { id: "cv", kicker: "Trace 1 · cross-validation", title: "5-fold cross-validation, one round at a time",
    intro: `<p>We have 100 labelled patients: too few to set aside a big validation pile. Split them into 5 chunks of 20 and let every chunk take one turn as the quiz.</p>`,
    steps: [
      { html: T(["", "Chunk 1", "Chunk 2", "Chunk 3", "Chunk 4", "Chunk 5", "Score"], []), say: `<p>Five chunks of 20 patients. Nothing has been trained yet.</p>` },
      { html: T(["", "Chunk 1", "Chunk 2", "Chunk 3", "Chunk 4", "Chunk 5", "Score"], [cvRow(1, SC[0])]), say: `<p>Round 1: train on chunks 2–5 (80 patients), quiz on chunk 1. Score: 80%.</p>` },
      { ask: "Which chunk is the quiz in round 2?", html: T(["", "Chunk 1", "Chunk 2", "Chunk 3", "Chunk 4", "Chunk 5", "Score"], [cvRow(1, SC[0]), cvRow(2, SC[1])]), say: `<p>Chunk 2. The model is retrained from scratch on the other four chunks each round.</p>` },
      { html: T(["", "Chunk 1", "Chunk 2", "Chunk 3", "Chunk 4", "Chunk 5", "Score"], [1, 2, 3, 4, 5].map((r) => cvRow(r, SC[r - 1]))), say: `<p>After five rounds every patient has been in the quiz exactly once.</p>` },
      { ask: "What is the cross-validation estimate?", html: calc(["(80 + 84 + 78 + 82 + 86) / 5 = 410 / 5 = <b>82%</b>"]), say: `<p>82%, and it's steadier than any single split because it averages over five different quizzes. The spread (78 to 86) also tells you how much the score depends on luck.</p>` }
    ] };
  const LAM = { id: "lam", kicker: "Trace 2 · regularization", title: "Turning the λ dial",
    intro: `<p>Cost = Loss + λ × Complexity. Model A: 10 training mistakes, 3 rules. Model B: 8 mistakes, 50 rules. Which one wins depends on λ.</p>`,
    steps: [
      { html: T(["Model", "Loss (mistakes)", "Complexity (rules)"], [["A", 10, 3], ["B", 8, 50]]), say: `<p>B fits the training data better. A is far simpler.</p>` },
      { ask: "λ = 0 (no penalty). Which model has the lower cost?", html: T(["λ", "Cost A", "Cost B", "Winner"], [{ _cls: "hi", cells: ["0", "10", "8", "B"] }]), say: `<p>With no penalty, cost is just the mistakes, so B wins. This is how a model ends up overfitting.</p>` },
      { ask: "λ = 0.1?", html: T(["λ", "Cost A", "Cost B", "Winner"], [["0", "10", "8", "B"], { _cls: "hi", cells: ["0.1", "10 + 0.3 = 10.3", "8 + 5 = 13", "A"] }]), say: `<p>Now B pays 5 for its 50 rules and A wins.</p>` },
      { ask: "Where is the switch-over point?", html: T(["λ", "Cost A", "Cost B", "Winner"], [["0", "10", "8", "B"], ["0.1", "10.3", "13", "A"], { _cls: "hi", cells: ["≈ 0.043", "10.13", "10.13", "tie"] }]), say: `<p>Set 10 + 3λ = 8 + 50λ: λ = 2 / 47 ≈ 0.043. Below it the complex model wins, above it the simple one. In practice nobody solves this by hand: you try several λ values and keep the one with the best cross-validation score.</p>` }
    ] };

  /* ======================================================================
     19.5 — PAC
     ====================================================================== */
  const PAC = { id: "pac", kicker: "Trace 1 · PAC bound", title: "How many patient records does Northgate need?",
    intro: `<p>${K.f("N ≥ (1/ε) × [ ln(1/δ) + ln|H| ]")}. Targets: error within 10% (ε = 0.1), 95% confidence (δ = 0.05), about 1,000 candidate rules.</p>`,
    steps: [
      { html: calc(["ε = 0.1 · δ = 0.05 · |H| = 1,000"]), say: `<p>Three choices: how accurate, how confident, and how many rules we let the learner consider.</p>` },
      { ask: "Compute 1/ε, ln(1/δ) and ln|H|.", html: calc(["1/ε = 1/0.1 = 10", "ln(1/0.05) = ln 20 = 2.996", "ln 1000 = 6.908"]), say: `<p>ln is the natural log (the ln key). Notice how small the logs are compared with the numbers inside them.</p>` },
      { ask: "Put them together.", html: calc(["N ≥ 10 × (2.996 + 6.908) = 10 × 9.904 = 99.04", "→ <b>at least 100 records</b>"]), say: `<p>About 100 records. If a rule from this family fits 100 random patients, it is 95% likely to have error under 10%.</p>` },
      { ask: "Tighten ε to 0.05. What happens?", html: calc(["N ≥ 20 × 9.904 = 198.1 → <b>199</b>"]), say: `<p>Doubling the accuracy demand doubles the data: ε is outside the log.</p>` },
      { ask: "Instead, keep ε = 0.1 but ask for 99% confidence (δ = 0.01).", html: calc(["ln(1/0.01) = ln 100 = 4.605", "N ≥ 10 × (4.605 + 6.908) = 115.1 → <b>116</b>"]), say: `<p>Only 16 more records: confidence is cheap because δ sits inside a log. Accuracy is what costs data.</p>` }
    ] };

  /* ======================================================================
     19.6 — gradient descent and logistic thresholds
     ====================================================================== */
  const gd = (rows, hl) => T(["Step", "w", "slope = 2(w − 3)", "α × slope", "new w"], rows.map((r, i) => ({ _cls: i === hl ? "hi" : "", cells: r })));
  const GD = { id: "gd", kicker: "Trace 1 · gradient descent", title: "Walking downhill on Loss(w) = (w − 3)²",
    intro: `<p>The loss is lowest at w = 3, but pretend we can't see that. The slope at any w is 2(w − 3). Start at w = 6 with learning rate α = 0.25 and apply ${K.f("w ← w − α × slope")}.</p>`,
    steps: [
      { html: gd([["0", "6", "6", "", ""]], 0), say: `<p>At w = 6 the slope is +6: the loss rises to the right, so we must move left.</p>` },
      { ask: "First step: new w?", html: gd([["1", "6", "6", "0.25 × 6 = 1.5", "4.5"]], 0), say: `<p>6 − 1.5 = 4.5.</p>` },
      { ask: "Second step from 4.5?", html: gd([["1", "6", "6", "1.5", "4.5"], ["2", "4.5", "3", "0.75", "3.75"]], 1), say: `<p>The slope halved, so the step halved: 4.5 − 0.75 = 3.75.</p>` },
      { html: gd([["1", "6", "6", "1.5", "4.5"], ["2", "4.5", "3", "0.75", "3.75"], ["3", "3.75", "1.5", "0.375", "3.375"], ["4", "3.375", "0.75", "0.1875", "3.1875"]], 3), say: `<p>Each step covers half the remaining distance. The steps shrink on their own as the ground flattens. We'd stop once the steps become tiny.</p>` },
      { ask: "What if α = 1.0 instead?", html: gd([["1", "6", "6", "1 × 6 = 6", "0"], ["2", "0", "−6", "−6", "6"], ["3", "6", "6", "6", "0"]], 1), say: `<p>It jumps from 6 to 0 and back to 6 forever, never reaching 3. A learning rate that is too large overshoots the valley. With α = 1.1 it would get worse every step.</p>` }
    ] };
  const LOGI = { id: "logi", kicker: "Trace 2 · logistic regression", title: "From scores to probabilities to decisions",
    intro: `<p>Three patients get scores z from a logistic model. ${K.f("σ(z) = 1 / (1 + e⁻ᶻ)")} turns each into a probability; a threshold turns that into a decision.</p>`,
    steps: [
      { html: T(["Patient", "Score z"], [["Maria", "0.7"], ["Patient P", "−1.0"], ["Patient Q", "−2.5"]]), say: `<p>A score is just a weighted sum: positive leans yes, negative leans no.</p>` },
      { ask: "σ(0.7)?", html: calc(["e^(−0.7) = 0.497", "σ = 1 / (1 + 0.497) = <b>0.67</b>"]), say: `<p>Maria: about a 67% chance of appendicitis.</p>` },
      { html: T(["Patient", "z", "σ(z)"], [["Maria", "0.7", "0.67"], ["P", "−1.0", "0.27"], ["Q", "−2.5", "0.08"]]), say: `<p>Same calculation for the others.</p>` },
      { ask: "Threshold 0.5: who is flagged? Threshold 0.25?", html: T(["Patient", "σ(z)", "Flag at 0.5?", "Flag at 0.25?"], [["Maria", "0.67", "✓", "✓"], ["P", "0.27", "", "✓"], ["Q", "0.08", "", ""]]), say: `<p>At 0.5 only Maria is flagged. At 0.25, P is flagged too: catching more real cases costs more false alarms. The probabilities didn't change; only the cut-off did.</p>` }
    ] };

  /* ======================================================================
     19.7 — k-NN with and without scaling
     ====================================================================== */
  const KR = [["P1", "38.6", "14,500", "Yes", "500", "0.059"], ["P2", "37.0", "15,200", "No", "200", "0.350"], ["P3", "38.2", "12,000", "Yes", "3,000", "0.194"], ["P4", "36.9", "14,700", "No", "300", "0.376"], ["P5", "38.9", "16,500", "Yes", "1,500", "0.156"]];
  const kt = (cols, hl) => T(["Patient", "Temp", "WBC", "Appendicitis?"].concat(cols.map((c) => ["Distance (raw)", "Distance (scaled)"][c])), KR.map((r) => ({ _cls: hl.includes(r[0]) ? "hi" : "", cells: r.slice(0, 4).concat(cols.map((c) => r[4 + c])) })));
  const KNN = { id: "knn", kicker: "Trace 1 · k-nearest neighbours", title: "Maria's three nearest neighbours, before and after scaling",
    intro: `<p>Maria: 38.4 °C, white-cell count 15,000/µL. We use k = 3.</p>`,
    steps: [
      { html: kt([], []), say: `<p>Patients P1–P5 from the data card, with their known outcomes.</p>` },
      { ask: "Compute the raw distances. Which feature dominates?", html: kt([0], []), say: `<p>WBC differences are hundreds or thousands; temperature differences are under 2. The raw distance is essentially the WBC difference.</p>` },
      { ask: "The 3 nearest by raw distance, and their vote?", html: kt([0], ["P2", "P4", "P1"]), say: `<p>P2 (200), P4 (300), P1 (500): No, No, Yes → <b>No</b>.</p>` },
      { ask: "Now scale both features to 0–1 (temp: (t − 36)/4; WBC: (w − 4,000)/16,000). Nearest 3?", html: kt([0, 1], ["P1", "P5", "P3"]), say: `<p>P1 (0.059), P5 (0.156), P3 (0.194): Yes, Yes, Yes → <b>Yes</b>. Patients P2 and P4 had similar WBC but normal temperatures; once temperature counts fairly, they are no longer close.</p>` },
      { html: calc(["Raw: No · Scaled: Yes"]), say: `<p>Same patient, same data, opposite answer. Always scale features before a distance-based method.</p>` }
    ] };

  /* ======================================================================
     19.8 — majority vote and boosting weights
     ====================================================================== */
  const VOTE = { id: "vote", kicker: "Trace 1 · committees", title: "Why three 75% doctors beat one",
    intro: `<p>Each doctor is right 75% of the time, independently. The committee answers by majority vote.</p>`,
    steps: [
      { html: calc(["One doctor: right 75% of the time"]), say: `<p>Baseline.</p>` },
      { ask: "Chance all three are right?", html: calc(["0.75 × 0.75 × 0.75 = <b>0.422</b>"]), say: `<p>All three right: 0.422.</p>` },
      { ask: "Chance exactly two are right (and the vote is still right)?", html: calc(["Three ways to pick the one who's wrong", "3 × 0.75 × 0.75 × 0.25 = <b>0.422</b>"]), say: `<p>Any one of the three can be the one who's wrong, hence the 3.</p>` },
      { html: calc(["Majority right = 0.422 + 0.422 = <b>0.844</b>", "5 doctors: 0.896 · 17 doctors: 0.988"]), say: `<p>84%, up from 75%. This only works because the mistakes are independent: if all three made the same mistakes, the vote would be no better than one doctor. That's why random forests work hard to make their trees different.</p>` }
    ] };
  const BOOST = { id: "boost", kicker: "Trace 2 · boosting", title: "Boosting re-weights the hard cases",
    intro: `<p>Six training examples start with equal weight. Each round trains a stump (a one-question tree) on the weighted data.</p>`,
    steps: [
      { html: T(["Example", "1", "2", "3", "4", "5", "6"], [["Weight", "1/6", "1/6", "1/6", "1/6", "1/6", "1/6"]]), say: `<p>Round 1: every example counts the same.</p>` },
      { ask: "Stump 1 gets examples 3 and 6 wrong. What happens to the weights?", html: T(["Example", "1", "2", "3", "4", "5", "6"], [["Stump 1", "✓", "✓", "✗", "✓", "✓", "✗"], { _cls: "hi", cells: ["New weight", "↓", "↓", "↑↑", "↓", "↓", "↑↑"] }]), say: `<p>The mistakes get heavier and the correct ones lighter, so stump 2 is pushed to get 3 and 6 right.</p>` },
      { html: T(["Example", "1", "2", "3", "4", "5", "6"], [["Stump 1", "✓", "✓", "✗", "✓", "✓", "✗"], ["Stump 2", "✓", "✗", "✓", "✓", "✓", "✓"]]), say: `<p>Stump 2 fixes 3 and 6 but misses 2. Next round, example 2 gets heavier. Each stump specializes in what the earlier ones missed.</p>` },
      { html: calc(["Final prediction = weighted vote of all stumps", "More accurate stumps get a bigger say", "Restaurant: 1 stump 81% → 5 stumps 93% → ~20 stumps 100% on training"]), say: `<p>Bagging trains models side by side on reshuffled data; boosting trains them in sequence, each one aimed at the remaining mistakes.</p>` }
    ] };

  /* ======================================================================
     19.9 — confusion matrix and the threshold
     ====================================================================== */
  const cm = (tp, fp, fn, tn) => T(["100 patients", "Flagged", "Not flagged"], [["Has appendicitis (20)", `TP = ${tp}`, `FN = ${fn}`], ["Doesn't (80)", `FP = ${fp}`, `TN = ${tn}`]]);
  const THR = { id: "thr", kicker: "Trace 1 · evaluation", title: "Same model, three thresholds",
    intro: `<p>A screening model gives each of 100 patients a probability. 20 truly have appendicitis. Where we draw the line decides the confusion matrix.</p>`,
    steps: [
      { html: cm(16, 8, 4, 72), say: `<p>Threshold 0.5: 16 caught, 4 missed, 8 false alarms, 72 correctly cleared.</p>` },
      { ask: "Precision and recall at 0.5?", html: cm(16, 8, 4, 72) + calc(["Precision = 16 / (16 + 8) = <b>0.67</b>", "Recall = 16 / (16 + 4) = <b>0.80</b>"]), say: `<p>Two thirds of flags are real; 80% of real cases are caught.</p>` },
      { ask: "Raise the threshold to 0.7: TP 12, FP 3, FN 8, TN 77. Precision, recall, accuracy?", html: cm(12, 3, 8, 77) + calc(["Precision = 12 / 15 = 0.80", "Recall = 12 / 20 = <b>0.60</b>", "Accuracy = 89 / 100 = 0.89"]), say: `<p>Fewer false alarms and the best accuracy, but 8 of 20 patients with appendicitis are sent home.</p>` },
      { ask: "Lower it to 0.3: TP 19, FP 20, FN 1, TN 60?", html: cm(19, 20, 1, 60) + calc(["Precision = 19 / 39 = 0.49", "Recall = 19 / 20 = <b>0.95</b>", "Accuracy = 79 / 100 = 0.79"]), say: `<p>Only one real case missed, at the price of 20 false alarms.</p>` },
      { html: T(["Threshold", "Precision", "Recall", "Accuracy"], [["0.3", "0.49", "0.95", "0.79"], ["0.5", "0.67", "0.80", "0.88"], ["0.7", "0.80", "0.60", "0.89"]]), say: `<p>Highest accuracy is not the same as best for patients. If a missed appendicitis is far worse than an hour of observation, Northgate should prefer 0.3. The metric must match the cost of mistakes.</p>` }
    ] };

  window.LAB_TRACES = { s193: [ENT, IG, GROW], s194: [CV, LAM], s195: [PAC], s196: [GD, LOGI], s197: [KNN], s198: [VOTE, BOOST], s199: [THR] };
})();
