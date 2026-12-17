/*
 * Session engine: runs the blocks of a session plan in order, enforces
 * time caps, and logs every response to local storage.
 */
(function () {
  'use strict';
  const SD = window.SD;
  const { h, randomInt, shuffle, uid } = SD.util;

  const app = document.getElementById('app');
  const timebar = document.getElementById('timebar');
  const timebarFill = timebar.querySelector('.timebar-fill');

  const params = new URLSearchParams(location.search);
  /* ?demo=1 shortens every time limit and wait to a quarter; ?scale=0.05 (testing only) sets any factor. */
  const DEMO = params.get('demo') === '1';
  const scaleParam = parseFloat(params.get('scale'));
  const CAP_SCALE = scaleParam > 0 && scaleParam <= 1 ? scaleParam : (DEMO ? 0.25 : 1);
  if (CAP_SCALE !== 1) {
    const banner = document.getElementById('demo-banner');
    banner.textContent = 'Demo mode: time limits and waits are ' + Math.round(CAP_SCALE * 100) + '% of normal.';
    banner.hidden = false;
  }

  const PLAN_IDS = ['S1', 'S2', 'S3', 'S4'];
  const PLAN_WEEKS = { S1: 'week 0', S2: 'week 1', S3: 'week 2', S4: 'weeks 4–5' };
  let plan = SD.PLANS.S1;
  const sessionName = function (p) { return p.id === 'Q' ? 'the quick version' : 'Session ' + p.id.slice(1); };
  let session = null;

  const iso = () => new Date().toISOString();
  const save = () => { if (session) SD.store.saveCurrent(session); };

  function show(...children) {
    app.replaceChildren(...children.flat(Infinity).filter(function (c) {
      return c !== null && c !== undefined && c !== false;
    }));
    window.scrollTo(0, 0);
    const heading = app.querySelector('h1, h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  /* ---------- time bar ---------- */

  let barInterval = null;

  function startBar(capMs) {
    stopBar();
    const t0 = performance.now();
    timebar.hidden = false;
    const tick = () => {
      const left = Math.max(0, 1 - (performance.now() - t0) / capMs);
      timebarFill.style.transform = 'scaleX(' + left + ')';
    };
    tick();
    barInterval = setInterval(tick, 250);
  }

  function stopBar() {
    clearInterval(barInterval);
    barInterval = null;
    timebar.hidden = true;
  }

  /* ---------- block runner ---------- */

  function runPlan(index) {
    if (index >= plan.blocks.length) return;
    let spec = plan.blocks[index];
    const waitMs = lockWaitMs(spec);
    if (waitMs > 0) {
      /* Time-locked block: fill the gap with free time, then check again. */
      runBlock({ type: 'sandbox', id: 'sandbox-before-' + spec.id, waitMs: waitMs }, () => runPlan(index));
      return;
    }
    if (spec.type === 'openSandbox') {
      /* Session 3: 5 minutes plus every second saved earlier. Other sessions: only the time
         left over (protocol A2.3). Either way, session length is the same for everyone. */
      const leftover = savedTimeMs();
      if (spec.mode === 'leftover' && leftover < Math.max(10000, 30000 * CAP_SCALE)) {
        session.blocks.push({ type: spec.type, id: spec.id, startedAt: iso(), capSec: null, endedBy: 'skipped-no-time',
          durationMs: 0, data: { mode: 'leftover', savedMs: leftover } });
        save();
        runPlan(index + 1);
        return;
      }
      spec = Object.assign({}, spec, { capSec: (spec.baseSec || 0) + leftover / 1000 / CAP_SCALE });
    }
    runBlock(spec, () => runPlan(index + 1));
  }

  /* Time saved on capped parts, minus any free time already used to fill a memory wait. */
  function savedTimeMs() {
    const saved = session.blocks.reduce(function (sum, b) {
      if (b.type === 'sandbox') return sum - (b.durationMs || 0);
      return b.capSec && b.durationMs ? sum + Math.max(0, b.capSec * 1000 - b.durationMs) : sum;
    }, 0);
    return Math.max(0, saved);
  }

  /*
   * Friction wrappers (protocol A4): the student's highest- and lowest-pull lens from
   * Sessions 1–2 on this device. Pull here is a simple raw tally (files opened, plus
   * forced-choice "most" minus "least"), not the spec's choice model. Ties break at random.
   * Pattern A: puzzles 1, 3, 5… use the high lens; pattern B: the reverse.
   */
  function computeWrappers(code) {
    const tally = {};
    SD.LENSES.forEach(function (l) { tally[l.id] = 0; });
    let found = false;
    SD.store.list().forEach(function (s) {
      if (String(s.participantCode).toLowerCase() !== String(code).toLowerCase()) return;
      s.blocks.forEach(function (b) {
        if (b.type === 'interest') {
          (b.data.scenarios || []).forEach(function (sc) {
            sc.picks.forEach(function (p) { tally[p.lens]++; found = true; });
          });
        }
        if (b.type === 'forcedChoice') {
          (b.data.responses || []).forEach(function (r) {
            if (r.mostLens) { tally[r.mostLens]++; found = true; }
            if (r.leastLens) tally[r.leastLens]--;
          });
        }
      });
    });
    const ids = shuffle(SD.LENSES.map(function (l) { return l.id; }));
    let high = ids[0], low = ids[1];
    if (found) {
      high = ids.reduce(function (a, b) { return tally[b] > tally[a] ? b : a; });
      low = ids.filter(function (x) { return x !== high; }).reduce(function (a, b) { return tally[b] < tally[a] ? b : a; });
    }
    return { high: high, low: low, tally: tally, pattern: randomInt(2) ? 'A' : 'B',
      source: found ? 'earlier-sessions-this-device' : 'random-no-earlier-data' };
  }

  /* A fixed, deliberately open-ended line drawing for the "What could it be?" task. */
  function creativityFigure() {
    const box = h('div', { class: 'cr-figure', role: 'img', 'aria-label': 'An abstract line drawing: an open curve, a small circle and a zigzag line' });
    box.innerHTML = '<svg viewBox="0 0 240 160" width="240" height="160" xmlns="http://www.w3.org/2000/svg" fill="none" ' +
      'stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M30 120 C 40 40, 120 30, 150 80 S 210 130, 215 70"/>' +
      '<circle cx="95" cy="105" r="12"/>' +
      '<path d="M140 130 l12 -14 l12 14 l12 -14 l12 14"/>' +
      '</svg>';
    return box;
  }

  /* The latest Session 2 open-problem answer saved in this browser for this person. */
  function earlierIncubation(code) {
    let best = null;
    SD.store.list().forEach(function (s) {
      if (String(s.participantCode).toLowerCase() !== String(code).toLowerCase()) return;
      s.blocks.forEach(function (b) {
        if (b.type !== 'incubation' || (b.data && b.data.revisit)) return;
        const atMs = Date.parse(b.startedAt || s.startedAt);
        if (!best || atMs > best.atMs) best = { text: (b.data && b.data.text) || '', atMs: atMs, sessionId: s.id };
      });
    });
    return best;
  }

  function wrapperFor(index) {
    const w = session.wrappers;
    const isHigh = (index % 2 === 0) === (w.pattern === 'A');
    return { lens: isHigh ? w.high : w.low, wrapper: isHigh ? 'high' : 'low' };
  }

  const fmtTime = function (ms) {
    const left = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  };

  function endedAtMs(blockId) {
    const ref = session.blocks.find(function (b) { return b.id === blockId && b.endedAtMs; });
    return ref ? ref.endedAtMs : null;
  }

  function earlierStudyMs(code, blockId) {
    let latest = null;
    SD.store.list().forEach(function (s) {
      if (String(s.participantCode).toLowerCase() !== String(code).toLowerCase()) return;
      s.blocks.forEach(function (b) {
        if (b.id === blockId && b.endedAtMs && (!latest || b.endedAtMs > latest)) latest = b.endedAtMs;
      });
    });
    return latest;
  }

  function lockWaitMs(spec) {
    if (!spec.lockAfter) return 0;
    const since = endedAtMs(spec.lockAfter);
    if (!since) return 0;
    return Math.round(spec.minDelaySec * CAP_SCALE * 1000) - (Date.now() - since);
  }

  function runBlock(spec, onDone) {
    const capSec = spec.capSec ? Math.max(10, Math.round(spec.capSec * CAP_SCALE)) : null;
    const record = { type: spec.type, id: spec.id, startedAt: iso(), capSec: capSec, data: {} };
    if (spec.about) record.about = spec.about;
    session.blocks.push(record);
    save();

    const t0 = performance.now();
    let capTimer = null;
    const ctx = { record: record, finished: false, onCap: null };

    ctx.finish = function (endedBy) {
      if (ctx.finished) return;
      ctx.finished = true;
      clearTimeout(capTimer);
      stopBar();
      record.endedAt = iso();
      record.endedAtMs = Date.now();
      record.endedBy = endedBy;
      record.durationMs = Math.round(performance.now() - t0);
      save();
      onDone();
    };

    if (capSec) {
      startBar(capSec * 1000);
      capTimer = setTimeout(function () {
        if (ctx.onCap) ctx.onCap();
        ctx.finish('cap');
      }, capSec * 1000);
    }

    BLOCKS[spec.type](spec, ctx);
  }

  /*
   * Multiple-choice items in fixed order, no feedback, until the items or the
   * time cap run out. An item on screen at the cap is logged as timed out.
   */
  function runItems(ctx, items, view) {
    const responses = [];
    ctx.record.data.responses = responses;
    let index = 0;
    let current = null;
    let t0 = 0;

    ctx.onCap = function () {
      if (current) {
        responses.push({ itemId: current.id, kind: current.kind, level: current.level, timedOut: true, rtMs: Math.round(performance.now() - t0) });
      }
    };

    function next() {
      if (ctx.finished) return;
      if (index >= items.length) { current = null; ctx.finish('complete'); return; }
      const item = items[index];
      current = item;
      t0 = performance.now();
      const options = item.options.map(function (option, optionIndex) {
        return h('button', {
          class: 'option',
          onclick: function () {
            if (ctx.finished || current !== item) return;
            responses.push({
              itemId: item.id, kind: item.kind, level: item.level, choice: optionIndex,
              correct: optionIndex === item.answer, rtMs: Math.round(performance.now() - t0)
            });
            current = null;
            index++;
            save();
            next();
          }
        }, view.option ? view.option(item, option, optionIndex) : option);
      });
      show(
        h('p', { class: 'eyebrow' }, view.eyebrow(index)),
        view.stem(item),
        h('div', { class: view.layout || 'options' }, options)
      );
    }
    next();
  }

  /* ---------- blocks ---------- */

  const BLOCKS = {
    info: function (spec, ctx) {
      const body = spec.body.map(function (part) {
        if (typeof part === 'string') return h('p', null, part);
        if (part.heading) return h('h3', { class: 'info-heading' }, part.heading);
        if (part.figure) return SD.spatial.example(part.figure, h);
        return h('ol', { class: 'steps' }, part.list.map(function (item) { return h('li', null, item); }));
      });
      show(
        h('h1', { text: spec.title }),
        body,
        h('div', { class: 'actions' },
          h('button', { class: 'primary', onclick: function () { ctx.finish('complete'); } }, spec.button || 'Continue'))
      );
    },

    warmup: function (spec, ctx) {
      const trials = [];
      ctx.record.data.trials = trials;
      const total = spec.trials || 10;

      function next() {
        if (ctx.finished) return;
        if (trials.length >= total) { ctx.finish('complete'); return; }
        const a = 10 + randomInt(90);
        let b;
        do { b = 10 + randomInt(90); } while (b === a);
        const t0 = performance.now();
        function pick(value) {
          if (ctx.finished) return;
          trials.push({ a: a, b: b, choice: value, correct: value === Math.max(a, b), rtMs: Math.round(performance.now() - t0) });
          save();
          next();
        }
        show(
          h('p', { class: 'eyebrow' }, 'Warm-up ' + (trials.length + 1) + ' of ' + total),
          h('h2', { text: 'Tap the bigger number' }),
          h('div', { class: 'pair' },
            h('button', { class: 'big-choice', onclick: function () { pick(a); } }, String(a)),
            h('button', { class: 'big-choice', onclick: function () { pick(b); } }, String(b)))
        );
      }
      next();
    },

    effort: function (spec, ctx) {
      const t0 = performance.now();
      const options = SD.EFFORT_SCALE.map(function (opt) {
        return h('button', {
          class: 'effort-btn',
          onclick: function () {
            ctx.record.data = { rating: opt.value, rtMs: Math.round(performance.now() - t0) };
            ctx.finish('complete');
          }
        },
        h('span', { class: 'effort-num' }, String(opt.value)),
        h('span', { class: 'effort-label' }, opt.label));
      });
      show(
        h('p', { class: 'eyebrow', text: 'Quick question' }),
        h('h2', { text: 'How much mental effort did ' + spec.about + ' take?' }),
        h('p', { class: 'muted', text: 'There is no right answer. Pick the one that fits best.' }),
        h('div', { class: 'effort-list', role: 'group', 'aria-label': 'Mental effort rating' }, options)
      );
    },

    interest: function (spec, ctx) {
      const order = shuffle(spec.scenarios);
      const tokensPerStory = spec.tokens || 3;
      const results = [];
      ctx.record.data = { scenarioOrder: order, scenarios: results };
      let index = 0;

      function nextScenario() {
        if (ctx.finished) return;
        if (index >= order.length) { ctx.finish('complete'); return; }
        const scenario = SD.SCENARIO_BY_ID[order[index]];
        const display = shuffle(scenario.dossiers.map(function (d) { return d.lens; }));
        const t0 = performance.now();
        const current = { scenarioId: scenario.id, display: display, picks: [], completed: false };
        results.push(current);
        save();
        ctx.onCap = function () {
          if (!current.completed) current.durationMs = Math.round(performance.now() - t0);
        };

        let tokens = tokensPerStory;
        const tokenStatus = h('p', { class: 'tokens', 'aria-live': 'polite' });
        function renderTokens() {
          const dots = [];
          for (let i = 0; i < tokensPerStory; i++) dots.push(h('span', { class: i < tokens ? 'dot full' : 'dot' }));
          tokenStatus.replaceChildren(
            h('span', { class: 'token-dots', 'aria-hidden': 'true' }, dots),
            tokens + (tokens === 1 ? ' token left' : ' tokens left'));
        }

        const isLast = index === order.length - 1;
        const continueBtn = h('button', {
          class: 'primary',
          hidden: true,
          onclick: function () {
            current.completed = true;
            current.durationMs = Math.round(performance.now() - t0);
            save();
            index++;
            nextScenario();
          }
        }, isLast ? 'Finish the stories' : 'Next story');

        /* Cards keep a fixed size when opened, so the grid never shifts under
           the student's finger. Opened files are shown in a panel below. */
        const grid = h('div', { class: 'dossier-grid' });
        const opened = h('div', { class: 'opened-files', hidden: true },
          h('h3', { text: 'Your opened files' }));
        display.forEach(function (lens, position) {
          const dossier = scenario.dossiers.find(function (d) { return d.lens === lens; });
          const status = h('span', { class: 'dossier-status' }, 'Opened');
          const card = h('button', { class: 'dossier', 'aria-pressed': 'false' },
            h('span', { class: 'dossier-teaser' }, dossier.teaser), status);
          card.addEventListener('click', function () {
            if (ctx.finished || tokens === 0 || card.classList.contains('open')) return;
            tokens--;
            card.classList.add('open');
            card.setAttribute('aria-pressed', 'true');
            opened.hidden = false;
            opened.append(h('div', { class: 'opened-file' },
              h('p', { class: 'opened-teaser' }, dossier.teaser),
              h('p', { class: 'opened-detail' }, dossier.detail)));
            current.picks.push({ lens: lens, position: position, tMs: Math.round(performance.now() - t0) });
            save();
            renderTokens();
            if (tokens === 0) {
              grid.classList.add('spent');
              continueBtn.hidden = false;
            }
          });
          grid.append(card);
        });
        renderTokens();

        show(
          h('p', { class: 'eyebrow' }, 'Story ' + (index + 1) + ' of ' + order.length),
          h('h2', { text: scenario.title }),
          h('p', { class: 'premise', text: scenario.premise }),
          tokenStatus,
          grid,
          opened,
          h('div', { class: 'actions' }, continueBtn)
        );
      }
      nextScenario();
    },

    /* Reading one fictional system; ends on the button or at the cap. */
    study: function (spec, ctx) {
      const system = SD.MEMORY[spec.system];
      const sections = system.sections.map(function (sec) {
        return h('section', { class: 'study-section' },
          h('h3', null, sec.heading),
          h('ul', null, sec.items.map(function (item) { return h('li', null, item); })));
      });
      show(
        h('p', { class: 'eyebrow', text: 'Read and remember' }),
        h('h2', { text: system.title }),
        h('p', null, system.intro),
        h('div', { class: 'study-card' }, sections),
        h('div', { class: 'actions' },
          h('button', { class: 'primary', onclick: function () { ctx.finish('complete'); } }, 'I have finished reading'))
      );
    },

    chaining: function (spec, ctx) {
      const items = SD.CHAINING[spec.form].map(function (item) {
        return Object.assign({ level: item.depth, kind: 'chaining' }, item);
      });
      ctx.record.data.form = spec.form;
      runItems(ctx, items, {
        eyebrow: function (i) { return 'Puzzle ' + (i + 1); },
        stem: function (item) {
          return [
            h('ul', { class: 'rules' }, item.rules.map(function (rule) { return h('li', null, rule); })),
            h('h2', { class: 'question', text: item.question })
          ];
        }
      });
    },

    spatial: function (spec, ctx) {
      ctx.record.data.form = spec.form;
      runItems(ctx, SD.SPATIAL[spec.form], {
        eyebrow: function (i) { return 'Shape puzzle ' + (i + 1); },
        stem: function (item) {
          if (item.kind === 'rotation') {
            return [
              h('h2', { class: 'question', text: 'Which shape is the same as this one, only turned?' }),
              h('div', { class: 'sp-target' }, SD.spatial.shapeSvg(item.stimulus.cells, 140, 'The shape to match'))
            ];
          }
          return [
            h('h2', { class: 'question', text: 'What does the paper look like when it is opened out?' }),
            SD.spatial.foldingStimulus(item.stimulus, h)
          ];
        },
        layout: 'sp-options',
        option: function (item, option, index) {
          return [h('span', { class: 'sp-letter' }, String.fromCharCode(65 + index)), SD.spatial.optionSvg(item, option, index)];
        }
      });
    },

    recall: function (spec, ctx) {
      const system = SD.MEMORY[spec.system];
      const studyId = 'study-' + spec.system;
      /* Same-session recall uses this session's reading time; 1-week recall looks for the
         student's earlier session saved in this browser. */
      const studiedAt = spec.since === 'previous-session'
        ? earlierStudyMs(session.participantCode, studyId)
        : endedAtMs(studyId);
      ctx.record.data.system = spec.system;
      ctx.record.data.probeSet = spec.probeSet || 'probes';
      ctx.record.data.delayMs = studiedAt ? Date.now() - studiedAt : null;
      ctx.record.data.delaySource = studiedAt
        ? (spec.since === 'previous-session' ? 'earlier-session-this-device' : 'this-session')
        : 'unknown';
      const items = system[spec.probeSet || 'probes'].map(function (p) { return Object.assign({ level: 1 }, p); });
      runItems(ctx, items, {
        eyebrow: function (i) { return system.title + ' · question ' + (i + 1); },
        stem: function (item) { return h('h2', { class: 'question', text: item.question }); }
      });
    },

    /* Free time while a time-locked block is still locked. Nothing here is scored in Sessions 1–2. */
    sandbox: function (spec, ctx) {
      const views = [];
      ctx.record.data = { waitMs: spec.waitMs, views: views };
      const unlockAt = performance.now() + spec.waitMs;
      startBar(spec.waitMs);

      const continueBtn = h('button', { class: 'primary', disabled: true, onclick: function () {
        clearInterval(countdown);
        ctx.finish('complete');
      } }, 'Please wait…');
      const status = h('p', { class: 'muted', 'aria-live': 'polite' });
      function tick() {
        const left = Math.ceil((unlockAt - performance.now()) / 1000);
        if (left <= 0) {
          clearInterval(countdown);
          stopBar();
          status.textContent = 'The next part is ready whenever you are.';
          continueBtn.disabled = false;
          continueBtn.textContent = 'Go to the next part';
          return;
        }
        const m = Math.floor(left / 60), sec = String(left % 60).padStart(2, '0');
        status.textContent = 'The next part opens in ' + m + ':' + sec + '.';
      }
      const countdown = setInterval(tick, 500);
      tick();

      /* Files the student did not open in today's stories, free to browse (no tokens). */
      const t0 = performance.now();
      const opened = {};
      session.blocks.filter(function (b) { return b.type === 'interest'; }).forEach(function (b) {
        (b.data.scenarios || []).forEach(function (sc) {
          sc.picks.forEach(function (p) { opened[sc.scenarioId + ':' + p.lens] = true; });
        });
      });
      const stories = session.blocks.filter(function (b) { return b.type === 'interest'; })
        .flatMap(function (b) { return b.data.scenarioOrder || []; })
        .map(function (id) { return SD.SCENARIO_BY_ID[id]; });
      const browse = stories.map(function (scenario) {
        const unopened = scenario.dossiers.filter(function (d) { return !opened[scenario.id + ':' + d.lens]; });
        if (!unopened.length) return null;
        return h('details', { class: 'sandbox-story' },
          h('summary', null, scenario.title),
          unopened.map(function (d) {
            const detail = h('p', { class: 'opened-detail', hidden: true }, d.detail);
            const btn = h('button', { class: 'sandbox-file', 'aria-expanded': 'false', onclick: function () {
              if (!detail.hidden) return;
              detail.hidden = false;
              btn.setAttribute('aria-expanded', 'true');
              views.push({ scenarioId: scenario.id, lens: d.lens, tMs: Math.round(performance.now() - t0) });
              save();
            } }, d.teaser);
            return h('div', { class: 'sandbox-item' }, btn, detail);
          }));
      });

      show(
        h('p', { class: 'eyebrow', text: 'Free time' }),
        h('h2', { text: 'A short break' }),
        h('p', null, 'The next part needs a little more time to pass before it can start. Until then, you can read any of the story files you did not open earlier, or simply rest.'),
        status,
        h('div', { class: 'actions' }, continueBtn),
        browse.some(Boolean) ? h('div', { class: 'sandbox' }, browse) : null
      );
    },

    /*
     * Equal-prestige forced choice: for each triplet, pick "most" then "least".
     * Triplet order and statement order are randomised per student and logged.
     */
    forcedChoice: function (spec, ctx) {
      const order = shuffle(SD.FORCED_CHOICE);
      const responses = [];
      ctx.record.data = { order: order.map(function (t) { return t.id; }), responses: responses };
      let index = 0;
      let current = null;

      ctx.onCap = function () {
        if (current) {
          responses.push({ tripletId: current.triplet.id, display: current.display.map(function (st) { return st.id; }),
            most: current.most ? current.most.id : null, timedOut: true, rtMs: Math.round(performance.now() - current.t0) });
        }
      };

      function next() {
        if (ctx.finished) return;
        if (index >= order.length) { current = null; ctx.finish('complete'); return; }
        const triplet = order[index];
        const state = { triplet: triplet, display: shuffle(triplet.statements), most: null, rtMostMs: null, undos: 0, t0: performance.now() };
        current = state;

        const prompt = h('h2', { class: 'question' });
        const undo = h('button', { class: 'link-btn', hidden: true }, 'Change my first choice');
        const cards = state.display.map(function (st) {
          const tag = h('span', { class: 'fc-tag' });
          const card = h('button', { class: 'option fc-card' }, h('span', null, st.text), tag);
          card.addEventListener('click', function () {
            if (ctx.finished || current !== state) return;
            if (!state.most) {
              state.most = st;
              state.rtMostMs = Math.round(performance.now() - state.t0);
              card.classList.add('fc-most');
              card.disabled = true;
              tag.textContent = 'Most';
              undo.hidden = false;
              render();
              save();
              return;
            }
            if (st === state.most) return;
            responses.push({
              tripletId: triplet.id,
              display: state.display.map(function (x) { return x.id; }),
              most: state.most.id, mostLens: state.most.lens,
              least: st.id, leastLens: st.lens,
              undos: state.undos, rtMostMs: state.rtMostMs, rtMs: Math.round(performance.now() - state.t0)
            });
            current = null;
            index++;
            save();
            next();
          });
          card._tag = tag;
          return card;
        });
        undo.addEventListener('click', function () {
          state.most = null;
          state.undos++;
          cards.forEach(function (c) { c.classList.remove('fc-most'); c.disabled = false; c._tag.textContent = ''; });
          undo.hidden = true;
          render();
        });
        function render() {
          prompt.textContent = state.most ? 'And which would you least like to do?' : 'Which would you most like to do?';
        }
        render();
        show(
          h('p', { class: 'eyebrow' }, 'Group ' + (index + 1) + ' of ' + order.length),
          prompt,
          h('div', { class: 'options' }, cards),
          h('div', { class: 'actions' }, undo)
        );
      }
      next();
    },

    /* Open problem (incubation seed). Free text, saved as it is typed. Group-level research only. */
    incubation: function (spec, ctx) {
      const problem = SD.INCUBATION;
      const t0 = performance.now();
      const data = { problemId: problem.id, text: '', firstKeyMs: null, inputEvents: 0, submitted: false };
      ctx.record.data = data;
      const box = h('textarea', { class: 'answer-box', rows: '9', placeholder: problem.placeholder, 'aria-label': 'Your ideas' });
      let earlierView = null, thoughtQuestion = null;
      if (spec.revisit) {
        /* Session 4: the same problem again. Start from this person's Session 2 answer in this browser, if any. */
        const earlier = earlierIncubation(session.participantCode);
        data.revisit = true;
        data.earlierSource = earlier ? 'earlier-session-this-device' : 'none-this-device';
        data.earlierText = earlier ? earlier.text : null;
        data.earlierSessionId = earlier ? earlier.sessionId : null;
        data.msSinceEarlier = earlier ? Date.now() - earlier.atMs : null;
        data.daysSinceEarlier = earlier ? Math.round(data.msSinceEarlier / 86400000 * 10) / 10 : null;
        data.thoughtAbout = null;
        if (earlier && earlier.text.trim()) {
          box.value = earlier.text;
          data.text = earlier.text;
          earlierView = h('p', { class: 'muted' }, 'Your answer from Session 2 is in the box below. You can keep it, change it, or add to it.');
        } else {
          earlierView = h('p', { class: 'muted' }, earlier
            ? 'You did not write anything last time, so the box is empty.'
            : 'Your Session 2 answer is not saved on this device, so the box starts empty.');
        }
        thoughtQuestion = h('fieldset', { class: 'sr-row' },
          h('legend', null, 'Since Session 2, have you thought about this problem?'),
          h('div', { class: 'sr-scale' }, ['Not at all', 'A little', 'Quite a lot'].map(function (label, k) {
            const input = h('input', { type: 'radio', name: 'thought', value: String(k) });
            input.addEventListener('change', function () { data.thoughtAbout = label; save(); });
            return h('label', { class: 'sr-option' }, input, h('span', null, label));
          })));
      }
      const count = h('p', { class: 'muted small' }, '0 words');
      box.addEventListener('input', function () {
        data.text = box.value;
        data.inputEvents++;
        if (data.firstKeyMs === null) data.firstKeyMs = Math.round(performance.now() - t0);
        const words = box.value.trim() ? box.value.trim().split(/\s+/).length : 0;
        count.textContent = words + (words === 1 ? ' word' : ' words');
        save();
      });
      ctx.onCap = function () { data.text = box.value; };
      if (box.value) count.textContent = box.value.trim().split(/\s+/).length + ' words';
      show(
        h('p', { class: 'eyebrow', text: 'Open problem' }),
        h('h2', { text: problem.title }),
        h('p', { class: 'premise' }, problem.prompt),
        h('p', null, h('strong', null, problem.task)),
        earlierView,
        box,
        count,
        thoughtQuestion,
        h('div', { class: 'actions' },
          h('button', { class: 'primary', onclick: function () {
            data.text = box.value;
            data.submitted = true;
            ctx.finish('complete');
          } }, 'I have finished'))
      );
      box.focus();
    },

    /*
     * Judgment Under Ambiguity: keyed subtext items, unkeyed dilemmas (consensus
     * scoring later), and commit-vs-gather information rounds.
     */
    judgment: function (spec, ctx) {
      const items = SD.JUDGMENT[spec.form];
      const responses = [];
      ctx.record.data = { form: spec.form, responses: responses };
      let index = 0;
      let current = null;
      let t0 = 0;
      let seen = null;

      ctx.onCap = function () {
        if (!current) return;
        const r = { itemId: current.id, kind: current.kind, level: 1, timedOut: true, rtMs: Math.round(performance.now() - t0) };
        if (seen) { r.tests = seen.length; r.clues = seen.slice(); }
        responses.push(r);
      };

      function done(r) {
        responses.push(r);
        current = null;
        index++;
        save();
        next();
      }

      function next() {
        if (ctx.finished) return;
        if (index >= items.length) { current = null; ctx.finish('complete'); return; }
        const item = items[index];
        current = item;
        t0 = performance.now();
        seen = null;
        const eyebrow = h('p', { class: 'eyebrow' }, 'Puzzle ' + (index + 1));
        if (item.kind === 'info') { infoRound(item, eyebrow); return; }

        const stem = item.kind === 'subtext'
          ? h('div', { class: 'dialogue' }, item.dialogue.map(function (line) {
              return h('p', null, h('strong', null, line[0] + ': '), line[1]);
            }))
          : h('p', { class: 'premise' }, item.setting);
        const options = item.options.map(function (text, i) {
          return h('button', { class: 'option', onclick: function () {
            if (ctx.finished || current !== item) return;
            done({ itemId: item.id, kind: item.kind, level: 1, choice: i,
              correct: item.kind === 'subtext' ? i === item.answer : null,
              rtMs: Math.round(performance.now() - t0) });
          } }, text);
        });
        show(eyebrow, stem, h('h2', { class: 'question', text: item.question }), h('div', { class: 'options' }, options));
      }

      function infoRound(item, eyebrow) {
        const COINS = item.sequence.length;
        const clues = [];
        const testTimes = [];
        seen = clues;
        const coinText = h('p', { class: 'coins', 'aria-live': 'polite' });
        const clueList = h('ol', { class: 'clues' });
        const testBtn = h('button', { class: 'secondary' }, 'Run a test (1 coin)');
        function update() {
          coinText.textContent = (COINS - clues.length) + ' of ' + COINS + ' coins left';
          testBtn.disabled = clues.length >= COINS;
          if (clues.length >= COINS) testBtn.textContent = 'No coins left';
        }
        testBtn.addEventListener('click', function () {
          if (ctx.finished || current !== item || clues.length >= COINS) return;
          const clue = item.sequence[clues.length];
          clues.push(clue);
          testTimes.push(Math.round(performance.now() - t0));
          clueList.append(h('li', { class: 'clue' }, 'Test ' + clues.length + ' points to ', h('strong', null, item.choices[clue])));
          update();
          save();
        });
        const choose = item.choices.map(function (label, i) {
          return h('button', { class: 'primary', onclick: function () {
            if (ctx.finished || current !== item) return;
            const forChoice = item.choices.map(function (_, k) { return clues.filter(function (c) { return c === k; }).length; });
            done({ itemId: item.id, kind: 'info', level: 1, choice: i, correct: i === item.truth,
              tests: clues.length, clues: clues.slice(), cluesFor: forChoice, testTimesMs: testTimes.slice(),
              rtMs: Math.round(performance.now() - t0) });
          } }, 'Choose ' + label);
        });
        update();
        show(
          eyebrow,
          h('h2', { text: item.title }),
          h('p', { class: 'premise' }, item.setup),
          coinText,
          h('div', { class: 'actions' }, testBtn),
          clueList,
          h('p', { class: 'muted' }, 'When you are ready, make your choice:'),
          h('div', { class: 'actions' }, choose)
        );
      }
      next();
    },

    /*
     * Deductive Chaining Form B, friction-wrapped. Main items alternate between the
     * high and low lens; after items 2, 3 and 6 a harder bonus ("go deeper") is offered
     * in the same lens. Declining saves time, which flows to the open sandbox.
     */
    wrappedChaining: function (spec, ctx) {
      const responses = [];
      ctx.record.data = { wrappers: session.wrappers, responses: responses };
      const steps = [];
      SD.CHAINING_B.main.forEach(function (tid, i) {
        const w = wrapperFor(i);
        steps.push({ type: 'item', item: SD.wrapChaining(tid, w.lens), wrapper: w.wrapper, bonus: false });
        const bonusId = SD.CHAINING_B.bonus[i];
        if (bonusId) steps.push({ type: 'offer', item: SD.wrapChaining(bonusId, w.lens), wrapper: w.wrapper });
      });
      let index = 0, current = null, t0 = 0, puzzleNo = 0;

      ctx.onCap = function () {
        if (!current) return;
        responses.push({ itemId: current.type === 'offer' ? 'offer-' + current.item.id : current.item.id,
          kind: current.type === 'offer' ? 'offer' : 'chainingB', lens: current.item.lens, wrapper: current.wrapper,
          level: current.item.level, bonus: current.bonus, timedOut: true, rtMs: Math.round(performance.now() - t0) });
      };

      function next() {
        if (ctx.finished) return;
        if (index >= steps.length) { current = null; ctx.finish('complete'); return; }
        const step = steps[index];
        current = step;
        t0 = performance.now();
        const label = SD.PACKS[step.item.lens].label;
        if (step.type === 'offer') {
          const choose = function (accepted) {
            if (ctx.finished || current !== step) return;
            responses.push({ itemId: 'offer-' + step.item.id, kind: 'offer', lens: step.item.lens, wrapper: step.wrapper,
              choice: accepted ? 1 : 0, accepted: accepted, rtMs: Math.round(performance.now() - t0) });
            if (accepted) steps.splice(index + 1, 0, { type: 'item', item: step.item, wrapper: step.wrapper, bonus: true });
            index++;
            current = null;
            save();
            next();
          };
          show(
            h('p', { class: 'eyebrow' }, 'Bonus · ' + label),
            h('h2', { text: 'Go deeper?' }),
            h('p', null, 'There is a harder bonus puzzle on the same topic. Would you like to try it, or move on?'),
            h('div', { class: 'actions' },
              h('button', { class: 'primary', onclick: function () { choose(true); } }, 'Yes, go deeper'),
              h('button', { class: 'secondary', onclick: function () { choose(false); } }, 'No, move on'))
          );
          return;
        }
        const item = step.item;
        if (!step.bonus) puzzleNo++;
        const options = item.options.map(function (text, i) {
          return h('button', { class: 'option', onclick: function () {
            if (ctx.finished || current !== step) return;
            responses.push({ itemId: item.id, kind: 'chainingB', template: item.template, lens: item.lens, wrapper: step.wrapper,
              level: item.level, bonus: step.bonus, choice: i, correct: i === item.answer, rtMs: Math.round(performance.now() - t0) });
            index++;
            current = null;
            save();
            next();
          } }, text);
        });
        show(
          h('p', { class: 'eyebrow' }, (step.bonus ? 'Bonus puzzle' : 'Puzzle ' + puzzleNo) + ' · ' + label),
          h('ul', { class: 'rules' }, item.rules.map(function (r) { return h('li', null, r); })),
          h('h2', { class: 'question', text: item.question }),
          h('div', { class: 'options' }, options)
        );
      }
      next();
    },

    /*
     * Systems & Cause-Effect Form A (MicroDYN-style), friction-wrapped.
     * Each machine: explore (up to 5 rounds), say which links exist, then reach targets in 3 rounds.
     */
    systems: function (spec, ctx) {
      const results = [];
      ctx.record.data = { form: spec.form || 'A', wrappers: session.wrappers || null, systems: results };
      const steps = [];
      if (spec.form === 'B') {
        /* Form B: not topic-wrapped and no bonus offers. */
        SD.SYSTEMS_B.forEach(function (def) { steps.push({ type: 'system', def: def, lens: null, wrapper: null, bonus: false }); });
      } else SD.SYSTEMS.main.forEach(function (def, i) {
        const w = wrapperFor(i);
        steps.push({ type: 'system', def: def, lens: w.lens, wrapper: w.wrapper, bonus: false });
        if (SD.SYSTEMS.bonus[i]) steps.push({ type: 'offer', def: SD.SYSTEMS.bonus[i], lens: w.lens, wrapper: w.wrapper });
      });
      let index = 0, current = null, machineNo = 0;

      ctx.onCap = function () {
        if (current && current.result) {
          const c = current.result.control;
          if (c && c.success !== undefined) return; /* machine already finished; only "Next" was left */
          current.result.timedOut = true;
          current.result.rtMs = Math.round(performance.now() - current.t0);
        } else if (current && current.type === 'offer') {
          results.push({ systemId: 'offer-' + current.def.id, kind: 'offer', lens: current.lens, wrapper: current.wrapper, timedOut: true });
        }
      };

      function next() {
        if (ctx.finished) return;
        if (index >= steps.length) { current = null; ctx.finish('complete'); return; }
        const step = steps[index];
        current = step;
        step.t0 = performance.now();
        const pack = step.lens ? SD.PACKS[step.lens] : { label: null, system: step.def.text };
        if (step.type === 'offer') {
          const choose = function (accepted) {
            if (ctx.finished || current !== step) return;
            results.push({ systemId: 'offer-' + step.def.id, kind: 'offer', lens: step.lens, wrapper: step.wrapper,
              accepted: accepted, rtMs: Math.round(performance.now() - step.t0) });
            if (accepted) steps.splice(index + 1, 0, { type: 'system', def: step.def, lens: step.lens, wrapper: step.wrapper, bonus: true });
            index++;
            current = null;
            save();
            next();
          };
          show(
            h('p', { class: 'eyebrow' }, 'Bonus · ' + pack.label),
            h('h2', { text: 'Go deeper?' }),
            h('p', null, 'There is a harder bonus machine on the same topic, with one more hidden link. Would you like to try it, or move on?'),
            h('div', { class: 'actions' },
              h('button', { class: 'primary', onclick: function () { choose(true); } }, 'Yes, go deeper'),
              h('button', { class: 'secondary', onclick: function () { choose(false); } }, 'No, move on'))
          );
          return;
        }
        if (!step.bonus) machineNo++;
        runMachine(step, pack, machineNo, function () { index++; current = null; save(); next(); });
      }

      function runMachine(step, pack, number, done) {
        const def = step.def;
        const inNames = pack.system.inputs.slice(0, def.inputs);
        const outNames = pack.system.outputs;
        const result = { systemId: def.id, kind: 'system', lens: step.lens, wrapper: step.wrapper, bonus: step.bonus,
          explore: { rounds: [], resets: 0 }, model: null, control: null, phaseMs: {} };
        step.result = result;
        results.push(result);
        let phaseStart = performance.now();
        let y = def.start.slice();
        const x = inNames.map(function () { return 0; });

        const apply = function () {
          y = y.map(function (v, j) {
            return v + def.drift[j] + x.reduce(function (s, xi, i) { return s + def.effects[i][j] * xi; }, 0);
          });
        };
        function sliders() {
          return h('div', { class: 'sys-controls' }, inNames.map(function (name, i) {
            const out = h('output', null, String(x[i]));
            const range = h('input', { type: 'range', min: '0', max: String(SD.SYSTEMS.maxInput), step: '1', value: String(x[i]), 'aria-label': name });
            range.addEventListener('input', function () { x[i] = Number(range.value); out.textContent = range.value; });
            return h('label', { class: 'sys-slider' }, h('span', { class: 'sys-name' }, name), range, out);
          }));
        }
        function table(rows, targets) {
          return h('div', { class: 'table-wrap' }, h('table', { class: 'sys-table' },
            h('thead', null, h('tr', null, h('th', null, 'Round'),
              inNames.map(function (n) { return h('th', null, n); }),
              outNames.map(function (n) { return h('th', { class: 'sys-out' }, n); }))),
            h('tbody', null,
              rows.map(function (r) {
                return h('tr', null, h('td', null, r.label),
                  inNames.map(function (_, i) { return h('td', { class: 'num' }, r.x ? String(r.x[i]) : '–'); }),
                  r.y.map(function (v) { return h('td', { class: 'num sys-out' }, String(v)); }));
              }),
              targets ? h('tr', { class: 'sys-target' }, h('td', null, 'Target'), inNames.map(function () { return h('td', null, ''); }),
                targets.map(function (t) { return h('td', { class: 'num sys-out' }, String(t)); })) : null)));
        }
        const header = function (phase) {
          return [
            h('p', { class: 'eyebrow' }, [step.bonus ? 'Bonus machine' : 'Machine ' + number, pack.label, phase].filter(Boolean).join(' · ')),
            h('h2', { text: pack.system.title }),
            h('p', { class: 'muted' }, pack.system.intro)
          ];
        };

        /* phase 1: explore */
        let rows = [{ label: 'Start', y: y.slice() }];
        function exploreView() {
          const left = SD.SYSTEMS.exploreRounds - result.explore.rounds.length;
          show(header('explore'),
            h('p', null, 'Set the controls (0–3), then run a round to see how the readings change. ' + left + (left === 1 ? ' round' : ' rounds') + ' left.'),
            sliders(),
            h('div', { class: 'actions' },
              h('button', { class: 'secondary', disabled: left <= 0, onclick: function () {
                if (ctx.finished) return;
                apply();
                result.explore.rounds.push({ x: x.slice(), y: y.slice() });
                rows.push({ label: String(result.explore.rounds.length), x: x.slice(), y: y.slice() });
                save();
                exploreView();
              } }, 'Run a round'),
              h('button', { class: 'link-btn', onclick: function () {
                y = def.start.slice();
                result.explore.resets++;
                rows.push({ label: 'Reset', y: y.slice() });
                exploreView();
              } }, 'Reset readings to the start')),
            table(rows),
            h('div', { class: 'actions' },
              h('button', { class: 'primary', onclick: function () {
                result.phaseMs.explore = Math.round(performance.now() - phaseStart);
                phaseStart = performance.now();
                modelView();
              } }, 'I am ready to say what I found')));
        }

        /* phase 2: which links exist? */
        function modelView() {
          const boxes = [];
          const rowsEl = [];
          inNames.forEach(function (inName, i) {
            outNames.forEach(function (outName, j) {
              const box = h('input', { type: 'checkbox' });
              boxes.push({ key: 'x' + i + 'y' + j, box: box, truth: def.effects[i][j] !== 0 });
              rowsEl.push(h('label', { class: 'check' }, box, h('span', null, inName + ' changes ' + outName)));
            });
          });
          outNames.forEach(function (outName, j) {
            const box = h('input', { type: 'checkbox' });
            boxes.push({ key: 'self' + j, box: box, truth: def.drift[j] !== 0 });
            rowsEl.push(h('label', { class: 'check' }, box, h('span', null, outName + ' changes by itself, even with every control at 0')));
          });
          show(header('what did you find?'),
            h('p', null, 'Tick every statement you think is true. Leave the others empty.'),
            h('div', { class: 'sys-model' }, rowsEl),
            table(rows),
            h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: function () {
              const answers = {};
              let correct = 0;
              boxes.forEach(function (b) { answers[b.key] = b.box.checked; if (b.box.checked === b.truth) correct++; });
              result.model = { answers: answers, correct: correct, total: boxes.length };
              result.phaseMs.model = Math.round(performance.now() - phaseStart);
              phaseStart = performance.now();
              y = def.start.slice();
              x.fill(0);
              rows = [{ label: 'Start', y: y.slice() }];
              result.control = { targets: def.targets.slice(), rounds: [] };
              save();
              controlView();
            } }, 'Next')));
        }

        /* phase 3: reach the targets */
        function controlView() {
          const used = result.control.rounds.length;
          const left = SD.SYSTEMS.controlRounds - used;
          const finished = left <= 0;
          show(header('reach the targets'),
            h('p', null, finished
              ? 'That was your last round.'
              : 'The readings are back at the start. Use the controls to bring ' + outNames[0] + ' to ' + def.targets[0] +
                ' and ' + outNames[1] + ' to ' + def.targets[1] + '. ' + left + (left === 1 ? ' round' : ' rounds') + ' left.'),
            finished ? null : sliders(),
            finished ? null : h('div', { class: 'actions' }, h('button', { class: 'secondary', onclick: function () {
              if (ctx.finished) return;
              apply();
              result.control.rounds.push({ x: x.slice(), y: y.slice() });
              rows.push({ label: String(result.control.rounds.length), x: x.slice(), y: y.slice() });
              if (result.control.rounds.length >= SD.SYSTEMS.controlRounds) {
                const distance = y.reduce(function (s, v, j) { return s + Math.abs(v - def.targets[j]); }, 0);
                result.control.final = y.slice();
                result.control.distance = distance;
                result.control.success = y.every(function (v, j) { return Math.abs(v - def.targets[j]) <= 1; });
                result.phaseMs.control = Math.round(performance.now() - phaseStart);
                result.rtMs = Math.round(performance.now() - step.t0);
              }
              save();
              controlView();
            } }, 'Run a round')),
            table(rows, def.targets),
            finished ? h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: done }, 'Next')) : null);
        }
        exploreView();
      }
      next();
    },

    /*
     * Dynamic assessment: pattern series with feedback, two graduated hints, and a
     * retry-or-skip choice after each hint. Items alternate high/low lens wrappers.
     */
    dynamic: function (spec, ctx) {
      const responses = [];
      ctx.record.data = { wrappers: session.wrappers, responses: responses };
      let index = 0, current = null;

      ctx.onCap = function () {
        if (current) {
          current.timedOut = true;
          current.rtMs = Math.round(performance.now() - current.t0);
          delete current.t0;
          responses.push(current);
        }
      };

      function next() {
        if (ctx.finished) return;
        if (index >= SD.DYNAMIC.length) { current = null; ctx.finish('complete'); return; }
        const item = SD.DYNAMIC[index];
        const w = wrapperFor(index);
        const pack = SD.PACKS[w.lens];
        const r = { itemId: item.id, kind: 'dynamic', lens: w.lens, wrapper: w.wrapper, level: 1, attempts: [],
          hintsShown: 0, retries: 0, skipped: false, solved: false, correct: false, t0: performance.now() };
        current = r;
        let tTry = performance.now();
        const feedback = h('div', { class: 'da-feedback', 'aria-live': 'polite' });
        const finishItem = function () {
          if (current !== r) return;
          r.rtMs = Math.round(performance.now() - r.t0);
          delete r.t0;
          responses.push(r);
          current = null;
          index++;
          save();
          next();
        };
        const buttons = item.options.map(function (text, i) {
          const btn = h('button', { class: 'option' }, text);
          btn.addEventListener('click', function () {
            if (ctx.finished || current !== r || btn.disabled) return;
            const right = i === item.answer;
            r.attempts.push({ choice: i, correct: right, rtMs: Math.round(performance.now() - tTry) });
            buttons.forEach(function (b) { b.disabled = true; });
            if (right) {
              r.solved = true;
              r.correct = r.attempts.length === 1;
              btn.classList.add('da-right-btn');
              feedback.replaceChildren(h('p', { class: 'da-right' }, 'Right!'),
                h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: finishItem }, 'Next puzzle')));
              save();
              return;
            }
            btn.classList.add('da-wrong');
            if (r.hintsShown < item.hints.length) {
              r.hintsShown++;
              feedback.replaceChildren(
                h('p', null, h('strong', null, 'Not quite. '), 'Hint: ' + item.hints[r.hintsShown - 1]),
                h('div', { class: 'actions' },
                  h('button', { class: 'primary', onclick: function () {
                    r.retries++;
                    tTry = performance.now();
                    buttons.forEach(function (b) { if (!b.classList.contains('da-wrong')) b.disabled = false; });
                    feedback.replaceChildren();
                  } }, 'Try again'),
                  h('button', { class: 'secondary', onclick: function () { r.skipped = true; finishItem(); } }, 'Skip this puzzle')));
            } else {
              r.answerShown = true;
              buttons[item.answer].classList.add('da-right-btn');
              feedback.replaceChildren(h('p', null, 'The answer is ' + item.options[item.answer] + '. ' + item.explain),
                h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: finishItem }, 'Next puzzle')));
            }
            save();
          });
          return btn;
        });
        show(
          h('p', { class: 'eyebrow' }, 'Pattern ' + (index + 1) + ' · ' + pack.label),
          h('p', { class: 'muted' }, (item.type === 'num' ? pack.seriesNum : pack.seriesLetter) + ':'),
          h('h2', { class: 'series' }, item.series),
          h('p', null, 'What comes next?'),
          h('div', { class: 'options' }, buttons),
          feedback
        );
      }
      next();
    },

    /*
     * Open sandbox (Voluntary Persistence): 5 minutes plus all time saved earlier.
     * The student chooses between puzzles in their high lens, puzzles in their low lens,
     * story files, or rest, and can switch at any time. Ends by itself.
     */
    openSandbox: function (spec, ctx) {
      const w = session.wrappers;
      const leftoverMode = spec.mode === 'leftover';
      const data = { mode: leftoverMode ? 'leftover' : 'open', durationMs: ctx.record.capSec * 1000, savedMs: savedTimeMs(),
        wrappers: w || null, segments: [], puzzles: [], reads: [] };
      const stories = spec.stories ? spec.stories.map(function (id) { return SD.SCENARIO_BY_ID[id]; })
        : SD.SCENARIOS.filter(function (sc) { return !sc.fresh; });
      ctx.record.data = data;
      const t0 = performance.now();
      const endAt = t0 + data.durationMs;
      const pool = SD.CHAINING_B.sandbox.slice();
      let segment = null;

      const now = function () { return Math.round(performance.now() - t0); };
      function open(activity, lens, wrapper) {
        close();
        segment = { activity: activity, lens: lens || null, wrapper: wrapper || null, startMs: now() };
      }
      function close() {
        if (segment) { segment.endMs = now(); data.segments.push(segment); segment = null; save(); }
      }
      const timeLeft = h('p', { class: 'muted' });
      const tick = function () { timeLeft.textContent = 'Time left in this session: ' + fmtTime(endAt - performance.now()); };
      const clock = setInterval(tick, 500);
      tick();
      ctx.onCap = function () { clearInterval(clock); close(); };
      const back = function () { return h('div', { class: 'actions' }, h('button', { class: 'secondary', onclick: menu }, 'Back to the choices')); };

      const choices = shuffle((leftoverMode ? [] : [
        { id: 'puzzles-high', title: 'Puzzles: ' + SD.PACKS[w.high].label, text: 'Logic puzzles on this topic.', go: function () { puzzles(w.high, 'high'); } },
        { id: 'puzzles-low', title: 'Puzzles: ' + SD.PACKS[w.low].label, text: 'Logic puzzles on this topic.', go: function () { puzzles(w.low, 'low'); } }
      ]).concat([
        { id: 'files', title: 'Story files', text: 'Read any of the files from the investigation stories.', go: files },
        { id: 'rest', title: 'Rest', text: 'Take a quiet break until the session ends.', go: rest }
      ]));
      data.menuOrder = choices.map(function (c) { return c.id; });

      function menu() {
        if (ctx.finished) return;
        open('menu');
        show(
          h('p', { class: 'eyebrow', text: 'Free time' }),
          h('h2', { text: leftoverMode ? 'You have finished all the tasks' : 'What would you like to do?' }),
          leftoverMode ? h('p', null, 'There is some time left in this session. Until it ends, you can read story files or rest. You can switch whenever you like.') : null,
          timeLeft,
          h('div', { class: 'choice-grid' }, choices.map(function (c) {
            return h('button', { class: 'option choice-card', onclick: c.go }, h('strong', null, c.title), h('span', { class: 'muted small' }, c.text));
          }))
        );
      }

      function puzzles(lens, wrapper) {
        if (ctx.finished) return;
        if (!segment || segment.activity !== 'puzzles' || segment.lens !== lens) open('puzzles', lens, wrapper);
        const label = SD.PACKS[lens].label;
        if (!pool.length) {
          show(h('p', { class: 'eyebrow' }, 'Free time · ' + label), h('h2', { text: 'All done' }),
            h('p', null, 'You have done all the bonus puzzles. Choose something else.'), timeLeft, back());
          return;
        }
        const item = SD.wrapChaining(pool[0], lens);
        const ts = performance.now();
        show(
          h('p', { class: 'eyebrow' }, 'Free time · puzzles · ' + label),
          timeLeft,
          h('ul', { class: 'rules' }, item.rules.map(function (r) { return h('li', null, r); })),
          h('h2', { class: 'question', text: item.question }),
          h('div', { class: 'options' }, item.options.map(function (text, i) {
            return h('button', { class: 'option', onclick: function () {
              if (ctx.finished) return;
              data.puzzles.push({ itemId: item.id, template: item.template, lens: lens, wrapper: wrapper, choice: i,
                correct: i === item.answer, rtMs: Math.round(performance.now() - ts) });
              pool.shift();
              save();
              puzzles(lens, wrapper);
            } }, text);
          })),
          back());
      }

      function files() {
        open('files');
        show(
          h('p', { class: 'eyebrow', text: 'Free time · story files' }),
          h('h2', { text: 'Story files' }),
          timeLeft,
          h('div', { class: 'sandbox' }, stories.map(function (scenario) {
            return h('details', { class: 'sandbox-story' }, h('summary', null, scenario.title),
              shuffle(scenario.dossiers).map(function (d) {
                const detail = h('p', { class: 'opened-detail', hidden: true }, d.detail);
                const btn = h('button', { class: 'sandbox-file', 'aria-expanded': 'false', onclick: function () {
                  if (!detail.hidden || ctx.finished) return;
                  detail.hidden = false;
                  btn.setAttribute('aria-expanded', 'true');
                  data.reads.push({ scenarioId: scenario.id, lens: d.lens, tMs: now() });
                  save();
                } }, d.teaser);
                return h('div', { class: 'sandbox-item' }, btn, detail);
              }));
          })),
          back());
      }

      function rest() {
        open('rest');
        show(h('p', { class: 'eyebrow', text: 'Free time' }), h('h2', { text: 'Rest' }),
          h('p', null, 'Take a break. The session ends by itself when the time runs out.'), timeLeft, back());
      }

      menu();
    },

    /* Generic keyed multiple-choice items (Session 4: feedback-loop and second-order items). */
    items: function (spec, ctx) {
      const items = SD.ITEM_SETS[spec.set];
      ctx.record.data.set = spec.set;
      runItems(ctx, items, {
        eyebrow: function (i) { return (spec.eyebrow || 'Question') + ' ' + (i + 1) + ' of ' + items.length; },
        stem: function (item) {
          return [h('p', { class: 'premise' }, item.text), h('h2', { class: 'question', text: item.question })];
        }
      });
    },

    /*
     * Creativity (exploratory). Three free-text tasks, each with its own short timer
     * (scaled like every cap). Text is saved as it is typed.
     */
    creativity: function (spec, ctx) {
      const tasks = SD.CREATIVITY;
      const results = [];
      ctx.record.data = { tasks: results };
      let index = 0, timer = null, current = null;

      ctx.onCap = function () {
        clearTimeout(timer);
        if (current && !current.endedBy) { current.endedBy = 'block-cap'; current.durationMs = Math.round(performance.now() - current.t0); delete current.t0; }
      };

      function ideas(text) { return text.split('\n').filter(function (l) { return l.trim(); }).length; }

      function next() {
        if (ctx.finished) return;
        if (index >= tasks.length) { current = null; ctx.finish('complete'); return; }
        const task = tasks[index];
        const r = { taskId: task.id, type: task.type, text: '', ideas: 0, words: 0, firstKeyMs: null, t0: performance.now() };
        current = r;
        results.push(r);
        const finishTask = function (how) {
          if (current !== r || ctx.finished) return;
          clearTimeout(timer);
          r.endedBy = how;
          r.durationMs = Math.round(performance.now() - r.t0);
          delete r.t0;
          current = null;
          index++;
          save();
          next();
        };
        const capMs = Math.max(5, Math.round(task.sec * CAP_SCALE)) * 1000; /* the task timers are the real limit; the block cap is a safety net */
        timer = setTimeout(function () { finishTask('task-timer'); }, capMs);
        const box = h('textarea', { class: 'answer-box', rows: '8', placeholder: task.placeholder, 'aria-label': task.title });
        const count = h('p', { class: 'muted small' }, '');
        box.addEventListener('input', function () {
          r.text = box.value;
          r.ideas = ideas(box.value);
          r.words = box.value.trim() ? box.value.trim().split(/\s+/).length : 0;
          if (r.firstKeyMs === null) r.firstKeyMs = Math.round(performance.now() - r.t0);
          count.textContent = task.type === 'combinatorial' ? r.words + (r.words === 1 ? ' word' : ' words')
            : r.ideas + (r.ideas === 1 ? ' line' : ' lines');
          save();
        });
        const figure = task.type === 'visual' ? creativityFigure() : null;
        show(
          h('p', { class: 'eyebrow' }, 'Creative task ' + (index + 1) + ' of ' + tasks.length),
          h('h2', { text: task.title }),
          h('p', null, task.prompt),
          figure,
          box,
          count,
          h('p', { class: 'muted small' }, 'This task moves on by itself after ' + Math.round(capMs / 1000) + ' seconds.'),
          h('div', { class: 'actions' },
            h('button', { class: 'primary', onclick: function () { finishTask('button'); } },
              index + 1 < tasks.length ? 'Next task' : 'I have finished'))
        );
        box.focus();
      }
      next();
    },

    /* Self-report interest check: validation only, never scored into any profile. */
    selfReport: function (spec, ctx) {
      const items = shuffle(SD.SELF_REPORT.items);
      const answers = {};
      const responses = [];
      ctx.record.data = { order: items.map(function (i) { return i.id; }), responses: responses };
      const t0 = performance.now();
      const scale = SD.SELF_REPORT.scale;
      const finishBtn = h('button', { class: 'primary', disabled: true }, 'Finish');
      const left = h('p', { class: 'muted small', 'aria-live': 'polite' });
      const updateLeft = function () {
        const n = items.length - responses.length;
        left.textContent = n ? n + (n === 1 ? ' activity' : ' activities') + ' left' : 'All done.';
        finishBtn.disabled = n > 0;
      };
      const rows = items.map(function (item) {
        const name = 'sr-' + item.id;
        return h('fieldset', { class: 'sr-row' },
          h('legend', null, item.text),
          h('div', { class: 'sr-scale' }, scale.map(function (label, k) {
            const input = h('input', { type: 'radio', name: name, value: String(k + 1) });
            input.addEventListener('change', function () {
              if (ctx.finished) return;
              const rec = { itemId: item.id, lens: item.lens, rating: k + 1, tMs: Math.round(performance.now() - t0) };
              if (answers[item.id]) { rec.changedFrom = answers[item.id].rating; responses.splice(responses.indexOf(answers[item.id]), 1); }
              answers[item.id] = rec;
              responses.push(rec);
              updateLeft();
              save();
            });
            return h('label', { class: 'sr-option' }, input, h('span', null, label));
          })));
      });
      finishBtn.addEventListener('click', function () { if (!ctx.finished) ctx.finish('complete'); });
      updateLeft();
      show(
        h('p', { class: 'eyebrow', text: 'What do you like doing?' }),
        h('h2', { text: 'How much would you like doing each of these?' }),
        rows,
        left,
        h('div', { class: 'actions' }, finishBtn)
      );
    },

    end: function (spec, ctx) {
      session.status = 'complete';
      session.endedAt = iso();
      ctx.finish('complete');
      SD.store.finishCurrent(session);
      session = null;
      show(
        h('h1', { text: 'Thank you!' }),
        h('p', null, 'You have finished ' + sessionName(plan) + '.'),
        plan.final && plan.id !== 'Q' ? h('p', null, 'That was the last session. Thank you for taking part.') : null,
        h('p', { class: 'muted' }, 'Your answers are saved in this browser only. Your indication is on a separate page, and it compares you only with yourself.'),
        plan.final && SD.CONFIG && SD.CONFIG.shareUrl && SD.store.isAdult(SD.store.getAge())
          ? h('p', { class: 'muted' }, 'On the results page you can also choose to share your answers anonymously, to help improve the puzzles.') : null,
        h('div', { class: 'backup-box' },
          h('p', { class: 'small' }, h('strong', null, 'Save a backup. '),
            plan.final ? 'Keep a copy of your answers in a file, in case this browser’s data is cleared.'
              : 'If you might do the next session on a different device or browser, or if this browser’s data might be cleared, save a backup file now and load it at the start of the next session.'),
          SD.backup.saveButton('Save a backup file')),
        h('div', { class: 'actions' },
          h('button', { class: plan.final ? 'primary' : 'secondary', onclick: function () { location.href = 'results.html'; } },
            plan.final ? 'See your indication' : 'See your indication so far'),
          h('button', { class: 'secondary', onclick: startScreen }, 'Back to the start'))
      );
    }
  };

  /* ---------- start screen ---------- */

  function startSession(planId) {
    const code = SD.store.personId();
    plan = SD.PLANS[planId];
    const wrappers = plan.wrappers ? computeWrappers(code) : null;
    session = {
      schema: 'sd-proto-1',
      id: uid(),
      participantCode: code,
      ageBand: SD.store.getAge(),
      plan: plan.id,
      demo: CAP_SCALE !== 1,
      timeScale: CAP_SCALE,
      startedAt: iso(),
      status: 'in_progress',
      screen: { width: window.innerWidth, height: window.innerHeight },
      blocks: []
    };
    if (wrappers) session.wrappers = wrappers;
    save();
    runPlan(0);
  }

  /* Suggested days after the previous session (protocol: weeks 0, 1, 2 and 4–5). */
  const GAP_DAYS = { S2: 7, S3: 7, S4: 14 };
  const GAP_REASON = {
    S2: 'it checks what you remember after about a week',
    S3: 'the sessions are spread out on purpose',
    S4: 'it checks which interests last over several weeks'
  };
  const planOf = function (s) { return s.plan === 'S1_PROTO' ? 'S1' : s.plan; };
  const shortDate = function (t) { return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
  const capital = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };

  function startScreen() {
    const abandoned = SD.store.recoverAbandoned();
    const mine = SD.store.mine();
    const doneOf = function (id) {
      return mine.filter(function (s) { return planOf(s) === id && s.status === 'complete'; })
        .sort(function (a, b) { return Date.parse(a.startedAt) - Date.parse(b.startedAt); }).pop() || null;
    };
    const completed = PLAN_IDS.filter(doneOf);
    const fullStarted = mine.some(function (s) { return PLAN_IDS.includes(planOf(s)); });
    const nextId = PLAN_IDS.find(function (id) { return !doneOf(id); }) || null;
    const quickDone = doneOf('Q');
    const requested = params.get('session') ? 'S' + params.get('session') : null;
    const hasQuick = !!SD.PLANS.Q;   /* false only if a cached page is missing content-quick.js */
    let mode = !hasQuick || (requested && PLAN_IDS.includes(requested)) ? 'full' : params.get('quick') ? 'quick' : fullStarted ? 'full' : 'quick';
    let chosen = PLAN_IDS.includes(requested) ? requested : (nextId || 'S1');

    /* Age */
    const age = h('select', { id: 'age' },
      h('option', { value: '' }, 'Choose…'),
      SD.store.AGE_BANDS.map(function (b) { return h('option', { value: b.id, selected: SD.store.getAge() === b.id }, b.label); }));
    const ageNote = h('p', { class: 'muted small', 'aria-live': 'polite' });

    /* Version */
    const modeRadio = function (id, title, text) {
      const input = h('input', { type: 'radio', name: 'mode', value: id, checked: mode === id });
      input.addEventListener('change', function () { mode = id; update(); });
      return h('label', { class: 'check mode-option' }, input, h('span', null, h('strong', null, title), h('br'), h('span', { class: 'muted small' }, text)));
    };
    const modes = !hasQuick ? null : h('fieldset', { class: 'plan-pick' }, h('legend', { class: 'field-label' }, 'Which version?'),
      modeRadio('quick', 'Quick version', 'One sitting of about 45 minutes. Your indication is ready straight away.'),
      modeRadio('full', 'Full version', 'Four sessions of about 45 minutes, spread over five weeks. More precise, and it also checks memory after a week and whether your interests last.'));

    /* Full-version session picker */
    const radios = PLAN_IDS.map(function (id) {
      const input = h('input', { type: 'radio', name: 'plan', value: id, checked: id === chosen });
      input.addEventListener('change', function () { chosen = id; update(); });
      const done = doneOf(id);
      return h('label', { class: 'check' }, input, h('span', null,
        sessionName(SD.PLANS[id]) + ' (' + PLAN_WEEKS[id] + ')' + (done ? ' · done ' + shortDate(done.endedAt || done.startedAt) : '')));
    });
    const fullProgress = h('p');
    if (fullStarted) {
      fullProgress.append(h('strong', null, 'Welcome back. '), completed.length
        ? 'You have done ' + completed.map(function (id) { return sessionName(SD.PLANS[id]) + ' (' + shortDate(doneOf(id).endedAt || doneOf(id).startedAt) + ')'; }).join(', ') + '. '
        : 'You started a session earlier but did not finish it. ',
        nextId ? 'Next is ' + sessionName(SD.PLANS[nextId]) + ' (' + PLAN_WEEKS[nextId] + ').' : 'You have done all four sessions.');
    } else fullProgress.textContent = 'Start with Session 1. This browser remembers your progress, so there is nothing to sign up for or remember.';
    const fullBox = h('div', { class: 'mode-box' }, fullProgress,
      h('details', { class: 'plan-other', open: !!requested && chosen !== nextId },
        h('summary', null, nextId ? 'Choose a different session' : 'Do a session again'),
        h('fieldset', { class: 'plan-pick' }, h('legend', { class: 'visually-hidden' }, 'Which session?'), radios)));
    const quickBox = h('div', { class: 'mode-box' }, h('p', null, quickDone
      ? 'You did the quick version on ' + shortDate(quickDone.endedAt || quickDone.startedAt) + '. Doing it again replaces it in your indication.'
      : 'Everything happens in one go, so set aside about 45 minutes somewhere quiet.'));

    const hint = h('p', { class: 'muted small', 'aria-live': 'polite' });
    const agree = h('input', { id: 'agree', type: 'checkbox' });
    const agreeText = h('span');
    const startBtn = h('button', { class: 'primary', disabled: true });

    function update() {
      const a = age.value;
      const tooYoung = a === 'under13';
      ageNote.textContent = tooYoung ? 'Study Signals is for people aged 13 and over. Thank you for your interest.' : '';
      agreeText.textContent = !a || SD.store.isAdult(a) ? 'I agree to take part.' : 'I agree to take part, and my parent or guardian knows I am doing this.';
      fullBox.hidden = mode !== 'full';
      quickBox.hidden = mode !== 'quick';
      const planId = mode === 'quick' ? 'Q' : chosen;
      startBtn.textContent = 'Start ' + sessionName(SD.PLANS[planId]);
      startBtn.disabled = !a || tooYoung || !agree.checked;

      let text = '';
      if (mode === 'full') {
        const has = function (id) { return !!doneOf(id) || mine.some(function (s) { return planOf(s) === id; }); };
        const elsewhere = ' If you did it on another device or browser, load your backup file below.';
        if (doneOf(chosen)) text = 'You have already done ' + sessionName(SD.PLANS[chosen]) + '. Doing it again adds a second copy; your indication uses the most recent one.';
        else if (chosen === 'S2' && !has('S1')) text = 'Session 1 is not saved in this browser. That is fine: the time since Session 1 will be saved as unknown.' + elsewhere;
        else if (chosen === 'S3' && !has('S1') && !has('S2')) text = 'Sessions 1–2 are not saved in this browser. Session 3 will still run, but its puzzle topics will be picked at random.' + elsewhere.replace('did it', 'did them');
        else if (chosen === 'S4' && !has('S2')) text = 'Session 2 is not saved in this browser. Session 4 will still run, but the open problem will start from a blank page.' + elsewhere;
        else {
          const prevId = PLAN_IDS[PLAN_IDS.indexOf(chosen) - 1];
          const prev = prevId ? doneOf(prevId) : null;
          if (prev && GAP_DAYS[chosen]) {
            const days = Math.floor((Date.now() - Date.parse(prev.endedAt || prev.startedAt)) / 86400000);
            if (days < GAP_DAYS[chosen]) {
              text = sessionName(SD.PLANS[chosen]) + ' is meant for about ' + (GAP_DAYS[chosen] === 7 ? 'a week' : 'two weeks') + ' after ' +
                sessionName(SD.PLANS[prevId]) + ', because ' + GAP_REASON[chosen] + '. It has been ' +
                (days === 0 ? 'less than a day' : days + (days === 1 ? ' day' : ' days')) + '. You can start now, but waiting gives a truer result.';
            }
          }
        }
        if (!text && quickDone) text = 'Your indication will use the full version once you start it, instead of your quick version.';
      } else if (fullStarted) {
        text = 'Your indication uses whichever version you took most recently, so finishing the quick version replaces your full-version results there. Your full-version sessions stay saved.';
      }
      hint.textContent = text;
    }
    age.addEventListener('change', function () { if (age.value) SD.store.setAge(age.value); update(); });
    agree.addEventListener('change', update);
    startBtn.addEventListener('click', function () {
      if (startBtn.disabled) return;
      startSession(mode === 'quick' ? 'Q' : chosen);
    });

    const resultsReady = quickDone || completed.length === PLAN_IDS.length;
    show(
      h('p', { class: 'eyebrow', text: 'Prototype · not a real assessment' }),
      h('h1', { text: 'Study Signals' }),
      h('p', null, 'Puzzles and short stories that give you an indication of which broad directions of study or work may suit you best right now. It compares you only with yourself, it is not a verdict, and it comes with no guarantee of correctness.'),
      abandoned ? h('p', { class: 'notice' }, 'An unfinished session from earlier was saved as incomplete.') : null,
      resultsReady ? h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: function () { location.href = 'results.html'; } }, 'See your indication')) : null,
      h('label', { for: 'age', class: 'field-label' }, 'Your age'),
      h('p', { class: 'muted small' }, 'This changes nothing in the tasks. It is kept with your answers in this browser.'),
      age, ageNote,
      modes,
      fullBox, quickBox,
      hint,
      h('label', { class: 'check' }, agree, agreeText),
      h('div', { class: 'actions' }, startBtn),
      h('div', { class: 'backup-box' },
        h('p', { class: 'small' }, h('strong', null, 'Continuing on a different device or browser? '),
          'Load the backup file you saved at the end of your last session, and this browser picks up where you left off.'),
        SD.backup.loadControl(startScreen, { asPerson: true })),
      h('p', { class: 'footer-links' }, h('a', { href: 'results.html' }, 'See your indication'), ' · ', h('a', { href: 'privacy.html' }, 'Privacy'), ' · ', h('a', { href: 'researcher.html' }, 'Researcher: view and export saved data'))
    );
    update();
  }

  window.addEventListener('beforeunload', function (event) {
    if (session && session.status === 'in_progress') {
      event.preventDefault();
      event.returnValue = '';
    }
  });

  startScreen();
})();
