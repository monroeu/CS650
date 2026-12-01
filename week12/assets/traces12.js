/* CS650 Week 12 — step-by-step traces (Chapter 12). Each module id maps to a list of tracers (see trace.js).
   Also defines window.CH12: small drawing helpers shared by the readings and cards. */
(function () {
  const H = window.LabTrace.H, T = H.table;
  const ok = '<span class="vk">✓</span>', no = '<span class="vx">✗</span>';

  /* ---------------- shared helpers ---------------- */
  const JV = { ctk: ".108", ctx: ".012", cuk: ".072", cux: ".008", ntk: ".016", ntx: ".064", nuk: ".144", nux: ".576" };
  /* the dentist's joint table; on = cells to highlight, dim = cells to grey out */
  function jt(on, dim, cap) {
    on = new Set(on || []); dim = new Set(dim || []);
    const td = (k) => `<td class="${on.has(k) ? "on" : dim.has(k) ? "dim" : ""}">${JV[k]}</td>`;
    return `<table class="jt" aria-label="joint distribution of Toothache, Catch and Cavity"><thead><tr><th rowspan="2"></th><th colspan="2">toothache</th><th colspan="2">¬toothache</th></tr>
      <tr><th>catch</th><th>¬catch</th><th>catch</th><th>¬catch</th></tr></thead><tbody>
      <tr><th>cavity</th>${td("ctk")}${td("ctx")}${td("cuk")}${td("cux")}</tr>
      <tr><th>¬cavity</th>${td("ntk")}${td("ntx")}${td("nuk")}${td("nux")}</tr></tbody></table>${cap ? `<div class="tq-n">${cap}</div>` : ""}`;
  }
  /* Northgate's appendicitis table */
  function ng(on, cap) {
    on = new Set(on || []); const td = (k, v) => `<td class="${on.has(k) ? "on" : ""}">${v}</td>`;
    return `<table class="jt"><thead><tr><th></th><th>test +</th><th>test −</th></tr></thead><tbody>
      <tr><th>appendicitis</th>${td("ap", "0.0095")}${td("an", "0.0005")}</tr><tr><th>¬appendicitis</th>${td("np", "0.099")}${td("nn", "0.891")}</tr></tbody></table>${cap ? `<div class="tq-n">${cap}</div>` : ""}`;
  }
  /* 4×4 wumpus grid: spec {"1,3": ["?", "fr"]}; row 4 on top */
  function wg(spec) {
    let s = '<div class="wg" role="img" aria-label="wumpus grid">';
    for (let r = 4; r >= 1; r--) for (let c = 1; c <= 4; c++) { const x = spec[c + "," + r]; s += `<div class="${x ? x[1] : ""}" title="[${c},${r}]">${x ? x[0] : `<small>[${c},${r}]</small>`}</div>`; }
    return s + "</div>";
  }
  const calc = (lines) => `<div class="tq">${lines.map((l) => `<div class="tq-row" style="display:block">${l}</div>`).join("")}</div>`;
  window.CH12 = { jt, ng, wg, calc, JV };

  /* ======================================================================
     12.1 — maximum expected utility (the airport problem)
     ====================================================================== */
  const euRows = (k) => {
    const rows = [["A90", "0.95", "100 (on time)", "0", "0"], ["A120", "0.98", "100", "0", "10"], ["A180", "0.99", "100", "0", "30"], ["A1440", "0.9999", "100", "0", "500"]];
    const eu = ["0.95 × 100 + 0.05 × 0 − 0 = <b>95</b>", "0.98 × 100 + 0.02 × 0 − 10 = <b>88</b>", "0.99 × 100 + 0.01 × 0 − 30 = <b>69</b>", "0.9999 × 100 − 500 ≈ <b>−400</b>"];
    return T(["Plan", "P(make the flight)", "U(make it)", "U(miss it)", "Cost of waiting", "Expected utility"],
      rows.map((r, i) => ({ _cls: k === 5 && i === 0 ? "hi" : "", cells: r.concat([i < k ? eu[i] : "?"]) })));
  };
  const MEU = { id: "meu", kicker: "Trace 1 · decision theory", title: "Maximum expected utility for the airport plans",
    intro: `<p>Each plan <b>A<i>t</i></b> leaves <i>t</i> minutes before the flight. Leaving earlier makes the flight more likely but costs waiting time.
      The expected utility of a plan is <span class="f">EU(a) = Σ P(outcome | a) × U(outcome)</span>, minus the waiting cost. A rational agent picks the plan with the largest EU.</p>`,
    steps: [
      { html: euRows(0), say: `<p>Four plans. Making the flight is worth 100, missing it is worth 0, and each plan has its own waiting cost. No plan is certain, so we can't just pick the one that "works".</p>` },
      { ask: "What is EU(A90)?", html: euRows(1), say: `<p>A90: 0.95 × 100 = 95, plus 0.05 × 0 = 0, minus no wait. <b>EU = 95</b>.</p>` },
      { ask: "A120 makes the flight 98% of the time but costs 10 in waiting. EU?", html: euRows(2), say: `<p>0.98 × 100 = 98, minus 10 = <b>88</b>. More likely to make it, but the wait costs more than the extra 3 points of probability gain.</p>` },
      { html: euRows(3), say: `<p>A180: 99 − 30 = <b>69</b>. The safest sensible plan is now well behind.</p>` },
      { ask: "A1440 (a day early) is almost certain. Is it the best?", html: euRows(4), say: `<p>No: 99.99 − 500 ≈ <b>−400</b>. Being almost certain is worthless if the cost is huge. Probability alone never decides; utility matters too.</p>` },
      { html: euRows(5), say: `<p><b>A90 has the maximum expected utility (95)</b>, so a rational agent leaves 90 minutes early. If it misses the flight one day, it was still the right choice: it was the best bet with what the agent knew.</p>` }
    ] };

  /* ======================================================================
     12.2 — worlds, conditional probability, and the losing bet
     ====================================================================== */
  const dice = (hit, dim) => { hit = hit || (() => false); dim = dim || (() => false);
    let s = '<table class="jt"><thead><tr><th>Die1 \\ Die2</th>' + [1, 2, 3, 4, 5, 6].map((d) => `<th>${d}</th>`).join("") + "</tr></thead><tbody>";
    for (let a = 1; a <= 6; a++) { s += `<tr><th>${a}</th>`; for (let b = 1; b <= 6; b++) s += `<td class="${hit(a, b) ? "on" : dim(a, b) ? "dim" : ""}">${a + b}</td>`; s += "</tr>"; }
    return s + "</tbody></table>"; };
  const DICE = { id: "dice", kicker: "Trace 1 · possible worlds", title: "From possible worlds to P(a | b), with two dice",
    intro: `<p>Rolling two fair dice has 36 <b>possible worlds</b>, each with probability 1/36. Each cell shows the total. A proposition is a set of worlds; its probability is the sum of their probabilities.</p>`,
    steps: [
      { html: dice(), say: `<p>36 worlds, all equally likely. They are mutually exclusive (only one happens) and exhaustive (one must happen), so their probabilities add up to 1.</p>` },
      { ask: "How many worlds have Total = 11? What is P(Total = 11)?", html: dice((a, b) => a + b === 11), say: `<p>Two worlds: (5, 6) and (6, 5). <b>P(Total = 11) = 2/36 = 1/18</b>.</p>` },
      { ask: "What is P(doubles)?", html: dice((a, b) => a === b), say: `<p>Six worlds on the diagonal: 6/36 = <b>1/6</b>.</p>` },
      { ask: "Now you learn Die1 = 5. Which worlds are still possible?", html: dice(() => false, (a) => a !== 5), say: `<p>Only the six worlds in row 5. Conditioning on evidence <b>throws away the worlds that contradict it</b>, then rescales what is left so it adds up to 1.</p>` },
      { ask: "Given Die1 = 5, what is P(doubles)?", html: dice((a, b) => a === 5 && b === 5, (a) => a !== 5), side: calc(["P(doubles ∧ Die1 = 5) = 1/36", "P(Die1 = 5) = 6/36", "<b>P(doubles | Die1 = 5) = (1/36) / (6/36) = 1/6</b>"]),
        say: `<p>One of the six remaining worlds is a double. That is the definition: <span class="f">P(a | b) = P(a ∧ b) / P(b)</span> = (1/36) / (6/36) = <b>1/6</b>.</p>` }
    ] };
  const bets = (k) => T(["Ball drawn (world)", "Bet 1: against red (0.4)", "Bet 2: against blue (0.3)", "Bet 3: for red ∨ blue (0.8)", "Agent 1's total"],
    [["Red (a, ¬b)", "−6", "+3", "+2", k >= 2 ? "<b>−1</b>" : "?"], ["Blue (¬a, b)", "+4", "−7", "+2", k >= 3 ? "<b>−1</b>" : "?"], ["Green (¬a, ¬b)", "+4", "+3", "−8", k >= 4 ? "<b>−1</b>" : "?"]]);
  const DUTCH = { id: "dutch", kicker: "Trace 2 · why the axioms matter", title: "Breaking the axioms loses money (de Finetti)",
    intro: `<p>A bag holds 10 balls: 4 red (a), 3 blue (b), 3 green. Agent 1 believes P(a) = 0.4 and P(b) = 0.3, but also P(a ∨ b) = 0.8. A ball can't be red and blue, so the axioms say 0.7.
      A belief p on a $10 stake makes "win 10(1 − p), lose 10p" look fair. Agent 2 offers three bets at Agent 1's own odds. The table shows <b>Agent 1's</b> money in each world.</p>`,
    steps: [
      { html: bets(0), say: `<p>Bet 1 (P(a) = 0.4): Agent 1 is against red, −6 if red, +4 otherwise. Bet 2 (0.3): against blue, −7 / +3. Bet 3 (0.8): for red or blue, +2 / −8. Each has expected value 0 by Agent 1's beliefs.</p>` },
      { ask: "The ball is red. Add the three bets.", html: bets(2), say: `<p>−6 + 3 + 2 = <b>−1</b>.</p>` },
      { ask: "The ball is blue?", html: bets(3), say: `<p>+4 − 7 + 2 = <b>−1</b>.</p>` },
      { ask: "And green?", html: bets(4), say: `<p>+4 + 3 − 8 = <b>−1</b>. Agent 1 loses $1 whatever happens, and Agent 2 never had to predict the ball: a Dutch book.</p>` },
      { ask: "Fix the belief to 0.7. Bet 3 becomes +3 / −7. What are the totals now?", html: T(["Ball", "Bet 1", "Bet 2", "Bet 3 (0.7)", "Total"], [["Red", "−6", "+3", "+3", "<b>0</b>"], ["Blue", "+4", "−7", "+3", "<b>0</b>"], ["Green", "+4", "+3", "−7", "<b>0</b>"]]),
        say: `<p>Every total is 0. Coherent beliefs can't be turned into a sure loss. Uncertainty is unavoidable; inconsistency is avoidable.</p>` }
    ] };
  const ng10k = (k) => T(["", "Test +", "Test −", "Total"], [["Appendicitis", k >= 2 ? "<b>95</b> (TP)" : "?", k >= 2 ? "5 (FN)" : "?", k >= 1 ? "100" : "?"],
    ["No appendicitis", k >= 3 ? "<b>990</b> (FP)" : "?", k >= 3 ? "8,910 (TN)" : "?", k >= 1 ? "9,900" : "?"], ["Total", k >= 4 ? "1,085" : "?", k >= 4 ? "8,915" : "?", "10,000"]]);
  const NG10 = { id: "ng10", kicker: "Trace 3 · Northgate", title: "Building Northgate's joint table from 10,000 patients",
    intro: `<p>1% have appendicitis; the test is positive for 95% of them (sensitivity) and for 10% of healthy patients (false-positive rate). Fill in the table by counting people, then divide by 10,000.</p>`,
    steps: [
      { html: ng10k(0), say: `<p>10,000 patients. Each lands in exactly one of four cells.</p>` },
      { ask: "How many have appendicitis, and how many don't?", html: ng10k(1), say: `<p>1% of 10,000 = 100; the other 9,900 don't.</p>` },
      { ask: "Of the 100, how many test positive?", html: ng10k(2), say: `<p>95% → 95 true positives; 5 are missed (false negatives).</p>` },
      { ask: "Of the 9,900 healthy patients, how many test positive?", html: ng10k(3), say: `<p>10% → 990 false positives; 8,910 true negatives (specificity 90%).</p>` },
      { ask: "Column totals? Then divide by 10,000.", html: ng10k(4), side: calc(["0.0095 · 0.0005 · 0.099 · 0.891 (sum 1)", "P(+) = 1,085 / 10,000 = 0.1085"]),
        say: `<p>The joint table: 0.0095, 0.0005, 0.099, 0.891. Of the 1,085 positives only 95 are sick: about 8.76%.</p>` }
    ] };

  /* ======================================================================
     12.3 — inference by enumeration and normalization
     ====================================================================== */
  const ENUM = { id: "enum", kicker: "Trace 1 · enumeration", title: "Answer any question by adding up worlds",
    intro: `<p>The full joint distribution of <b>Toothache</b>, <b>Catch</b> and <b>Cavity</b> has 8 cells, one per possible world. Every question is answered by adding the cells where the statement is true.</p>`,
    steps: [
      { html: jt(), say: `<p>The eight worlds. They add up to 1.</p>` },
      { ask: "Which cells make up P(cavity)? What is it?", html: jt(["ctk", "ctx", "cuk", "cux"]), side: calc(["0.108 + 0.012 + 0.072 + 0.008", "<b>P(cavity) = 0.2</b>"]),
        say: `<p>The whole cavity row. Adding over the other variables is called <b>marginalization</b> (summing out).</p>` },
      { ask: "Which cells make up P(toothache)?", html: jt(["ctk", "ctx", "ntk", "ntx"]), side: calc(["0.108 + 0.012 + 0.016 + 0.064", "<b>P(toothache) = 0.2</b>"]),
        say: `<p>The two toothache columns, in both rows.</p>` },
      { ask: "P(cavity ∨ toothache)? Careful not to count a cell twice.", html: jt(["ctk", "ctx", "cuk", "cux", "ntk", "ntx"]), side: calc(["cavity row: 0.2", "+ ¬cavity with toothache: 0.016 + 0.064", "<b>= 0.28</b>"]),
        say: `<p>Six cells: the cavity row plus the two ¬cavity toothache cells. 0.28. The rule P(a) + P(b) − P(a ∧ b) = 0.2 + 0.2 − 0.12 gives the same answer.</p>` },
      { ask: "P(cavity | toothache) = P(cavity ∧ toothache) / P(toothache). Compute it.", html: jt(["ctk", "ctx"], ["cuk", "cux", "nuk", "nux"]), side: calc(["numerator: 0.108 + 0.012 = 0.12", "denominator: P(toothache) = 0.2", "<b>0.12 / 0.2 = 0.6</b>"]),
        say: `<p>Keep only the toothache columns (the others are greyed out). Of the 0.2 of probability left, 0.12 has a cavity: <b>0.6</b>. A toothache triples our belief in a cavity (0.2 → 0.6).</p>` },
      { html: jt(["ntk", "ntx"], ["cuk", "cux", "nuk", "nux"]), side: calc(["P(¬cavity | toothache) = 0.08 / 0.2 = 0.4", "0.6 + 0.4 = 1"]),
        say: `<p>And P(¬cavity | toothache) = 0.08 / 0.2 = 0.4. Both answers divided by the same 0.2, and they add up to 1. That observation is the normalization trick in the next trace.</p>` }
    ] };
  const NORM = { id: "norm", kicker: "Trace 2 · normalization", title: "𝐏(Cavity | catch) with the α trick",
    intro: `<p>The general recipe: <span class="f">𝐏(X | e) = α Σ_y 𝐏(X, e, y)</span>. Fix the evidence, add over the hidden variables for each value of the query, then scale the results so they add up to 1. Here the query is Cavity, the evidence is catch, and Toothache is hidden.</p>`,
    steps: [
      { html: jt(), say: `<p>Query variable <b>Cavity</b>, evidence <b>catch</b>, hidden variable <b>Toothache</b>.</p>` },
      { ask: "Which cells match the evidence catch?", html: jt(["ctk", "cuk", "ntk", "nuk"], ["ctx", "cux", "ntx", "nux"]), say: `<p>The two catch columns. The ¬catch cells drop out.</p>` },
      { ask: "Add over Toothache for each value of Cavity.", html: jt(["ctk", "cuk", "ntk", "nuk"], ["ctx", "cux", "ntx", "nux"]), side: calc(["cavity: 0.108 + 0.072 = 0.18", "¬cavity: 0.016 + 0.144 = 0.16"]),
        say: `<p>Unnormalized: ⟨0.18, 0.16⟩. These are P(cavity ∧ catch) and P(¬cavity ∧ catch).</p>` },
      { ask: "What is α, and the final answer?", html: jt(["ctk", "cuk", "ntk", "nuk"], ["ctx", "cux", "ntx", "nux"]), side: calc(["0.18 + 0.16 = 0.34", "α = 1 / 0.34", "<b>𝐏(Cavity | catch) ≈ ⟨0.53, 0.47⟩</b>"]),
        say: `<p>α = 1 / 0.34. Answer ⟨0.529, 0.471⟩. We never computed P(catch) separately; α is just "whatever makes them add up to 1".</p>` },
      { ask: "With both toothache and catch, which cells are left, and what is the answer?", html: jt(["ctk", "ntk"], ["ctx", "cux", "cuk", "ntx", "nux", "nuk"]), side: calc(["cavity: 0.108 · ¬cavity: 0.016", "α = 1 / 0.124", "<b>⟨0.87, 0.13⟩</b>"]),
        say: `<p>Only the toothache-and-catch column, no hidden variables. 0.108 / 0.124 ≈ <b>0.87</b>. Two symptoms together make us much more confident than either alone (0.6 or 0.53).</p>` }
    ] };
  const MARIA = { id: "maria", kicker: "Trace 3 · Northgate", title: "Maria's positive test: P(appendicitis | test +)",
    intro: `<p>At Northgate General, 1% of patients with stomach pain have appendicitis. The test is positive for 95% of patients who have it and 10% of patients who don't. The joint table below follows from those numbers.</p>`,
    steps: [
      { html: ng(), say: `<p>Four worlds. Check: 0.0095 + 0.0005 = 0.01 (1% have appendicitis).</p>` },
      { ask: "Maria tests positive. Which cells are still possible?", html: ng(["ap", "np"]), say: `<p>The test + column: 0.0095 (true positives) and 0.099 (false positives).</p>` },
      { ask: "Normalize. What is P(appendicitis | test +)?", html: ng(["ap", "np"]), side: calc(["total: 0.0095 + 0.099 = 0.1085", "<b>0.0095 / 0.1085 ≈ 0.088</b>"]),
        say: `<p>About <b>9%</b>, not 95%. False positives outnumber true positives ten to one, because the disease is rare to begin with. That is the base-rate effect.</p>` }
    ] };

  /* ======================================================================
     12.4 — independence and conditional independence
     ====================================================================== */
  const IND = { id: "ind", kicker: "Trace 1 · testing independence", title: "Are Toothache and Catch independent? Given Cavity?",
    intro: `<p>X and Y are <b>independent</b> when P(x ∧ y) = P(x) P(y). They are <b>conditionally independent given Z</b> when P(x ∧ y | z) = P(x | z) P(y | z) for every value z. We test both with the dentist's table.</p>`,
    steps: [
      { html: jt(), say: `<p>From 12.3: P(toothache) = 0.2 and P(catch) = 0.34.</p>` },
      { ask: "P(toothache ∧ catch) from the table? Does it equal 0.2 × 0.34?", html: jt(["ctk", "ntk"]), side: calc(["P(t ∧ k) = 0.108 + 0.016 = 0.124", "P(t) P(k) = 0.2 × 0.34 = 0.068", `0.124 ≠ 0.068 ${no}`]),
        say: `<p><b>Not independent.</b> Seeing a toothache makes a catch more likely, because both come from a cavity.</p>` },
      { ask: "Given cavity: is P(t ∧ k | c) = P(t | c) P(k | c)? Use the cavity row (total 0.2).", html: jt(["ctk", "ctx", "cuk", "cux"], ["ntk", "ntx", "nuk", "nux"]),
        side: calc(["P(t ∧ k | c) = 0.108 / 0.2 = 0.54", "P(t | c) = 0.12 / 0.2 = 0.6", "P(k | c) = 0.18 / 0.2 = 0.9", `0.6 × 0.9 = 0.54 ${ok}`]),
        say: `<p>Within the cavity row the numbers multiply exactly.</p>` },
      { ask: "Now given ¬cavity (row total 0.8)?", html: jt(["ntk", "ntx", "nuk", "nux"], ["ctk", "ctx", "cuk", "cux"]),
        side: calc(["P(t ∧ k | ¬c) = 0.016 / 0.8 = 0.02", "P(t | ¬c) = 0.08 / 0.8 = 0.1", "P(k | ¬c) = 0.16 / 0.8 = 0.2", `0.1 × 0.2 = 0.02 ${ok}`]),
        say: `<p>Also exact. So Toothache and Catch are <b>conditionally independent given Cavity</b>: once we know about the cavity, the toothache tells us nothing more about the probe.</p>` },
      { ask: "How many numbers does the factored model P(C) P(T | C) P(K | C) need, compared with the full joint's 7?", html: T(["Factor", "Numbers"], [["P(cavity)", "1"], ["P(toothache | cavity), P(toothache | ¬cavity)", "2"], ["P(catch | cavity), P(catch | ¬cavity)", "2"], ["<b>Total</b>", "<b>5</b> (full joint: 7)"]]),
        say: `<p>5 instead of 7, and every cell can be rebuilt: 0.2 × 0.6 × 0.9 = 0.108. With n symptoms it is 2n + 1 numbers instead of 2<sup>n+1</sup> − 1.</p>` }
    ] };

  /* ======================================================================
     12.5 — Bayes' rule
     ====================================================================== */
  const BAYES = { id: "bayes", kicker: "Trace 1 · Bayes' rule", title: "Meningitis and a stiff neck",
    intro: `<p>Bayes' rule: <span class="f">P(cause | effect) = P(effect | cause) P(cause) / P(effect)</span>. Doctors know the causal direction (how often meningitis causes a stiff neck); Bayes turns it around.</p>`,
    steps: [
      { html: T(["Term", "Name", "Value"], [["P(s | m)", "likelihood", "0.7"], ["P(m)", "prior", "1/50,000 = 0.00002"], ["P(s)", "evidence", "0.01"], ["P(m | s)", "posterior", "?"]]),
        say: `<p>Meningitis causes a stiff neck 70% of the time. Meningitis is rare (1 in 50,000); stiff necks are common (1 in 100).</p>` },
      { ask: "Multiply likelihood × prior. What is the numerator?", html: T(["Term", "Value"], [["P(s | m) P(m)", "0.7 × 0.00002 = <b>0.000014</b>"]]), say: `<p>0.000014: the probability of having both meningitis and a stiff neck.</p>` },
      { ask: "Divide by P(s) = 0.01. What is P(m | s)?", html: T(["Term", "Value"], [["P(m | s)", "0.000014 / 0.01 = <b>0.0014</b>"]]), say: `<p><b>0.0014</b>, about 1 in 700. A strong symptom of a rare disease still leaves the disease unlikely, because most stiff necks have other causes.</p>` }
    ] };
  const people = (k) => T(["", "Have appendicitis", "Don't"], [["Patients", k >= 1 ? "10" : "?", k >= 1 ? "990" : "?"], ["Test positive", k >= 2 ? "95% → <b>9.5</b>" : "?", k >= 3 ? "10% → <b>99</b>" : "?"]]);
  const COUNT = { id: "count", kicker: "Trace 2 · count people", title: "The base-rate trap with 1,000 patients",
    intro: `<p>Counting people makes Bayes' rule concrete. Use Northgate's numbers: 1% have appendicitis; the test catches 95% of them; it wrongly flags 10% of healthy patients.</p>`,
    steps: [
      { html: people(0), say: `<p>Picture 1,000 patients with stomach pain.</p>` },
      { ask: "How many have appendicitis, and how many don't?", html: people(1), say: `<p>1% of 1,000 = <b>10</b>; the other <b>990</b> don't.</p>` },
      { ask: "How many of the 10 test positive?", html: people(2), say: `<p>95% of 10 = 9.5 (true positives).</p>` },
      { ask: "How many of the 990 healthy patients test positive?", html: people(3), say: `<p>10% of 990 = <b>99</b> false positives.</p>` },
      { ask: "Of everyone who tests positive, what fraction is sick?", html: people(3), side: calc(["positives: 9.5 + 99 = 108.5", "<b>9.5 / 108.5 ≈ 0.088</b>"]), say: `<p>About 9%, exactly the Bayes answer. The 95% is P(+ | sick), not P(sick | +).</p>` }
    ] };
  const ODDS = { id: "odds", kicker: "Trace 3 · odds form", title: "Updating odds with likelihood ratios",
    intro: `<p>Odds O = p / (1 − p). The likelihood ratio LR = P(e | h) / P(e | ¬h). Bayes in odds form: <span class="f">O(h | e) = LR × O(h)</span>. Here the prior is 0.2 and each positive test has sensitivity 0.9 and false-positive rate 0.1.</p>`,
    steps: [
      { html: calc(["prior p = 0.2"]), say: `<p>Start from a prior probability of 0.2.</p>` },
      { ask: "What are the prior odds, and the test's LR?", html: calc(["odds = 0.2 / 0.8 = <b>0.25</b>", "LR = 0.9 / 0.1 = <b>9</b>"]), say: `<p>Odds of 1 to 4, and the test is 9 times more likely to be positive if the hypothesis is true.</p>` },
      { ask: "After one positive test: odds, then probability?", html: calc(["0.25 × 9 = <b>2.25</b>", "p = 2.25 / 3.25 ≈ <b>0.69</b>"]), say: `<p>Convert back with p = O / (1 + O).</p>` },
      { ask: "A second, conditionally independent positive test arrives. Now?", html: calc(["2.25 × 9 = <b>20.25</b>", "p = 20.25 / 21.25 ≈ <b>0.95</b>"]), say: `<p>Yesterday's posterior is today's prior. Multiplying likelihood ratios is only valid when the tests are conditionally independent given the condition.</p>` }
    ] };

  /* ======================================================================
     12.6 — naive Bayes
     ====================================================================== */
  const nb = (k) => T(["", "Prior", "× toothache", "× catch", "× X-ray shadow", "Score"],
    [["cavity", "0.2", k >= 1 ? "0.6 → 0.12" : "", k >= 2 ? "0.9 → 0.108" : "", k >= 3 ? "0.7 → <b>0.0756</b>" : "", k >= 3 ? "<b>0.0756</b>" : "?"],
     ["¬cavity", "0.8", k >= 4 ? "0.1 → 0.08" : "", k >= 4 ? "0.2 → 0.016" : "", k >= 4 ? "0.15 → <b>0.0024</b>" : "", k >= 4 ? "<b>0.0024</b>" : "?"]]);
  const NB = { id: "nb", kicker: "Trace 1 · naive Bayes", title: "Three symptoms, one cause",
    intro: `<p>Naive Bayes assumes every effect is conditionally independent of the others given the cause: <span class="f">𝐏(Cause | e₁, …, eₙ) = α 𝐏(Cause) Π 𝐏(eᵢ | Cause)</span>. The patient has a toothache, the probe catches, and the X-ray shows a shadow.</p>`,
    steps: [
      { html: nb(0), say: `<p>One row per value of the cause. Each row starts with its prior.</p>` },
      { ask: "Multiply the cavity row by P(toothache | cavity) = 0.6.", html: nb(1), say: `<p>0.2 × 0.6 = 0.12.</p>` },
      { ask: "Then by P(catch | cavity) = 0.9.", html: nb(2), say: `<p>0.12 × 0.9 = 0.108, the same as the joint table's first cell.</p>` },
      { ask: "Then by P(shadow | cavity) = 0.7.", html: nb(3), say: `<p>Score(cavity) = <b>0.0756</b>.</p>` },
      { ask: "Score the ¬cavity row with 0.1, 0.2 and 0.15.", html: nb(4), say: `<p>0.8 × 0.1 × 0.2 × 0.15 = <b>0.0024</b>. Three unlikely symptoms shrink this row fast, even though its prior was four times larger.</p>` },
      { ask: "Normalize the two scores.", html: nb(4), side: calc(["total 0.0756 + 0.0024 = 0.078", "<b>cavity: 0.0756 / 0.078 ≈ 0.969</b>", "¬cavity ≈ 0.031"]),
        say: `<p>About <b>97%</b> sure. Belief grew 0.2 → 0.6 → 0.87 → 0.97 as each symptom arrived. A symptom that wasn't observed is simply left out: its factor sums to 1.</p>` }
    ] };
  const SPAM = { id: "spam", kicker: "Trace 2 · spam filter", title: "Is this email spam?",
    intro: `<p>The cause is Spam; the effects are words. 40% of email is spam. "free" appears in 50% of spam and 5% of normal email (ham); "winner" in 30% and 1%.</p>`,
    steps: [
      { html: T(["", "Prior", "P(free | ·)", "P(winner | ·)"], [["spam", "0.4", "0.5", "0.3"], ["ham", "0.6", "0.05", "0.01"]]), say: `<p>An email contains both "free" and "winner".</p>` },
      { ask: "Score each row: prior × the two likelihoods.", html: calc(["spam: 0.4 × 0.5 × 0.3 = <b>0.06</b>", "ham: 0.6 × 0.05 × 0.01 = <b>0.0003</b>"]), say: `<p>Spam's score is 200 times larger.</p>` },
      { ask: "Normalize.", html: calc(["0.06 / 0.0603 ≈ <b>0.995</b>"]), say: `<p>99.5% spam. Each word is a cheap, separate piece of evidence, which is why naive Bayes was the classic spam filter.</p>` }
    ] };

  /* ======================================================================
     12.7 — the wumpus world
     ====================================================================== */
  const G = (extra) => wg(Object.assign({ "1,1": ["OK", "ok"], "1,2": ["B", "br"], "2,1": ["B", "br"] }, extra || {}));
  const WUM = { id: "wum", kicker: "Trace 1 · frontier enumeration", title: "How likely is a pit in [1,3]?",
    intro: `<p>Each square holds a pit with probability 0.2. The agent has visited [1,1], [1,2] and [2,1] safely and felt breezes in [1,2] and [2,1]. A breeze means at least one neighbouring square has a pit.</p>`,
    steps: [
      { html: G({ "1,3": ["?", "fr"], "2,2": ["?", "fr"], "3,1": ["?", "fr"] }), say: `<p>The <b>frontier</b> squares [1,3], [2,2] and [3,1] touch the breezy squares. The other 10 unknown squares don't affect the breezes, so they sum out (their factor adds up to 1).</p>` },
      { html: G({ "1,3": ["pit?", "q"], "2,2": ["?", "fr"], "3,1": ["?", "fr"] }), side: T(["[2,2]", "[3,1]", "Explains both breezes?", "Probability"], [["pit", "pit", ok, "0.04"], ["pit", "none", ok, "0.16"], ["none", "pit", ok, "0.16"], ["none", "none", no + " [2,1] has no pit nearby", "—"]]),
        ask: "Case 1: [1,3] has a pit. Which layouts of [2,2] and [3,1] explain both breezes?", say: `<p>Three of four layouts work. Sum: 0.04 + 0.16 + 0.16 = 0.36. Times the prior of a pit in [1,3]: 0.36 × 0.2 = <b>0.072</b>.</p>` },
      { html: G({ "1,3": ["no pit", "ok"], "2,2": ["?", "fr"], "3,1": ["?", "fr"] }), side: T(["[2,2]", "[3,1]", "Explains both breezes?", "Probability"], [["pit", "pit", ok, "0.04"], ["pit", "none", ok, "0.16"], ["none", "pit", no + " [1,2] unexplained", "—"], ["none", "none", no, "—"]]),
        ask: "Case 2: [1,3] has no pit. Which layouts work now?", say: `<p>Now [2,2] must hold the pit that explains [1,2]. Two layouts: 0.04 + 0.16 = 0.2. Times 0.8: <b>0.16</b>.</p>` },
      { ask: "Normalize ⟨0.072, 0.16⟩.", html: G({ "1,3": ["0.31", "fr"], "2,2": ["?", "fr"], "3,1": ["0.31", "fr"] }), side: calc(["0.072 + 0.16 = 0.232", "<b>P(pit in [1,3]) = 0.072 / 0.232 ≈ 0.31</b>", "[3,1] is the mirror image: also 0.31"]),
        say: `<p>About 31%. By symmetry [3,1] is the same.</p>` },
      { ask: "Same method for [2,2]. What do you get?", html: G({ "1,3": ["0.31", "fr"], "2,2": ["0.86", "hot"], "3,1": ["0.31", "fr"] }), side: calc(["pit in [2,2]: every layout works → 1 × 0.2 = 0.2", "no pit: [1,3] and [3,1] both pits → 0.04 × 0.8 = 0.032", "<b>0.2 / 0.232 ≈ 0.86</b>"]),
        say: `<p>The middle square is very dangerous: one pit there explains both breezes. The rational move is a corner square, 69% safe, where a purely logical agent would have had to guess.</p>` }
    ] };

  window.LAB_TRACES = { s121: [MEU], s122: [DICE, DUTCH, NG10], s123: [ENUM, NORM, MARIA], s124: [IND], s125: [BAYES, COUNT, ODDS], s126: [NB, SPAM], s127: [WUM] };
})();
