/*
 * Test helper: makes four synthetic, seeded sessions for one imagined person, in the
 * same shape the app saves, so the results page can be checked without playing all
 * four sessions. Not used by the app itself.
 *
 *   node tools/make-test-sessions.js [profile] > sessions.json
 *
 * Profiles: "spatial-pse" (strong shapes and systems, drawn to Physical Science) and
 * "flat" (every area and interest about the same; should come out Balanced).
 */
global.window = global;
const path = require('path');
['util', 'content', 'content-s2', 'content-s3', 'spatial', 'content-s4', 'scoring']
  .forEach(function (f) { require(path.join(__dirname, '..', 'js', f + '.js')); });
const SD = global.SD;

const PROFILES = {
  'spatial-pse': {
    code: 'DEMO-1',
    correct: { chaining: 0.6, memory: 0.65, spatial: 0.95, judgment: 0.35, systems: 0.9 },
    effort: { chaining: 6, memory: 5, spatial: 3, judgment: 7, systems: 3 },
    lensWeight: { PSE: 4, LSH: 1.2, EQ: 1.5, EO: 1, SLP: 0.6, CND: 0.3 }
  },
  flat: {
    code: 'DEMO-2',
    correct: { chaining: 0.6, memory: 0.6, spatial: 0.6, judgment: 0.6, systems: 0.6 },
    effort: { chaining: 5, memory: 5, spatial: 5, judgment: 5, systems: 5 },
    lensWeight: { PSE: 1, LSH: 1, EQ: 1, EO: 1, SLP: 1, CND: 1 }
  }
};

const prof = PROFILES[process.argv[2] || 'spatial-pse'];
let seed = 20261216;
function rand() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const day = 86400000;
const start = Date.UTC(2026, 10, 1, 4, 30);

function answer(item, p, options) {
  const right = rand() < p;
  const n = options || (item.options ? item.options.length : 4);
  const choice = right ? item.answer : [0, 1, 2, 3].filter(function (k) { return k !== item.answer && k < n; })[Math.floor(rand() * (n - 1))];
  return { itemId: item.id, kind: item.kind, level: 1, choice: choice, correct: choice === item.answer, rtMs: 5000 + Math.round(rand() * 20000) };
}
function effort(id, area) {
  const base = area ? prof.effort[area] : 5;
  const v = Math.max(1, Math.min(9, Math.round(base + (rand() - 0.5) * 2)));
  return { type: 'effort', id: id, data: { rating: v } };
}
function pickLenses(scenarioIds) {
  return scenarioIds.map(function (id) {
    let pool = SD.SCENARIO_BY_ID[id].dossiers.map(function (d) { return d.lens; });
    const picks = [];
    for (let k = 0; k < 3; k++) {
      const total = pool.reduce(function (s, l) { return s + prof.lensWeight[l]; }, 0);
      let r = rand() * total, chosen = pool[0];
      for (const l of pool) { r -= prof.lensWeight[l]; if (r <= 0) { chosen = l; break; } }
      picks.push({ lens: chosen, position: k, tMs: 4000 * (k + 1) });
      pool = pool.filter(function (l) { return l !== chosen; });
    }
    return { scenarioId: id, picks: picks, completed: true };
  });
}
function recall(id, system, set) {
  return { type: 'recall', id: id, data: { system: system, probeSet: set, responses: SD.MEMORY[system][set].map(function (p) { return answer(p, prof.correct.memory); }) } };
}
function judgment(form) {
  return { type: 'judgment', id: 'judgment-' + form, data: { form: form, responses: SD.JUDGMENT[form].map(function (it) {
    if (it.kind === 'dilemma') return { itemId: it.id, kind: 'dilemma', choice: 1, correct: null, rtMs: 9000 };
    if (it.kind === 'info') {
      const tests = 2 + Math.floor(rand() * 6);
      const ok = rand() < prof.correct.judgment + 0.2;
      return { itemId: it.id, kind: 'info', choice: ok ? it.truth : 1 - it.truth, correct: ok, tests: tests, rtMs: 20000 };
    }
    return answer(it, prof.correct.judgment);
  }) } };
}
function machine(def, wrapper, lens) {
  const total = def.inputs * 2 + 2;
  const correct = Math.min(total, Math.round(total * (0.5 + prof.correct.systems / 2) + (rand() - 0.5)));
  return { systemId: def.id, kind: 'system', lens: lens, wrapper: wrapper, bonus: false,
    model: { correct: correct, total: total }, control: { success: rand() < prof.correct.systems - 0.1 } };
}
function session(plan, dayOffset, blocks, extra) {
  return Object.assign({ schema: 'sd-proto-1', id: 'demo-' + prof.code + '-' + plan, participantCode: prof.code, plan: plan, status: 'complete',
    startedAt: new Date(start + dayOffset * day).toISOString(), demo: false, blocks: blocks }, extra || {});
}

const fcBlock = { type: 'forcedChoice', id: 'forced-choice', data: { responses: SD.FORCED_CHOICE.map(function (t) {
  const sorted = t.statements.slice().sort(function (a, b) { return prof.lensWeight[b.lens] - prof.lensWeight[a.lens] + (rand() - 0.5) * 0.5; });
  return { tripletId: t.id, most: sorted[0].id, mostLens: sorted[0].lens, least: sorted[2].id, leastLens: sorted[2].lens };
}) } };

const lensOrder = Object.keys(prof.lensWeight).sort(function (a, b) { return prof.lensWeight[b] - prof.lensWeight[a]; });
const wrappers = { high: lensOrder[0], low: lensOrder[lensOrder.length - 1], pattern: 'A', source: 'earlier-sessions-this-device' };
const wr = function (i) { return i % 2 === 0 ? ['high', wrappers.high] : ['low', wrappers.low]; };

const sessions = [
  session('S1', 0, [
    { type: 'interest', id: 'interest-1', data: { scenarios: pickLenses(['water', 'fish', 'heat', 'market']) } },
    { type: 'chaining', id: 'chaining-A', data: { form: 'A', responses: SD.CHAINING.A.map(function (it) { return answer(it, prof.correct.chaining); }) } },
    effort('effort-chaining', 'chaining'),
    { type: 'spatial', id: 'spatial-A', data: { form: 'A', responses: SD.SPATIAL.A.map(function (it) { return answer(it, prof.correct.spatial); }) } },
    effort('effort-spatial', 'spatial'),
    recall('recall-M1', 'M1', 'probes'), recall('recall-M2', 'M2', 'probes'),
    effort('effort-memory', 'memory')
  ]),
  session('S2', 7, [
    recall('week-recall-M1', 'M1', 'weekProbes'), recall('week-recall-M2', 'M2', 'weekProbes'),
    effort('effort-week-recall', 'memory'),
    { type: 'interest', id: 'interest-2', data: { scenarios: pickLenses(['forest', 'traffic', 'festival', 'ewaste']) } },
    fcBlock,
    judgment('A'), effort('effort-judgment', 'judgment'),
    recall('recall-M3', 'M3', 'probes'), effort('effort-memory', 'memory')
  ]),
  session('S3', 14, [
    recall('week-recall-M3', 'M3', 'weekProbes'), effort('effort-week-recall', 'memory'),
    { type: 'wrappedChaining', id: 'chaining-B', data: { wrappers: wrappers, responses: [].concat.apply([], SD.CHAINING_B.main.map(function (tid, i) {
      const w = wr(i);
      const r = Object.assign(answer({ id: 'CB-' + tid + '-' + w[1], answer: 0 }, prof.correct.chaining), { kind: 'chainingB', wrapper: w[0], lens: w[1], bonus: false });
      const out = [r];
      if (SD.CHAINING_B.bonus[i]) out.push({ itemId: 'offer-CB-' + SD.CHAINING_B.bonus[i] + '-' + w[1], kind: 'offer', wrapper: w[0], lens: w[1], accepted: w[0] === 'high' });
      return out;
    })) } },
    effort('effort-chaining', 'chaining'),
    { type: 'systems', id: 'systems-A', data: { wrappers: wrappers, systems: SD.SYSTEMS.main.map(function (def, i) { const w = wr(i); return machine(def, w[0], w[1]); })
      .concat([{ systemId: 'offer-SYS1-deeper', kind: 'offer', wrapper: 'high', accepted: true }, { systemId: 'offer-SYS2-deeper', kind: 'offer', wrapper: 'low', accepted: false }]) } },
    effort('effort-systems', 'systems'),
    { type: 'dynamic', id: 'dynamic-A', data: { wrappers: wrappers, responses: SD.DYNAMIC.map(function (it, i) {
      const first = rand() < 0.6;
      return { itemId: it.id, kind: 'dynamic', wrapper: wr(i)[0], lens: wr(i)[1], correct: first, solved: first || rand() < 0.6,
        retries: first ? 0 : 1, skipped: false, hintsShown: first ? 0 : 1 };
    }) } },
    { type: 'spatial', id: 'spatial-B', data: { form: 'B', responses: SD.SPATIAL.B.map(function (it) { return answer(it, prof.correct.spatial); }) } },
    effort('effort-spatial', 'spatial'),
    { type: 'openSandbox', id: 'open-sandbox', data: { mode: 'open', wrappers: wrappers, segments: [
      { activity: 'menu', startMs: 0, endMs: 5000 }, { activity: 'puzzles', wrapper: 'high', lens: wrappers.high, startMs: 5000, endMs: 200000 },
      { activity: 'puzzles', wrapper: 'low', lens: wrappers.low, startMs: 200000, endMs: 230000 }, { activity: 'rest', startMs: 230000, endMs: 300000 }] } }
  ], { wrappers: wrappers }),
  session('S4', 31, [
    { type: 'interest', id: 'interest-3', data: { scenarios: pickLenses(['springs', 'fieldheat', 'schoolroute', 'oldclothes']) } },
    judgment('B'), effort('effort-judgment', 'judgment'),
    { type: 'systems', id: 'systems-B', data: { form: 'B', systems: SD.SYSTEMS_B.map(function (def) { return machine(def, null, null); }) } },
    { type: 'items', id: 'loops-B', data: { set: 'LOOPS', responses: SD.ITEM_SETS.LOOPS.map(function (it) { return answer(it, prof.correct.systems); }) } },
    effort('effort-systems', 'systems')
  ])
];

process.stdout.write(JSON.stringify(sessions));
