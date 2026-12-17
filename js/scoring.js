/*
 * Scoring for the results page: an INDICATION for one person, not a validated test.
 * Personal, non-commercial project. No guarantee of correctness.
 *
 * Follows the spec's reporting rules (Spec §3A, §7B) as far as a prototype can,
 * with no population norms:
 *  - Everything is within-person: each thinking area is compared with this person's
 *    own average, and each interest lens with their own other lenses. Nobody is
 *    compared with anyone else.
 *  - A relative strength or strain is shown only when the gap is larger than chance
 *    variation would explain: |deviation| > 2.33 × its standard error (the spec's 90%
 *    family-wise rule). Otherwise the area is "about your average", and when no area
 *    separates the profile is called Balanced.
 *  - No overall score, in any form. Spatial is framed as trainable and can never on its
 *    own put a pathway into the "low signal" zone.
 *  - Not used: the open-problem revisit, creativity and the self-report check.
 * Limitation: the five areas use different tasks, which may differ in difficulty.
 * Without norms this cannot be corrected, so cross-area comparisons are approximate.
 */
window.SD = window.SD || {};

(function () {
  'use strict';
  const SD = window.SD;

  const AREAS = [
    { id: 'chaining', name: 'Logic', long: 'Step-by-step logic (deductive chaining)',
      subjects: 'Mathematics, Physics, Computer Science, Law' },
    { id: 'memory', name: 'Memory', long: 'Learning and remembering new systems',
      subjects: 'Chemistry, Biology, History, Law, Accountancy' },
    { id: 'spatial', name: 'Shapes', long: 'Spatial and visual reasoning',
      subjects: 'Physics, Chemistry, Geography, Architecture, Design' },
    { id: 'judgment', name: 'Judgment', long: 'Judgment when there is no single right answer',
      subjects: 'Political Science, History, Literature, Economics, Psychology' },
    { id: 'systems', name: 'Systems', long: 'Cause and effect in systems',
      subjects: 'Economics, Biology, Engineering, Geography, Sociology' }
  ];

  const EFFORT_BLOCKS = {
    'effort-chaining': 'chaining',
    'effort-memory': 'memory',
    'effort-week-recall': 'memory',
    'effort-spatial': 'spatial',
    'effort-judgment': 'judgment',
    'effort-systems': 'systems'
  };

  /*
   * Four broad study directions, the same in every school system; the results page shows
   * each system's own names for them (India's Class 11 streams, A-levels, IB, US courses).
   * Pull comes from the lenses; Ease from the thinking areas, weighted by how many of the
   * direction's subjects each area's discipline list names (Spec §3 table).
   */
  const PATHWAYS = [
    { id: 'physical', name: 'Physical sciences, engineering and maths', note: 'such as physics, chemistry, maths, engineering, computer science',
      lenses: ['PSE'], weights: { chaining: 3, spatial: 2, memory: 1, systems: 1 } },
    { id: 'life', name: 'Life sciences and health', note: 'such as biology, chemistry, medicine, nursing, environmental science',
      lenses: ['LSH'], weights: { memory: 2, spatial: 2, systems: 1, chaining: 1 } },
    { id: 'business', name: 'Business, economics and finance', note: 'such as economics, business studies, accounting',
      lenses: ['EQ', 'EO'], weights: { memory: 1, judgment: 1, systems: 1, chaining: 1 } },
    { id: 'humanities', name: 'Humanities, social sciences and arts', note: 'such as history, politics, geography, psychology, literature, design',
      lenses: ['SLP', 'CND'], weights: { judgment: 4, systems: 2, memory: 1, spatial: 1 } }
  ];

  const Z = 2.33;              /* 90% family-wise across 5 comparisons (Spec §3A rule 2) */
  const MIN_ITEMS = 8;         /* fewer answered items than this: not enough to say anything */
  const EFFORT_GAP = 1.5;      /* points on the 9-point scale; ratings carry no error estimate */

  const lower = function (s) { return String(s).toLowerCase(); };

  /* Latest session per plan for this code (a complete one if there is one). */
  function pickSessions(all, code) {
    const mine = all.filter(function (s) { return lower(s.participantCode) === lower(code); });
    const byPlan = {};
    mine.forEach(function (s) {
      const plan = s.plan === 'S1_PROTO' ? 'S1' : s.plan;
      const cur = byPlan[plan];
      const better = !cur ||
        (s.status === 'complete' && cur.status !== 'complete') ||
        ((s.status === 'complete') === (cur.status === 'complete') && Date.parse(s.startedAt) > Date.parse(cur.startedAt));
      if (better) byPlan[plan] = s;
    });
    return byPlan;
  }

  function optionCount(list, id) {
    const item = (list || []).find(function (x) { return x.id === id; });
    return item && item.options ? item.options.length : 4;
  }

  /* Answered, keyed items per area, each with its chance of being right by guessing. */
  function collectItems(sessions) {
    const items = { chaining: [], memory: [], spatial: [], judgment: [], systems: [] };
    const add = function (area, correct, chance) { items[area].push({ correct: !!correct, chance: chance }); };
    sessions.forEach(function (s) {
      s.blocks.forEach(function (b) {
        const d = b.data || {};
        const answered = (d.responses || []).filter(function (r) { return !r.timedOut && r.choice !== undefined; });
        if (b.type === 'chaining') {
          answered.forEach(function (r) { add('chaining', r.correct, 1 / optionCount(SD.CHAINING && SD.CHAINING[d.form], r.itemId)); });
        } else if (b.type === 'wrappedChaining') {
          answered.filter(function (r) { return r.kind === 'chainingB' && !r.bonus; })
            .forEach(function (r) { add('chaining', r.correct, 0.25); });
        } else if (b.type === 'recall') {
          const sys = SD.MEMORY && SD.MEMORY[d.system];
          answered.forEach(function (r) { add('memory', r.correct, 1 / optionCount(sys && sys[d.probeSet || 'probes'], r.itemId)); });
        } else if (b.type === 'spatial') {
          answered.forEach(function (r) { add('spatial', r.correct, 0.25); });
        } else if (b.type === 'judgment') {
          answered.forEach(function (r) {
            if (r.kind === 'subtext') add('judgment', r.correct, 0.25);
            if (r.kind === 'info') add('judgment', r.correct, 0.5);
          });
        } else if (b.type === 'systems') {
          (d.systems || []).forEach(function (m) {
            if (m.kind !== 'system' || m.bonus || !m.model) return;
            for (let k = 0; k < m.model.total; k++) add('systems', k < m.model.correct, 0.5);
            if (m.control && m.control.success !== undefined) add('systems', m.control.success, 0);
          });
        } else if (b.type === 'items' && d.set === 'LOOPS') {
          answered.forEach(function (r) { add('systems', r.correct, 0.25); });
        }
      });
    });
    return items;
  }

  /* Guessing-corrected score and its standard error for one area. */
  function areaScore(list) {
    const n = list.length;
    if (n < MIN_ITEMS) return { n: n, enough: false };
    const right = list.filter(function (x) { return x.correct; }).length;
    const meanChance = list.reduce(function (s, x) { return s + x.chance; }, 0) / n;
    const p = right / n;
    const ps = (right + 0.5) / (n + 1);
    return { n: n, right: right, enough: true,
      score: (p - meanChance) / (1 - meanChance),
      se: Math.sqrt(ps * (1 - ps) / n) / (1 - meanChance) };
  }

  function effortByArea(sessions) {
    const sums = {}, counts = {};
    sessions.forEach(function (s) {
      s.blocks.forEach(function (b) {
        const area = EFFORT_BLOCKS[b.id];
        const v = b.data && Number(b.data.rating);
        if (b.type === 'effort' && area && v >= 1 && v <= 9) { sums[area] = (sums[area] || 0) + v; counts[area] = (counts[area] || 0) + 1; }
      });
    });
    const out = {};
    Object.keys(sums).forEach(function (a) { out[a] = { mean: sums[a] / counts[a], n: counts[a] }; });
    return out;
  }

  function thinking(sessions) {
    const items = collectItems(sessions);
    const effort = effortByArea(sessions);
    const areas = AREAS.map(function (a) { return Object.assign({ id: a.id }, areaScore(items[a.id]), { effort: effort[a.id] || null }); });
    const scored = areas.filter(function (a) { return a.enough; });
    const k = scored.length;
    const mean = k ? scored.reduce(function (s, a) { return s + a.score; }, 0) / k : 0;
    const sumVar = scored.reduce(function (s, a) { return s + a.se * a.se; }, 0);
    scored.forEach(function (a) {
      /* deviation from own mean; its variance accounts for the area being part of that mean */
      const varDev = a.se * a.se * (1 - 2 / k) + sumVar / (k * k);
      a.deviation = a.score - mean;
      a.devSE = Math.sqrt(Math.max(varDev, 1e-9));
      a.accuracy = k < 3 ? 'unclear' : a.deviation > Z * a.devSE ? 'higher' : a.deviation < -Z * a.devSE ? 'lower' : 'level';
    });
    const withEffort = areas.filter(function (a) { return a.effort; });
    const effortMean = withEffort.length ? withEffort.reduce(function (s, a) { return s + a.effort.mean; }, 0) / withEffort.length : null;
    areas.forEach(function (a) {
      if (a.effort && withEffort.length >= 3) {
        a.effortCentered = a.effort.mean - effortMean;
        a.effortFeel = a.effortCentered >= EFFORT_GAP ? 'heavier' : a.effortCentered <= -EFFORT_GAP ? 'lighter' : 'usual';
      } else a.effortFeel = 'unknown';
      a.ease = easeOf(a);
    });
    const separated = scored.some(function (a) { return a.accuracy === 'higher' || a.accuracy === 'lower'; });
    return { areas: areas, scoredCount: k, balanced: k >= 3 && !separated };
  }

  /* Ease = accuracy and effort together (Spec §4: instructional efficiency, within-person). */
  function easeOf(a) {
    if (!a.enough || a.accuracy === 'unclear') return a.effortFeel === 'lighter' ? 'easier' : a.effortFeel === 'heavier' ? 'harder' : 'unknown';
    const acc = a.accuracy, eff = a.effortFeel;
    if (acc === 'higher') return eff === 'heavier' ? 'mixed' : 'easier';
    if (acc === 'lower') return eff === 'lighter' ? 'mixed' : 'harder';
    if (eff === 'lighter') return 'easier';
    if (eff === 'heavier') return 'harder';
    return 'average';
  }

  /* ---------- interest (pull) ---------- */
  function picksFrom(sessions) {
    const counts = {};
    SD.LENSES.forEach(function (l) { counts[l.id] = 0; });
    let total = 0;
    sessions.forEach(function (s) {
      s.blocks.forEach(function (b) {
        if (b.type !== 'interest') return;
        (b.data.scenarios || []).forEach(function (sc) { sc.picks.forEach(function (p) { counts[p.lens]++; total++; }); });
      });
    });
    return { counts: counts, total: total };
  }

  function forcedChoiceNet(sessions) {
    const net = {};
    let n = 0;
    sessions.forEach(function (s) {
      s.blocks.forEach(function (b) {
        if (b.type !== 'forcedChoice') return;
        (b.data.responses || []).forEach(function (r) {
          if (r.mostLens) { net[r.mostLens] = (net[r.mostLens] || 0) + 1; n++; }
          if (r.leastLens) net[r.leastLens] = (net[r.leastLens] || 0) - 1;
        });
      });
    });
    return n ? { net: net, n: n } : null;
  }

  /* Session 3: bonus opt-ins, retries and free-time puzzles, by high/low topic. Descriptive only. */
  function persistence(s3) {
    if (!s3 || !s3.wrappers) return null;
    const c = { high: { offered: 0, accepted: 0, retries: 0, freeMs: 0 }, low: { offered: 0, accepted: 0, retries: 0, freeMs: 0 } };
    s3.blocks.forEach(function (b) {
      const d = b.data || {};
      const list = b.type === 'systems' ? d.systems || [] : d.responses || [];
      list.forEach(function (r) {
        if (!c[r.wrapper]) return;
        if (r.kind === 'offer' && !r.timedOut) { c[r.wrapper].offered++; if (r.accepted) c[r.wrapper].accepted++; }
        if (r.kind === 'dynamic') c[r.wrapper].retries += r.retries || 0;
      });
      if (b.type === 'openSandbox') {
        (d.segments || []).forEach(function (g) { if (g.activity === 'puzzles' && c[g.wrapper]) c[g.wrapper].freeMs += g.endMs - g.startMs; });
      }
    });
    return { high: s3.wrappers.high, low: s3.wrappers.low, counts: c };
  }

  function interest(view) {
    const all = view.sessions;
    const picks = picksFrom(all);
    if (!picks.total) return null;
    const fc = forcedChoiceNet(all);
    const p0 = 1 / SD.LENSES.length;
    const se = Math.sqrt(p0 * (1 - p0) / picks.total);
    const early = picksFrom(view.early);
    const late = picksFrom(view.late);
    const lenses = SD.LENSES.map(function (l) {
      const share = picks.counts[l.id] / picks.total;
      const dev = share - p0;
      const net = fc ? fc.net[l.id] || 0 : null;
      let pull = 'middle';
      if (dev > Z * se || (dev > se && net !== null && net >= 2)) pull = 'high';
      else if (dev < -Z * se || (dev < -se && net !== null && net <= -2)) pull = 'low';
      return { id: l.id, name: l.name, short: l.short, count: picks.counts[l.id], share: share, fcNet: net, pull: pull,
        earlyShare: early.total ? early.counts[l.id] / early.total : null,
        lateShare: late.total ? late.counts[l.id] / late.total : null };
    });
    /* Durability (Spec §3B): for the strongest clearly-high lens, was it above an even
       share both in weeks 0–1 and in the fresh disguises of weeks 4–5? */
    let durability = null;
    const top = lenses.filter(function (l) { return l.pull === 'high'; }).sort(function (a, b) { return b.share - a.share; })[0];
    if (top && early.total && late.total) {
      durability = { lens: top, earlyShare: top.earlyShare, lateShare: top.lateShare, held: top.earlyShare > p0 && top.lateShare > p0 };
    }
    return { total: picks.total, lenses: lenses, fc: fc, durability: durability, persistence: persistence(view.s3),
      anyClear: lenses.some(function (l) { return l.pull !== 'middle'; }) };
  }

  /* ---------- pathways (Four-Zone Fit Map, Spec §7B) ---------- */
  function pathways(think, pull) {
    const areaById = {};
    think.areas.forEach(function (a) { areaById[a.id] = a; });
    const easeValue = { easier: 1, harder: -1 };
    /* Weighted ease of a direction's areas; null unless areas with data cover at least 60% of its weight. */
    function easeFor(weights, skip) {
      let sum = 0, w = 0, total = 0;
      Object.keys(weights).forEach(function (id) {
        if (id === skip) return;
        total += weights[id];
        const a = areaById[id];
        if (!a || a.ease === 'unknown') return;
        sum += (easeValue[a.ease] || 0) * weights[id];
        w += weights[id];
      });
      return w && w / total >= 0.6 ? sum / w : null;
    }
    return PATHWAYS.map(function (p) {
      const lensInfo = pull ? p.lenses.map(function (id) { return pull.lenses.find(function (l) { return l.id === id; }); }) : [];
      const pullScore = lensInfo.reduce(function (s, l) { return s + (l.pull === 'high' ? 1 : l.pull === 'low' ? -1 : 0); }, 0);
      const pullLevel = !pull ? 'unknown' : pullScore > 0 ? 'high' : pullScore < 0 ? 'low' : 'middle';
      const e = easeFor(p.weights);
      let easeLevel = e === null ? 'unknown' : e > 0.3 ? 'high' : e < -0.3 ? 'low' : 'middle';
      let spatialSafeguard = false;
      if (easeLevel === 'low') {
        const withoutSpatial = easeFor(p.weights, 'spatial');
        if (withoutSpatial === null || withoutSpatial >= -0.3) { easeLevel = 'middle'; spatialSafeguard = true; }
      }
      let zone = 'unclear';
      if (pullLevel === 'high' && easeLevel === 'high') zone = 'flow';
      else if (pullLevel === 'high' && easeLevel === 'low') zone = 'stretch';
      else if (pullLevel === 'low' && easeLevel === 'high') zone = 'toolkit';
      else if (pullLevel === 'low' && easeLevel === 'low') zone = 'lowsignal';
      else if (pullLevel === 'high') zone = 'pull-led';
      else if (easeLevel === 'high') zone = 'ease-led';
      else if (pullLevel === 'low') zone = 'pull-low';
      else if (easeLevel === 'low') zone = 'ease-low';
      return { id: p.id, name: p.name, note: p.note, lenses: lensInfo, pull: pullLevel, ease: easeLevel, easeValue: e,
        zone: zone, spatialSafeguard: spatialSafeguard, weights: p.weights };
    });
  }

  /* ---------- descriptive extras ---------- */
  function extras(view) {
    const out = {};
    const s3 = view.s3;
    const da = s3 && s3.blocks.find(function (b) { return b.type === 'dynamic'; });
    if (da) {
      const rs = (da.data.responses || []).filter(function (r) { return !r.timedOut; });
      out.hints = { total: rs.length,
        firstTry: rs.filter(function (r) { return r.correct; }).length,
        afterHint: rs.filter(function (r) { return r.solved && !r.correct; }).length,
        retries: rs.reduce(function (s, r) { return s + (r.retries || 0); }, 0),
        skipped: rs.filter(function (r) { return r.skipped; }).length };
    }
    const tests = [];
    view.sessions.forEach(function (s) {
      s.blocks.forEach(function (b) {
        if (b.type !== 'judgment') return;
        (b.data.responses || []).forEach(function (r) { if (r.kind === 'info' && !r.timedOut) tests.push(r.tests); });
      });
    });
    if (tests.length) out.clues = { rounds: tests.length, mean: tests.reduce(function (a, b) { return a + b; }, 0) / tests.length };
    return out;
  }

  /*
   * The full version (Sessions 1–4) and the quick version (Q) use the same tasks, so they
   * are never mixed: the indication uses whichever was taken more recently.
   */
  function profile(all, code) {
    const byPlan = pickSessions(all, code);
    const FULL = ['S1', 'S2', 'S3', 'S4'];
    const fullUsed = FULL.filter(function (p) { return byPlan[p]; });
    const latestFull = Math.max.apply(null, [0].concat(fullUsed.map(function (p) { return Date.parse(byPlan[p].startedAt); })));
    const quick = byPlan.Q && Date.parse(byPlan.Q.startedAt) > latestFull;
    const used = quick ? ['Q'] : fullUsed;
    const sessions = used.map(function (p) { return byPlan[p]; });
    const view = quick
      ? { sessions: sessions, early: [], late: [], s3: null }
      : { sessions: sessions, early: [byPlan.S1, byPlan.S2].filter(Boolean), late: [byPlan.S4].filter(Boolean), s3: byPlan.S3 || null };
    const think = thinking(sessions);
    const pull = interest(view);
    return {
      code: code,
      mode: quick ? 'quick' : 'full',
      sessionsUsed: used.map(function (p) { return { plan: p, status: byPlan[p].status, startedAt: byPlan[p].startedAt }; }),
      complete: quick ? byPlan.Q.status === 'complete' : FULL.every(function (p) { return byPlan[p] && byPlan[p].status === 'complete'; }),
      thinking: think,
      interest: pull,
      pathways: pathways(think, pull),
      extras: extras(view)
    };
  }

  SD.scoring = { profile: profile, AREAS: AREAS, PATHWAYS: PATHWAYS, constants: { Z: Z, MIN_ITEMS: MIN_ITEMS, EFFORT_GAP: EFFORT_GAP } };
})();
