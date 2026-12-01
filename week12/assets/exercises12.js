/* CS650 Week 12 — Try it exercises, one set per module. Each runs in the probability workspace (prob-engine.js).
   expect: the result fields a correct run must produce (checked automatically). */
(function () {
  const JOINT = `// The dentist's full joint distribution (textbook §12.2)
P(cavity, toothache, catch) = 0.108
P(cavity, toothache, ¬catch) = 0.012
P(cavity, ¬toothache, catch) = 0.072
P(cavity, ¬toothache, ¬catch) = 0.008
P(¬cavity, toothache, catch) = 0.016
P(¬cavity, toothache, ¬catch) = 0.064
P(¬cavity, ¬toothache, catch) = 0.144
P(¬cavity, ¬toothache, ¬catch) = 0.576
`;
  const DENT = `// The dentist as priors × conditionals (conditional independence, §12.4)
P(cavity) = 0.2
P(toothache | cavity) = 0.6
P(toothache | ¬cavity) = 0.1
P(catch | cavity) = 0.9
P(catch | ¬cavity) = 0.2
`;
  const NG = `// Northgate General: appendicitis and the test
P(app) = 1%              // 1 patient in 100 with stomach pain
P(test | app) = 0.95     // the test catches 95% of real cases
P(test | ¬app) = 0.1     // and wrongly flags 10% of healthy patients
`;
  const PITS = `// Wumpus world (§12.7): each frontier square has a pit with probability 0.2
P(pit13) = 0.2
P(pit22) = 0.2
P(pit31) = 0.2
`;

  window.LAB_TRYIT = {
  intro: [
    { id: "i1", mode: "prob", run: "ask", title: "Maria's test, by the computer", why: "This is the question from the first slide. The workspace computes it exactly the way section 12.3 does: keep the worlds that match the evidence, add, normalize.", task: "Run it to see P(App) before any test. Then add a question on a new line: <code>? P(App | test)</code>, and run again. Is it close to 95%?", code: NG + "\n? P(App)", expect: { cmd: "ask", value: 0.088, label: "ask for P(App | test) on the last line" }, notice: "About 0.088, not 0.95. The 95% is P(test | app). Most positive tests come from the 99 healthy patients in every 1,000." },
    { id: "i2", mode: "prob", run: "table", title: "See every possible world",
      why: "Every probability question is a question about possible worlds. Seeing the table makes the 9% obvious.",
      task: "Press <b>Show the full joint table</b>. Find the two worlds where the test is positive. Which one is bigger?",
      code: NG,
      expect: { cmd: "table", value: 1, label: "show the table" },
      notice: "app ∧ test = 0.0095, ¬app ∧ test = 0.099. False positives are ten times more likely than true positives." }
  ],
  s121: [
    { id: "a1", mode: "prob", run: "ask", title: "How likely is A90 to make the flight?", why: "Expected utility needs P(outcome | action). Here the uncertainty comes from traffic, which we can't know in advance (practical ignorance).", task: "The code asks P(ontime | heavy traffic). Change the question to <code>? P(ontime)</code>, the overall chance of making the flight, and run it. Then compute EU(A90) = P(ontime) × 100 in your head.", code: "// Leave 90 minutes early (plan A90)\nVar Traffic: light, heavy\nP(Traffic = light) = 0.7\nP(Traffic = heavy) = 0.3\nP(ontime | Traffic = light) = 0.99\nP(ontime | Traffic = heavy) = 0.83\n\n? P(ontime | Traffic = heavy)", expect: { cmd: "ask", value: 0.942, label: "ask for P(ontime) without any evidence" }, notice: "0.7 × 0.99 + 0.3 × 0.83 = 0.942, so EU(A90) ≈ 94.2. The workspace summed out Traffic, which is marginalization (12.3)." },
    { id: "a2", mode: "prob", run: "ask", title: "Belief moves with evidence", why: "A degree of belief is not a fact about the tooth; it changes as the dentist learns more.", task: "Run it to see P(Cavity) with no evidence. Add two more questions: <code>? P(Cavity | toothache)</code> and then <code>? P(Cavity | toothache, catch)</code>. Watch the belief climb.", code: DENT + "\n? P(Cavity)", expect: { cmd: "ask", value: 0.871, "n>=": 3, label: "end with P(Cavity | toothache, catch)" }, notice: "0.2 → 0.6 → 0.87. The tooth didn't change; the evidence did." }
  ],
  s122: [
    { id: "b1", mode: "prob", run: "ask", title: "A variable with four values", why: "Random variables are not always yes/no. A distribution gives one number per value, and they must add up to 1.", task: "Run it: the workspace fills in P(snow) so the four add up to 1. Then add <code>? P(sun ∨ rain)</code>.", code: "Var Weather: sun, rain, cloud, snow\nP(Weather = sun) = 0.6\nP(Weather = rain) = 0.1\nP(Weather = cloud) = 0.29\n\n? P(Weather)", expect: { cmd: "ask", value: 0.7, label: "ask for P(sun ∨ rain) on the last line" }, notice: "P(snow) = 1 − 0.6 − 0.1 − 0.29 = 0.01. Sun and rain can't both happen, so P(sun ∨ rain) = 0.6 + 0.1." },
    { id: "b2", mode: "prob", run: "ask", title: "From a joint to a conditional", why: "P(a | b) = P(a ∧ b) / P(b) is the definition everything else in the chapter uses.", task: "The code asks P(cavity ∧ toothache). Add <code>? P(toothache)</code> and <code>? P(cavity | toothache)</code>. Check that the third answer is the first divided by the second.", code: JOINT + "\n? P(cavity ∧ toothache)", expect: { cmd: "ask", value: 0.6, label: "end with P(cavity | toothache)" }, notice: "0.12 / 0.2 = 0.6. Open “Which worlds count” to see the two cells in the numerator." },
    { id: "b3", mode: "prob", run: "ask", title: "Inclusion–exclusion", why: "The third axiom, P(a ∨ b) = P(a) + P(b) − P(a ∧ b), is what stops a bookie from making money off your beliefs.", task: "Run it to see P(cavity) and P(toothache). Add <code>? P(cavity ∨ toothache)</code>. Is it 0.2 + 0.2?", code: JOINT + "\n? P(cavity)\n? P(toothache)", expect: { cmd: "ask", value: 0.28, label: "end with P(cavity ∨ toothache)" }, notice: "0.28, not 0.4: the 0.12 of worlds with both was counted twice and must be subtracted once." }
  ],
  s123: [
    { id: "c1", mode: "prob", run: "ask", title: "Normalization: 𝐏(Cavity | catch)", why: "𝐏(X | e) = α Σ 𝐏(X, e, y) is the general inference recipe. Here Toothache is the hidden variable that gets summed out.", task: "The code asks about toothache. Change the evidence so it asks <code>? P(Cavity | catch)</code>, run it, and compare the “Sum of matching worlds” column with ⟨0.18, 0.16⟩.", code: JOINT + "\n? P(Cavity | toothache)", expect: { cmd: "ask", value: 0.529, label: "ask for P(Cavity | catch)" }, notice: "α = 1 / 0.34. A catch alone only nudges belief from 0.2 to about 0.53." },
    { id: "c2", mode: "prob", run: "ask", title: "Marginalize: P(catch)", why: "Summing out is how a joint table answers questions about fewer variables.", task: "Add <code>? P(catch)</code> and open “Which worlds count”: which four cells are added?", code: JOINT + "\n? P(toothache)", expect: { cmd: "ask", value: 0.34, label: "end with P(catch)" }, notice: "0.108 + 0.072 + 0.016 + 0.144 = 0.34: the catch columns in both rows." },
    { id: "c3", mode: "prob", run: "ask", title: "No toothache", why: "Evidence can lower a belief as well as raise it.", task: "Ask <code>? P(Cavity | ¬toothache)</code> instead of the current question.", code: JOINT + "\n? P(Cavity)", expect: { cmd: "ask", value: 0.1, label: "ask for P(Cavity | ¬toothache)" }, notice: "α⟨0.08, 0.72⟩ = ⟨0.1, 0.9⟩. No toothache halves the belief, from 0.2 to 0.1." },
    { id: "c4", mode: "prob", run: "ask", title: "Maria's table", why: "The same recipe works for Northgate's four-world table.", task: "Add <code>? P(App | test)</code>. Then compare the numbers with the dentist's table: why is this posterior so much smaller?", code: "// Northgate as a full joint table\nP(app, test) = 0.0095\nP(app, ¬test) = 0.0005\nP(¬app, test) = 0.099\nP(¬app, ¬test) = 0.891\n\n? P(App)", expect: { cmd: "ask", value: 0.088, label: "end with P(App | test)" }, notice: "The prior is 0.01, twenty times smaller than the dentist's 0.2, so even strong evidence leaves the posterior low." }
  ],
  s124: [
    { id: "d1", mode: "prob", run: "ask", title: "Independent, or only given the cause?", why: "Conditional independence is what lets models scale. The test is P(x, y | z) = P(x | z) P(y | z) for every value.", task: "Run it: Toothache and Catch are <b>not</b> independent. Change the question to <code>? independent(Toothache, Catch | Cavity)</code> and run again.", code: JOINT + "\n? independent(Toothache, Catch)", expect: { cmd: "ask", indep: true, label: "test independence given Cavity" }, notice: "Every row matches once Cavity is known (0.54 = 0.6 × 0.9 and 0.02 = 0.1 × 0.2). The dependence ran entirely through the cavity." },
    { id: "d2", mode: "prob", run: "ask", title: "Five numbers rebuild the table", why: "Factoring with conditional independence stores 5 numbers instead of 7 and loses nothing.", task: "This model has only 5 numbers. Ask <code>? P(cavity ∧ toothache ∧ catch)</code>: does it match the joint table's 0.108? Read “numbers needed” in the summary line.", code: DENT + "\n? P(cavity)", expect: { cmd: "ask", value: 0.108, label: "ask for P(cavity ∧ toothache ∧ catch)" }, notice: "0.2 × 0.6 × 0.9 = 0.108. The factored model rebuilds every cell of the full joint." },
    { id: "d3", mode: "prob", run: "ask", title: "Add a symptom, count the numbers", why: "With n conditionally independent symptoms, the model needs 2n + 1 numbers instead of 2ⁿ⁺¹ − 1.", task: "Add an X-ray symptom: <code>P(xray | cavity) = 0.7</code> and <code>P(xray | ¬cavity) = 0.15</code>. Run and read “numbers needed” and the full-table count.", code: DENT + "\n? P(Cavity | toothache)", expect: { cmd: "ask", params: 7, label: "add the two X-ray lines (the model should need 7 numbers)" }, notice: "7 numbers instead of 15. With 20 symptoms it would be 41 instead of over two million." }
  ],
  s125: [
    { id: "e1", mode: "prob", run: "ask", title: "Meningitis: a strong symptom of a rare disease", why: "Bayes' rule turns the causal number P(s | m) = 0.7 into the diagnostic number P(m | s).", task: "Add <code>? P(meningitis | stiff)</code>. Compare it with P(stiff | meningitis) = 0.7.", code: "P(meningitis) = 1/50000\nP(stiff | meningitis) = 0.7\nP(stiff | ¬meningitis) = 0.009986   // so that P(stiff) = 0.01\n\n? P(stiff)", expect: { cmd: "ask", value: 0.0014, label: "end with P(meningitis | stiff)" }, notice: "0.0014, about 1 in 700. The prior (1 in 50,000) dominates." },
    { id: "e2", mode: "prob", run: "ask", title: "Change the base rate", why: "The posterior depends on the prior. The same test means different things in different populations.", task: "Run it (prior 1%). Then change the first line to <code>P(app) = 10%</code>, as in a surgical ward, and run again.", code: NG + "\n? P(App | test)", expect: { cmd: "ask", value: 0.514, label: "set the prior to 10% and ask P(App | test)" }, notice: "With a 10% prior the same positive test gives about 51%, not 9%. The likelihoods didn't change; the base rate did." },
    { id: "e3", mode: "prob", run: "ask", title: "A second positive test", why: "Evidence arrives one piece at a time; yesterday's posterior is today's prior. This works when the tests are conditionally independent given the disease.", task: "Run it (one test, about 0.69). Add the second test to the evidence: <code>? P(Disease | test1, test2)</code>. Then try <code>? odds(disease | test1)</code> to see prior odds × LR.", code: "P(disease) = 0.2\nP(test1 | disease) = 0.9\nP(test1 | ¬disease) = 0.1\nP(test2 | disease) = 0.9\nP(test2 | ¬disease) = 0.1\n\n? P(Disease | test1)", expect: { cmd: "ask", value: 0.953, label: "end with P(Disease | test1, test2)" }, notice: "Odds 0.25 × 9 × 9 = 20.25 → 0.95. Two independent positive tests make the diagnosis nearly certain." }
  ],
  s126: [
    { id: "f1", mode: "prob", run: "ask", title: "Three symptoms", why: "Naive Bayes multiplies one likelihood per observed effect into the prior, then normalizes.", task: "Run it (two symptoms, about 0.87). Add the X-ray shadow to the evidence: <code>? P(Cavity | toothache, catch, xray)</code>.", code: DENT + "P(xray | cavity) = 0.7\nP(xray | ¬cavity) = 0.15\n\n? P(Cavity | toothache, catch)", expect: { cmd: "ask", value: 0.969, label: "use all three symptoms as evidence" }, notice: "Scores 0.0756 and 0.0024 (see the “Sum of matching worlds” column), normalized to about 0.97." },
    { id: "f2", mode: "prob", run: "ask", title: "A tiny spam filter", why: "Spam filtering is the classic use of naive Bayes: the cause is Spam, the effects are words.", task: "Run it (only the word free). Then add the word winner to the evidence.", code: "P(spam) = 0.4\nP(free | spam) = 0.5\nP(free | ¬spam) = 0.05\nP(winner | spam) = 0.3\nP(winner | ¬spam) = 0.01\n\n? P(Spam | free)", expect: { cmd: "ask", value: 0.995, label: "use both words as evidence" }, notice: "0.06 versus 0.0003: two suspicious words make the email 99.5% likely to be spam." },
    { id: "f3", mode: "prob", run: "ask", title: "The probe wasn't used", why: "An effect you didn't observe drops out of naive Bayes: its factor sums to 1.", task: "The dentist never used the probe. Remove <code>catch</code> from the evidence and run.", code: DENT + "P(xray | cavity) = 0.7\nP(xray | ¬cavity) = 0.15\n\n? P(Cavity | toothache, catch, xray)", expect: { cmd: "ask", value: 0.875, label: "ask with toothache and xray only" }, notice: "0.2 × 0.6 × 0.7 = 0.084 vs 0.8 × 0.1 × 0.15 = 0.012 → 0.875. Catch simply disappears from the product." }
  ],
  s127: [
    { id: "g1", mode: "prob", run: "ask", title: "Two breezes", why: "A breeze is a logical fact about pits next door. Writing it with Known: conditions every question on it.", task: "The code only knows about the breeze in [1,2]. Add the breeze in [2,1]: <code>Known: pit22 ∨ pit31</code>, and run again.", code: PITS + "Known: pit13 ∨ pit22   // breeze in [1,2]\n\n? P(Pit13)", expect: { cmd: "ask", value: 0.31, label: "add the second breeze rule" }, notice: "With one breeze, [1,3] was 0.56 likely; the second breeze is better explained by [2,2], so [1,3] drops to 0.31." },
    { id: "g2", mode: "prob", run: "ask", title: "The middle square", why: "The square that explains both breezes at once is the most dangerous.", task: "Ask about [2,2] instead: <code>? P(Pit22)</code>. Then press <b>Show the full joint table</b> to see the worlds that fit what is known.", code: PITS + "Known: pit13 ∨ pit22\nKnown: pit22 ∨ pit31\n\n? P(Pit13)", expect: { cmd: "ask", value: 0.862, label: "ask for P(Pit22)" }, notice: "0.86. Five of the eight frontier layouts fit the breezes; every one with a pit in [2,2] fits." },
    { id: "g3", mode: "prob", run: "ask", title: "A more dangerous cave", why: "Changing the prior changes the numbers but not the ranking.", task: "Change all three priors to 0.5 and ask <code>? P(Pit22)</code>.", code: PITS + "Known: pit13 ∨ pit22\nKnown: pit22 ∨ pit31\n\n? P(Pit13)", expect: { cmd: "ask", value: 0.8, label: "use priors of 0.5 and ask for P(Pit22)" }, notice: "[2,2] = 0.8 and [1,3] = 0.6: the middle square is still the worst choice." }
  ],
  wrap: [
    { id: "w1", mode: "prob", run: "ask", title: "Exit ticket: build it yourself", why: "Putting it all together: write the model from the words, then let the workspace apply Bayes' rule.", task: "A disease affects 2% of people. The test is positive for 90% of the sick and 5% of the healthy. Write three P( ) lines and ask <code>? P(Disease | test)</code>.", code: "// Write the prior and the two likelihoods, then the question.\n", expect: { cmd: "ask", value: 0.269, label: "the answer should be about 0.27" }, hint: "Copy the Northgate model from the Introduction and change the three numbers.", notice: "18 true positives against 49 false ones per 1,000 people: about 27%." },
    { id: "w2", mode: "prob", run: "ask", title: "Challenge: your own naive Bayes", why: "If you can write the model, the workspace does the arithmetic.", task: "Write a naive Bayes model of your own (a diagnosis, a spam word list, a weather forecast) with one cause and at least two effects, and ask a question with two pieces of evidence.", code: "// One cause, at least two effects.\nP(cause) = \n", expect: { cmd: "ask", "params>=": 5, label: "write a cause with at least two effects (5 numbers or more) and ask a question" }, notice: "Read the summary line: a cause with n effects needs 2n + 1 numbers, while the full joint table it replaces needs 2ⁿ⁺¹ − 1." }
  ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports = window.LAB_TRYIT;
})();
