/* CS650 Week 13 lab — modules for Chapter 19 (Learning from Examples).
   "learn" is the Read pamphlet; check and mcq follow. Slide ranges match the Chapter 19 deck. */
window.LAB_MODULES = window.LAB_MODULES || [];
(function () {
const K = window.PK, f = K.f, C = window.CH19, T = window.LabTrace.H.table;

window.LAB_MODULES.push(
/* ======================================================================= */
{
  id: "intro", kind: "section", part: "p1", slides: [1, 4], review: true,
  label: "Start", title: "Welcome: Learning from Examples",
  blurb: "Why we let agents learn from examples instead of programming every rule, and the two running examples: the restaurant and Northgate General.",
  learn: K.top("Intro", "Learning from Examples", 8, ["say why some rules are learned instead of programmed", "name the two running examples and what each predicts", "explain why learning is a guess from a few examples"]) + `
${C.dataCard(false)}
${K.big(`Until now, our agents ran on knowledge a person typed in: search heuristics, logical rules, probability tables. In this chapter the agent builds its own rule by looking at <b>examples whose answers are known</b>, then uses that rule on cases it has never seen.`)}
<h3>1. Why learn at all?</h3>
<p>Two reasons. First, nobody can foresee every situation: new patients, new diseases and new hospitals keep appearing. Second, some skills can't be written down even by experts. You recognise a friend's face instantly, but you couldn't write the steps. When writing the rule is impossible, we show the computer examples and let it find the rule.</p>
${K.fig(K.flow([["Examples", "situations + correct answers"], ["Learning algorithm", "searches for a rule", "hl"], ["Learned rule h", "used on new cases", "ok"]]), "The learning pipeline in one line. The rule is called a <b>hypothesis</b>, written h.")}
<h3>2. Two worlds, all chapter long</h3>
<div class="two"><div>${K.plain(`<b>The restaurant (textbook).</b> Ten facts describe a visit (is it full? are we hungry? what type of food? …). The answer to predict: <b>will we wait for a table?</b> We have 12 past visits with their answers.`)}</div>
<div>${K.ng(`<b>Northgate General (fictional).</b> Dr. James Okafor and Nurse Priya Mehta screen patients like Maria Santos for appendicitis. The facts are symptoms and lab values (fever, RLQ pain, white-cell count). The answer: <b>did surgery confirm appendicitis?</b>`)}</div></div>
<p><b>Meet the data.</b> Throughout the lab we'll use the same 12 past Northgate patients. The card is at the top of every reading; open it any time.</p>
${C.dataCard(true)}
<h3>3. Learning is a disciplined guess</h3>
<p>Ten restaurant facts can combine into 9,216 different situations. We know the answer for 12 of them. Any rule we learn is a guess about the other 9,204. This guess from a few examples to a general rule is called <b>induction</b>. Every method in the chapter (trees, lines, neighbours, committees) is a different way to make that guess responsibly, and section 19.4 shows how to check whether the guess is any good.</p>
${K.tryit("Why can't the agent simply store the 12 restaurant examples and look up the answer?", "Almost every new visit is a situation it has never seen (12 known out of 9,216 possible). A lookup table has no answer for those; a learned rule does.")}
${K.recap(["Learning = building a rule from examples with known answers.", "We learn when rules can't be foreseen or can't be written down.", "Running examples: the restaurant (WillWait) and Northgate (appendicitis).", "Learning is induction: a guess that must be checked on new cases."])}`,
  check: { q: "In this chapter, what does the learning algorithm produce?", options: ["A list of the training examples", "A probability table typed in by an expert", "A rule (hypothesis) that predicts answers for new cases", "A search heuristic"] },
  mcq: [
    { q: "Which task is the best fit for learning from examples rather than writing rules by hand?", options: ["Adding two numbers", "Recognising handwritten digits", "Converting Celsius to Fahrenheit", "Sorting names alphabetically"] },
    { q: "The restaurant data has 12 examples but 9,216 possible situations. What does that mean for a learned rule?", options: ["It can only be used on the 12 examples", "It is guaranteed to be right on all 9,216", "It needs exactly 9,216 examples to work", "It must generalize: most new situations were never seen"] }
  ]
},
/* ======================================================================= */
{
  id: "s1912", kind: "section", part: "p1", slides: [5, 10],
  label: "19.1–19.2", title: "Forms of Learning and Supervised Learning",
  blurb: "Three kinds of feedback, the flashcard picture of supervised learning, and the two ways a learned rule goes wrong: bias and variance.",
  learn: K.top("19.1–19.2", "Forms of Learning and Supervised Learning", 15, ["tell supervised, unsupervised and reinforcement learning apart", "use the words example, label, hypothesis, training set and test set", "explain bias, variance, underfitting and overfitting with a picture"]) + `
${C.dataCard(false)}
${K.big(`In <b>supervised learning</b> every training example comes with its correct answer, like a flashcard with the answer on the back. The learner looks for a rule <b>h</b> that gets the cards right, but what really matters is how h does on <b>new</b> cards. A rule that is too simple misses the pattern (<b>bias</b>); a rule that is too flexible chases noise (<b>variance</b>).`)}
<h3>1. Three kinds of feedback</h3>
${T(["Kind", "What the learner gets", "Everyday picture", "Example"], [
  ["<b>Supervised</b>", "Each example has the right answer (a <b>label</b>)", "Flashcards with answers on the back", "Patient records with confirmed diagnoses"],
  ["<b>Unsupervised</b>", "Examples only, no answers", "Sorting a junk drawer into piles nobody named", "Grouping millions of photos into clusters"],
  ["<b>Reinforcement</b>", "A reward or penalty, often only at the end", "Learning a game by playing it", "A chess program told only win or lose"]])}
<p>This chapter is about supervised learning. The quick test: <i>does each example come with its correct answer?</i> If yes, it's supervised.</p>
<h4>What each kind looks like on our data</h4>
<p><b>Supervised.</b> The rows come with their answers. The blue columns are the <b>inputs</b> (predictor variables, x); the green column is the <b>label</b> (y). A supervised learner studies rows like these and learns how the inputs predict the label.</p>
${C.ngTable({ roles: true, rows: [1, 2, 3, 6, 7, 8] })}
<p><b>Unsupervised.</b> Hide the label column and keep only two inputs, temperature and white-cell count. An unsupervised method (here k-means with 2 groups, on scaled values) looks for patients who resemble each other and forms groups on its own:</p>
<div class="fig-row"><div>${K.fig(C.scatter({ xr: [36.5, 39.2], yr: [6000, 17500], xt: [37, 38, 39], yt: [8000, 12000, 16000], xlab: "Temperature °C", ylab: "WBC / µL", aria: "patients before clustering",
  pts: C.NG.map((p) => ({ x: p[2], y: p[3], c: C.GREY, t: "P" + p[0], below: [4, 11].includes(p[0]) })) }), "Before: 12 unlabelled patients. Nobody says which is which.")}</div>
<div>${K.fig(C.scatter({ xr: [36.5, 39.2], yr: [6000, 17500], xt: [37, 38, 39], yt: [8000, 12000, 16000], xlab: "Temperature °C", ylab: "WBC / µL", aria: "patients after clustering",
  pts: C.NG.map((p) => ({ x: p[2], y: p[3], c: [6, 7, 9, 11].includes(p[0]) ? C.PURPLE : C.BLUE, t: "P" + p[0], below: [4, 11].includes(p[0]) })) }), "After: two groups found. Purple = low white-cell count (P6, P7, P9, P11); blue = the rest.")}</div></div>
<p>Compare with the label: all four purple patients turned out <b>not</b> to have appendicitis, and all five appendicitis patients are blue, but the blue group also contains P2, P4 and P10, who didn't. The algorithm found a real pattern (low WBC) without being told the answer, but a cluster is not a diagnosis.</p>
<p><b>Reinforcement.</b> There's no table of right answers at all, just actions and a reward at the end:</p>
${K.fig(K.flow([["Move 1", "no feedback"], ["Move 2", "no feedback"], ["Move 3", "no feedback"], ["… Move 40", ""], ["Game over", "+1 win", "ok"]]), "A chess program learns only from the final result, and must work out which moves deserve the credit.")}
<h3>2. The vocabulary of supervised learning</h3>
<ul><li>An <b>example</b> is one pair (x, y). <b>x</b> is the input: the facts about one case (Maria's fever, RLQ pain, white-cell count). <b>y</b> is the output, also called the <b>label</b> or <b>ground truth</b>: the confirmed answer.</li>
<li>The unknown true rule that produced the answers is written <b>f</b>. We never see f; we only see examples of it.</li>
<li>The learner chooses a <b>hypothesis h</b> from a <b>hypothesis space H</b>: the family of rules it is willing to consider, for example "all straight lines" or "all decision trees".</li>
<li>A hypothesis that gets every training example right is <b>consistent</b>. That is nice but not the goal. The goal is <b>generalization</b>: doing well on a separate <b>test set</b> the learner never saw.</li></ul>
${K.fig(K.flow([["Training set", "(x, y) pairs"], ["Learner", "searches H", "hl"], ["Hypothesis h", ""], ["Test set", "new cases: the real score", "ok"]]), "Training builds h; the test set judges it.")}
<p>On the data card, we might train on patients P1–P9 (blue rows) and hold back P10–P12 (orange rows) as the test set. The learner never sees the orange rows' labels; we use them only to score the finished rule.</p>
${C.ngTable({ roles: true, split: { test: [10, 11, 12] } })}
<p class="legend"><span><i style="background:#cfe0ff"></i>training rows (P1–P9)</span><span><i style="background:#ffd9bd"></i>test rows (P10–P12)</span></p>
${K.analogy(`A student who memorizes last year's exam can score 100% on it and still fail this year's. Training accuracy is last year's exam; test accuracy is this year's.`)}
<h3>3. Two ways a rule goes wrong</h3>
<p>Look at seven data points with a roughly straight upward trend:</p>
${K.fig(`<svg viewBox="0 0 520 210" class="ptree pfig" role="img" aria-label="three fits to the same points"><line x1="30" y1="190" x2="500" y2="190" stroke="#7a8699"/><line x1="30" y1="190" x2="30" y2="10" stroke="#7a8699"/>
${[[60, 160], [125, 150], [190, 120], [255, 125], [320, 90], [385, 95], [450, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#d08a00"/>`).join("")}
<line x1="40" y1="117" x2="480" y2="117" stroke="#c8492a" stroke-width="3"/><line x1="40" y1="168" x2="480" y2="55" stroke="#2e8b57" stroke-width="3"/>
<polyline fill="none" stroke="#6d4fc2" stroke-width="2.5" points="60,160 92,185 125,150 158,95 190,120 222,160 255,125 288,60 320,90 352,140 385,95 418,20 450,60"/>
<text x="480" y="112" font-size="13" fill="#c8492a" text-anchor="end">flat: high bias</text><text x="485" y="48" font-size="13" fill="#2e8b57" text-anchor="end">straight line: about right</text><text x="300" y="20" font-size="13" fill="#6d4fc2">wiggly: high variance</text></svg>`,
  "Same seven points, three hypotheses.")}
<ul><li><b>Bias</b> is like a stubborn friend who gives the same advice whatever the situation. The flat line ignores x completely. When a rule is too simple to capture a real pattern, it <b>underfits</b>: it is poor on training and test data alike.</li>
<li><b>Variance</b> is like a friend whose advice changes completely when almost nothing has changed. The wiggly curve passes through every point, but move one point a little and the whole curve swings. When a rule chases the noise in its training set, it <b>overfits</b>: great on training data, poor on new data.</li>
<li>The straight line sits between the two: simple enough to ignore noise, flexible enough to follow the trend.</li></ul>
<p><b>Ockham's razor</b> (14th century) says: don't use a more complicated explanation than the data requires. If two rules fit about equally well, prefer the simpler one.</p>
${K.ng(`A model that looks only at fever has <b>high bias</b>: it can never notice a patient whose only sign is RLQ pain. A model that memorizes one small batch of records has <b>high variance</b>: it looks perfect on those patients and falls apart on the next batch.`)}
${K.watch(`"Consistent with the training data" does not mean "good". A rule that memorizes every training example is consistent and can still be useless on new patients.`)}
${K.recap(["Supervised = every example has its answer (label).", "h is chosen from a hypothesis space H; the real test is new data.", "High bias → underfitting (too simple). High variance → overfitting (too flexible).", "Ockham's razor: prefer the simplest rule that fits."])}`,
  check: { q: "A model is 99% accurate on its training data and 60% accurate on new data. What is the most likely problem?", options: ["Underfitting (high bias)", "Overfitting (high variance)", "The model is unsupervised", "The test set is too large"] },
  mcq: [
    { q: "A music app groups listeners into taste clusters from their play history. Nobody labels the clusters. Which kind of learning is this?", options: ["Supervised", "Reinforcement", "Unsupervised", "Ockham learning"] },
    { q: "In Northgate's training set, what is the label y for one patient?", options: ["Whether surgery confirmed appendicitis", "The patient's fever reading at check-in", "The model's prediction for that patient", "The family of rules the model can use"] },
    { q: "A straight-line model is fit to data that clearly curves. Training and test errors are both high. Diagnosis?", options: ["High variance: it memorized the data", "It is perfectly consistent", "The labels must be wrong", "High bias: the model family is too simple"] },
    { q: "Two rules fit the training data equally well. One uses 3 questions, the other 40. What does Ockham's razor suggest?", options: ["The 40-question rule, because it uses more information", "The 3-question rule, because it is simpler", "Either: they fit equally well", "Average the two rules"] },
    { q: "Why do we keep a test set that the learner never sees?", options: ["To measure how well the rule does on new cases", "To give the learner extra data to train on", "To make the rule fit every training example", "To decide which family of rules to search"] }
  ]
},
/* ======================================================================= */
{
  id: "s193", kind: "section", part: "p1", slides: [11, 21],
  label: "19.3", title: "Learning Decision Trees",
  blurb: "A flowchart of yes/no questions, grown from examples by asking the question with the highest information gain first.",
  learn: K.top("19.3", "Learning Decision Trees", 20, ["read a decision tree and use it to classify a new case", "compute the entropy of a group from its counts", "compute the information gain of a question and pick the best one", "explain why trees overfit and how pruning helps"]) + `
${C.dataCard(false)}
${K.big(`A decision tree is a flowchart of questions. To <b>learn</b> one from examples, the computer asks: which single question splits the examples into the purest groups? It asks that question first, then repeats inside each group. <b>Entropy</b> measures how mixed a group is; <b>information gain</b> measures how much a question reduces that mix.`)}

<h3>1. Reading a tree</h3>
<p>Here is the tree the restaurant data grows (you will watch it grow in the <b>Step by step</b> tab). To classify a new visit, start at the top, answer the question, follow the matching branch, and repeat until you reach a leaf (a box with an answer).</p>
${K.fig(K.tree(600, 390, { pa: [250, 30, "Patrons?"], no: [70, 115, "No", "", "bad"], so: [200, 115, "Yes", "", "ok"], hu: [360, 115, "Hungry?"], hn: [280, 200, "No", "", "bad"], ty: [440, 200, "Type?"], tf: [290, 280, "Yes", "French", "ok", 80], ti: [380, 280, "No", "Italian", "bad", 80], tt: [470, 280, "Fri/Sat?", "Thai", "", 90], tb: [560, 280, "Yes", "Burger", "ok", 76], fn: [410, 360, "No", "", "bad", 70], fy: [530, 360, "Yes", "", "ok", 70] },
  [["pa", "no", "None"], ["pa", "so", "Some"], ["pa", "hu", "Full"], ["hu", "hn", "No"], ["hu", "ty", "Yes"], ["ty", "tf"], ["ty", "ti"], ["ty", "tt"], ["ty", "tb"], ["tt", "fn", "No"], ["tt", "fy", "Yes"]], 100, 42),
  "The learned restaurant tree. A full restaurant, a hungry diner and Italian food → follow Full, Yes, Italian → <b>No</b>, the diner won't wait.")}
${K.tryit("A visit: the restaurant has Some patrons, the diner is not hungry, and it's Thai food on a Tuesday. What does the tree predict?", "<b>Yes, wait.</b> Patrons = Some leads straight to a Yes leaf. The other facts are never asked: a tree only looks at what its path needs.")}
<p>Two words you'll see: each question is an <b>internal node</b>, each answer box is a <b>leaf</b>. The question at the very top is the <b>root</b>.</p>

<h3>2. How a tree is grown: one greedy question at a time</h3>
<p>The learning algorithm doesn't try every possible tree (there are far too many). It is <b>greedy</b>: at each node it picks the one question that looks best right now, then solves each branch separately. At every node exactly one of four cases applies:</p>
${T(["Case", "Situation", "What the tree does"], [
  ["1", "No examples reach this branch", "Leaf: the most common answer one level up (the parent)"],
  ["2", "All examples agree", "Leaf: that answer. Done."],
  ["3", "Still mixed, but no questions left", "Leaf: the majority answer (the rest is noise or a missing fact)"],
  ["4", "Still mixed, questions left", "Ask the question with the highest information gain, then repeat in every branch"]])}
<p>Cases 1 to 3 just stop. Case 4 is where the learning happens, and it needs a way to score questions. That score is built from entropy.</p>

<h3>3. Entropy: a number for “how mixed is this group?”</h3>
${K.analogy(`Think of entropy as <b>suspense</b>. If every student in a group passed, you know the outcome before you look: no suspense. If half passed and half failed, you have no idea: maximum suspense.`)}
<p>The formula is ${f("H = −Σ p log₂ p")}. Read it aloud: <i>for each answer, take its proportion p, multiply by log₂ of p, add them up, and flip the sign</i>. The result is in <b>bits</b>.</p>
${K.plain(`<b>Math reminder.</b> log₂(x) asks “2 to what power gives x?”. log₂(1) = 0, log₂(½) = −1, log₂(¼) = −2. For any proportion between 0 and 1 the answer is negative, which is why the formula has a minus sign in front. Use a calculator (or the workspace's <code>log2( )</code>) for numbers like 0.6. One rule: a proportion of 0 contributes 0.`)}
<p><b>Worked example: 6 passed, 4 failed.</b></p>
${C.calc(["Proportions: 6/10 = 0.6 and 4/10 = 0.4", "Logs: log₂(0.6) = −0.737 and log₂(0.4) = −1.322", "Multiply: 0.6 × (−0.737) = −0.442 and 0.4 × (−1.322) = −0.529", "Add and flip the sign: H = 0.442 + 0.529 = <b>0.971 bits</b>"])}
<p>You don't need to compute every entropy from scratch. For two answers, this table covers the common cases:</p>
${C.entTable(6)}
${K.watch(`Entropy measures how <b>mixed</b> a group is, not which answer wins. A group of 8 pass / 2 fail and a group of 2 pass / 8 fail have the same entropy, 0.722.`)}

<h3>4. Information gain: scoring a question</h3>
<p>A question splits a group into smaller groups. Good questions produce pure groups. The score is:</p>
<p>${f("Gain = H(parent) − Remainder")}, where ${f("Remainder = Σ (size of group / size of parent) × H(group)")}.</p>
<p>In words: <i>entropy before the question, minus the weighted entropy left after it</i>. The weights (group size ÷ parent size) make sure a big messy group counts more than a small one.</p>
<p><b>Worked example.</b> The 10 students again, split by <b>Completed the assignments?</b></p>
<div class="two">${C.grp("Yes: 4 students", 4, 0, "H = 0", "ok")}${C.grp("No: 6 students", 2, 4, "H = 0.918")}</div>
${C.calc(["Remainder = 4/10 × 0 + 6/10 × 0.918 = 0 + 0.551 = 0.551", "Gain = 0.971 − 0.551 = <b>0.420 bits</b>"])}
<p>A question that leaves both groups at 3 pass / 2 fail, as mixed as the parent, has a remainder of 0.971 and a gain of <b>0</b>. The tree compares the gains of all the questions it could ask and picks the largest.</p>
<p>On the restaurant data, <b>Patrons</b> has the highest gain, 0.541 bits, because None (0 yes / 2 no) and Some (4 / 0) are pure; <b>Type</b> has a gain of 0, because every food type is 50/50. So the tree asks Patrons first and never bothers with Type at the root.</p>
${K.ng(`In a larger set of 20 past patients, 8 had appendicitis. Split on <b>right-lower-quadrant (RLQ) pain</b>: with pain, 7 had it and 2 didn't; without pain, 1 had it and 10 didn't. Split on <b>fever</b>: 5 / 5 with fever, 3 / 7 without. RLQ pain gains about <b>0.385</b> bits, fever only about <b>0.030</b>. That's why the Northgate tree asks about RLQ pain first. You'll compute both in Try it.`)}
<h4>Growing a tree on the data card</h4>
<p>The 12 patients: 5 with appendicitis, 7 without, so the starting entropy is H(5, 7) = <b>0.980</b>. Score each yes/no question:</p>
${T(["Question", "Yes group", "No group", "Gain"], [{ _cls: "hi", cells: ["RLQ pain?", "P1, P3, P5, P8, P9, P10, P12: 5 yes / 2 no", "P2, P4, P6, P7, P11: 0 / 5 (pure)", "<b>0.476</b>"] },
  ["WBC above 10,000?", "5 / 3", "0 / 4", "0.344"], ["Symptoms began within 24 h?", "5 / 3", "0 / 4", "0.344"], ["Fever?", "4 / 2", "1 / 5", "0.196"]])}
<p>RLQ pain wins and becomes the root. Its No branch is already pure (a leaf: <b>No</b>). The Yes branch still mixes 5 yes with 2 no (P9 and P10), so the recipe repeats inside it. There, “symptoms began within 24 hours?” separates them perfectly: P1, P3, P5, P8, P12 (10–20 hours) had appendicitis; P9 (72 h) and P10 (30 h) didn't. Gain inside that branch: 0.863, all of its uncertainty.</p>
${K.fig(K.tree(460, 220, { r: [230, 30, "RLQ pain?"], n: [100, 115, "No", "P2 P4 P6 P7 P11", "bad", 150], h: [350, 115, "Within 24 h?", "", "", 130], y: [270, 200, "Yes", "P1 P3 P5 P8 P12", "ok", 150], n2: [420, 200, "No", "P9 P10", "bad", 80] },
  [["r", "n", "no"], ["r", "h", "yes"], ["h", "y", "yes"], ["h", "n2", "no"]], 110, 40), "The tree grown from the data card. Maria (RLQ pain, 14 hours) → <b>Yes</b>.")}
${K.tryit("A question splits 10 examples into two groups of 5, and each group is 5 yes / 0 no or 0 yes / 5 no. The parent was 5 / 5. What is the gain?", "Parent entropy = 1. Both groups are pure, so the remainder is 0. Gain = 1 − 0 = <b>1 bit</b>, the best possible: one question settles everything.")}

<h3>5. Gini impurity: a faster cousin</h3>
<p>${f("Gini = 1 − Σ p²")}: one minus the sum of each proportion squared. For 7 pass / 3 fail: 1 − (0.49 + 0.09) = <b>0.42</b>. Gini is 0 for a pure group and 0.5 for a 50/50 group of two classes. It ranks questions almost exactly like entropy but needs no logarithms, which is why scikit-learn's <code>DecisionTreeClassifier</code> uses it by default. Use whichever your tool uses; the idea is the same: prefer questions that leave pure groups.</p>

<h3>6. When trees go wrong: overfitting and pruning</h3>
<p>If you keep splitting, a tree can end up with leaves that hold one example each. It will then be perfect on the training data and poor on new cases: it has memorized coincidences. This is <b>overfitting</b>.</p>
<p><b>Pruning</b> fixes it. Grow the full tree, then look at each question near the bottom and ask: did this split find a real pattern, or would a useless question produce groups this different just by chance? A statistical test (the χ² test, read “chi-squared”) answers that. If the difference could easily be chance, cut the question and replace it with a majority leaf. In scikit-learn, the setting <code>ccp_alpha</code> controls how hard the tree is pruned.</p>
${K.watch(`Don't stop growing early just because no single question has a gain right now. In an “either-or” (XOR) pattern, each fact alone gains nothing, but the two together decide everything. Grow fully, then prune.`)}
${K.recap(["A decision tree classifies by asking questions from the root down to a leaf.", "Entropy H = −Σ p log₂ p: 0 for a pure group, 1 bit for a 50/50 group.", "Gain = H(parent) − weighted entropy of the children. Ask the highest-gain question first.", "Gini (1 − Σ p²) does the same job without logs.", "Deep trees overfit; pruning removes questions that don't reflect real patterns."])}`,
  check: { q: "A question splits a group into two pure groups. What can you say about its information gain?", options: ["It is 0, because nothing is left to learn", "It is always exactly 1 bit, whatever the parent", "It can't be computed without more data", "It equals the parent's entropy: the most it can be"] },
  mcq: [
    { q: "A group has 8 yes and 2 no. Another has 2 yes and 8 no. How do their entropies compare?", options: ["They are equal: entropy measures how mixed a group is, not which answer wins", "The first is higher, because it has more yes answers", "The second is higher, because no is the minority answer", "Both are 0, because each group has a clear majority"] },
    { q: "Split A leaves groups 4/0 and 2/4 (gain 0.420). Split B leaves 3/2 and 3/2 (gain 0). The tree is growing greedily. What happens next?", options: ["It asks B first, because B keeps the groups balanced in size", "It asks A, then makes every group a leaf immediately", "It asks A first, then repeats the calculation inside the 2/4 group", "It asks both questions at once and averages the answers"] },
    { q: "Parent: 6 yes, 6 no (H = 1). A question gives a pure group of 4 and a 2/4 group of 6 (H = 0.918), plus a pure group of 2. What is the remainder?", options: ["0.918", "0.459", "0.306", "0.541"] },
    { q: "A tree is perfect on the training data but much worse on new cases, and many of its leaves hold one example. What is the best diagnosis and fix?", options: ["Underfitting: add more questions", "The entropy formula is wrong: switch to Gini", "The data has too few attributes: add more columns", "Overfitting: prune the tree"] },
    { q: "Why does scikit-learn use Gini by default instead of entropy?", options: ["Gini always gives noticeably more accurate trees", "Entropy only works for problems with two classes", "It ranks splits almost the same but skips logarithms", "Gini on its own stops the tree from overfitting"] }
  ]
},
/* ======================================================================= */
{
  id: "s194", kind: "section", part: "p1", slides: [22, 36],
  label: "19.4", title: "Model Selection and Optimization",
  blurb: "Train, validation and test sets; k-fold cross-validation; loss functions that charge more for worse mistakes; and regularization, the simplicity dial.",
  learn: K.top("19.4", "Model Selection and Optimization", 22, ["explain why we need separate training, validation and test sets", "compute a k-fold cross-validation estimate", "compare models with a loss function where mistakes have different costs", "explain regularization, λ, and the difference between L1 and L2"]) + `
${C.dataCard(false)}
${K.big(`To choose a model honestly, judge it on data it didn't learn from. Cross-validation does this efficiently. A <b>loss function</b> scores mistakes by what they cost, and <b>regularization</b> adds a penalty for complexity, so the model with the lowest total cost is accurate enough and simple enough.`)}
<h3>1. Three separate piles of data</h3>
${T(["Pile", "Used for", "Analogy"], [["<b>Training set</b>", "fitting the model (learning the weights, growing the tree)", "the textbook you study from"], ["<b>Validation set</b>", "comparing models and tuning settings (hyperparameters)", "practice quizzes"], ["<b>Test set</b>", "one final, honest score, used once at the end", "the final exam, kept sealed"]])}
<p>A <b>hyperparameter</b> is a setting you choose before training, such as a tree's maximum depth or k in k-nearest neighbours. If you try ten settings and keep the one with the best <b>test</b> score, the test set has quietly helped choose the winner, and that score is now too optimistic. Tune on validation data; open the test set only at the end.</p>
<h3>2. k-fold cross-validation</h3>
<p>With little data, a single validation pile is small and its score is luck-prone. <b>k-fold cross-validation</b> reuses the data: split it into k equal chunks; train on k − 1 chunks and score on the remaining one; rotate until every chunk has been the quiz once; average the k scores.</p>
${K.fig(T(["", "Chunk 1", "Chunk 2", "Chunk 3", "Chunk 4", "Chunk 5", "Score"], [1, 2, 3, 4, 5].map((r) => [`Round ${r}`].concat([1, 2, 3, 4, 5].map((c) => (c === r ? "<b>quiz</b>" : "train"))).concat([["80%", "84%", "78%", "82%", "86%"][r - 1]]))), "5-fold cross-validation. Estimate = (80 + 84 + 78 + 82 + 86) / 5 = <b>82%</b>.")}
<p>On the 12-patient data card, 4-fold cross-validation uses chunks of 3 patients:</p>
${T(["Round", "Train on", "Quiz on"], [["1", "P4 – P12", "<b>P1, P2, P3</b>"], ["2", "P1 – P3, P7 – P12", "<b>P4, P5, P6</b>"], ["3", "P1 – P6, P10 – P12", "<b>P7, P8, P9</b>"], ["4", "P1 – P9", "<b>P10, P11, P12</b>"]])}
<p>Every patient is quizzed exactly once, and never by a model that trained on them.</p>
${K.tryit("Model A scores 80, 84, 78, 82, 86 (average 82). Model B scores 91, 62, 88, 70, 94 (average 81). Which would you trust more?", "Model A. Its average is a little higher and its scores barely move from fold to fold. B's scores swing from 62 to 94: its performance depends heavily on which patients it happens to see (high variance).")}
<h3>3. Picking the right complexity</h3>
<p>As a model grows more complex, its training error keeps falling. Its validation error falls at first, then rises again once it starts memorizing noise: a U-shape. Choose the complexity at the bottom of the <b>validation</b> curve, not the training curve.</p>
${K.fig(`<svg viewBox="0 0 440 210" class="ptree pfig" role="img" aria-label="training and validation error against complexity"><line x1="40" y1="180" x2="425" y2="180" stroke="#7a8699"/><line x1="40" y1="180" x2="40" y2="12" stroke="#7a8699"/>
<polyline fill="none" stroke="#3b82c4" stroke-width="3" points="${Array.from({ length: 31 }, (_, i) => { const x = i / 3; return `${40 + x * 37},${180 - 150 * (0.45 * Math.exp(-0.35 * x) + 0.02) / 0.55}`; }).join(" ")}"/>
<polyline fill="none" stroke="#d08a00" stroke-width="3" points="${Array.from({ length: 31 }, (_, i) => { const x = i / 3; return `${40 + x * 37},${180 - 150 * (0.45 * Math.exp(-0.35 * x) + 0.07 + 0.0032 * x * x) / 0.55}`; }).join(" ")}"/>
<line x1="${40 + 5 * 37}" y1="30" x2="${40 + 5 * 37}" y2="180" stroke="#2e8b57" stroke-dasharray="5 4"/><text x="${44 + 5 * 37}" y="40" font-size="12" fill="#2e8b57">sweet spot</text>
<text x="420" y="150" font-size="12" text-anchor="end" fill="#3b82c4">training error</text><text x="420" y="75" font-size="12" text-anchor="end" fill="#d08a00">validation error</text>
<text x="60" y="196" font-size="11" fill="#6b7280">simple (underfit)</text><text x="420" y="196" font-size="11" text-anchor="end" fill="#6b7280">complex (overfit)</text></svg>`, "Training error keeps falling; validation error falls, then rises. Pick the bottom of the orange curve.")}
<p> (Section 19.8 shows an exception: some very flexible models, like boosted ensembles, keep improving.)</p>
<h3>4. Loss functions: not all mistakes cost the same</h3>
<p>Accuracy counts every mistake as 1. A <b>loss function</b> lets a missed appendicitis cost more than a false alarm.</p>
${K.ng(`Say a missed case costs 10 and a false alarm costs 1. Model A: 3 misses + 2 false alarms → 3 × 10 + 2 × 1 = <b>32</b>. Model B: 1 miss + 10 false alarms → 10 + 10 = <b>20</b>. B is better for patients even though it makes more mistakes (11 against 5).`)}
<p>For predicting numbers, the usual loss is <b>squared error</b>: square each miss and add them up (section 19.6).</p>
<h3>5. Regularization: a price for complexity</h3>
<p>${f("Cost(h) = Loss(h) + λ × Complexity(h)")}. Read it: <i>total cost equals how wrong the model is, plus lambda times how complicated it is</i>. <b>λ</b> (lambda) is a dial you set.</p>
${C.calc(["Model A: 10 mistakes, 3 rules. Model B: 8 mistakes, 50 rules.", "λ = 0.1: A = 10 + 0.1 × 3 = <b>10.3</b>; B = 8 + 0.1 × 50 = 13 → choose A", "λ = 0.01: A = 10.03; B = 8.5 → choose B"])}
<p>Small λ: the model cares mostly about mistakes (risk: overfitting). Large λ: it cares mostly about simplicity (risk: underfitting). λ is a hyperparameter, so you choose it with cross-validation.</p>
<h3>6. L1 and L2: two ways to measure "complicated"</h3>
<p>For models with weights (one number per feature), complexity is measured from the weights:</p>
${T(["", "L1 penalty", "L2 penalty"], [["Formula", "Σ |wᵢ| (add the sizes)", "Σ wᵢ² (add the squares)"], ["Weights 4.2, 2.5, 0.3", "7.0", "23.98"], ["Effect", "pushes weak weights to exactly 0", "shrinks all weights, rarely to 0"], ["Editor analogy", "strict: deletes useless features", "gentle: tones every feature down"], ["Use it when", "you want to select a few features", "many features matter a little"]])}
${K.watch(`Regularization doesn't make a model more accurate on the training data; it usually makes it slightly <i>worse</i> there. It earns its keep on new data.`)}
${K.recap(["Train on the training set, tune on validation, report the test set once.", "k-fold CV: rotate the quiz chunk, average the k scores.", "A loss function weights mistakes by their cost.", "Cost = Loss + λ × Complexity; choose λ by cross-validation.", "L1 can delete features (weights → 0); L2 shrinks them."])}`,
  check: { q: "Why shouldn't you pick a hyperparameter by checking which value gives the best test-set score?", options: ["The test set then helps choose, so its score is too optimistic", "Test sets are always too small to give a reliable score", "Hyperparameters may only be chosen by an expert by hand", "Checking the test set makes training much slower"] },
  mcq: [
    { q: "In 4-fold cross-validation, how many times is each example used for scoring (quizzing)?", options: ["Four times", "Never", "Three times", "Exactly once"] },
    { q: "Scores from 5-fold CV are 70, 75, 80, 85, 90. What is the estimate?", options: ["90%", "80%", "75%", "85%"] },
    { q: "Misses cost 10 and false alarms cost 1. Model X: 2 misses, 6 false alarms. Model Y: 4 misses, 0 false alarms. Which has lower loss?", options: ["Y, because it makes fewer mistakes", "They tie", "X: 26 against Y's 40", "Neither can be scored"] },
    { q: "You raise λ a lot. What usually happens?", options: ["The model gets simpler and may underfit", "The model gets more complex and may overfit", "Training error goes to zero", "Nothing; λ only affects speed"] },
    { q: "You want a model that uses only the few features that really matter. Which penalty fits?", options: ["L2, because it shrinks every weight", "No penalty", "Either; they always give the same weights", "L1, because it can set weak weights to exactly zero"] }
  ]
},
/* ======================================================================= */
{
  id: "s195", kind: "section", part: "p1", slides: [37, 46],
  label: "19.5", title: "The Theory of Learning",
  blurb: "PAC learning: how many examples we need before a rule that fits them is probably close to the truth.",
  learn: K.top("19.5", "The Theory of Learning", 15, ["explain what “probably approximately correct” means", "say what ε, δ and |H| control", "use the PAC formula to estimate how many examples are needed", "explain why a huge hypothesis space needs too many examples"]) + `
${C.dataCard(false)}
${K.big(`If a rule fits enough <b>random</b> examples, it is unlikely to be badly wrong, because a bad rule would have to get lucky on every one of them. PAC learning turns that into a number: how many examples are enough for a chosen accuracy and confidence.`)}
<h3>1. The idea: a food inspector</h3>
${K.analogy(`An inspector can't taste every dish a kitchen will ever serve. But if 30 randomly chosen dishes are all fine, a bad kitchen would have had to get lucky 30 times in a row. That is unlikely, so the inspector can be fairly confident the kitchen is good.`)}
<h3>2. The three letters</h3>
<ul><li><b>Approximately correct:</b> the learned rule's error on new cases is at most <b>ε</b> (epsilon), a tolerance you choose, say 0.1 (10%).</li>
<li><b>Probably:</b> this promise can fail, but only with probability at most <b>δ</b> (delta), say 0.05 (5%), which gives 95% confidence.</li>
<li>So PAC learning says: with probability at least 1 − δ, the rule's error is at most ε.</li></ul>
<h3>3. Why bad rules get caught</h3>
<p>A “bad” rule has true error above ε. On one random example it is right with probability at most 1 − ε. To survive N examples it must be right N times in a row: probability at most ${f("(1 − ε)ᴺ")}.</p>
${C.calc(["ε = 0.1: survives 10 examples with probability 0.9¹⁰ = 0.35", "20 examples: 0.9²⁰ = 0.12", "50 examples: 0.9⁵⁰ = <b>0.005</b>"])}
${K.fig(T(["Examples N", "10", "20", "30", "50"], [["Chance a bad rule (ε = 0.1) survives", "0.35", "0.12", "0.04", "0.005"]]) + `<svg viewBox="0 0 420 120" class="ptree pfig" role="img" aria-label="survival probability falling"><line x1="30" y1="105" x2="410" y2="105" stroke="#7a8699"/><line x1="30" y1="105" x2="30" y2="8" stroke="#7a8699"/><polyline fill="none" stroke="#c8492a" stroke-width="3" points="${[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((n) => `${30 + n * 7.4},${105 - 95 * Math.pow(0.9, n)}`).join(" ")}"/><text x="400" y="98" font-size="12" text-anchor="end" fill="#44516a">examples N →</text><text x="36" y="18" font-size="12" fill="#c8492a">(1 − ε)ᴺ</text></svg>`, "A bad rule's luck runs out fast: the curve falls exponentially.")}
<p>The chance shrinks quickly. But there may be many bad rules in the hypothesis space, and only one needs to get lucky to fool us. Requiring that <i>all</i> of them together have at most a δ chance gives the formula.</p>
<h3>4. The formula</h3>
<p>${f("N ≥ (1/ε) × [ ln(1/δ) + ln|H| ]")}. Read it: <i>the number of examples must be at least one over epsilon, times the natural log of one over delta plus the natural log of the number of rules</i>. ln is the natural logarithm (the <code>ln</code> key on a calculator).</p>
${K.ng(`Dr. Okafor's team wants error within 10% (ε = 0.1), 95% confidence (δ = 0.05), and considers about 1,000 candidate rules (|H| = 1,000).<br>${C.calc(["1/ε = 10; ln(1/0.05) = ln 20 = 2.996; ln 1000 = 6.908", "N ≥ 10 × (2.996 + 6.908) = 10 × 9.904 = 99.04 → <b>about 100 patient records</b>"])}`)}
${T(["Change", "Effect on N", "Why"], [["Smaller ε (stricter accuracy), e.g. 0.05", "doubles to about 199", "ε is in the denominator"], ["Smaller δ (more confidence), e.g. 0.01", "rises only to about 116", "δ sits inside a log: confidence is cheap"], ["Bigger H, e.g. 1,000,000 rules", "rises to about 169", "|H| is inside a log too"]])}
<h3>5. The catch</h3>
<p>If H contains every possible yes/no rule over n yes/no facts, then |H| = 2<sup>2ⁿ</sup>, and ln|H| grows like 2ⁿ. With 20 facts the bound asks for about 7 million examples, more than the million possible situations. Learning is only practical when H is restricted: to sensible families (short rule lists, small trees), or by preferring simple rules, which is Ockham's razor backed by math.</p>
${K.watch(`PAC gives a worst-case guarantee under assumptions: examples are random and independent, and future cases come from the same population. Real hospital data often breaks those assumptions, so treat N as a sanity check, not a promise.`)}
${K.recap(["PAC: with probability ≥ 1 − δ, error ≤ ε.", "A bad rule survives N random examples with probability ≤ (1 − ε)ᴺ.", "N ≥ (1/ε)(ln(1/δ) + ln|H|).", "Accuracy (ε) is expensive; confidence (δ) and rule count (|H|) are cheap, because they sit inside logs.", "A hypothesis space with every possible rule needs impossibly many examples."])}`,
  check: { q: "In PAC learning, what does δ (delta) control?", options: ["The largest error the rule is allowed", "The number of rules the learner considers", "The chance that the guarantee itself fails", "The step size used during training"] },
  mcq: [
    { q: "With ε = 0.1, roughly how likely is a bad rule to survive 50 random examples?", options: ["About 0.5", "About 0.1", "About 0.005", "Exactly 0"] },
    { q: "Halving ε (from 0.1 to 0.05) with δ and |H| fixed does what to N?", options: ["Halves it", "Leaves it unchanged", "Raises it by a small amount only", "Roughly doubles it"] },
    { q: "Why does going from 95% to 99% confidence add only about 16 examples in the Northgate example?", options: ["δ enters through ln(1/δ), which grows slowly", "Confidence doesn't appear in the formula", "Because ε also changes", "Because |H| shrinks"] },
    { q: "A team lets its model be any yes/no rule over 20 facts. What does PAC theory warn?", options: ["The model will train faster because it is flexible", "It needs more examples than there are situations", "It needs fewer examples because it can fit anything", "The bound drops to 0, so no examples are needed"] },
    { q: "Which assumption does PAC learning rely on?", options: ["Every rule in the hypothesis space fits the training data", "The test set is larger than the training set", "Examples are random draws from the population the rule will face", "Every kind of mistake costs the same amount"] }
  ]
}
);
})();
