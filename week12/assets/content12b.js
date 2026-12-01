/* CS650 Week 12 lab — modules 6–9: 12.5, 12.6, 12.7, Wrap-Up. */
window.LAB_MODULES = window.LAB_MODULES || [];
(function () {
const K = window.PK, f = K.f, C = window.CH12;

window.LAB_MODULES.push(
/* ======================================================================= */
{
  id: "s125", kind: "section", part: "p1", slides: [70, 81],
  label: "12.5", title: "Bayes' Rule and Its Use",
  blurb: "Turn causal knowledge into diagnosis: Bayes' rule, the base-rate trap, normalization, the odds form, and combining evidence.",
  learn: K.top("12.5", "Bayes' Rule and Its Use", 13, ["derive Bayes' rule from the product rule", "apply it to a diagnosis and explain the base-rate trap", "update odds with likelihood ratios", "combine two symptoms using conditional independence"]) + `
${K.big(`Doctors know how diseases cause symptoms, but in the clinic they see the symptom and need the disease. <b>Bayes' rule</b> runs that knowledge backwards: ${f("P(cause | effect) = P(effect | cause) P(cause) / P(effect)")}.`)}
<h3>1. Where it comes from</h3>
<p>The product rule can start from either side: ${f("P(a ∧ b) = P(a | b) P(b) = P(b | a) P(a)")}. Divide by P(b) and you have Bayes' rule. One line of algebra.</p>
<h3>2. The four terms</h3>
<ul><li><b>Posterior</b> P(cause | effect): what we want.</li><li><b>Likelihood</b> P(effect | cause): how the cause produces the effect (stable, causal knowledge).</li>
<li><b>Prior</b> P(cause): belief before the evidence.</li><li><b>Evidence</b> P(effect): how common the effect is overall.</li></ul>
<p>Why store the causal direction? It doesn't change: meningitis causes a stiff neck 70% of the time everywhere. The diagnostic direction does change: during an outbreak, a stiff neck means more. Store P(s | m) and let Bayes recompute P(m | s) whenever the prior changes.</p>
<h3>3. A strong symptom of a rare disease</h3>
<p>P(s | m) = 0.7, P(m) = 1/50,000, P(s) = 0.01. So P(m | s) = 0.7 × 0.00002 / 0.01 = <b>0.0014</b>, about 1 in 714. Most stiff necks have other causes.</p>
<h3>4. The base-rate trap, in people</h3>
${K.fig(K.tree(420, 220, { a: [210, 30, "1,000 patients"], s: [110, 110, "10 sick"], h: [310, 110, "990 healthy"], tp: [110, 190, "9.5 test +", "true positives"], fp: [310, 190, "99 test +", "false positives"] },
  [["a", "s"], ["a", "h"], ["s", "tp", "95%"], ["h", "fp", "10%"]], 130, 44), "Of 108.5 positive tests, only 9.5 are real: about 9%.")}
<p>"The test is 95% accurate" is P(+ | sick). Reading it as P(sick | +) is the <b>base-rate fallacy</b>. Counting people avoids it.</p>
${K.watch(`P(e | h) is not P(h | e). And never drop the prior: with a 1-in-50,000 disease, even P(s | m) = 0.7 leaves P(m | s) tiny.`)}
<h3>5. Normalization again</h3>
<p>Often P(effect) is unknown. Compute likelihood × prior for every value of the cause, then normalize: ${f("𝐏(Y | e) = α 𝐏(e | Y) 𝐏(Y)")}. For Maria: ⟨0.95 × 0.01, 0.1 × 0.99⟩ = ⟨0.0095, 0.099⟩ → ⟨0.088, 0.912⟩.</p>
<h3>6. The odds form</h3>
<p>Odds O = p / (1 − p). Likelihood ratio LR = P(e | h) / P(e | ¬h). Then ${f("O(h | e) = LR × O(h)")}. Prior 0.2 → odds 0.25; a test with LR 9 → odds 2.25 → p ≈ 0.69. A second independent positive test: 2.25 × 9 = 20.25 → p ≈ 0.95. Yesterday's posterior is today's prior. But a repeated or duplicated result is not new, independent evidence: counting it twice inflates the odds.</p>
${K.analogy(`A likelihood ratio is like a multiplier on a bet. Evidence that is 9 times more likely if the patient is sick multiplies the odds by 9; evidence equally likely either way (LR = 1) changes nothing.`)}
<h3>7. Two symptoms at once</h3>
<p>With conditional independence (12.4), ${f("𝐏(C | t, k) = α 𝐏(t | C) 𝐏(k | C) 𝐏(C)")}: cavity 0.6 × 0.9 × 0.2 = 0.108, ¬cavity 0.1 × 0.2 × 0.8 = 0.016, normalized ⟨0.87, 0.13⟩, the same as the full joint, from 5 numbers.</p>
${K.ng(`Dr. Okafor orders a second, independent test for Maria and it is also positive. Starting from 0.088 (odds ≈ 0.096), with LR = 0.95 / 0.1 = 9.5: odds ≈ 0.91, so P ≈ 0.48. Two positives make appendicitis roughly a coin flip, not a certainty.`)}
${K.tryit("P(d) = 0.001, P(s | d) = 0.9, P(s | ¬d) = 0.09. What is P(d | s)?", "⟨0.9 × 0.001, 0.09 × 0.999⟩ = ⟨0.0009, 0.08991⟩ → about 0.01. Still only 1%.")}
${K.recap(["Bayes: P(cause | effect) = P(effect | cause) P(cause) / P(effect).", "The prior matters: rare causes stay unlikely.", "Normalize instead of computing P(effect).", "Odds form: posterior odds = LR × prior odds; chain LRs for independent evidence.", "Conditional independence lets Bayes combine several symptoms cheaply."])}`,
  check: { q: "In P(cause | effect) = P(effect | cause) P(cause) / P(effect), which term is the prior?", options: ["P(cause)", "P(effect | cause)", "P(effect)", "P(cause | effect)"] },
  mcq: [
    { q: "P(s | m) = 0.7, P(m) = 1/50,000, P(s) = 0.01. What is P(m | s)?", options: ["0.7", "0.0014", "0.01", "0.00002"] },
    { q: "1,000 patients, 1% sick. The test catches 95% of the sick and wrongly flags 10% of the healthy. About how many positives are there in total?", options: ["10", "95", "1,000", "108.5"] },
    { q: "Prior probability 0.2, likelihood ratio 9. What is the posterior probability?", options: ["≈ 0.69", "1.8", "2.25", "0.9"] },
    { q: "Why is it useful to store P(symptom | disease) rather than P(disease | symptom)?", options: ["It is always larger", "Bayes' rule only works in that direction", "It is causal and stays the same when the disease becomes more or less common", "Doctors can't measure P(symptom | disease)"] },
    { q: "Two positive tests, each with LR 9, starting from odds 0.25. When is it valid to multiply 0.25 × 9 × 9?", options: ["Always", "When the two tests are conditionally independent given the disease", "Only if the prior is 0.5", "When the tests are mutually exclusive"] }
  ]
},
/* ======================================================================= */
{
  id: "s126", kind: "section", part: "p1", slides: [82, 95],
  label: "12.6", title: "Naive Bayes Models",
  blurb: "One cause with many effects: the naive Bayes formula, a three-symptom example, spam filtering, when it breaks, and learning from counts.",
  learn: K.top("12.6", "Naive Bayes Models", 12, ["write the naive Bayes formula", "compute a naive Bayes posterior step by step", "explain why unobserved effects drop out", "say when the naive assumption breaks, and why it still works"]) + `
${K.big(`Naive Bayes assumes every effect is conditionally independent of the others, given one cause. Then ${f("𝐏(Cause | e₁ … eₙ) = α 𝐏(Cause) Πᵢ 𝐏(eᵢ | Cause)")}: the prior times one likelihood per observed effect, normalized.`)}
<h3>1. The shape</h3>
${K.fig(K.tree(460, 160, { c: [230, 30, "Cause"], a: [70, 125, "Effect 1"], b: [230, 125, "Effect 2"], d: [390, 125, "Effect 3"] }, [["c", "a"], ["c", "b"], ["c", "d"]], 120, 42), "One cause, many effects. Each effect depends only on the cause.")}
<p>It needs only 1 + 2n numbers for a Boolean cause with n Boolean effects: 100 symptoms → 201 numbers, not 2<sup>101</sup>.</p>
<h3>2. A worked example: three symptoms</h3>
<table class="jt"><thead><tr><th></th><th>given cavity</th><th>given ¬cavity</th></tr></thead><tbody>
<tr><th>toothache</th><td>0.6</td><td>0.1</td></tr><tr><th>catch</th><td>0.9</td><td>0.2</td></tr><tr><th>X-ray shadow</th><td>0.7</td><td>0.15</td></tr><tr><th>prior</th><td>0.2</td><td>0.8</td></tr></tbody></table>
<ol><li>Cavity score: 0.2 × 0.6 × 0.9 × 0.7 = <b>0.0756</b>.</li><li>¬cavity score: 0.8 × 0.1 × 0.2 × 0.15 = <b>0.0024</b>.</li><li>Normalize: 0.0756 / 0.078 ≈ <b>0.97</b>.</li></ol>
<p>Belief grew 0.2 → 0.6 → 0.87 → 0.97 as each symptom arrived.</p>
<h3>3. Unobserved effects drop out</h3>
<p>No X-ray taken? Summing over shadow and no shadow multiplies by 0.7 + 0.3 = 1, so the factor vanishes. Just multiply in what you actually saw.</p>
<h3>4. Spam filtering</h3>
<p>Cause: spam or ham. Effects: words. P(spam) = 0.4; "free" 0.5 vs 0.05; "winner" 0.3 vs 0.01. Spam: 0.4 × 0.5 × 0.3 = 0.06; ham: 0.6 × 0.05 × 0.01 = 0.0003; P(spam | both) ≈ <b>0.995</b>.</p>
${K.analogy(`Naive Bayes is a panel of witnesses who each report separately to the judge. If two witnesses secretly copied each other, the judge counts the same story twice and becomes overconfident. That is exactly how the naive assumption fails.`)}
<h3>5. When it breaks, and why it still works</h3>
<p>Fever and a high white-cell count both come from inflammation, so given the infection they are still linked. Naive Bayes multiplies both likelihoods and counts the same signal twice: the probabilities come out <b>too close to 0 or 1</b>. But classification only needs the right winner, and overconfidence rarely changes which class scores highest. With few parameters, it also learns well from small data.</p>
${K.watch(`A score such as 0.0756 is not a probability. Normalize before you report it. And remember the prior: leaving out × 0.2 is the most common slip.`)}
<h3>6. Learning the numbers by counting</h3>
<p>Every parameter is a frequency: of 1,000 records, 200 had a cavity → P(cavity) = 0.2; 120 of those had a toothache → P(toothache | cavity) = 0.6. If a word never appears in ham, its count is 0 and one zero wipes out the product, so add 1 to every count (<b>Laplace smoothing</b>). For a yes/no feature: ${f("P(eᵢ | c) = (count(eᵢ, c) + 1) / (count(c) + 2)")}.</p>
<p><b>Absent is not unknown.</b> A symptom that is <i>absent</i> contributes P(¬e | C), for example 1 − 0.7 = 0.3 for no X-ray shadow given a cavity. A symptom that is <i>unknown</i> drops out. And naive Bayes is judged two ways: <b>accuracy</b> (is the winning class right?) and <b>calibration</b> (are the probabilities right?). It is often accurate but poorly calibrated.</p>
${K.ng(`Northgate triage could score "appendicitis" from right-lower pain, fever and nausea with naive Bayes. Fever and a high white count share a cause, so the triage score would be overconfident; the ranking of patients is still useful.`)}
${K.tryit("Toothache and X-ray shadow, no probe. P(cavity)?", "0.2 × 0.6 × 0.7 = 0.084 vs 0.8 × 0.1 × 0.15 = 0.012 → 0.084 / 0.096 = 0.875.")}
${K.recap(["Naive Bayes: prior × one likelihood per observed effect, then normalize.", "1 + 2n numbers; inference is one multiplication per effect.", "Unobserved effects drop out.", "Linked effects make it overconfident, but the winner is usually right.", "Learn the numbers by counting; smooth zero counts."])}`,
  check: { q: "In naive Bayes, what do you do with a symptom that was not observed?", options: ["Leave its factor out: summing over its values gives 1", "Multiply by its probability of being false", "Set the whole score to 0", "Use the prior twice"] },
  mcq: [
    { q: "Prior 0.2; likelihoods given cavity 0.6, 0.9, 0.7. What is the cavity score?", options: ["0.378", "2.4", "0.0756", "0.2"] },
    { q: "Scores: cavity 0.0756, ¬cavity 0.0024. What is P(cavity | the three symptoms)?", options: ["≈ 0.97", "0.0756", "0.5", "0.031"] },
    { q: "Why does naive Bayes become overconfident when two effects share a hidden cause (fever and high white-cell count)?", options: ["It ignores the prior", "It can't use Boolean variables", "It normalizes twice", "It counts the same evidence twice"] },
    { q: "How many numbers does naive Bayes need for a Boolean cause and 10 Boolean effects?", options: ["2,047", "21", "11", "1,024"] },
    { q: "In 1,000 records, 200 had a cavity and 120 of those had a toothache. What is P(toothache | cavity)?", options: ["0.6", "0.12", "0.2", "0.167"] },
    { q: "With Laplace (add-one) smoothing, a word seen in 0 of 50 spam emails gets P(word | spam) = ?", options: ["0", "1/50", "1/52", "1/2"] }
  ]
},
/* ======================================================================= */
{
  id: "s127", kind: "section", part: "p1", slides: [96, 106],
  label: "12.7", title: "The Wumpus World Revisited",
  blurb: "When logic can't prove any square safe, probability finds the safest one: frontier squares, summing out the rest, and enumerating cases.",
  learn: K.top("12.7", "The Wumpus World Revisited", 10, ["set up the pit model with independent priors", "explain why only the frontier matters", "compute P(pit) for a frontier square by enumerating cases", "choose the safest move"]) + `
${K.big(`When no square is provably safe, a logical agent must guess. A probabilistic agent computes P(pit) for each square and steps into the safest one, using the same tools: condition on the evidence, sum out what doesn't matter, normalize.`)}
<h3>1. The situation</h3>
${K.fig(C.wg({ "1,1": ["OK", "ok"], "1,2": ["B", "br"], "2,1": ["B", "br"], "1,3": ["?", "fr"], "2,2": ["?", "fr"], "3,1": ["?", "fr"] }), "Visited and safe: [1,1], [1,2], [2,1]. Breezes (B) in [1,2] and [2,1]. Frontier (dashed): [1,3], [2,2], [3,1].")}
<h3>2. The model</h3>
<ul><li>Each square has a pit with probability <b>0.2</b>, independently.</li><li>A square is breezy exactly when a neighbour has a pit (certain, not probabilistic).</li></ul>
<p>The full joint over 16 pit variables has 2<sup>16</sup> = 65,536 worlds: too many by hand.</p>
<h3>3. The shortcut: frontier versus the rest</h3>
<p>The breezes depend only on the <b>frontier</b> squares. The 10 far squares can't affect them, so when we sum over them their probabilities add up to 1 and vanish, just like the unobserved X-ray in naive Bayes. Only 2 other frontier squares remain: 4 layouts.</p>
<h3>4. Enumerate the cases for [1,3]</h3>
<p><b>Pit in [1,3]:</b> the breeze at [2,1] still needs [2,2] or [3,1]. Three layouts work: 0.04 + 0.16 + 0.16 = 0.36; × 0.2 = <b>0.072</b>.</p>
<p><b>No pit in [1,3]:</b> [2,2] must have the pit; [3,1] is free: 0.04 + 0.16 = 0.2; × 0.8 = <b>0.16</b>.</p>
<p>Normalize: 0.072 / 0.232 ≈ <b>0.31</b>. By symmetry, [3,1] is also 0.31. For [2,2]: pit → every layout works, 1 × 0.2 = 0.2; no pit → both corners need pits, 0.04 × 0.8 = 0.032; P ≈ <b>0.86</b>.</p>
${K.analogy(`Two smoke alarms are going off in neighbouring rooms. One fire in the hallway between them explains both; two separate fires would be a bigger coincidence. So the hallway is the most likely place for the fire.`)}
${K.watch(`The danger is not shared equally (it is not 1/3 each). And don't forget the prior of the query square itself: case 1 is 0.36 × 0.2, case 2 is 0.2 × 0.8.`)}
<p>Name the frontier A = [1,3], B = [2,2], C = [3,1]. The breezes say ${f("(A ∨ B) ∧ (B ∨ C)")}. All eight layouts:</p>
<table class="jt"><thead><tr><th>A [1,3]</th><th>B [2,2]</th><th>C [3,1]</th><th>Prior weight</th><th>Both breezes?</th></tr></thead><tbody>
<tr><td>pit</td><td>pit</td><td>pit</td><td>0.008</td><td class="on">yes</td></tr><tr><td>pit</td><td>pit</td><td>—</td><td>0.032</td><td class="on">yes</td></tr>
<tr><td>pit</td><td>—</td><td>pit</td><td>0.032</td><td class="on">yes</td></tr><tr><td>pit</td><td>—</td><td>—</td><td>0.128</td><td class="dim">no</td></tr>
<tr><td>—</td><td>pit</td><td>pit</td><td>0.032</td><td class="on">yes</td></tr><tr><td>—</td><td>pit</td><td>—</td><td>0.128</td><td class="on">yes</td></tr>
<tr><td>—</td><td>—</td><td>pit</td><td>0.128</td><td class="dim">no</td></tr><tr><td>—</td><td>—</td><td>—</td><td>0.512</td><td class="dim">no</td></tr></tbody></table>
<p>The five kept layouts total 0.232. Those with a pit in A add to 0.008 + 0.032 + 0.032 = 0.072 (→ 0.31); those with a pit in B add to 0.2 (→ 0.86). The three probabilities don't add up to 1, and they shouldn't: several squares can hold pits at once.</p>
<h3>5. The rational choice</h3>
<p>Step into a corner frontier square: 69% safe. A decision-theoretic agent (12.1) would also weigh this risk against the reward of exploring.</p>
${K.ng(`The same pattern appears in diagnosis: several symptoms that one condition explains together point to that condition more strongly than to two separate ones.`)}
${K.tryit("If every square had a pit with probability 0.5, would [2,2] still be the riskiest?", "Yes. [1,3]: (0.75 × 0.5) / (0.375 + 0.25) = 0.6; [2,2]: 0.5 / 0.625 = 0.8.")}
${K.recap(["Model: independent pit priors; breezes are certain consequences.", "Only the frontier matters; far squares sum out.", "Enumerate frontier layouts that explain every breeze, weight by priors, normalize.", "[1,3] and [3,1] ≈ 0.31; [2,2] ≈ 0.86: step into a corner."])}`,
  check: { q: "Why can we ignore the 10 unknown squares far from the visited area?", options: ["They can't affect the observed breezes, so they sum out to 1", "They certainly have no pits", "They certainly have pits", "Logic already proved them safe"] },
  mcq: [
    { q: "Case 1 (pit in [1,3]): the consistent layouts of [2,2] and [3,1] sum to 0.36. What is this case's total weight?", options: ["0.072", "0.36", "0.288", "0.16"] },
    { q: "Case weights are 0.072 (pit in [1,3]) and 0.16 (no pit). What is P(pit in [1,3])?", options: ["0.072", "0.45", "≈ 0.31", "0.2"] },
    { q: "Why is [2,2] so much more likely to hold a pit (≈ 0.86)?", options: ["It is in the middle of the board", "One pit there explains both breezes at once", "Its prior is higher", "It was visited"] },
    { q: "Which layout is ruled out in case 2 (no pit in [1,3])?", options: ["Pit in [2,2], pit in [3,1]", "Pit in [2,2], no pit in [3,1]", "None are ruled out", "No pit in [2,2], pit in [3,1]"] },
    { q: "What should the agent do?", options: ["Step into [2,2]", "Stay still forever", "Step into [1,3] or [3,1]", "Pick at random among the three"] },
    { q: "The pit probabilities are 0.31, 0.86 and 0.31. Why don't they add up to 1?", options: ["A rounding error", "Several squares can hold pits at the same time; they aren't exclusive", "The prior should be 1/3", "The far squares were left out"] }
  ]
},
/* ======================================================================= */
{
  id: "wrap", review: true, kind: "section", part: "p1", slides: [107, 110],
  label: "End", title: "Wrap-Up: The Whole Chapter",
  blurb: "The chapter in one picture, seven self-check questions, an exit ticket, and what's next.",
  learn: K.top("Wrap", "The Whole Chapter in One Picture", 6, ["connect each section's idea to the next", "answer one question per section", "solve a full Bayes problem from scratch"]) + `
${K.big(`One toolkit answers every question in this chapter: keep <b>degrees of belief</b>, update them with evidence by <b>conditioning and normalizing</b> (Bayes' rule is the shortcut), use <b>conditional independence</b> to keep the model small, and act to <b>maximize expected utility</b>.`)}
${K.flow([["12.1", "beliefs + utilities → MEU"], ["12.2–12.3", "worlds, sum, normalize"], ["12.4", "factor with independence", "hl"], ["12.5–12.6", "Bayes, naive Bayes"], ["12.7", "safest square", "ok"]])}
<h3>Seven questions</h3>
<ol><li>Why can't logic alone decide when to leave for the airport? (Because outcomes are uncertain and plans trade off probability against cost.)</li>
<li>What does P(a | b) mean, and what do the axioms require? (Belief in a given b; probabilities in [0, 1], complements, inclusion–exclusion.)</li>
<li>How do you get any probability from a joint table? (Add the matching worlds; condition and normalize.)</li>
<li>Why are toothache and catch independent given a cavity? (Their only link is the common cause.)</li>
<li>Why is a 95%-accurate test so often wrong? (The base rate: false positives outnumber true ones.)</li>
<li>Why is naive Bayes fast, and when is it overconfident? (Linear parameters; linked effects get double-counted.)</li>
<li>Why is [2,2] riskier than [1,3]? (One pit there explains both breezes.)</li></ol>
${K.tryit("Exit ticket: a disease affects 2% of people. The test is positive for 90% of the sick and 5% of the healthy. A random person tests positive. P(disease)?", "In 1,000 people: 20 sick, 18 positive; 980 healthy, 49 positive. 18 / 67 ≈ 0.27. With Bayes: α⟨0.018, 0.049⟩ ≈ ⟨0.27, 0.73⟩.")}
<h3>Formula reference sheet</h3>
<table class="jt"><tbody>
<tr><th>Complement</th><td>P(¬a) = 1 − P(a)</td></tr><tr><th>Addition rule</th><td>P(a ∨ b) = P(a) + P(b) − P(a ∧ b)</td></tr>
<tr><th>Conditional probability</th><td>P(a | b) = P(a ∧ b) / P(b)</td></tr><tr><th>Product rule</th><td>P(a ∧ b) = P(a | b) P(b)</td></tr>
<tr><th>Expected utility</th><td>EU(a) = Σ P(o | a) U(o)</td></tr><tr><th>Marginalization</th><td>𝐏(X) = Σ_y 𝐏(X, y)</td></tr>
<tr><th>Normalization</th><td>α = 1 / Σ wᵢ</td></tr><tr><th>General inference</th><td>𝐏(X | e) = α Σ_y 𝐏(X, e, y)</td></tr>
<tr><th>Independence</th><td>P(a ∧ b) = P(a) P(b)</td></tr><tr><th>Conditional independence</th><td>P(a ∧ b | c) = P(a | c) P(b | c)</td></tr>
<tr><th>Bayes' rule</th><td>P(a | b) = P(b | a) P(a) / P(b)</td></tr><tr><th>Odds</th><td>O = p / (1 − p), p = O / (1 + O)</td></tr>
<tr><th>Likelihood ratio</th><td>LR = P(e | h) / P(e | ¬h); O(h | e) = LR × O(h)</td></tr><tr><th>Naive Bayes</th><td>𝐏(C | e) = α 𝐏(C) Π P(eᵢ | C)</td></tr>
<tr><th>Sizes</th><td>full joint 2ⁿ entries; naive Bayes 2n + 1 numbers</td></tr></tbody></table>
<h3>Five operations</h3>
<p><b>Add</b> the worlds that match. <b>Multiply</b> with the product rule and independence. <b>Divide</b> for conditional probabilities. <b>Normalize</b> weights into a distribution. <b>Maximize</b> expected utility to act. A rational agent doesn't need to know everything; it needs to reason correctly with what it knows.</p>
${K.recap(["Degrees of belief + utilities → maximum expected utility.", "Every query: condition, sum out, normalize.", "Independence and conditional independence make it scale.", "Bayes' rule turns causal knowledge into diagnosis."])}`,
  check: { q: "Which tool turns 'how a disease causes a symptom' into 'how likely the disease is, given the symptom'?", options: ["Bayes' rule", "Marginalization", "The product rule alone", "Maximum expected utility"] },
  mcq: [
    { q: "Exit ticket: 2% prevalence, 90% sensitivity, 5% false-positive rate. P(disease | positive)?", options: ["0.9", "0.02", "0.95", "≈ 0.27"] },
    { q: "Which idea makes probabilistic reasoning scale to many variables?", options: ["Using bigger joint tables", "Conditional independence, which lets the joint factor into small tables", "Rounding every probability", "Ignoring the prior"] },
    { q: "A rational agent under uncertainty chooses the action that…", options: ["is most likely to succeed", "has the highest utility if everything goes well", "maximizes expected utility", "a logical proof shows is safe"] }
  ]
}
);
})();
