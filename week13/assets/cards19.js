/* Week 13 study cards. Each card: k = kind ("term" | "q" | "prob" | "pair"), f = front,
   d = the answer / definition, ex = worked example, w = common mistake, pic = small picture (HTML). */
(function () {
const K = window.PK, f = K.f, C = window.CH19;
const pair = (a, b, rows, tell) => `<table class="cmp"><thead><tr><th></th><th>${a}</th><th>${b}</th></tr></thead><tbody>${rows.map((r) => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>${tell ? `<div class="cmp-t"><b>How to tell them apart:</b> ${tell}</div>` : ""}`;
window.LAB_CARDS = window.LAB_CARDS || {};
Object.assign(window.LAB_CARDS, {
intro: [
  { k: "term", f: "Learning from examples", d: "Building a rule from examples whose answers are known, then using it on new cases.", ex: "12 restaurant visits → a rule for any visit.", w: "The goal is new cases, not the examples themselves." },
  { k: "term", f: "Hypothesis h", d: "The rule the learner produces: it maps a situation to a predicted answer.", ex: "A decision tree for WillWait." },
  { k: "q", f: "Two reasons to learn instead of program?", d: "Nobody can foresee every situation; some skills (recognising a face) can't be written down.", ex: "Hospital triage must adapt to new patients." },
  { k: "term", f: "Induction", d: "Guessing a general rule from a limited set of examples.", ex: "12 known restaurant situations out of 9,216 possible.", w: "Induction can be wrong; that's why we test on new data." }
],
s1912: [
  { k: "pair", f: "Supervised vs unsupervised vs reinforcement", d: "Supervised: each example has its answer. Unsupervised: no answers, find structure. Reinforcement: rewards or penalties, often only at the end.", ex: "Diagnosis records · photo clusters · a chess game." },
  { k: "term", f: "Label (ground truth)", d: "The correct answer y for an example.", ex: "Surgery-confirmed appendicitis: yes/no.", w: "The model's prediction is not the label." },
  { k: "term", f: "Hypothesis space H", d: "The family of rules the learner may choose from.", ex: "All straight lines; all decision trees.", w: "Too small an H can't express the pattern (bias)." },
  { k: "term", f: "Generalization", d: "How well a learned rule does on new examples (the test set).", ex: "99% training, 60% test → poor generalization." },
  { k: "pair", f: "Bias vs variance", d: pair("High bias", "High variance", [["Friend", "stubborn: same advice always", "unpredictable: advice flips"], ["Fit", "underfits", "overfits"], ["Training error", "high", "low"], ["Test error", "high", "high"]], "compare training and test error."), w: "Low training error alone doesn't mean low variance; check the test error." },
  { k: "term", f: "Ockham's razor", d: "Prefer the simplest rule that fits the data about as well.", ex: "3-question tree over a 40-question tree with the same accuracy." }
],
s194: [
  { k: "pair", f: "Training, validation, test", d: "Train: fit the model. Validation: compare and tune. Test: one honest final score.", w: "Tuning on the test set makes its score too optimistic." },
  { k: "term", f: "Hyperparameter", d: "A setting chosen before training, not learned from the data.", ex: "Tree depth, k in k-NN, λ, learning rate α." },
  { k: "prob", f: "5-fold scores 80, 84, 78, 82, 86. Estimate?", d: "(80 + 84 + 78 + 82 + 86) / 5 = 82%.", ex: "Every chunk is the quiz exactly once." },
  { k: "prob", f: "Miss costs 10, false alarm 1. 3 misses + 2 alarms?", d: "3 × 10 + 2 × 1 = 32.", w: "Counting mistakes (5) ignores that misses are worse." },
  { k: "term", f: "Regularization", d: "Cost = Loss + λ × Complexity: a price for being complicated.", ex: "λ = 0.1: 10 mistakes + 3 rules → 10.3." },
  { k: "pair", f: "L1 vs L2", d: pair("L1", "L2", [["Penalty", "Σ |w|", "Σ w²"], ["Effect", "weak weights → exactly 0", "all weights shrink"], ["Editor", "strict: deletes", "gentle: tones down"]], "L1 selects features; L2 keeps them all, smaller."), ex: "4.2, 2.5, 0.3 → L1: 4.0, 2.1, 0 · L2: 3.1, 1.9, 0.08." },
  { k: "q", f: "How do you choose λ?", d: "Like any hyperparameter: try several values and keep the one with the best cross-validation score.", w: "Not by checking the test set." }
],
s195: [
  { k: "term", f: "PAC", d: "Probably Approximately Correct: with probability ≥ 1 − δ, the rule's error is ≤ ε.", ex: "ε = 0.1, δ = 0.05 → 95% sure the error is under 10%." },
  { k: "term", f: "ε (epsilon)", d: "The error tolerance: how wrong the rule may be and still count as good.", ex: "Halving ε roughly doubles N.", w: "ε is the rule's error; δ is the chance the guarantee fails." },
  { k: "term", f: "δ (delta)", d: "The allowed chance that the PAC promise fails.", ex: "δ = 0.05 → 95% confidence." },
  { k: "prob", f: "N for ε = 0.1, δ = 0.05, |H| = 1,000?", d: "10 × (ln 20 + ln 1000) = 10 × 9.904 ≈ 99 → about 100.", ex: "Northgate's back-of-the-envelope check." },
  { k: "q", f: "Why can't H contain every possible rule?", d: "ln|H| becomes enormous, so N exceeds the number of possible situations. Learning needs a restricted H or a preference for simple rules.", ex: "20 facts → about 7 million examples needed." },
  { k: "prob", f: "Chance a bad rule (ε = 0.1) survives 20 random examples?", d: "0.9²⁰ ≈ 0.12.", ex: "50 examples: about 0.005." }
],
s196: [
  { k: "term", f: "Linear prediction", d: "h(x) = w₁x + w₀: slope times input plus intercept.", ex: "0.232 × 1500 + 246 = 594 ($1,000s)." },
  { k: "term", f: "Squared-error loss", d: "Square each miss and add them.", ex: "Misses 2, −1, 3 → 4 + 1 + 9 = 14.", w: "Without squaring, +1 and −1 cancel to 0." },
  { k: "term", f: "Gradient descent", d: "Repeat w ← w − α × slope until the loss stops improving.", ex: "w = 4, α = 0.1, slope 6 → 3.4.", w: "Subtract the step: a positive slope means move left." },
  { k: "pair", f: "Learning rate too small vs too large", d: pair("Too small", "Too large", [["Steps", "tiny", "overshoot the bottom"], ["Loss", "falls slowly", "bounces or grows"]], "watch the loss curve: slow and smooth, or jumpy."), ex: "(w − 3)² from w = 6: α = 0.25 converges; α = 1 bounces between 6 and 0." },
  { k: "pair", f: "Batch vs stochastic vs minibatch", d: "Batch: all examples per step. SGD: one random example. Minibatch: a small group (e.g. 100); the usual choice.", ex: "Minibatch: 100× less work per step, ~10× more steps." },
  { k: "term", f: "Sigmoid (logistic) function", d: "σ(z) = 1 / (1 + e⁻ᶻ): turns a score into a probability between 0 and 1.", ex: "σ(0) = 0.5, σ(2) ≈ 0.88, σ(−2) ≈ 0.12." },
  { k: "q", f: "Why use logistic regression instead of a perceptron?", d: "It gives a probability (a confidence), not just yes/no, and behaves sensibly on messy data.", ex: "Maria: 67% instead of a flat “yes”." }
],
s197: [
  { k: "pair", f: "Parametric vs nonparametric", d: "Parametric: a fixed set of weights; data can be discarded. Nonparametric: keeps the examples; complexity grows with the data.", ex: "Straight line vs k-NN." },
  { k: "term", f: "k-nearest neighbours", d: "Find the k most similar stored cases; vote (classification) or average (numbers).", ex: "k = 3: Yes, Yes, No → Yes." },
  { k: "prob", f: "Distance between (1, 2) and (4, 6)?", d: "√(3² + 4²) = √25 = 5.", w: "Adding differences (7) is not the Euclidean distance." },
  { k: "q", f: "Why scale features before k-NN?", d: "Distance adds feature differences; the feature with the biggest numbers would dominate.", ex: "Raw WBC swamped temperature and flipped Maria's prediction." },
  { k: "pair", f: "Small k vs large k", d: "Small k: jumpy, follows noise (variance). Large k: blurry, mixes unlike cases (bias). Choose by cross-validation.", ex: "k = 1 memorizes the training set." },
  { k: "term", f: "SVM margin and support vectors", d: "The SVM picks the boundary with the widest gap; the points on the gap's edge (support vectors) decide it.", w: "Moving a point far from the boundary changes nothing." },
  { k: "term", f: "Kernel trick", d: "Separate the data with a straight line in a richer space; in the original view the boundary is curved.", ex: "1-D points at both ends vs the middle: lift x → x²." }
],
s198: [
  { k: "term", f: "Ensemble", d: "Several models combined by voting, averaging or a manager model.", ex: "3 doctors at 75% → 84% by majority.", w: "Only helps if their mistakes differ." },
  { k: "term", f: "Bagging", d: "Train each model on a bootstrap sample (drawn with replacement), then vote or average.", ex: "Rows 1,1,3,4,6,6 from rows 1–6." },
  { k: "term", f: "Random forest", d: "Bagged trees that each consider a random subset of features at every split.", ex: "Northgate: 17% → 11% error." },
  { k: "term", f: "Stacking", d: "A manager model learns how to combine different kinds of model, from their held-out predictions.", w: "Using in-sample predictions causes leakage." },
  { k: "term", f: "Boosting", d: "Models in sequence; each focuses on examples the earlier ones got wrong (reweighting); final weighted vote.", ex: "Restaurant stumps: 81% → 93% → 100% on training." },
  { k: "pair", f: "Bagging vs boosting", d: pair("Bagging", "Boosting", [["Order", "parallel", "sequential"], ["Reduces", "variance", "bias"], ["Data", "bootstrap samples", "reweighted examples"]], "ask whether each model knows about the previous one's mistakes."), ex: "Random forest = bagging; AdaBoost, XGBoost = boosting." }
],
s199: [
  { k: "q", f: "A well-framed prediction problem names…", d: "the target, the unit, the time of prediction, the user and the action.", ex: "Urgent-surgery probability, per visit, at check-in, for the triage nurse." },
  { k: "term", f: "Data leakage", d: "A feature that contains information not available at prediction time, often the answer itself.", ex: "“Surgery scheduled” predicting appendicitis.", w: "Leakage makes test scores look great and real use fail." },
  { k: "term", f: "Confusion matrix", d: "Counts of TP, FP, FN and TN: which mistakes the model makes.", ex: "16, 8, 4, 72 for 100 patients." },
  { k: "prob", f: "Precision and recall for TP 16, FP 8, FN 4?", d: "Precision 16/24 = 0.67; recall 16/20 = 0.80.", w: "Precision divides by flagged cases; recall by real cases." },
  { k: "q", f: "What does lowering the threshold do?", d: "Flags more cases: recall up, precision down, more false alarms.", ex: "0.3: recall 0.95, precision 0.49." },
  { k: "term", f: "ROC curve and AUC", d: "True-positive rate vs false-positive rate across all thresholds; AUC 1.0 = perfect, 0.5 = coin flip.", ex: "Our model: TPR 0.80 at FPR 0.10." },
  { k: "term", f: "Nonstationarity (drift)", d: "The world changes after deployment, so a model slowly loses accuracy.", ex: "Recall slides months after launch → retrain." }
],
wrap: [
  { k: "q", f: "Chapter 19 in one sentence?", d: "Learn a rule from labelled examples, choose it honestly, evaluate it with the right metric, and keep monitoring it.", ex: "Restaurant → Northgate." },
  { k: "q", f: "Which tool for which job?", d: "Trees: readable rules. Linear/logistic: baselines, probabilities. k-NN: similar cases. SVM: margins. Ensembles: accuracy. ", w: "No model is best for every problem." },
  { k: "q", f: "What keeps model choice honest?", d: "Validation data or cross-validation, a loss that matches real costs, and regularization.", ex: "CV estimate 82%." },
  { k: "q", f: "Three habits of a good ML project?", d: "Precise problem, trustworthy data and features, metrics that match the cost of mistakes, monitoring after deployment.", w: "Don't trust raw accuracy on lopsided data." }
],
s193: [
  { k: "term", f: "Decision tree", d: "A flowchart of questions about the attributes. Follow the answers from the root to a leaf; the leaf gives the prediction.", ex: "Patrons = Full → Hungry = Yes → Type = Italian → No.", w: "A tree only asks the questions on its path; the other attributes are never looked at for that case." },
  { k: "term", f: "Entropy", d: "How mixed a group is, in bits: H = −Σ p log₂ p. 0 for a pure group, 1 for a 50/50 group of two answers.", ex: "6 pass / 4 fail → 0.971 bits.", pic: C.grp("6 / 4", 6, 4, "H = 0.971"), w: "Entropy doesn't say which answer wins: 8/2 and 2/8 both give 0.722." },
  { k: "prob", f: "Entropy of 5 yes / 5 no?", d: "1 bit, the maximum for two answers: −(0.5 × −1 + 0.5 × −1) = 1.", ex: "log₂(0.5) = −1 because 2⁻¹ = 0.5." },
  { k: "term", f: "Information gain", d: "Gain = H(parent) − Remainder, where Remainder = Σ (group size / parent size) × H(group). How much a question reduces the mix.", ex: "Assignments: 0.971 − 0.551 = 0.420 bits." },
  { k: "prob", f: "Parent 6/4 (H 0.971). Split gives 4/0 and 2/4 (H 0.918). Gain?", d: "Remainder = 0.4 × 0 + 0.6 × 0.918 = 0.551; gain = 0.420.", w: "Weight each group by its share of the examples; don't just average the two entropies." },
  { k: "q", f: "Which question does a tree ask first?", d: "The one with the highest information gain on the examples at that node.", ex: "Restaurant: Patrons (0.541) beats Hungry (0.196) and Type (0).", pic: C.grp("Some", 4, 0, "pure") + C.grp("Full", 2, 4) },
  { k: "q", f: "The four cases at a node?", d: "1 no examples → parent's majority; 2 all agree → that answer; 3 no questions left → majority; 4 otherwise → ask the best question and repeat.", w: "Only case 4 grows the tree; the other three make leaves." },
  { k: "term", f: "Gini impurity", d: "1 − Σ p². 0 for a pure group, 0.5 for 50/50. Ranks splits like entropy, without logarithms.", ex: "7 / 3: 1 − (0.49 + 0.09) = 0.42.", w: "Gini and entropy are different numbers for the same group; compare Gini with Gini." },
  { k: "pair", f: "Overfitting vs underfitting (trees)", d: pair("Overfitting", "Underfitting", [["Tree", "very deep, tiny leaves", "very shallow"], ["Training accuracy", "near perfect", "poor"], ["New cases", "poor", "poor"], ["Fix", "prune, limit depth", "allow more questions"]], "check training accuracy: overfit trees are great there, underfit trees are not."), w: "A perfect training score is a warning sign, not a success." },
  { k: "term", f: "Pruning", d: "Removing questions near the bottom of a grown tree when a significance test (χ²) says the split could easily be chance.", ex: "The restaurant's Type split is pruned: its gain is 0.", w: "Don't stop growing early: in an XOR pattern each fact alone gains 0, but together they decide everything." }
]
});
})();
