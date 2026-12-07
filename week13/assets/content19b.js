/* CS650 Week 13 lab — modules 19.6 to the wrap-up. "learn" is the Read pamphlet; check and mcq follow. */
window.LAB_MODULES = window.LAB_MODULES || [];
(function () {
const K = window.PK, f = K.f, C = window.CH19, T = window.LabTrace.H.table;
const KNN = [["P1", "38.6", "14,500", "0.65", "0.656", "Yes"], ["P2", "37.0", "15,200", "0.25", "0.700", "No"], ["P3", "38.2", "12,000", "0.55", "0.500", "Yes"], ["P4", "36.9", "14,700", "0.225", "0.669", "No"], ["P5", "38.9", "16,500", "0.725", "0.781", "Yes"]];

window.LAB_MODULES.push(
/* ======================================================================= */
{
  id: "s196", kind: "section", part: "p1", slides: [47, 60],
  label: "19.6", title: "Linear Regression and Classification",
  blurb: "Fitting a straight line by minimizing squared error, gradient descent (walking downhill in the fog), and logistic regression, which turns a score into a probability.",
  learn: K.top("19.6", "Linear Regression and Classification", 22, ["make a prediction with a straight line h(x) = w₁x + w₀", "compute squared-error loss", "carry out one gradient-descent step and explain the learning rate", "turn a score into a probability with the sigmoid and choose a threshold"]) + `
${C.dataCard(false)}
${K.big(`A linear model predicts with a weighted sum of the inputs. Training means finding the weights with the smallest loss. When there's no direct formula, <b>gradient descent</b> gets there by taking small steps downhill. For yes/no questions, <b>logistic regression</b> squeezes the same weighted sum into a probability between 0 and 1.`)}
<h3>1. A straight-line prediction</h3>
<p>${f("h(x) = w₁ x + w₀")}. Read it: <i>prediction equals slope times input, plus a starting level</i>. w₁ (the <b>slope</b>) says how much the prediction rises when x grows by 1; w₀ (the <b>intercept</b>) is the prediction when x = 0.</p>
${K.plain(`The textbook's house-price line (Berkeley, 2009) is price ≈ 0.232 × square feet + 246, in thousands of dollars: about $246,000 plus about $232 per square foot. A 1,500 sq ft house: 0.232 × 1500 + 246 = <b>594</b>, about $594,000.`)}
<h3>2. Squared-error loss</h3>
<p>The <b>residual</b> (miss) for one example is actual − predicted. The squared-error loss is ${f("Loss = Σ (y − h(x))²")}: square every miss and add.</p>
${C.calc(["Misses of +2, −1 and +3 (in $1,000s)", "Squares: 4, 1, 9", "Loss = 4 + 1 + 9 = <b>14</b>"])}
${K.fig(C.scatter({ w: 400, h: 250, xr: [1000, 2800], yr: [450, 950], xt: [1200, 1800, 2400], yt: [500, 700, 900], xlab: "Square feet", ylab: "Price ($1,000s)", aria: "house prices with fitted line and misses",
  pts: [[1200, 560], [1500, 580], [1800, 700], [2200, 740], [2600, 900]].map(([x, y]) => ({ x, y, c: C.AMBER })),
  under: (X, Y) => `<line x1="${X(1000)}" y1="${Y(0.232 * 1000 + 246)}" x2="${X(2800)}" y2="${Y(0.232 * 2800 + 246)}" stroke="#2e8b57" stroke-width="3"/>` + [[1200, 560], [1500, 580], [1800, 700], [2200, 740], [2600, 900]].map(([x, y]) => `<line x1="${X(x)}" y1="${Y(y)}" x2="${X(x)}" y2="${Y(0.232 * x + 246)}" stroke="#c8492a" stroke-width="2" stroke-dasharray="4 3"/>`).join("") }),
  "Five houses (orange), the fitted line (green) and each miss (red dashes). The loss squares the length of every red dash and adds them up.")}
<p>Squaring does two jobs: a −1 can't cancel a +1, and a miss of 3 costs 9, so big misses count much more than small ones (like a golf score punishing a disastrous hole). For a straight line, algebra gives the weights with the smallest squared error directly; that's what scikit-learn's <code>LinearRegression</code> does.</p>
<h3>3. Gradient descent: walking downhill in the fog</h3>
${K.analogy(`You're on a hillside in thick fog and want to reach the valley floor. You can't see it, but you can feel which way the ground slopes under your feet. Take a step downhill, feel again, repeat.`)}
<p>The “hill” is the loss: one height for every possible weight. The slope at your current weight (the <b>gradient</b>) says which way is uphill. The update rule is ${f("w ← w − α × slope")}: <i>new weight equals old weight minus step size times slope</i>. α (alpha) is the <b>learning rate</b>.</p>
${C.calc(["Old weight 4.0, α = 0.10, slope +6.0", "α × slope = 0.10 × 6.0 = 0.60", "New weight = 4.0 − 0.60 = <b>3.40</b>"])}
${K.fig(`<svg viewBox="0 0 440 190" class="ptree pfig" role="img" aria-label="gradient descent steps on a bowl-shaped loss"><polyline fill="none" stroke="#3b82c4" stroke-width="3" points="${Array.from({ length: 41 }, (_, i) => { const w = i * 0.15; return `${40 + w * 60},${170 - 145 * ((w - 3) ** 2) / 9}`; }).join(" ")}"/>${[6, 4.5, 3.75, 3.375, 3.1875].map((w, i) => `<circle cx="${40 + w * 60}" cy="${170 - 145 * ((w - 3) ** 2) / 9}" r="7" fill="#d08a00"/><text x="${40 + w * 60}" y="${160 - 145 * ((w - 3) ** 2) / 9 - 6}" font-size="12" text-anchor="middle" fill="#5b3b00">${i}</text>`).join("")}<text x="220" y="186" font-size="12" text-anchor="middle" fill="#2e8b57">bottom: w = 3</text></svg>`, "Loss(w) = (w − 3)², starting at w = 6 with α = 0.25: 6 → 4.5 → 3.75 → 3.375 → 3.19. The steps shrink as the slope flattens.")}
<p>Why minus? A positive slope means the loss rises to the right, so we move left (decrease w). A negative slope means the loss falls to the right, and subtracting a negative number moves w right. Either way we go downhill. As we near the bottom the slope shrinks, so the steps shrink too. We stop when the loss stops improving, the slope is near 0, or we hit a step limit.</p>
${T(["Learning rate α", "What happens"], [["Too small", "progress, but painfully slow"], ["About right", "steady descent to the bottom"], ["Too large", "jumps past the bottom, bounces, may get worse and worse"]])}
<p><b>Batch</b> gradient descent checks every example before each step (stable, slow on big data). <b>Stochastic</b> gradient descent (SGD) uses one random example per step (fast, noisy). <b>Minibatch</b> uses a small group, say 100 examples, and is what most large models use.</p>
<h3>4. From a hard switch to a dimmer: logistic regression</h3>
<p>For a yes/no question, a linear classifier computes a score z = w·x (a weighted sum of the inputs). A <b>perceptron</b> says yes if z > 0 and no otherwise: a hard on/off switch with no sense of how close the call was. <b>Logistic regression</b> passes z through the <b>sigmoid</b>:</p>
<p>${f("σ(z) = 1 / (1 + e⁻ᶻ)")}. Read it: <i>one divided by one plus e to the minus z</i>. It turns any score into a number between 0 and 1 that we read as a probability.</p>
${T(["Score z", "σ(z)", "Meaning"], [["−2.5", "0.08", "very likely no"], ["0", "0.50", "on the fence: exactly at the boundary"], ["0.7", "0.67", "leaning yes"], ["2", "0.88", "fairly sure yes"]])}
<p>Here is a logistic model applied to the data card. Its score is z = −8 + 2 × (RLQ pain) + 1 × (fever) + 0.38 × (WBC in thousands), where yes = 1 and no = 0.</p>
${C.ngTable({ extra: [{ h: "Score z", f: (p) => (-8 + 2 * p[4] + p[1] + 0.38 * p[3] / 1000).toFixed(2) }, { h: "σ(z)", f: (p) => C.ngProb(p).toFixed(2) }, { h: "Flag at 0.5?", f: (p) => (C.ngProb(p) >= 0.5 ? "<b>Yes</b>" : "No") }] })}
${K.fig(C.scatter({ w: 420, h: 240, xr: [-6, 3], yr: [0, 1], xt: [-6, -4, -2, 0, 2], yt: [0, 0.5, 1], xlab: "score z", ylab: "σ(z)", aria: "sigmoid curve with patients",
  under: (X, Y) => `<polyline fill="none" stroke="#3b82c4" stroke-width="3" points="${Array.from({ length: 46 }, (_, i) => { const z = -6 + i * 0.2; return `${X(z)},${Y(1 / (1 + Math.exp(-z)))}`; }).join(" ")}"/><line x1="${X(-6)}" y1="${Y(0.5)}" x2="${X(3)}" y2="${Y(0.5)}" stroke="#9aa3af" stroke-dasharray="5 4"/>`,
  pts: [[9, -3.15], [10, -0.25], [3, -0.44], [8, -0.76], [5, 1.27]].map(([id, z]) => ({ x: z, y: 1 / (1 + Math.exp(-z)), c: C.NG[id - 1][6] ? C.GREEN : C.RED, t: "P" + id, below: id === 8 || id === 3 })).concat([{ x: 0.7, y: 1 / (1 + Math.exp(-0.7)), c: C.AMBER, t: "Maria", ring: "#5b3b00" }]) }),
  "Green = had appendicitis, red = didn't. Patients above the dashed 0.5 line are flagged. P3 and P8 had appendicitis but sit below it: at a 0.5 threshold they would be missed.")}
${K.ng(`Dr. Okafor's model gives Maria a score of 0.7, so σ(0.7) ≈ <b>0.67</b>: about a 67% chance of appendicitis. A perceptron would just say “yes”. The probability lets him choose: with the usual threshold of 0.5, flag her; for a dangerous condition the hospital may lower the threshold to 0.3 to catch more true cases, accepting more false alarms.`)}
${K.watch(`Logistic regression is a <b>classifier</b> despite its name. Its boundary (where σ = 0.5) is still a straight line in feature space; it can't bend on its own.`)}
${K.recap(["h(x) = w₁x + w₀; the loss is the sum of squared misses.", "Gradient descent: w ← w − α × slope, repeated until progress stops.", "α too small = slow; too large = overshoot and bounce.", "Logistic regression: σ(z) = 1 / (1 + e⁻ᶻ) turns a score into a probability; a threshold turns it into a label."])}`,
  check: { q: "In one gradient-descent step, the slope at the current weight is negative. Which way does the weight move?", options: ["It decreases: moving left is downhill", "It increases: moving right is downhill", "It stays the same until the slope is positive", "It jumps straight to zero"] },
  mcq: [
    { q: "A line predicts 5, 7 and 10 where the actual values are 6, 7 and 8. What is the squared-error loss?", options: ["−1", "5", "3", "1"] },
    { q: "w = 2.0, α = 0.5, slope = +1.2. What is the new weight?", options: ["2.6", "0.8", "1.2", "1.4"] },
    { q: "Training loss bounces up and down and gets worse each step. What is the most likely fix?", options: ["Lower the learning rate", "Raise the learning rate", "Add more features", "Use a perceptron instead"] },
    { q: "A logistic model gives a patient a score of 0. What probability does it output?", options: ["0", "1", "0.5", "It depends on the threshold"] },
    { q: "Why might a hospital lower the threshold from 0.5 to 0.3?", options: ["To make the model train faster on hospital data", "To catch more true cases, accepting more false alarms", "To reduce the number of false alarms it raises", "Because the sigmoid curve changes shape at 0.3"] }
  ]
},
/* ======================================================================= */
{
  id: "s197", kind: "section", part: "p1", slides: [61, 68],
  label: "19.7", title: "Nonparametric Models",
  blurb: "k-nearest neighbours (ask the most similar past cases), why scaling features matters, and support vector machines (the widest safety margin).",
  learn: K.top("19.7", "Nonparametric Models", 18, ["classify a case with k-nearest neighbours", "compute the distance between two cases and explain why features must be scaled", "explain how k changes the model", "describe the margin, support vectors and kernels of an SVM"]) + `
${C.dataCard(false)}
${K.big(`A <b>nonparametric</b> model keeps the training examples instead of boiling them down to a few weights. k-nearest neighbours predicts by asking: which stored cases are most similar to this one, and what happened to them? Support vector machines draw the boundary with the widest possible safety margin.`)}
<h3>1. Parametric vs nonparametric</h3>
<p>A straight line summarizes all the data in two numbers (w₁ and w₀) and then the data can be thrown away: that is <b>parametric</b>. A <b>nonparametric</b> model keeps the examples, so it can grow as complex as the data needs. The price: it must store and search the data at prediction time.</p>
<h3>2. k-nearest neighbours (k-NN)</h3>
<ol><li>Measure the distance from the new case to every stored case.</li><li>Take the k closest.</li><li>Classification: majority vote of their labels. Predicting a number: average their values.</li></ol>
<p>Distance between two cases is the usual straight-line (Euclidean) distance: ${f("d = √( (a₁ − b₁)² + (a₂ − b₂)² + … )")}. <i>Subtract feature by feature, square, add, take the square root.</i></p>
${K.analogy(`It's how a nurse with years of experience thinks: “The last few patients who looked like this one, what turned out to be wrong with them?”`)}
<h3>3. Why scaling matters: Maria's neighbours</h3>
<p>Maria: temperature 38.4 °C, white-cell count 15,000 per µL. We compare her with the first five patients on the data card (P1–P5):</p>
${T(["Patient", "Temp °C", "WBC / µL", "Temp scaled", "WBC scaled", "Appendicitis?"], KNN)}
<p><b>Unscaled</b>, the distance is almost entirely the WBC difference, because WBC numbers are in the thousands: P2 is 200 away, P4 300, P1 500. With k = 3 the vote is No, No, Yes → <b>No</b>. A 1.4 °C temperature difference counts for nothing next to a 200-cell difference, which is medically backwards.</p>
<p><b>Scaled</b> to 0–1 ranges (temperature: (t − 36) / 4; WBC: (w − 4,000) / 16,000), both features count fairly. Maria becomes (0.6, 0.688). The three nearest are now P1 (0.059), P5 (0.156) and P3 (0.194): Yes, Yes, Yes → <b>Yes</b>.</p>
${(() => { const M = [38.4, 15000], pts5 = C.NG.slice(0, 5);
  const raw = C.scatter({ w: 330, h: 260, xr: [38.4 - 1800, 38.4 + 1800], yr: [11500, 17000], xt: [], yt: [12000, 14000, 16000], xlab: "Temp (same scale as WBC)", ylab: "WBC / µL", aria: "raw units",
    under: (X, Y) => `<ellipse cx="${X(38.4)}" cy="${Y(15000)}" rx="${X(38.4 + 520) - X(38.4)}" ry="${Y(15000 - 520) - Y(15000)}" fill="none" stroke="#2e8b57" stroke-width="2" stroke-dasharray="5 4"/>`,
    pts: pts5.map((p) => ({ x: p[2], y: p[3], c: p[6] ? C.GREEN : C.RED, t: "P" + p[0], left: p[0] === 2, mid: [1, 2, 4].includes(p[0]), below: p[0] === 1 })).concat([{ x: M[0], y: M[1], c: C.AMBER, ring: "#5b3b00", t: "Maria", left: true, below: true }]) });
  const sc = C.scatter({ w: 330, h: 260, xr: [0.1, 0.85], yr: [0.42, 0.95], xt: [0.2, 0.4, 0.6, 0.8], yt: [0.5, 0.7, 0.9], xlab: "Temp (scaled 0–1)", ylab: "WBC (scaled 0–1)", aria: "scaled units",
    under: (X, Y) => `<ellipse cx="${X(0.6)}" cy="${Y(0.6875)}" rx="${X(0.8) - X(0.6)}" ry="${Y(0.6875 - 0.2) - Y(0.6875)}" fill="none" stroke="#2e8b57" stroke-width="2" stroke-dasharray="5 4"/>`,
    pts: pts5.map((p) => ({ x: (p[2] - 36) / 4, y: (p[3] - 4000) / 16000, c: p[6] ? C.GREEN : C.RED, t: "P" + p[0], below: p[0] === 4 })).concat([{ x: 0.6, y: 0.6875, c: C.AMBER, ring: "#5b3b00", t: "Maria" }]) });
  return `<div class="fig-row"><div>${K.fig(raw, "Raw units: drawn honestly, a whole degree is too small to see, so every patient sits on one vertical line. The 3 nearest are P2, P4, P1 → <b>No</b>.")}</div><div>${K.fig(sc, "Scaled: temperature now counts. The 3 nearest are P1, P5, P3 → <b>Yes</b>.")}</div></div>
  <p class="legend"><span><i style="background:#2e8b57"></i>had appendicitis</span><span><i style="background:#c8492a"></i>didn't</span><span><i style="background:#d08a00"></i>Maria</span> Dashed circle: the k = 3 neighbourhood.</p>`; })()}
${K.watch(`Always put features on comparable scales before using any distance-based method. Otherwise the feature with the biggest numbers decides everything.`)}
<h3>4. Choosing k</h3>
${T(["k", "Behaviour"], [["1", "follows every quirk: one odd neighbour decides (high variance)"], ["moderate (e.g. 5)", "noise averages out"], ["very large", "blurs together cases that aren't alike (high bias)"]])}
<p>Choose k with cross-validation, and prefer an odd k for two classes to avoid ties. k-NN struggles when there are many features: in high dimensions every point is about equally far from every other (the <b>curse of dimensionality</b>).</p>
<h3>5. Support vector machines (SVMs)</h3>
<p>Many lines can separate two groups. An SVM picks the one with the widest gap, the <b>margin</b>, on both sides: like parking in the exact middle of a space. The points touching the margin are the <b>support vectors</b>; they alone decide the boundary, and moving any other point changes nothing. A wide margin makes the classifier less fragile on slightly unusual new cases.</p>
${K.fig(`<svg viewBox="0 0 420 200" class="ptree pfig" role="img" aria-label="SVM margin"><line x1="60" y1="190" x2="300" y2="10" stroke="#2e8b57" stroke-width="3"/><line x1="10" y1="160" x2="230" y2="0" stroke="#2e8b57" stroke-dasharray="6 5"/><line x1="130" y1="200" x2="380" y2="15" stroke="#2e8b57" stroke-dasharray="6 5"/>
${[[60, 60], [100, 40], [40, 110], [120, 85], [80, 130]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="#3b82c4" ${i === 3 ? 'stroke="#d08a00" stroke-width="4"' : ""}/>`).join("")}
${[[300, 150], [260, 170], [340, 110], [230, 130], [320, 180]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="#e08a1e" ${i === 3 ? 'stroke="#d08a00" stroke-width="4"' : ""}/>`).join("")}
<text x="300" y="40" font-size="13" fill="#2e8b57">boundary in the middle of the margin</text></svg>`, "Solid line: the boundary. Dashed lines: the edges of the margin. Ringed points: support vectors.")}
<p>Two upgrades make SVMs practical. A <b>soft margin</b> lets a few points sit on the wrong side, at a cost. The <b>kernel trick</b> lifts the data into a richer space where a straight line separates it; back in the original view, that line becomes a curve. SVMs are strong on small and medium data but slow to train on millions of examples.</p>
${K.recap(["Nonparametric = keep the examples; the model grows with the data.", "k-NN: distances, take the k nearest, vote (or average).", "Scale the features first, or the largest numbers dominate.", "Small k = jumpy (variance); huge k = blurry (bias). Pick k by cross-validation.", "SVM: widest margin; support vectors decide it; kernels give curved boundaries."])}`,
  check: { q: "Before using k-NN on age (years) and income (dollars), what should you do first?", options: ["Remove age, because it's smaller", "Use k = 1", "Square every income", "Scale both features to comparable ranges"] },
  mcq: [
    { q: "The 5 nearest neighbours of a case are labelled Yes, No, Yes, Yes, No. What does 5-NN predict?", options: ["No", "A tie", "Yes", "It needs the distances to decide"] },
    { q: "What is the distance between (1, 2) and (4, 6)?", options: ["5", "7", "25", "3.5"] },
    { q: "With k = 1, a k-NN classifier is nearly perfect on training data but erratic on new cases. What is happening?", options: ["High bias: the model is too simple to fit the data", "The features weren't scaled before measuring distance", "k-NN can't be used for classification problems", "High variance: one odd neighbour decides each prediction"] },
    { q: "In an SVM, which training points decide where the boundary goes?", options: ["All training points, each with an equal say", "The points sitting on the edge of the margin", "The points farthest from the boundary", "A random sample of the training points"] },
    { q: "What does the kernel trick let an SVM do?", options: ["Draw curved boundaries by separating in a richer space", "Train on millions of examples very quickly", "Skip the margin and use any separating line", "Avoid having to scale the features first"] }
  ]
},
/* ======================================================================= */
{
  id: "s198", kind: "section", part: "p1", slides: [69, 83],
  label: "19.8", title: "Ensemble Learning",
  blurb: "Why a committee of models beats one model, and the four main ways to build one: bagging, random forests, stacking and boosting.",
  learn: K.top("19.8", "Ensemble Learning", 20, ["explain why a majority vote of independent models is more accurate than one model", "describe bagging and random forests", "describe stacking", "describe boosting and how it differs from bagging"]) + `
${C.dataCard(false)}
${K.big(`An <b>ensemble</b> combines the predictions of many models. If their mistakes are not all the same, voting or averaging cancels many of them. Bagging and random forests build many models in parallel on reshuffled data; boosting builds them one after another, each fixing the last one's mistakes.`)}
<h3>1. Why a committee helps</h3>
<p>Suppose several doctors each diagnose correctly 75% of the time and make their mistakes independently. A majority vote is right when most of them are right:</p>
${T(["Doctors", "Majority right", "Working"], [["1", "75%", ""], ["3", "84%", "all 3 right: 0.75³ = 0.42; exactly 2 right: 3 × 0.75² × 0.25 = 0.42"], ["5", "90%", "(computed the same way)"], ["17", "99%", ""]])}
<p>Here is the same idea on five patients from the data card. Three different models each make a mistake, but on <b>different</b> patients:</p>
${T(["Patient", "Truth", "Model A (tree)", "Model B (logistic)", "Model C (k-NN)", "Majority vote"], [
  ["P3", "Yes", "Yes", '<b class="vx">No ✗</b>', "Yes", "<b>Yes ✓</b>"], ["P7", "No", "No", "No", '<b class="vx">Yes ✗</b>', "<b>No ✓</b>"],
  ["P8", "Yes", "Yes", '<b class="vx">No ✗</b>', "Yes", "<b>Yes ✓</b>"], ["P10", "No", '<b class="vx">Yes ✗</b>', "No", "No", "<b>No ✓</b>"], ["P12", "Yes", "Yes", "Yes", "Yes", "<b>Yes ✓</b>"],
  { _cls: "hi", cells: ["Correct", "", "4 / 5", "3 / 5", "4 / 5", "5 / 5"] }])}
<p>Real models share blind spots, so the gain is smaller in practice. That's why ensembles try to make their members <b>different</b>: diversity is the magic ingredient. A committee can also <b>see more</b>: three straight lines with an “all three agree” rule carve out a triangle no single line can.</p>
<h3>2. Bagging (bootstrap aggregating)</h3>
<ol><li><b>Bootstrap:</b> make a new training set of the same size by drawing rows at random <i>with replacement</i>. Some rows appear twice, about a third are left out.</li>
<li>Train one model (usually a decision tree) on each bootstrap set.</li>
<li><b>Aggregate:</b> majority vote (classification) or average (numbers).</li></ol>
${K.fig(T(["", "Rows drawn (from rows 1–6)", "Left out"], [["Bag 1", "1, 1, 3, 4, 6, 6", "2, 5"], ["Bag 2", "2, 3, 3, 4, 5, 5", "1, 6"], ["Bag 3", "1, 2, 2, 4, 5, 6", "3"]]), "Three bootstrap samples. The left-out rows give each tree a free quiz: the <b>out-of-bag</b> error.")}
<p>Bagging helps most with <b>unstable</b> models such as deep trees, whose shape changes a lot with small changes in the data. Averaging many of them cancels that variance.</p>
<h3>3. Random forests</h3>
<p>A random forest is bagging plus one more source of randomness: at every split, each tree may only consider a random handful of the features. Without that, one strong feature (like RLQ pain) would be the first question in every tree, the trees would look alike, and averaging them would cancel little. Adding trees doesn't make a forest overfit; it just stops helping after a while.</p>
${K.ng(`Northgate's best single tree had a cross-validation error of 17%. A random forest of 100 trees: <b>11%</b>, from ensembling alone. The trade: one tree can be drawn on a whiteboard and explained to a physician; 100 trees can't.`)}
<h3>4. Stacking</h3>
<p>Train several <b>different kinds</b> of model (say a tree, a logistic regression and an SVM). Use their predictions on held-out data as new input columns, and train a final “manager” model that learns how much to trust each one. Use held-out predictions, or the manager learns from answers the experts memorized (<b>leakage</b>).</p>
<h3>5. Boosting</h3>
<p>Boosting is like a tutor who re-quizzes you on exactly the problems you got wrong.</p>
<ol><li>Give every training example the same weight and train a simple model (a <b>weak learner</b>, e.g. a one-question tree called a <b>stump</b>).</li>
<li>Raise the weight of the examples it got wrong; lower the rest.</li><li>Train the next model on the reweighted data. Repeat.</li>
<li>Final answer: a <b>weighted vote</b>, where more accurate models get more say.</li></ol>
${(() => { const wrong = [7, 8, 10]; const bar = (id, w, hl) => `<rect x="${30 + (id - 1) * 33}" y="${150 - w * 600}" width="24" height="${w * 600}" fill="${hl ? "#c8492a" : "#9db8dc"}"/>`;
  const lab = C.NG.map((p) => `<text x="${42 + (p[0] - 1) * 33}" y="166" font-size="10" text-anchor="middle" fill="#44516a">P${p[0]}</text>`).join("");
  const before = `<svg viewBox="0 0 430 175" class="ptree pfig" role="img" aria-label="weights before"><line x1="25" y1="150" x2="425" y2="150" stroke="#7a8699"/>${C.NG.map((p) => bar(p[0], 1 / 12, false)).join("")}${lab}<text x="425" y="20" font-size="12" text-anchor="end" fill="#44516a">every weight 1/12 = 0.083</text></svg>`;
  const after = `<svg viewBox="0 0 430 175" class="ptree pfig" role="img" aria-label="weights after"><line x1="25" y1="150" x2="425" y2="150" stroke="#7a8699"/>${C.NG.map((p) => bar(p[0], wrong.includes(p[0]) ? 3 / 18 : 1 / 18, wrong.includes(p[0]))).join("")}${lab}<text x="425" y="20" font-size="12" text-anchor="end" fill="#44516a">misses 0.167 · the rest 0.056</text></svg>`;
  return K.fig(before + after, "Boosting on the data card. Stump 1 asks only “Fever?” and gets P7, P8 and P10 wrong (red). AdaBoost triples their weight and shrinks the rest, so the next stump concentrates on exactly those three patients."); })()}
<p>On the restaurant data one stump gets 81%, five get 93%, and around 20 stumps are perfect on the training set, yet test accuracy keeps rising (about 98% near 137 stumps). <b>Gradient boosting</b> does the same with numbers: each new model predicts what the previous ones still missed (the residual). True value 10, model 1 predicts 7 (residual 3), model 2 predicts 2.5 of that residual → combined 9.5. XGBoost and LightGBM work this way.</p>
${T(["", "Bagging / random forest", "Boosting"], [["Models built", "in parallel, independently", "in sequence, each fixing the last"], ["Mainly reduces", "variance", "bias"], ["Risk", "less interpretable, larger", "can overfit if pushed too hard; needs tuning"]])}
${K.recap(["Independent mistakes cancel in a vote: 75% → 84% → 90% → 99%.", "Bagging: bootstrap samples, one model each, vote or average.", "Random forest: bagging + random features at each split.", "Stacking: a manager model combines different kinds of model.", "Boosting: sequential, reweight the mistakes, weighted vote."])}`,
  check: { q: "What is the key difference between bagging and boosting?", options: ["Bagging trains models side by side; boosting trains them in sequence", "Bagging uses decision trees; boosting cannot use trees", "Boosting averages numbers; bagging only takes votes", "They are two names for the same technique"] },
  mcq: [
    { q: "Three independent models are each 75% accurate. About how often is their majority vote right?", options: ["84%", "75%", "100%", "56%"] },
    { q: "Why does a random forest restrict each split to a random subset of features?", options: ["Only to make training run faster", "To make each individual tree more accurate", "To keep the trees different so their errors cancel", "Because one tree can't handle many features"] },
    { q: "A bootstrap sample of a 6-row dataset:", options: ["always contains each of the 6 rows exactly once", "has 6 rows drawn with replacement, some repeated", "contains 3 rows, half of the original data", "is set aside as the test set for the model"] },
    { q: "In boosting, what happens to an example the previous model got wrong?", options: ["It is deleted", "Its weight goes down", "Nothing; all examples keep equal weight", "Its weight goes up, so the next model focuses on it"] },
    { q: "Northgate's forest has 11% error vs 17% for one tree. Which is a fair concern about deploying the forest?", options: ["Forests always overfit", "It must be less accurate on new patients", "It is much harder to explain a prediction to a physician", "It can't output a prediction for Maria"] }
  ]
},
/* ======================================================================= */
{
  id: "s199", kind: "section", part: "p1", slides: [84, 96],
  label: "19.9", title: "Developing Machine Learning Systems",
  blurb: "The real project around the algorithm: framing the problem, data and features, honest metrics (confusion matrix, precision, recall, ROC), explanations, and monitoring.",
  learn: K.top("19.9", "Developing Machine Learning Systems", 20, ["state a well-formed prediction problem", "spot data leakage and class imbalance", "compute precision and recall from a confusion matrix and explain the threshold trade-off", "explain why a deployed model needs monitoring"]) + `
${C.dataCard(false)}
${K.big(`The algorithm is only part of the job. A useful system starts with a precise question, is built on trustworthy data and good features, is graded with metrics that match what mistakes really cost, and keeps being monitored after it ships, because the world changes.`)}
${K.fig(K.flow([["1. Frame the problem"], ["2. Data"], ["3. Features"], ["4. Model", "", "hl"], ["5. Evaluate"], ["6. Deploy & monitor", "", "ok"]]), "The workflow is a loop: monitoring feeds back into new data and retraining.")}
<h3>1. Frame the problem precisely</h3>
<p>Bad: “help patients understand their risk.” Better: “from vitals and labs at check-in, predict the probability that a patient needs urgent surgical evaluation for appendicitis.” Now you know the <b>target</b>, the <b>unit</b> (one visit), the <b>time</b> (check-in), the <b>user</b> (the triage nurse) and the <b>action</b> (fast-track to surgery).</p>
<h3>2. Data: healthy skepticism</h3>
<ul><li>Know where every column comes from and what it means (<b>data provenance</b>).</li>
<li>Check for missing values, duplicates and outliers.</li>
<li>Watch for <b>leakage</b>: a column that secretly contains the answer. “Surgery scheduled” predicts appendicitis perfectly, because it is recorded <i>after</i> the diagnosis. At check-in it doesn't exist.</li></ul>
<h3>3. Features</h3>
<p>Raw data often needs turning into better signals: <b>bucketing</b> (wait 23 min → “10–30”), <b>one-hot encoding</b> (weather = rainy → sunny 0, cloudy 0, rainy 1), and <b>derived features</b> from common sense (“hours since symptoms began”, “is it a weekend?”). Good features often matter more than a fancier algorithm.</p>
<p><b>One-hot encoding, shown.</b> Suppose the hospital also records how each patient arrived. A model can't multiply “ambulance” by a weight, so the one column becomes three yes/no columns:</p>
<div class="fig-row"><div>${T(["Patient", "Arrived by"], [["P1", "ambulance"], ["P2", "walk-in"], ["P3", "referral"], ["P4", "walk-in"]])}</div>
<div>${T(["Patient", "walk-in", "ambulance", "referral"], [["P1", "0", "1", "0"], ["P2", "1", "0", "0"], ["P3", "0", "0", "1"], ["P4", "1", "0", "0"]])}</div></div>
<p>And the data card's “hours since symptoms” column is itself a <b>derived feature</b>, computed from two timestamps. In 19.3 it was the second question in the tree.</p>
<h3>4. Honest evaluation</h3>
${K.fig(`<svg viewBox="0 0 440 70" class="ptree pfig" role="img" aria-label="lopsided classes" style="max-width:640px"><rect x="10" y="15" width="419.96" height="34" fill="#9db8dc"/><rect x="429.96" y="15" width="1" height="34" fill="#c8492a"/><text x="20" y="37" font-size="13" fill="#17284a">10,000,000 ordinary transactions</text><text x="432" y="64" font-size="11" text-anchor="end" fill="#c8492a">1,000 frauds: 0.01%, a sliver at the end →</text></svg>`, "Drawn to scale, the fraud cases are almost invisible, and so a model that ignores them still looks 99.99% accurate.")}
<p><b>Accuracy can lie.</b> With 10,000,000 ordinary transactions and 1,000 frauds, a model that always says “ordinary” is 99.99% accurate and catches no fraud. The <b>confusion matrix</b> shows which mistakes a model makes:</p>
${T(["100 patients", "Predicted appendicitis", "Predicted not"], [["<b>Actually appendicitis (20)</b>", "TP = 16 (caught)", "FN = 4 (missed)"], ["<b>Actually not (80)</b>", "FP = 8 (false alarm)", "TN = 72 (cleared)"]])}
<p>Where do the four counts come from? Take the logistic model from 19.6 and the 12 patients on the data card. Each patient gets a probability; a threshold decides who is flagged; comparing with the label sorts every patient into one cell:</p>
${C.ngTable({ extra: [{ h: "σ(z)", f: (p) => C.ngProb(p).toFixed(2) }, { h: "Flag at 0.5", f: (p) => { const f = C.ngProb(p) >= 0.5; return f ? (p[6] ? "TP" : "FP") : p[6] ? '<b class="vx">FN</b>' : "TN"; } }, { h: "Flag at 0.3", f: (p) => { const f = C.ngProb(p) >= 0.3; return f ? (p[6] ? "TP" : '<b class="vx">FP</b>') : p[6] ? "FN" : "TN"; } }] })}
<div class="fig-row"><div>${T(["Threshold 0.5", "Flagged", "Not flagged"], [["Had it (5)", "TP = 3", "FN = 2 (P3, P8)"], ["Didn't (7)", "FP = 0", "TN = 7"]])}<p class="legend">Precision 3/3 = 1.00 · recall 3/5 = 0.60</p></div>
<div>${T(["Threshold 0.3", "Flagged", "Not flagged"], [["Had it (5)", "TP = 5", "FN = 0"], ["Didn't (7)", "FP = 1 (P10)", "TN = 6"]])}<p class="legend">Precision 5/6 = 0.83 · recall 5/5 = 1.00</p></div></div>
<p>The same counting on 100 patients gives the matrix above:</p>
<ul><li><b>Precision</b> = TP ÷ (TP + FP) = 16 ÷ 24 ≈ <b>0.67</b>: of the patients we flagged, how many really had it?</li>
<li><b>Recall</b> (sensitivity) = TP ÷ (TP + FN) = 16 ÷ 20 = <b>0.80</b>: of the patients who had it, how many did we catch?</li>
<li>Accuracy = (16 + 72) ÷ 100 = 0.88.</li></ul>
<p>Moving the threshold trades one for the other:</p>
${T(["Threshold", "TP", "FP", "FN", "TN", "Precision", "Recall", "Accuracy"], [["0.3", 19, 20, 1, 60, "0.49", "<b>0.95</b>", "0.79"], ["0.5", 16, 8, 4, 72, "0.67", "0.80", "0.88"], ["0.7", 12, 3, 8, 77, "<b>0.80</b>", "0.60", "<b>0.89</b>"]])}
${K.ng(`The 0.7 threshold has the best accuracy but misses 8 of 20 appendicitis patients. For Northgate, where a miss is dangerous, 0.3 (recall 0.95) may be the right choice despite more false alarms. The “best” model depends on what each mistake costs.`)}
<p>The <b>ROC curve</b> plots the true-positive rate (recall) against the false-positive rate (FP ÷ (FP + TN)) for every threshold. The area under it, <b>AUC</b>, sums it up: 1.0 is perfect, 0.5 is a coin flip.</p>
${K.fig(C.scatter({ w: 330, h: 290, xr: [0, 1], yr: [0, 1], xt: [0, 0.5, 1], yt: [0.5, 1], xlab: "false-positive rate", ylab: "true-positive rate (recall)", aria: "ROC curve",
  under: (X, Y) => `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" stroke="#9aa3af" stroke-dasharray="5 4"/><polyline fill="none" stroke="#2e8b57" stroke-width="3" points="${[[0, 0], [0, 0.2], [0, 0.4], [0, 0.6], [1 / 7, 0.6], [1 / 7, 0.8], [1 / 7, 1], [1, 1]].map(([a, b]) => `${X(a)},${Y(b)}`).join(" ")}"/>`,
  pts: [{ x: 0, y: 0.6, c: C.AMBER, t: "threshold 0.5" }, { x: 1 / 7, y: 1, c: C.AMBER, t: "threshold 0.3" }] }),
  "The data card's ROC curve: one step per patient as the threshold slides down. AUC = 33/35 ≈ 0.94. The dashed diagonal is a coin flip (AUC 0.5).")}
<h3>5. Explaining, deploying, monitoring</h3>
<p>An <b>interpretable</b> model can be read directly (a small tree, a linear model). An <b>explainable</b> one is a black box plus a separate method that explains each decision. Some laws, like the EU's GDPR, can require explanations. After deployment, the world drifts (<b>nonstationarity</b>): demographics shift, protocols change, charting changes. Monitor recall, calibration and the case mix, and retrain when performance slides.</p>
${K.recap(["Frame the problem: target, unit, time, user, action.", "Watch for leakage and lopsided classes.", "Precision = TP/(TP+FP); recall = TP/(TP+FN). The threshold trades them.", "Pick the metric that matches the cost of mistakes.", "Deployment starts a new job: monitoring for drift."])}`,
  check: { q: "A model flags 30 patients; 24 truly have the condition. 40 patients have it in total. What is its recall?", options: ["0.80", "0.75", "0.60", "0.30"] },
  mcq: [
    { q: "A fraud model always predicts “ordinary” and is 99.99% accurate. What is its recall for fraud?", options: ["99.99%", "50%", "It can't be computed", "0"] },
    { q: "TP = 30, FP = 10, FN = 20. What is the precision?", options: ["0.60", "0.75", "0.33", "0.50"] },
    { q: "Lowering the decision threshold usually does what?", options: ["Raises precision and lowers recall", "Changes nothing", "Raises recall and lowers precision", "Lowers both"] },
    { q: "A model includes the column “discharge diagnosis code” to predict appendicitis at check-in. What's wrong?", options: ["Leakage: the column is only known after the answer", "Class imbalance: appendicitis is rare among patients", "The column needs one-hot encoding before use", "Nothing: more columns always help a model"] },
    { q: "Six months after deployment, the screening model's recall slowly drops. Most likely reason and response?", options: ["The model forgot its weights; reinstall it", "Precision rose, which always lowers recall", "The threshold slowly changed by itself", "The patient population drifted; retrain it"] }
  ]
},
/* ======================================================================= */
{
  id: "wrap", kind: "section", part: "p1", slides: [97, 100], review: true,
  label: "Wrap-up", title: "Chapter 19 in One Story",
  blurb: "The whole chapter as one story, the habits worth keeping, and the exit ticket.",
  learn: K.top("Wrap-up", "Chapter 19 in One Story", 8, ["connect each section to the next", "name the good-practice habits", "answer the exit-ticket questions"]) + `
${C.dataCard(false)}
${K.big(`Supervised learning guesses a rule from labelled examples and checks it on new ones. Each model family is a different hypothesis space; cross-validation, loss functions, regularization and PAC theory keep the choice honest; and a real system lives or dies on its data, its metrics and its monitoring.`)}
${K.fig(K.flow([["Examples", "19.1–19.2"], ["Models", "trees · lines · neighbours · ensembles", "hl"], ["Honest choice", "CV · loss · λ · PAC"], ["Real system", "data · metrics · monitoring", "ok"]]), "Chapter 19 in four boxes.")}
${T(["Section", "Key idea", "One number to remember"], [["19.1–19.2", "bias vs variance", "train 99%, test 60% → overfitting"], ["19.3", "entropy and information gain", "H(6 / 4) = 0.971 bits"], ["19.4", "cross-validation, loss, regularization", "Cost = Loss + λ × Complexity"], ["19.5", "PAC learning", "Northgate needs about 100 records"], ["19.6", "gradient descent, logistic regression", "σ(0) = 0.5"], ["19.7", "k-NN and scaling, SVM margin", "scaled vs unscaled flipped Maria's vote"], ["19.8", "committees", "3 doctors at 75% → 84%"], ["19.9", "precision and recall", "16/24 = 0.67 and 16/20 = 0.80"]])}
<h3>Good habits</h3>
<ul><li><b>Do</b> define the problem precisely, document the data, use domain knowledge for features, evaluate with the right metric, and monitor after deployment.</li>
<li><b>Don't</b> treat the algorithm as the whole project, trust accuracy on lopsided data, ignore leakage, or assume a good validation score lasts forever.</li></ul>
<h3>Exit ticket</h3>
<ol><li>Use the stubborn-friend and unpredictable-friend analogies to explain bias and variance, and connect them to Ockham's razor.</li>
<li>In your own words, how does information gain decide which question a tree asks first? Use the restaurant or Northgate.</li>
<li>Northgate's forest cut error from 17% to 11% but is harder to explain. How would you weigh accuracy against interpretability?</li></ol>
${K.recap(["Learn from labelled examples; judge on new ones.", "Pick models honestly: CV, loss, regularization.", "Match the metric to the cost of mistakes.", "Keep watching after deployment."])}`,
  check: { q: "Which statement best sums up Chapter 19?", options: ["The most complex model available is always the best", "Learn from examples, choose honestly, keep checking it", "Accuracy is the only metric that really matters", "Once trained, a model never needs attention again"] },
  mcq: [
    { q: "A colleague's model is 98% accurate on a dataset where 98% of cases are negative. What should you ask first?", options: ["Which algorithm and library did you use?", "How many trees or layers does it contain?", "What are its precision and recall on positives?", "Can we push its accuracy up to 99%?"] },
    { q: "Which pair is correctly matched?", options: ["Entropy → gradient descent", "PAC → choosing k in k-NN", "Regularization → the confusion matrix", "Information gain → picking a tree's question"] }
  ]
}
);
window.LAB_MODULES.sort((a, b) => a.slides[0] - b.slides[0]);
})();
