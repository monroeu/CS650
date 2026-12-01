/* Week 12 study cards. Each card: k = kind ("term" | "q" | "prob" | "pair"), f = front,
   d = the answer / definition, ex = worked example, w = common mistake, pic = small picture (HTML). */
(function () {
const K = window.PK, f = K.f, C = window.CH12;
const pair = (a, b, rows, tell) => `<table class="cmp"><thead><tr><th></th><th>${a}</th><th>${b}</th></tr></thead><tbody>${rows.map((r) => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>${tell ? `<div class="cmp-t"><b>How to tell them apart:</b> ${tell}</div>` : ""}`;

window.LAB_CARDS = {
intro: [
  { k: "term", f: "Degree of belief", d: "A number between 0 and 1 saying how sure the agent is that a statement is true, given its evidence.",
    ex: "P(cavity) = 0.2 before the exam; 0.6 after learning about a toothache.", w: "It is not a fact about the tooth; it measures the agent's knowledge." },
  { k: "q", f: "Why does the rule Toothache ⇒ Cavity fail?", d: "Toothaches have other causes (gum disease, abscess), so the rule is false for some patients, and we can't list every exception.",
    ex: "Probability keeps the useful part: P(cavity | toothache) = 0.6." },
  { k: "term", f: "P(a | b)", d: "The probability of a, given that we know b. Read the bar as 'given'.", ex: f("P(cavity | toothache) = 0.6"), w: "The bar is not division and not an arrow." },
  { k: "term", f: "𝐏(X) (bold P)", d: "The whole distribution of variable X: one probability per value, adding up to 1.", ex: f("𝐏(Cavity) = ⟨0.2, 0.8⟩"), w: "Two numbers here belong to two different values, not one value twice." },
  { k: "prob", f: "1 in 100 patients is sick; a test flags 10% of healthy patients. Per real case, about how many false alarms?", d: "About 10 (99 false positives vs 9.5 true positives per 1,000).", ex: "That is why a positive result means only about 9%." }
],
s121: [
  { k: "term", f: "Expected utility", d: "EU(a) = Σ P(outcome | a) × U(outcome): each outcome's value weighted by its probability.", ex: "A90: 0.95 × 100 + 0.05 × 0 = 95.", w: "Not the utility of the best outcome; every outcome counts." },
  { k: "term", f: "Maximum expected utility (MEU)", d: "Choose the action with the highest expected utility. This is what 'rational' means under uncertainty.", ex: "A90 (95) beats A120 (88) and A180 (69)." },
  { k: "q", f: "Three sources of uncertainty?", d: "Partial observability (the agent can't see everything), nondeterminism (an action can have several outcomes), laziness and ignorance (too many exceptions to list, gaps in knowledge).", ex: "Dr. Okafor can't see Maria's appendix: partial observability." },
  { k: "pair", f: "Probability vs utility", d: pair("Probability", "Utility", [["Measures", "how likely an outcome is", "how much we value it"], ["Airport", "0.95 chance of making the flight", "100 for making it, −30 for a long wait"], ["Changes when", "evidence arrives", "our preferences change"]], "probability is about belief; utility is about value. Decision theory needs both."), w: "Picking the most likely plan ignores utility: A1440 is the surest and the worst." },
  { k: "prob", f: "EU(A120) with P(on time) = 0.98, utility 100, wait cost 10?", d: "0.98 × 100 − 10 = 88.", w: "Don't forget to subtract the waiting cost." },
  { k: "q", f: "A90 missed the flight. Was it the wrong choice?", d: "No. A choice is judged by its expected utility when it was made, not by luck afterwards.", w: "Judging by outcomes rewards lucky gambles." }
],
s122: [
  { k: "term", f: "Possible world", d: "One complete way things could be: a value for every variable. Worlds are mutually exclusive and exhaustive.", ex: "Two dice: 36 worlds such as (5, 6).", pic: C.jt(["ctk"], [], "One world: cavity, toothache, catch = 0.108.") },
  { k: "term", f: "Conditional probability", d: "P(a | b) = P(a ∧ b) / P(b), when P(b) > 0.", ex: "P(doubles | Die1 = 5) = (1/36) / (6/36) = 1/6." },
  { k: "term", f: "Product rule", d: "P(a ∧ b) = P(a | b) P(b).", ex: "0.6 × 0.2 = 0.12 = P(cavity ∧ toothache)." },
  { k: "prob", f: "P(cavity) = 0.2, P(toothache) = 0.2, P(cavity ∧ toothache) = 0.12. P(cavity ∨ toothache)?", d: "0.2 + 0.2 − 0.12 = 0.28.", w: "Adding 0.2 + 0.2 counts the overlap twice." },
  { k: "q", f: "Why must degrees of belief obey the axioms?", d: "If they don't, someone can offer bets the agent thinks are fair that lose money in every world (de Finetti).", ex: "P(a) = 0.4, P(b) = 0.3, P(a ∨ b) = 0.8 with a, b exclusive: the agent loses 1 whatever happens." },
  { k: "pair", f: "P(a | b) vs P(b | a)", d: pair("P(cavity | toothache)", "P(toothache | cavity)", [["Question", "given a toothache, how likely a cavity?", "given a cavity, how likely a toothache?"], ["Direction", "diagnostic (effect → cause)", "causal (cause → effect)"], ["Meningitis example", "P(m | s) = 0.0014", "P(s | m) = 0.7"]], "ask which fact is known (after the bar) and which is being asked about."), w: "Swapping them is the base-rate fallacy." },
  { k: "term", f: "Full joint distribution", d: "A probability for every possible world. It answers every question about those variables.", pic: C.jt() },
  { k: "term", f: "Dutch book", d: "A set of bets, each fair by the agent's own beliefs, that together lose money in every world. Possible only when beliefs break the axioms.", ex: "P(red ∨ blue) = 0.8 instead of 0.7: Agent 1 loses $1 whatever ball is drawn.", w: "It isn't about gambling; it shows inconsistent beliefs are exploitable." },
  { k: "term", f: "TP, FN, FP, TN", d: "True positive, false negative, false positive, true negative: the four worlds of a test and a condition (the confusion matrix).", ex: "Northgate: 0.0095, 0.0005, 0.099, 0.891.", w: "Sensitivity = P(+ | sick); specificity = P(− | healthy) = 0.90 here." }
],
s123: [
  { k: "term", f: "Inference by enumeration", d: "Answer a question by adding the probabilities of the worlds where it is true.", ex: "P(cavity ∨ toothache) = six cells = 0.28.", pic: C.jt(["ctk", "ctx", "cuk", "cux", "ntk", "ntx"]) },
  { k: "term", f: "Marginalization (summing out)", d: "P(Y) = Σ_z P(Y, z): add over every value of the other variables.", ex: "P(cavity) = 0.108 + 0.012 + 0.072 + 0.008 = 0.2." },
  { k: "term", f: "Normalization constant α", d: "The number that rescales the evidence-matching values so they add up to 1: α = 1 / (their sum).", ex: "α⟨0.12, 0.08⟩ = 5 × ⟨0.12, 0.08⟩ = ⟨0.6, 0.4⟩.", w: "α only rescales the cells that match the evidence." },
  { k: "prob", f: "𝐏(Cavity | catch)?", d: "Cavity: 0.108 + 0.072 = 0.18; ¬cavity: 0.016 + 0.144 = 0.16; α = 1/0.34 → ⟨0.53, 0.47⟩.", pic: C.jt(["ctk", "cuk", "ntk", "nuk"], ["ctx", "cux", "ntx", "nux"]) },
  { k: "q", f: "Query, evidence, hidden: what is each?", d: "Query X: what we want. Evidence e: what we observed. Hidden y: everything else, summed out.", ex: "𝐏(Cavity | catch): query Cavity, evidence catch, hidden Toothache." },
  { k: "prob", f: "Maria's P(appendicitis | test +)?", d: "0.0095 / (0.0095 + 0.099) ≈ 0.088.", pic: C.ng(["ap", "np"]), w: "0.95 is P(+ | appendicitis), the other direction." },
  { k: "q", f: "Why doesn't the full joint scale?", d: "n Boolean variables need 2ⁿ numbers: 20 variables, over a million.", ex: "Section 12.4's independence is the fix." }
],
s124: [
  { k: "term", f: "Independence", d: "X and Y are independent when P(x ∧ y) = P(x) P(y) for every pair of values; learning one says nothing about the other.", ex: "Weather and Cavity." },
  { k: "term", f: "Conditional independence", d: "X and Y are independent given Z when P(x ∧ y | z) = P(x | z) P(y | z) for every value z.", ex: "Toothache and Catch given Cavity: 0.54 = 0.6 × 0.9.",
    pic: K.tree(300, 130, { c: [150, 28, "Cavity"], t: [70, 105, "Toothache"], k: [230, 105, "Catch"] }, [["c", "t"], ["c", "k"]], 110, 38) },
  { k: "prob", f: "Test: P(t) = 0.2, P(k) = 0.34, P(t ∧ k) = 0.124. Independent?", d: "No: 0.2 × 0.34 = 0.068 ≠ 0.124.", w: "Checking only that the numbers 'look small' is not a test." },
  { k: "pair", f: "Independent vs mutually exclusive", d: pair("Independent", "Mutually exclusive", [["Meaning", "one tells you nothing about the other", "they can't both happen"], ["P(a ∧ b)", "P(a) P(b)", "0"], ["Learning a", "leaves P(b) unchanged", "makes P(b) = 0"]], "exclusive events (with nonzero probabilities) are always dependent."), w: "Saying exclusive events are independent because they 'never happen together'." },
  { k: "prob", f: "Numbers needed for P(C) P(T | C) P(K | C)?", d: "1 + 2 + 2 = 5 (the full joint needs 7).", ex: "n symptoms: 2n + 1 instead of 2ⁿ⁺¹ − 1." },
  { k: "q", f: "Why are effects of a common cause dependent overall?", d: "One effect is evidence for the cause, and the cause makes the other effect more likely.", ex: "Umbrellas → rain more likely → wet grass more likely." }
],
s125: [
  { k: "term", f: "Bayes' rule", d: "P(cause | effect) = P(effect | cause) P(cause) / P(effect).", ex: "P(m | s) = 0.7 × (1/50,000) / 0.01 = 0.0014." },
  { k: "term", f: "Base-rate fallacy", d: "Treating P(effect | cause) as if it were P(cause | effect), ignoring how rare the cause is.", ex: "'95% accurate test, so 95% sick' when the real answer is about 9%." },
  { k: "prob", f: "1,000 patients, 1% sick, sensitivity 95%, false positives 10%. Share of positives that are sick?", d: "9.5 / (9.5 + 99) ≈ 9%.",
    pic: K.tree(320, 160, { a: [160, 25, "1,000"], s: [80, 85, "10 sick"], h: [240, 85, "990 healthy"], tp: [80, 140, "9.5 +"], fp: [240, 140, "99 +"] }, [["a", "s"], ["a", "h"], ["s", "tp"], ["h", "fp"]], 100, 34) },
  { k: "term", f: "Odds form of Bayes", d: "Posterior odds = likelihood ratio × prior odds, with LR = P(e | h) / P(e | ¬h) and odds = p / (1 − p).", ex: "0.25 × 9 = 2.25 → p ≈ 0.69.", w: "Convert odds back to a probability before reporting: p = O / (1 + O)." },
  { k: "q", f: "Why store causal probabilities P(effect | cause)?", d: "They stay the same when prevalence changes; Bayes recomputes the diagnostic direction from the current prior.", ex: "In an outbreak, P(m) rises but P(s | m) stays 0.7." },
  { k: "prob", f: "Two symptoms with conditional independence: 𝐏(Cavity | t, k)?", d: "α⟨0.6 × 0.9 × 0.2, 0.1 × 0.2 × 0.8⟩ = α⟨0.108, 0.016⟩ ≈ ⟨0.87, 0.13⟩.", ex: "The same answer as the full joint in 12.3, from 5 numbers." }
],
s126: [
  { k: "term", f: "Naive Bayes model", d: "One cause, many effects, every effect conditionally independent of the others given the cause: 𝐏(C | e₁…eₙ) = α 𝐏(C) Π 𝐏(eᵢ | C).", ex: "Spam filter: cause Spam, effects the words." },
  { k: "prob", f: "Scores: cavity 0.0756, ¬cavity 0.0024. P(cavity)?", d: "0.0756 / 0.078 ≈ 0.97.", w: "A score is not a probability until you normalize." },
  { k: "q", f: "What happens to an effect you didn't observe?", d: "It drops out: summing over its values multiplies by 1.", ex: "No X-ray: (0.7 + 0.3) = 1." },
  { k: "q", f: "When is naive Bayes overconfident?", d: "When effects share a hidden cause (fever and high white count via inflammation): the same evidence is counted twice.", ex: "It still usually picks the right class." },
  { k: "prob", f: "P(spam) = 0.4; free 0.5 / 0.05; winner 0.3 / 0.01. P(spam | free, winner)?", d: "0.06 / (0.06 + 0.0003) ≈ 0.995.", ex: "Spam: 0.4 × 0.5 × 0.3 = 0.06; ham: 0.6 × 0.05 × 0.01 = 0.0003." },
  { k: "term", f: "Smoothing", d: "Add 1 to every count so no probability is exactly 0; one zero would wipe out the whole product.", ex: "A word never seen in ham would make P(ham | email) = 0." },
  { k: "pair", f: "Absent vs unknown symptom", d: pair("Absent", "Unknown", [["Meaning", "observed: the symptom is not there", "not observed"], ["Factor", "P(¬e | C), e.g. 0.3", "drops out (sums to 1)"], ["X-ray example", "no shadow seen", "no X-ray taken"]], "ask whether anyone actually looked."), w: "Treating a missing test as a negative result." }
],
s127: [
  { k: "term", f: "Frontier square", d: "An unknown square next to a visited square; only these can explain the observed breezes.", pic: C.wg({ "1,1": ["OK", "ok"], "1,2": ["B", "br"], "2,1": ["B", "br"], "1,3": ["?", "fr"], "2,2": ["?", "fr"], "3,1": ["?", "fr"] }) },
  { k: "q", f: "Why can the far squares be ignored?", d: "They don't affect the observed breezes, so summing over them multiplies by 1.", ex: "65,536 worlds become 4 layouts per case." },
  { k: "prob", f: "P(pit in [1,3]) from case weights 0.072 and 0.16?", d: "0.072 / 0.232 ≈ 0.31.", w: "Remember to multiply each case by the query square's own prior first." },
  { k: "prob", f: "P(pit in [2,2])?", d: "Pit: 1 × 0.2 = 0.2; no pit: 0.04 × 0.8 = 0.032 → 0.2 / 0.232 ≈ 0.86.", ex: "One pit there explains both breezes." },
  { k: "pair", f: "Logical agent vs probabilistic agent", d: pair("Logical (Ch 7)", "Probabilistic (Ch 12)", [["No square provably safe", "guesses at random", "computes P(pit) for each square"], ["Here", "1/3 chance of choosing [2,2]", "never chooses [2,2] (0.86)"], ["Tools", "entailment", "condition, sum out, normalize"]], "a probabilistic agent ranks the risky options instead of treating them as equal."), w: "Treating every unproven square as equally risky." },
  { k: "q", f: "Why don't 0.31 + 0.86 + 0.31 add up to 1?", d: "Each square has its own pit variable; several can be true together, so they aren't exclusive outcomes.", w: "Forcing them to sum to 1." }
],
wrap: [
  { k: "q", f: "The chapter in one sentence?", d: "Keep degrees of belief, update them with evidence (sum, normalize, Bayes), use independence to keep it small, and act to maximize expected utility.", ex: "Maria: prior 0.01 → positive test → 0.088 → decide whether to operate." },
  { k: "prob", f: "Exit ticket: 2% prevalence, 90% sensitivity, 5% false positives. P(disease | +)?", d: "18 / (18 + 49) ≈ 0.27.", w: "Answering 0.9: that is P(+ | disease)." },
  { k: "pair", f: "Full joint vs naive Bayes", d: pair("Full joint", "Naive Bayes", [["Numbers (n Boolean effects)", "2ⁿ⁺¹ − 1", "2n + 1"], ["Assumes", "nothing", "effects independent given the cause"], ["Answers", "exact", "exact if the assumption holds; overconfident otherwise"]], "naive Bayes trades a strong assumption for a tiny model."), w: "Thinking naive Bayes is exact for any data." },
  { k: "q", f: "What is the next idea after naive Bayes?", d: "Bayesian networks (Chapter 13): any pattern of conditional independence, drawn as a graph.", ex: "Naive Bayes is the simplest Bayesian network: one parent, many children." }
]
};
})();
