const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const root = join(__dirname, "..");
const ctx = { document: { addEventListener() {} }, console };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(readFileSync(join(root, "app.js"), "utf8"), ctx);
const E = ctx.DMEducationEngine;
const { SOURCES, CASES, QUIZ, MAP } = require("../teach-content.js");

function run(item, scenario) {
  const state = { ...item.base, ...scenario.patch };
  state.ratios = E.suggestRatios(state).ratios;
  const result = E.calculate(state);
  const meal = result.meals.find((entry) => entry.key === scenario.meal);
  const food = E.scenarios.find((entry) => entry.name === scenario.food);
  return { result, meal, food, qty: E.quantityForScenario(food, meal) };
}
const caseById = (id) => CASES.find((item) => item.id === id);
const calc = (state) => {
  const s = { ...state };
  s.ratios = E.suggestRatios(s).ratios;
  return E.calculate(s);
};

test("six cases and every scenario matches the engine", () => {
  assert.equal(CASES.length, 6);
  for (const item of CASES) {
    assert.ok(item.scenarios.length >= 2, item.id);
    for (const scenario of item.scenarios) {
      const { result, food, qty } = run(item, scenario);
      assert.ok(food, `${item.id} food ${scenario.food}`);
      const label = `${item.id} ${scenario.label}`;
      assert.equal(result.totalKcal, scenario.expect.kcal, `${label} kcal`);
      assert.equal(result.dailyCarb, scenario.expect.carb, `${label} carb`);
      assert.equal(result.dailyProtein, scenario.expect.protein, `${label} protein`);
      assert.equal(qty, scenario.expect.qty, `${label} qty`);
    }
    for (const key of item.src) assert.ok(SOURCES[key], `${item.id} source ${key}`);
  }
});

test("numbers quoted in the case text hold", () => {
  const newly = caseById("newly");
  assert.equal(run(newly, newly.scenarios[0]).result.ibw, 64.4);
  assert.equal(Math.round(run(newly, newly.scenarios[0]).result.bmi * 10) / 10, 29.1);
  assert.equal(run(newly, newly.scenarios[1]).result.totalKcal - run(newly, newly.scenarios[0]).result.totalKcal, 350);

  const market = caseById("nightmarket");
  const oyster = run(market, market.scenarios[0]);
  assert.equal(oyster.meal.kcal, 473);
  assert.equal(oyster.meal.grains, 2.5);
  assert.equal(oyster.meal.fat, 1.5);
  assert.equal(E.scenarioExchangeKcal(oyster.food), 525);
  assert.deepEqual([...oyster.result.ratios], [30, 35, 35]);
  const pan = run(market, market.scenarios[2]);
  assert.equal(pan.food.kcal, 750);
  assert.equal(E.scenarioExchangeKcal(pan.food), 515);
  assert.equal(E.kcalMismatch(pan.food), true);

  const dkd = caseById("dkd");
  const auto = run(dkd, dkd.scenarios[0]).result;
  const manual = run(dkd, dkd.scenarios[1]).result;
  assert.equal(Math.round(auto.totalKcal / auto.ibw), 21);
  assert.equal(Math.round(manual.totalKcal / manual.ibw), 25);
  assert.equal(auto.renal.label, "G3b");

  const dialysis = caseById("dialysis");
  const on = run(dialysis, dialysis.scenarios[0]);
  const off = run(dialysis, dialysis.scenarios[1]);
  assert.equal(on.result.dailyProtein - off.result.dailyProtein, 15);
  assert.equal(on.meal.protein, 1.5);
  assert.equal(off.meal.protein, 1);
  assert.equal(off.result.renal.label, "G5");

  const frail = caseById("frail");
  const frailAuto = run(frail, frail.scenarios[0]).result;
  const frailManual = run(frail, frail.scenarios[1]).result;
  assert.equal(Math.round((frailAuto.totalKcal / frailAuto.ibw) * 10) / 10, 20.5);
  assert.equal(frailManual.totalKcal / frailManual.ibw, 25);
  assert.equal(frailAuto.bodyKey, "overweight");
  // 年齡不影響計算
  assert.equal(calc({ ...frail.base, age: 30 }).totalKcal, frailAuto.totalKcal);

  const hypo = caseById("hypo");
  const good = run(hypo, hypo.scenarios[0]).result;
  assert.equal(good.bodyKey, "underweight");
  assert.equal(good.dailyCarb - run(hypo, hypo.scenarios[1]).result.dailyCarb, 23);
});

test("twenty questions, ten per level, answers A-D balanced", () => {
  assert.equal(QUIZ.length, 20);
  assert.equal(QUIZ.filter((q) => q.level === "基礎").length, 10);
  assert.equal(QUIZ.filter((q) => q.level === "高階").length, 10);
  const counts = [0, 0, 0, 0];
  for (const q of QUIZ) {
    assert.equal(q.options.length, 4, q.stem);
    assert.equal(new Set(q.options).size, 4, q.stem);
    counts[q.answer] += 1;
    for (const key of q.src) assert.ok(SOURCES[key], `${q.stem} source ${key}`);
  }
  assert.deepEqual(counts, [5, 5, 5, 5]);
});

test("calculation questions agree with the engine", () => {
  const answer = (i) => QUIZ[i].options[QUIZ[i].answer];
  assert.equal(answer(0), `${E.calculateIbw("male", 172)} kg`);
  assert.equal(answer(1), "過重");
  assert.equal(E.bodyKeyFromBmi(24.8), "overweight");
  assert.equal(E.EX.grain.carb, 15);
  assert.equal(E.EX.grain.protein, 2);
  assert.equal(E.EX.grain.kcal, 70);
  assert.equal(answer(3), `${E.EX.meat.kcal} kcal`);
  const poor = E.glucoseOptions.find((g) => g.key === "poor");
  assert.equal(answer(8), `${(1350 * poor.carbRatio) / 4} g`);

  const dkd = caseById("dkd");
  assert.equal(answer(10), `${calc(dkd.base).dailyProtein} g`);
  assert.equal(Math.round(61.6 * 0.8), 49);
  assert.equal(Math.round(70 * 0.8), 56);
  assert.equal(calc({ ...dkd.base, bodyAdjust: "normal" }).totalKcal, 1550);

  const market = caseById("nightmarket");
  const oyster = run(market, market.scenarios[0]);
  assert.equal(oyster.meal.protein, 2.5);
  assert.equal(Math.round((oyster.meal.protein / oyster.food.protein) * 10) / 10, 1.9);
  assert.equal(oyster.meal.grains / oyster.food.grains, 1.25);

  // 第 18 題：仍算出 800 kcal，但會提醒
  const bed = calc({ sex: "female", age: 70, height: 150, weight: 70, activityKey: "bed", bodyAdjust: "auto", a1c: 8, egfr: 70, glucoseKey: "fair", renalTreatment: "none" });
  assert.equal(bed.totalKcal, 800);
  assert.equal(Math.round(bed.totalKcal / bed.ibw), 17);
});

test("kcal alerts follow the stated thresholds", () => {
  const alerts = (state) => [...E.kcalAlerts(calc(state))].map((a) => a.level);
  const bed = { sex: "female", age: 70, height: 150, weight: 70, activityKey: "bed", bodyAdjust: "auto", a1c: 8, egfr: 70, glucoseKey: "fair", renalTreatment: "none" };
  assert.deepEqual(alerts(bed), ["danger"]);
  const base = (item, patch = {}) => ({ ...caseById(item).base, ...patch });
  assert.deepEqual(alerts(base("newly")), ["warn"]);
  assert.deepEqual(alerts(base("newly", { activityKey: "usual" })), []);
  assert.deepEqual(alerts(base("nightmarket")), []);
  assert.deepEqual(alerts(base("dkd")), ["warn", "warn"]);
  assert.deepEqual(alerts(base("dkd", { bodyAdjust: "normal" })), []);
  assert.deepEqual(alerts(base("dialysis")), []);
  assert.deepEqual(alerts(base("frail")), ["warn"]);
  assert.deepEqual(alerts(base("frail", { bodyAdjust: "normal" })), ["warn"]);
  assert.deepEqual(alerts(base("hypo")), []);
  // 女性 1200 kcal 不提醒，1000 kcal 算極低熱量
  const fixed = (totalKcal, sex) => [...E.kcalAlerts({ totalKcal, ibw: 50, sex, renal: { level: 1 } })].map((a) => a.level);
  assert.deepEqual(fixed(1200, "female"), []);
  assert.deepEqual(fixed(1150, "female"), ["warn"]);
  assert.deepEqual(fixed(1000, "female"), ["danger"]);
  assert.deepEqual(fixed(1500, "male"), []);
  assert.deepEqual(fixed(NaN, "male"), []);
});

test("mind map constants agree with the engine", () => {
  assert.equal(MAP.branches.length, 6);
  const text = MAP.branches.flatMap((b) => b.leaves).join("|");
  for (const option of E.activityOptions) assert.ok(text.includes(String(option.factor)), option.label);
  for (const option of E.glucoseOptions) assert.ok(text.includes(`${option.carbRatio * 100}%`), option.label);
  assert.equal(E.bodyAdjustments.underweight.kcal, 200);
  assert.equal(E.bodyAdjustments.overweight.kcal, -250);
  assert.ok(text.includes("+200") && text.includes("−250"));
});

test("page wires up the tabs and loads scripts in order", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  for (const id of ["tab-tool", "tab-cases", "tab-quiz", "tab-map", "view-tool", "view-cases", "view-quiz", "view-map", "case-list", "quiz-list", "quiz-filter", "quiz-score", "quiz-reset", "map-body", "demo-banner", "demo-banner-text", "demo-clear", "toolActions", "kcalAlerts"]) {
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  }
  const order = ["app.js", "teach-content.js", "teach.js"].map((name) => html.indexOf(`src="${name}`));
  assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2]);
});
