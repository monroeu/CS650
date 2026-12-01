/* CS650 Week 12 lab — modules 1–5: Introduction, 12.1, 12.2, 12.3, 12.4.
   "learn" is the Read pamphlet; check and mcq follow. Slide ranges match the Chapter 12 deck. */
window.LAB_MODULES = window.LAB_MODULES || [];
(function () {
const K = window.PK, f = K.f, C = window.CH12;

window.LAB_MODULES.push(
/* ======================================================================= */
{
  id: "intro", kind: "section", part: "p1", slides: [1, 6],
  label: "Start", title: "Welcome: You Already Reason Under Uncertainty",
  blurb: "Why logic alone is not enough, the two worlds we use all chapter (the dentist's chair and Northgate General), and the probability symbols you will read.",
  learn: K.top("Intro", "You Already Reason Under Uncertainty", 9, ["say why a true/false logical agent gets stuck in real life", "name the two running examples and their variables", "read P(a), P(a | b), ∧, ∨, ¬ and 𝐏(X) out loud"]) + `
<h3>1. Maria's test</h3>
<p>Maria Santos arrives at Northgate General with stomach pain. A test for appendicitis that is "right 95% of the time" comes back positive. How likely is it that she has appendicitis? Most people say about 95%. By the end of section 12.3 you will compute the real answer, which is about <b>9%</b>. The gap between those two numbers is what this chapter is about.</p>
${K.big(`An agent in the real world almost never knows for sure. Instead of true or false, it keeps a <b>degree of belief</b> between 0 and 1 for each statement, updates it when evidence arrives, and chooses the action that is best <b>on average</b>.`)}
${K.fig(K.tree(440, 150, { m: [220, 30, "Maria: stomach pain"], a: [110, 115, "Appendicitis?", "P = 0.01 before the test"], o: [330, 115, "Something else?", "P = 0.99"] }, [["m", "a"], ["m", "o"]], 170, 46), "Before the test, appendicitis is one possibility among many. The test changes how sure we are; it doesn't settle it.")}
<h3>2. Why logic is not enough</h3>
<p>The logical agents of Chapters 7 to 10 label every sentence true, false or unknown. A rule such as ${f("Toothache ⇒ Cavity")} is simply wrong: many toothaches come from gum disease or an abscess. Listing every possible cause is impossible, and even a complete list would not say which cause is most likely. Patching it into ${f("Toothache ⇒ Cavity ∨ GumProblem ∨ Abscess ∨ …")} never ends; this is the <b>qualification problem</b>. Reversing it fails too: not every cavity causes a toothache. Probability keeps the rule's useful part ("a toothache makes a cavity more likely") and measures how much more likely: ${f("P(cavity | toothache) = 0.6")}. That does <b>not</b> mean the tooth is 60% decayed; it means 60% belief.</p>
${K.analogy(`A weather forecast does not say "it will rain" or "it won't". It says "70% chance of rain", and you decide whether to carry an umbrella. That number is a degree of belief, and your decision mixes it with how much you mind getting wet.`)}
<h3>3. Two worlds, all chapter long</h3>
<div class="two"><div>${C.jt([], [], "The dentist (from the textbook): three yes/no variables, eight worlds.")}</div>
<div>${K.ng(`<b>Northgate General.</b> Maria Santos, Dr. Okafor and a test for appendicitis. Variables: <i>Appendicitis</i> (yes/no) and <i>Test</i> (positive/negative). 1% of patients with stomach pain have appendicitis.`)}</div></div>
<p>The same rules answer both: add up worlds, condition on evidence, normalize, and use Bayes' rule.</p>
<h3>4. Symbols you will read</h3>
<ul><li>${f("P(cavity) = 0.2")}: "the probability of a cavity is 0.2". Lower-case <i>cavity</i> means Cavity = true; ${f("¬cavity")} means it is false.</li>
<li>${f("P(cavity | toothache)")}: "the probability of a cavity <b>given</b> a toothache". The bar means "given", not "divided by" and not an arrow.</li>
<li>${f("∧")} and, ${f("∨")} or, ${f("¬")} not, exactly as in Chapter 7.</li>
<li>${f("𝐏(Cavity) = ⟨0.2, 0.8⟩")}: a bold P with a capitalised variable means the whole <b>distribution</b>, one number per value.</li></ul>
${K.tryit("Before reading on: if 1 patient in 100 has appendicitis, and the test wrongly flags 10 healthy patients in 100, roughly how many false alarms are there for each real case?", "About 10. In 1,000 patients, 10 are sick (about 9.5 test positive) and 99 healthy patients test positive. That is why a positive result means only about 9%.")}
${K.recap(["Real agents keep degrees of belief between 0 and 1, not just true/false.", "Rules like Toothache ⇒ Cavity fail because of exceptions we can't list.", "Two running worlds: the dentist (Cavity, Toothache, Catch) and Northgate (Appendicitis, Test).", "P(a | b) is read 'the probability of a given b'."])}`,
  check: { q: "In this chapter, what does P(cavity | toothache) mean?", options: ["The probability of a cavity, given that we know the patient has a toothache", "The probability of a cavity divided by the probability of a toothache", "The rule 'a cavity causes a toothache'", "The probability of a toothache given a cavity"] },
  mcq: [
    { q: "Why does the logical rule Toothache ⇒ Cavity fail as a description of real patients?", options: ["Logic cannot represent medical facts", "Some toothaches have other causes, so the rule is false for them", "The rule uses the wrong connective; it should be ∧", "Cavities never cause toothaches"] },
    { q: "A weather forecast says 70% chance of rain. In this chapter's language, the 70% is…", options: ["the fraction of the city that will get wet", "a fact about the sky that is certainly true", "the utility of carrying an umbrella", "a degree of belief given the evidence the forecaster has"] },
    { q: "How is 𝐏(Cavity) = ⟨0.2, 0.8⟩ read?", options: ["The distribution of Cavity: 0.2 for true and 0.8 for false", "P(cavity) = 0.2 and also P(cavity) = 0.8", "The probability of a cavity is between 0.2 and 0.8", "Cavity and ¬cavity are independent"] },
    { q: "Maria's test is positive. Most people guess she is 95% likely to have appendicitis. What does that guess ignore?", options: ["That the test can be wrong", "That Maria has stomach pain", "How rare appendicitis is in the first place", "That 95% is greater than 50%"] },
    { q: "Which symbol means 'not'?", options: ["∧", "¬", "∨", "|"] }
  ]
},
/* ======================================================================= */
{
  id: "s121", kind: "section", part: "p1", slides: [7, 14],
  label: "12.1", title: "Acting Under Uncertainty",
  blurb: "Where uncertainty comes from, degrees of belief, and choosing the action with maximum expected utility.",
  learn: K.top("12.1", "Acting Under Uncertainty", 10, ["name three sources of uncertainty", "explain a degree of belief", "compute an expected utility and choose the best action"]) + `
${K.big(`A rational agent that cannot be sure chooses the action with the <b>maximum expected utility</b>: for each action, weight the value of every outcome by its probability, add them up, and pick the largest total.`)}
<h3>1. Where uncertainty comes from</h3>
<ul><li><b>Partial observability:</b> the agent can't see everything. Dr. Okafor can't look at Maria's appendix.</li>
<li><b>Nondeterminism:</b> the same action can have different outcomes. The same surgery can go several ways.</li>
<li><b>Laziness and ignorance:</b> listing every exception is impractical, and our knowledge has gaps. ("Laziness" is the textbook's technical word for this, not a criticism.)</li></ul>
<h3>2. Degrees of belief</h3>
<p>Probability measures how sure <b>the agent</b> is, given its evidence. It is not a property of the tooth: the tooth either has a cavity or it doesn't. Before any evidence the dentist believes 0.2. After a toothache, 0.6. After the probe catches as well, 0.87. The world didn't change; the evidence did. The agent's current probabilities about the world are its <b>belief state</b>.</p>
${K.analogy(`A detective's suspicion of a suspect rises and falls with each clue. The suspect is guilty or not all along; what moves is how sure the detective is.`)}
<h3>3. Probability is half the story: utility</h3>
<p>The airport problem: plan <b>A90</b> leaves 90 minutes before the flight and makes it 95% of the time. <b>A180</b> makes it 99% of the time but means a long wait. Which is better? It depends on how much you value making the flight versus not waiting. That value is <b>utility</b>. Decision theory = probability theory + utility theory.</p>
${K.fig(`<table class="jt"><thead><tr><th>Plan</th><th>P(on time)</th><th>wait cost</th><th>EU</th></tr></thead><tbody>
<tr><td>A90</td><td>0.95</td><td>0</td><td class="on">95</td></tr><tr><td>A120</td><td>0.98</td><td>10</td><td>88</td></tr><tr><td>A180</td><td>0.99</td><td>30</td><td>69</td></tr><tr><td>A1440</td><td>0.9999</td><td>500</td><td>≈ −400</td></tr></tbody></table>`, "Making the flight = 100, missing it = 0. EU = P(on time) × 100 − wait cost. A90 wins.")}
<p>Read the formula out loud: ${f("EU(a) = Σ P(outcome | a) × U(outcome)")} is "the expected utility of action a is the sum, over outcomes, of the probability of the outcome given a, times how much we value it".</p>
${K.watch(`Don't judge a decision by how it turned out. If A90 misses the flight one day, it was still the rational choice: it had the highest expected utility when the agent chose. And don't pick the most likely plan: A1440 is the surest and the worst.`)}
${K.ng(`Dr. Okafor deciding whether to operate is the same calculation: the probability of appendicitis, the value of each outcome (a burst appendix is very bad; unneeded surgery is bad too), and the action with the best expected value.`)}
<h3>4. The decision-theoretic agent</h3>
<p>This chapter builds the "update beliefs" step; Chapter 15 develops utilities and decisions in depth.</p>
${K.flow([["Percept", "new evidence"], ["Update beliefs", "probabilities", "hl"], ["Predict outcomes", "for each action"], ["Choose max EU", "", "ok"]])}
${K.tryit("EU(A120) if P(on time) = 0.98 and the wait costs 10?", "0.98 × 100 − 10 = 88, below A90's 95.")}
${K.recap(["Uncertainty comes from partial observability, nondeterminism, and laziness and ignorance.", "A probability is a degree of belief given the evidence; it changes when evidence arrives.", "EU(a) = Σ P(outcome | a) × U(outcome).", "Rational = choose the action with maximum expected utility, not the most likely success."])}`,
  check: { q: "Plan X succeeds 99% of the time but costs a lot; plan Y succeeds 90% of the time and is cheap. What decides between them?", options: ["Only the probabilities: X is more likely to succeed", "Their expected utilities: probability and value together", "Whichever plan is listed first", "Only the costs: Y is cheaper"] },
  mcq: [
    { q: "With success = 100, failure = 0, what is EU(A90) if P(on time) = 0.95 and there is no wait cost?", options: ["0.95", "100", "95", "5"] },
    { q: "A1440 (leaving a day early) almost always makes the flight. Why is it a bad choice?", options: ["Its huge waiting cost outweighs the tiny gain in probability", "Its probability of success is too low", "Expected utility can't be computed for it", "Airlines don't allow it"] },
    { q: "The dentist's belief in a cavity goes from 0.2 to 0.6 after a toothache. What changed?", options: ["The tooth: it developed a cavity", "The axioms of probability", "The utility of a cavity", "The evidence the dentist has"] },
    { q: "Dr. Okafor can't see inside Maria's abdomen. Which source of uncertainty is that?", options: ["Nondeterminism", "Partial observability", "Laziness", "Utility"] },
    { q: "A90 misses the flight. Was choosing it irrational?", options: ["No, if it had the highest expected utility when chosen", "Yes, because it failed", "Yes, A1440 would certainly have worked", "No, because missing a flight has utility 100"] }
  ]
},
/* ======================================================================= */
{
  id: "s122", kind: "section", part: "p1", slides: [15, 44],
  label: "12.2", title: "Basic Probability Notation",
  blurb: "Possible worlds, random variables, prior and conditional probability, the product rule, the axioms, and the full joint distribution.",
  learn: K.top("12.2", "Basic Probability Notation", 14, ["compute a probability by adding possible worlds", "use P(a | b) = P(a ∧ b) / P(b) and the product rule", "state the axioms and explain why breaking them loses money", "read a full joint distribution"]) + `
${K.big(`Probability starts with <b>possible worlds</b>: every complete way things could turn out. A statement is a set of worlds, and its probability is the total probability of those worlds.`)}
<h3>1. Worlds and propositions</h3>
<p>Two dice have 36 worlds, each 1/36. "Total = 11" is true in two of them, (5, 6) and (6, 5), so P(Total = 11) = 2/36 = 1/18. "Doubles" is true in six, so P(doubles) = 1/6. Worlds are <b>mutually exclusive</b> (only one happens) and <b>exhaustive</b> (one must), so they add up to 1.</p>
<h3>2. Random variables</h3>
<p>A random variable is a name for something we are unsure about, with a <b>domain</b> of possible values. Boolean: Cavity ∈ {true, false}. Multi-valued: Weather ∈ {sun, rain, cloud, snow}. Its distribution lists one probability per value: ${f("𝐏(Weather) = ⟨0.6, 0.1, 0.29, 0.01⟩")}, which adds up to 1.</p>
<h3>3. Prior and conditional probability</h3>
<p>A <b>prior</b> P(cavity) = 0.2 is the belief before any evidence. A <b>conditional</b> P(cavity | toothache) is the belief after learning the toothache. Definition, read aloud as "the share of b-worlds where a is also true":</p>
<p class="cap">${f("P(a | b) = P(a ∧ b) / P(b)")}, for P(b) &gt; 0.</p>
<p>Turned around it is the <b>product rule</b>: ${f("P(a ∧ b) = P(a | b) P(b)")}. If 30% of patients have a toothache and 90% of those also have a cavity, then 0.9 × 0.3 = 0.27 have both.</p>
${K.analogy(`Conditioning is zooming in. Of all patients (the whole picture), zoom in on those with a toothache (b). P(a | b) asks: in this zoomed-in group, what share has a cavity?`)}
${K.watch(`P(a | b) and P(b | a) are different numbers. P(toothache | cavity) is how often cavities cause toothaches; P(cavity | toothache) is how often a toothache means a cavity. Mixing them up is the most common error in the chapter.`)}
<h3>4. The axioms</h3>
<ul><li>Every probability is between 0 and 1.</li><li>The worlds add up to 1, so ${f("P(¬a) = 1 − P(a)")}.</li>
<li>Inclusion–exclusion: ${f("P(a ∨ b) = P(a) + P(b) − P(a ∧ b)")}. With the dentist's numbers: 0.2 + 0.2 − 0.12 = 0.28.</li></ul>
<p><b>Why obey them?</b> de Finetti showed that an agent whose beliefs break the axioms will accept a set of bets that loses money whatever happens. Believing P(a) = 0.4, P(b) = 0.3 but P(a ∨ b) = 0.8 (when a and b can't both happen) lets a bettor win in every world.</p>
<h3>5. The full joint distribution</h3>
<p>Give a probability to every complete world, and you can answer every question. For Toothache, Catch and Cavity that is 8 numbers:</p>
${K.fig(C.jt(["ctk", "ctx"]), "The highlighted cells are the worlds where cavity ∧ toothache is true: 0.108 + 0.012 = 0.12.")}
${K.ng(`Northgate's table has four worlds: P(appendicitis ∧ test+) = 0.0095, P(appendicitis ∧ test−) = 0.0005, P(¬appendicitis ∧ test+) = 0.099, P(¬appendicitis ∧ test−) = 0.891.`)}
<h3>6. The losing bet, step by step (slides 24–30)</h3>
<p>A bag holds 10 balls: 4 red, 3 blue, 3 green. Let a = red and b = blue. Agent 1 believes P(a) = 0.4 and P(b) = 0.3, both right, but also P(a ∨ b) = 0.8. A ball can't be red and blue, so the axioms require 0.4 + 0.3 = 0.7.</p>
<p><b>Belief → fair bet.</b> Believing p on a $10 stake means "win 10(1 − p), lose 10p" feels fair: at p = 0.4, win $6 or lose $4, and EV = 0.4 × 6 − 0.6 × 4 = 0.</p>
<table class="jt"><thead><tr><th>Ball drawn</th><th>Bet 1: against red (0.4)</th><th>Bet 2: against blue (0.3)</th><th>Bet 3: for red ∨ blue (0.8)</th><th>Agent 1's total</th></tr></thead><tbody>
<tr><th>Red</th><td>−6</td><td>+3</td><td>+2</td><td class="on">−1</td></tr><tr><th>Blue</th><td>+4</td><td>−7</td><td>+2</td><td class="on">−1</td></tr><tr><th>Green</th><td>+4</td><td>+3</td><td>−8</td><td class="on">−1</td></tr></tbody></table>
<p>Agent 1 loses $1 whatever ball comes out: a <b>Dutch book</b>. Correct the belief to 0.7 and bet 3 becomes +3 / −7, so every total is 0. <b>Uncertainty is unavoidable; inconsistency is avoidable.</b> A self-driving car that gives a pedestrian 0.4 to cross, 0.3 to walk away and 0.3 to stay still must give "cross or walk away" exactly 0.7.</p>
<h3>7. The dentist's table, as 1,000 patients (slides 31–36)</h3>
<p>Three yes/no variables give 2 × 2 × 2 = 8 worlds. Picture 1,000 patients who match the table exactly: 108 have a cavity, a toothache and a catch (0.108); 576 have none of the three. Add cells for any question: P(cavity) = 200/1,000, P(toothache) = 200/1,000, P(cavity ∧ toothache) = 120/1,000. Zoom in on the 200 with a toothache: 120 have a cavity, so P(cavity | toothache) = 120/200 = 0.6. <b>Full</b> = every combination, <b>joint</b> = variables together, <b>distribution</b> = how probability is spread. Its weakness: 2<sup>n</sup> worlds, over a billion for 30 variables.</p>
<h3>8. Northgate, as 10,000 patients (slides 37–42)</h3>
${K.fig(K.tree(460, 210, { a: [230, 28, "10,000 patients"], s: [120, 100, "100 appendicitis"], h: [340, 100, "9,900 healthy"], tp: [55, 180, "95", "true +"], fn: [175, 180, "5", "false −"], fp: [285, 180, "990", "false +"], tn: [405, 180, "8,910", "true −"] },
  [["a", "s", "1%"], ["a", "h", "99%"], ["s", "tp", "95%"], ["s", "fn", "5%"], ["h", "fp", "10%"], ["h", "tn", "90%"]], 105, 44), "Four groups = four worlds. Divide by 10,000 for the joint probabilities.")}
<table class="jt"><thead><tr><th></th><th>Test +</th><th>Test −</th><th>Total</th></tr></thead><tbody>
<tr><th>Appendicitis</th><td>0.0095 <small>true positive</small></td><td>0.0005 <small>false negative</small></td><td>0.01</td></tr>
<tr><th>No appendicitis</th><td>0.099 <small>false positive</small></td><td>0.891 <small>true negative</small></td><td>0.99</td></tr>
<tr><th>Total</th><td>0.1085</td><td>0.8915</td><td>1</td></tr></tbody></table>
<p>Each cell is a product: P(A ∧ B) = P(A) × P(B | A), e.g. 0.01 × 0.95 = 0.0095. The 95% is the <b>sensitivity</b>; 5% is the false-negative rate; 90% (= 1 − 0.10) is the <b>specificity</b>. Row totals are the disease's marginals, column totals the test's: P(+) = 0.1085. Of the 1,085 positives, only 95 are sick: P(appendicitis | +) = 95 / 1,085 ≈ <b>8.76%</b> (section 12.3 shows this properly). The same four names, TP, FN, FP, TN, form the <b>confusion matrix</b> used to evaluate classifiers in machine learning.</p>
<p><b>Notation:</b> Ω is the set of all worlds, ω one world. Variables can be Boolean (Cavity), discrete (Weather, Die1) or continuous (Temperature). When you read P(a | b), read the right-hand side first: it names the group you are looking at.</p>
${K.tryit("Using the table: what is P(cavity | toothache)?", "P(cavity ∧ toothache) / P(toothache) = 0.12 / 0.2 = 0.6.")}
${K.recap(["A proposition is a set of worlds; add their probabilities.", "P(a | b) = P(a ∧ b) / P(b); product rule P(a ∧ b) = P(a | b) P(b).", "P(a | b) ≠ P(b | a).", "Axioms: 0 ≤ P ≤ 1, P(¬a) = 1 − P(a), P(a ∨ b) = P(a) + P(b) − P(a ∧ b). Breaking them loses bets.", "The full joint distribution gives every world a probability.", "Breaking the or-rule loses $1 in every world (the Dutch book); TP, FN, FP, TN name Northgate's four worlds."])}`,
  check: { q: "If P(a ∧ b) = 0.12 and P(b) = 0.2, what is P(a | b)?", options: ["0.024", "0.6", "0.32", "0.08"] },
  mcq: [
    { q: "Two fair dice. What is P(Total = 11)?", options: ["1/18", "1/36", "1/6", "11/36"] },
    { q: "P(toothache) = 0.2 and P(cavity | toothache) = 0.6. What is P(cavity ∧ toothache)?", options: ["0.8", "0.4", "0.12", "0.3"] },
    { q: "Using the dentist's table, P(cavity) = 0.2, P(toothache) = 0.2 and P(cavity ∧ toothache) = 0.12. What is P(cavity ∨ toothache)?", options: ["0.4", "0.28", "0.12", "0.52"] },
    { q: "An agent believes P(a) = 0.4, P(b) = 0.3 and P(a ∨ b) = 0.8, where a and b can't both be true. What follows?", options: ["Nothing; any numbers between 0 and 1 are allowed", "The agent must be right about a ∨ b", "The agent should raise P(a) to 0.8", "A bettor can arrange bets the agent accepts that lose money in every world"] },
    { q: "Which statement is correct?", options: ["P(cavity | toothache) is always equal to P(toothache | cavity)", "The bar in P(a | b) means a causes b", "P(toothache | cavity) describes how often cavities cause toothaches", "P(a | b) can be larger than 1 when b is rare"] },
    { q: "Agent 1 holds P(red) = 0.4, P(blue) = 0.3 and P(red ∨ blue) = 0.8, and accepts the three bets. A green ball is drawn. What is Agent 1's total?", options: ["+$1", "$0", "−$8", "−$1"] },
    { q: "At Northgate, 10% of healthy patients test positive. What is the test's specificity?", options: ["10%", "90%", "95%", "5%"] }
  ]
},
/* ======================================================================= */
{
  id: "s123", kind: "section", part: "p1", slides: [45, 58],
  label: "12.3", title: "Inference Using Full Joint Distributions",
  blurb: "Answer any question by adding up worlds: marginalization, conditional probability from the table, and normalization.",
  learn: K.top("12.3", "Inference Using Full Joint Distributions", 12, ["compute any probability from a joint table", "marginalize (sum out) a variable", "use normalization 𝐏(X | e) = α Σ 𝐏(X, e, y)", "explain why the full joint does not scale"]) + `
${K.big(`With the full joint table, every question has the same recipe: <b>keep the worlds that match the evidence, add up the cells for each answer, and normalize</b>. It always works, but the table has 2<sup>n</sup> cells for n yes/no variables.`)}
<h3>1. Enumeration: add the worlds</h3>
<p>P(cavity ∨ toothache) is the sum of the six cells where either is true: the cavity row (0.2) plus the two ¬cavity toothache cells (0.016 + 0.064) = <b>0.28</b>.</p>
<h3>2. Marginalization: summing out</h3>
<p>To get one variable's probability, add the joint over every value of the others: ${f("P(Y) = Σ_z P(Y, z)")}. P(cavity) = 0.108 + 0.012 + 0.072 + 0.008 = 0.2. The name comes from accountants writing row totals in the margin.</p>
<h3>3. Conditional probability from the table</h3>
${K.fig(C.jt(["ctk", "ctx"], ["cuk", "cux", "nuk", "nux"]), "Evidence toothache: only the toothache columns remain (grey cells are ruled out). Cavity cells in orange: 0.12 of the 0.2 left.")}
<p>P(cavity | toothache) = 0.12 / 0.2 = <b>0.6</b>, and P(¬cavity | toothache) = 0.08 / 0.2 = 0.4. Both divide by the same P(toothache), and they add up to 1.</p>
<h3>4. Normalization: the α trick</h3>
<p>Because the denominator is shared, skip it: compute the numerators ⟨0.12, 0.08⟩, then multiply by α = 1 / (0.12 + 0.08) = 5 to get ⟨0.6, 0.4⟩. In general:</p>
<p class="cap">${f("𝐏(X | e) = α Σ_y 𝐏(X, e, y)")}: query X, evidence e, hidden variables y.</p>
${K.analogy(`A recipe for 3 people scaled to 1: you divide every ingredient by the same number. α is that scaling number, chosen so the answers add up to 1.`)}
<p>Example: 𝐏(Cavity | catch). Keep the catch columns; cavity: 0.108 + 0.072 = 0.18, ¬cavity: 0.016 + 0.144 = 0.16; α = 1/0.34; answer ≈ ⟨0.53, 0.47⟩.</p>
${K.ng(`Maria's question, answered: keep the test + column, ⟨0.0095, 0.099⟩, normalize: 0.0095 / 0.1085 ≈ <b>0.088</b>. About 9%, because false positives are ten times more common than true ones.`)}
${K.watch(`α rescales only the cells that match the evidence, not the whole table. And don't forget to divide: 0.12 is P(cavity ∧ toothache), not P(cavity | toothache).`)}
<h3>5. Why it doesn't scale</h3>
<p>n Boolean variables need 2<sup>n</sup> cells: 10 variables, 1,024; 20, over a million; 100, about 10<sup>30</sup>. Too big to store, to estimate from data, or to add up. Section 12.4 finds structure that shrinks it.</p>
<p><b>Unknown is not false.</b> If we don't know whether the probe caught, we <b>sum over</b> catch and ¬catch; we don't assume ¬catch. Treating unknowns as false is a common error. Compare P(cavity | ¬toothache, ¬catch) = 0.008 / (0.008 + 0.576) ≈ 0.0137, where both symptoms really were absent.</p>
${K.tryit("𝐏(Cavity | ¬toothache)?", "Keep the ¬toothache columns: cavity 0.072 + 0.008 = 0.08, ¬cavity 0.144 + 0.576 = 0.72, α = 1/0.8, answer ⟨0.1, 0.9⟩.")}
${K.recap(["Any probability = sum of the worlds where it is true.", "Marginalize: P(Y) = Σ_z P(Y, z).", "Conditional: keep evidence cells, sum out hidden variables, normalize with α.", "The full joint needs 2ⁿ numbers, so it doesn't scale."])}`,
  check: { q: "To compute P(cavity | toothache) from the joint table, which cells do you keep?", options: ["Only the cells in the toothache columns", "All eight cells", "Only the cavity row", "Only the catch columns"] },
  mcq: [
    { q: "What is P(catch) in the dentist's table?", options: ["0.18", "0.2", "0.108", "0.34"] },
    { q: "Unnormalized values for 𝐏(Cavity | catch) are ⟨0.18, 0.16⟩. What is the answer?", options: ["⟨0.18, 0.16⟩", "⟨0.53, 0.47⟩", "⟨0.9, 0.2⟩", "⟨0.5, 0.5⟩"] },
    { q: "Query P(Cavity | toothache, catch). Which variables are hidden?", options: ["Cavity", "Toothache and Catch", "None", "Catch"] },
    { q: "Northgate: P(app ∧ test+) = 0.0095 and P(¬app ∧ test+) = 0.099. What is P(app | test+)?", options: ["≈ 0.088", "0.95", "0.0095", "0.099"] },
    { q: "A full joint table over 20 Boolean variables needs about how many numbers?", options: ["40", "400", "20", "one million"] },
    { q: "We don't know whether the probe caught. How should Catch be handled when computing P(Cavity | toothache)?", options: ["Assume ¬catch", "Assume catch", "Sum over both values of Catch", "Ignore the toothache"] }
  ]
},
/* ======================================================================= */
{
  id: "s124", kind: "section", part: "p1", slides: [59, 69],
  label: "12.4", title: "Independence",
  blurb: "Absolute and conditional independence, how to test them with numbers, and how they shrink the joint distribution.",
  learn: K.top("12.4", "Independence", 11, ["test whether two variables are independent", "explain conditional independence with a common cause", "count the numbers a factored model needs"]) + `
${K.big(`When variables don't influence each other, the joint distribution <b>factors</b> into small pieces. Even when they are linked, they are often <b>independent once we know their common cause</b>. That is what lets probability scale.`)}
<h3>1. Absolute independence</h3>
<p>X and Y are independent when learning one tells you nothing about the other: ${f("P(a | b) = P(a)")}, or equivalently ${f("P(a ∧ b) = P(a) P(b)")}. Weather has nothing to do with teeth, so the 32-entry table for Toothache, Catch, Cavity and Weather splits into the 8-entry dental table and the 4-entry weather table: 12 numbers carry everything.</p>
<h3>2. Testing it with numbers</h3>
<p>Are Toothache and Catch independent? P(toothache ∧ catch) = 0.108 + 0.016 = 0.124, but P(toothache) P(catch) = 0.2 × 0.34 = 0.068. They differ, so <b>no</b>. A toothache makes a catch more likely.</p>
<h3>3. Why: a common cause</h3>
${K.fig(K.tree(360, 170, { c: [180, 35, "Cavity", "the cause"], t: [90, 135, "Toothache"], k: [270, 135, "Catch"] }, [["c", "t"], ["c", "k"]], 130, 44), "A cavity causes both symptoms. Information flows from one symptom, up through the cause, down to the other.")}
<h3>4. Conditional independence</h3>
<p>If we already know whether there is a cavity, the probe doesn't care about the toothache. In symbols: ${f("𝐏(Toothache, Catch | Cavity) = 𝐏(Toothache | Cavity) 𝐏(Catch | Cavity)")}. Check with the cavity row: P(t ∧ k | c) = 0.108/0.2 = 0.54 and P(t | c) P(k | c) = 0.6 × 0.9 = 0.54. The ¬cavity row: 0.02 = 0.1 × 0.2. Both match.</p>
<p>An equivalent way to say it: ${f("P(Catch | Toothache, Cavity) = P(Catch | Cavity)")}. Once Cavity is known, adding Toothache to the evidence changes nothing about Catch. Conditioning doesn't remove the cause; it removes our uncertainty about it.</p>
${K.analogy(`Rain makes the grass wet and makes people carry umbrellas. If you don't know about the rain, umbrellas suggest wet grass. If you already know it rained, umbrellas add nothing about the grass.`)}
<h3>5. What it buys: factoring</h3>
<p>${f("𝐏(T, K, C) = 𝐏(T | C) 𝐏(K | C) 𝐏(C)")} needs 1 + 2 + 2 = <b>5</b> numbers instead of 7. With n symptoms: 2n + 1 instead of 2<sup>n+1</sup> − 1. For 20 symptoms, 41 instead of over two million.</p>
${K.watch(`Independent is not the same as mutually exclusive. If two events can't both happen, learning one rules out the other: that is strong dependence. And "conditionally independent given Cavity" does not mean "independent".`)}
${K.ng(`Two blood tests that both respond to the same infection are dependent overall, but often roughly independent given the infection. That is what makes combining their results simple (section 12.5).`)}
${K.tryit("With 3 symptoms that are conditionally independent given Cavity, how many numbers does the model need?", "1 prior + 2 per symptom = 7. The full joint over four variables needs 15.")}
${K.recap(["Independent: P(a ∧ b) = P(a) P(b); the table splits.", "Test with numbers, not intuition.", "Effects of a common cause are dependent, but independent given the cause.", "Factoring turns 2ⁿ numbers into about 2n."])}`,
  check: { q: "Toothache and Catch are dependent overall but independent given Cavity. Why?", options: ["Both are caused by a cavity; once the cavity is known, one tells you nothing more about the other", "Toothaches cause the probe to catch", "They are mutually exclusive", "The dentist measured them on different days"] },
  mcq: [
    { q: "P(toothache) = 0.2, P(catch) = 0.34, P(toothache ∧ catch) = 0.124. Are they independent?", options: ["Yes, because both are probabilities", "Yes, because 0.124 < 0.2", "No, because 0.124 ≠ 0.2 × 0.34 = 0.068", "It can't be decided from these numbers"] },
    { q: "Given cavity: P(toothache | c) = 0.6, P(catch | c) = 0.9. If T and K are conditionally independent given Cavity, what is P(toothache ∧ catch | cavity)?", options: ["1.5", "0.3", "0.6", "0.54"] },
    { q: "Rain causes wet grass and umbrellas. Which statement is true?", options: ["Wet grass and umbrellas are independent given Rain", "Wet grass and umbrellas are independent", "Rain and umbrellas are independent", "Wet grass causes umbrellas"] },
    { q: "How many numbers does P(C) P(T | C) P(K | C) need, for Boolean variables?", options: ["7", "5", "3", "8"] },
    { q: "Two events can never happen together (mutually exclusive), and each has probability 0.3. Are they independent?", options: ["Yes, they don't affect each other", "Yes, because 0.3 = 0.3", "No: P(a ∧ b) = 0 but P(a) P(b) = 0.09", "Only if they are also exhaustive"] }
  ]
}
);
})();
