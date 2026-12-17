/*
 * Researcher page: raw summaries and exports of sessions saved on this device.
 * These are raw tallies for checking the prototype, not profiles of students.
 */
(function () {
  'use strict';
  const SD = window.SD;
  const { h, download } = SD.util;
  const root = document.getElementById('root');

  function blocksOfType(session, type) {
    return session.blocks.filter(function (b) { return b.type === type; });
  }

  function summarise(session) {
    const warm = blocksOfType(session, 'warmup')[0];
    const trials = warm ? warm.data.trials || [] : [];
    const lensCounts = {};
    SD.LENSES.forEach(function (l) { lensCounts[l.id] = 0; });
    blocksOfType(session, 'interest').forEach(function (b) {
      (b.data.scenarios || []).forEach(function (s) {
        s.picks.forEach(function (p) { lensCounts[p.lens] = (lensCounts[p.lens] || 0) + 1; });
      });
    });
    function score(filter, keep) {
      const answered = [];
      session.blocks.filter(filter).forEach(function (b) {
        (b.data.responses || []).forEach(function (r) { if (!r.timedOut && (!keep || keep(r))) answered.push(r); });
      });
      const right = answered.filter(function (r) { return r.correct; }).length;
      return session.blocks.some(filter) ? right + '/' + answered.length : '–';
    }
    const sandboxViews = blocksOfType(session, 'sandbox').reduce(function (n, b) { return n + (b.data.views || []).length; }, 0);
    const efforts = blocksOfType(session, 'effort').map(function (b) {
      return b.data && b.data.rating ? b.data.rating : '–';
    });
    return {
      warmCorrect: trials.filter(function (t) { return t.correct; }).length,
      warmTotal: trials.length,
      lensCounts: lensCounts,
      chaining: score(function (b) { return b.type === 'chaining' || b.type === 'wrappedChaining'; },
        function (r) { return r.kind !== 'offer'; }),
      systems: systemsSummary(session),
      creativity: creativitySummary(session),
      selfReport: selfReportSummary(session),
      patterns: patternsSummary(session),
      persistence: persistenceSummary(session),
      sandboxTime: sandboxTime(session),
      spatial: score(function (b) { return b.type === 'spatial'; }),
      judgment: score(function (b) { return b.type === 'judgment'; }, function (r) { return r.kind === 'subtext'; }),
      m1: score(function (b) { return b.type === 'recall' && b.data.system === 'M1'; }),
      m2: score(function (b) { return b.type === 'recall' && b.data.system === 'M2'; }),
      m3: score(function (b) { return b.type === 'recall' && b.data.system === 'M3'; }),
      fc: forcedChoiceTally(session),
      infoTests: infoTests(session),
      openWords: openWords(session),
      sandboxViews: sandboxViews,
      efforts: efforts
    };
  }

  /* ---------- Session 3 ---------- */
  function systemsSummary(session) {
    const block = blocksOfType(session, 'systems')[0];
    if (!block) return '–';
    const machines = (block.data.systems || []).filter(function (x) { return x.kind === 'system' && x.model; });
    const right = machines.reduce(function (n, m) { return n + m.model.correct; }, 0);
    const total = machines.reduce(function (n, m) { return n + m.model.total; }, 0);
    const hit = machines.filter(function (m) { return m.control && m.control.success; }).length;
    const loops = blocksOfType(session, 'items')[0];
    const loopText = loops ? ', loops ' + (loops.data.responses || []).filter(function (r) { return r.correct; }).length + '/' +
      (loops.data.responses || []).filter(function (r) { return !r.timedOut; }).length : '';
    return 'links ' + right + '/' + total + ', targets ' + hit + '/' + machines.length + loopText;
  }

  /* Session 4 creativity: lines (ideas) per task, or words for the invention. Raw counts, not scores. */
  function creativitySummary(session) {
    const block = blocksOfType(session, 'creativity')[0];
    if (!block) return '–';
    return (block.data.tasks || []).map(function (t) {
      return t.type === 'combinatorial' ? 'invent ' + t.words + 'w' : (t.type === 'visual' ? 'picture ' : 'reframe ') + t.ideas;
    }).join(' · ');
  }

  /* Session 4 self-report: mean rating (1–5) per lens. Validation only, never part of any profile. */
  function selfReportSummary(session) {
    const block = blocksOfType(session, 'selfReport')[0];
    if (!block) return '–';
    const sum = {}, n = {};
    (block.data.responses || []).forEach(function (r) { sum[r.lens] = (sum[r.lens] || 0) + r.rating; n[r.lens] = (n[r.lens] || 0) + 1; });
    return SD.LENSES.map(function (l) { return l.short + ' ' + (n[l.id] ? (sum[l.id] / n[l.id]).toFixed(1) : '–'); }).join(' · ');
  }

  function patternsSummary(session) {
    const block = blocksOfType(session, 'dynamic')[0];
    if (!block) return '–';
    const rs = (block.data.responses || []).filter(function (r) { return !r.timedOut; });
    const first = rs.filter(function (r) { return r.correct; }).length;
    const solved = rs.filter(function (r) { return r.solved; }).length;
    return 'first try ' + first + ', solved ' + solved + ' of ' + rs.length;
  }

  /* Go-deeper opt-ins and retry-after-hint, split by wrapper (protocol B4). */
  function persistenceSummary(session) {
    if (!session.wrappers) return '–';
    const c = { high: { acc: 0, off: 0, retry: 0, skip: 0 }, low: { acc: 0, off: 0, retry: 0, skip: 0 } };
    session.blocks.forEach(function (b) {
      const list = b.type === 'systems' ? b.data.systems || [] : b.data && b.data.responses || [];
      list.forEach(function (r) {
        if (!r.wrapper || !c[r.wrapper]) return;
        if (r.kind === 'offer' && !r.timedOut) { c[r.wrapper].off++; if (r.accepted) c[r.wrapper].acc++; }
        if (r.kind === 'dynamic') { c[r.wrapper].retry += r.retries || 0; if (r.skipped) c[r.wrapper].skip++; }
      });
    });
    return ['high', 'low'].map(function (k) {
      return k + ' (' + SD.LENSES.find(function (l) { return l.id === session.wrappers[k]; }).short + '): deeper ' +
        c[k].acc + '/' + c[k].off + ', retries ' + c[k].retry + ', skips ' + c[k].skip;
    }).join(' · ');
  }

  function sandboxTime(session) {
    const block = blocksOfType(session, 'openSandbox')[0];
    if (!block) return '–';
    if (block.endedBy === 'skipped-no-time') return 'no time left';
    const t = {};
    (block.data.segments || []).forEach(function (seg) {
      const k = seg.activity === 'puzzles' ? 'puzzles ' + seg.wrapper : seg.activity;
      t[k] = (t[k] || 0) + (seg.endMs - seg.startMs);
    });
    return Object.keys(t).map(function (k) { return k + ' ' + Math.round(t[k] / 1000) + 's'; }).join(' · ') +
      ' (of ' + Math.round(block.data.durationMs / 1000) + 's)';
  }

  /* Raw "most minus least" counts per lens. Within-person only; not a score. */
  function forcedChoiceTally(session) {
    const block = blocksOfType(session, 'forcedChoice')[0];
    if (!block) return '–';
    const t = {};
    (block.data.responses || []).forEach(function (r) {
      if (r.mostLens) t[r.mostLens] = (t[r.mostLens] || 0) + 1;
      if (r.leastLens) t[r.leastLens] = (t[r.leastLens] || 0) - 1;
    });
    return SD.LENSES.map(function (l) {
      const v = t[l.id] || 0;
      return l.short + ' ' + (v > 0 ? '+' : '') + v;
    }).join(' · ');
  }

  function infoTests(session) {
    const rounds = [];
    blocksOfType(session, 'judgment').forEach(function (b) {
      (b.data.responses || []).forEach(function (r) { if (r.kind === 'info' && !r.timedOut) rounds.push(r.tests); });
    });
    return rounds.length ? rounds.join(', ') : '–';
  }

  function openWords(session) {
    const block = blocksOfType(session, 'incubation')[0];
    if (!block) return '–';
    const words = function (t) { t = (t || '').trim(); return t ? t.split(/\s+/).length : 0; };
    if (block.data.revisit) {
      return (block.data.earlierText === null ? '? ' : words(block.data.earlierText) + ' ') + '→ ' + words(block.data.text);
    }
    return String(words(block.data.text));
  }

  const planName = function (s) { return s.plan === 'S1_PROTO' ? 'S1' : s.plan; };

  /* One row per response, for spreadsheets and analysis scripts. */
  function toCsv(sessions) {
    const header = ['session_id', 'participant_code', 'age_band', 'session_started', 'status', 'demo', 'block_type', 'block_id',
      'seq', 'item_or_scenario', 'kind', 'lens', 'position', 'level', 'choice', 'correct', 'timed_out', 'rt_ms', 'rating', 'delay_ms',
      'extra', 'text'];
    const rows = [header];
    sessions.forEach(function (s) {
      const base = [s.id, s.participantCode + '', s.ageBand || '', s.startedAt, s.status, s.demo];
      s.blocks.forEach(function (b) {
        const pre = base.concat([b.type, b.id]);
        const extraOf = function (r, keys) {
          const o = {};
          keys.forEach(function (k) { if (r[k] !== undefined && r[k] !== null) o[k] = r[k]; });
          return Object.keys(o).length ? JSON.stringify(o) : '';
        };
        if (b.type === 'warmup') {
          (b.data.trials || []).forEach(function (t, i) {
            rows.push(pre.concat([i + 1, t.a + '|' + t.b, '', '', '', '', t.choice, t.correct, '', t.rtMs, '', '', '', '']));
          });
        } else if (b.type === 'interest') {
          (b.data.scenarios || []).forEach(function (sc) {
            sc.picks.forEach(function (p, i) {
              rows.push(pre.concat([i + 1, sc.scenarioId, 'pick', p.lens, p.position, '', '', '', '', p.tMs, '', '', '', '']));
            });
          });
        } else if (b.type === 'sandbox') {
          (b.data.views || []).forEach(function (v, i) {
            rows.push(pre.concat([i + 1, v.scenarioId, 'free_view', v.lens, '', '', '', '', '', v.tMs, '', '', '', '']));
          });
        } else if (b.type === 'study') {
          rows.push(pre.concat([1, b.id.replace('study-', ''), 'study', '', '', '', '', '', b.endedBy === 'cap', b.durationMs, '', '', '', '']));
        } else if (b.type === 'forcedChoice') {
          (b.data.responses || []).forEach(function (r, i) {
            rows.push(pre.concat([i + 1, r.tripletId, 'fc', r.mostLens || '', '', '', r.most || '', '', r.timedOut ? true : '', r.rtMs, '', '',
              extraOf(r, ['least', 'leastLens', 'display', 'rtMostMs', 'undos']), '']));
          });
        } else if (b.type === 'systems') {
          (b.data.systems || []).forEach(function (m, i) {
            rows.push(pre.concat([i + 1, m.systemId, m.kind, m.lens || '', '', '', m.kind === 'offer' ? (m.accepted ? 1 : 0) : '',
              m.kind === 'system' && m.control && m.control.success !== undefined ? m.control.success : '', m.timedOut ? true : '', m.rtMs, '', '',
              JSON.stringify({ wrapper: m.wrapper, bonus: m.bonus, accepted: m.accepted, model: m.model, control: m.control,
                exploreRounds: m.explore ? m.explore.rounds.length : undefined, resets: m.explore ? m.explore.resets : undefined,
                phaseMs: m.phaseMs }), '']));
          });
        } else if (b.type === 'openSandbox') {
          let seq = 0;
          if (b.endedBy === 'skipped-no-time') {
            rows.push(pre.concat([1, '', 'skipped_no_time', '', '', '', '', '', '', 0, '', '', JSON.stringify({ mode: b.data.mode, savedMs: b.data.savedMs }), '']));
          }
          (b.data.segments || []).forEach(function (g) {
            rows.push(pre.concat([++seq, g.activity, 'segment', g.lens || '', '', '', '', '', '', g.endMs - g.startMs, '', '',
              JSON.stringify({ wrapper: g.wrapper, startMs: g.startMs, endMs: g.endMs }), '']));
          });
          (b.data.puzzles || []).forEach(function (q) {
            rows.push(pre.concat([++seq, q.itemId, 'sandbox_puzzle', q.lens, '', '', q.choice, q.correct, '', q.rtMs, '', '',
              JSON.stringify({ wrapper: q.wrapper }), '']));
          });
          (b.data.reads || []).forEach(function (r) {
            rows.push(pre.concat([++seq, r.scenarioId, 'sandbox_read', r.lens, '', '', '', '', '', r.tMs, '', '', '', '']));
          });
        } else if (b.type === 'incubation') {
          rows.push(pre.concat([1, b.data.problemId, b.data.revisit ? 'open_text_revisit' : 'open_text', '', '', '', '', '', b.endedBy === 'cap', b.durationMs, '',
            b.data.msSinceEarlier !== undefined && b.data.msSinceEarlier !== null ? b.data.msSinceEarlier : '',
            extraOf(b.data, ['firstKeyMs', 'inputEvents', 'submitted', 'revisit', 'earlierSource', 'earlierSessionId', 'thoughtAbout', 'earlierText']),
            b.data.text || '']));
        } else if (b.type === 'creativity') {
          (b.data.tasks || []).forEach(function (t, i) {
            rows.push(pre.concat([i + 1, t.taskId, 'creativity_' + t.type, '', '', '', '', '', t.endedBy !== 'button', t.durationMs, '', '',
              extraOf(t, ['ideas', 'words', 'firstKeyMs', 'endedBy']), t.text || '']));
          });
        } else if (b.type === 'selfReport') {
          (b.data.responses || []).forEach(function (r) {
            rows.push(pre.concat([b.data.order.indexOf(r.itemId) + 1, r.itemId, 'self_report', r.lens, '', '', '', '', '', r.tMs, r.rating, '',
              extraOf(r, ['changedFrom']), '']));
          });
        } else if (b.data && b.data.responses) {
          (b.data.responses || []).forEach(function (r, i) {
            rows.push(pre.concat([i + 1, r.itemId, r.kind || '', r.lens || '', '', r.level !== undefined ? r.level : (r.depth || ''),
              r.timedOut ? '' : r.choice, r.timedOut || r.correct === null ? '' : r.correct, r.timedOut ? true : '', r.rtMs, '',
              b.data.delayMs !== undefined && b.data.delayMs !== null ? b.data.delayMs : '',
              extraOf(r, ['tests', 'clues', 'cluesFor', 'testTimesMs', 'wrapper', 'template', 'bonus', 'accepted',
                'attempts', 'hintsShown', 'retries', 'skipped', 'solved', 'answerShown']), '']));
          });
        } else if (b.type === 'effort' && b.data && b.data.rating) {
          rows.push(pre.concat([1, b.about || '', 'effort', '', '', '', '', '', '', b.data.rtMs, b.data.rating, '', '', '']));
        }
      });
    });
    return rows.map(function (row) {
      return row.map(function (cell) {
        let text = cell === undefined || cell === null ? '' : String(cell);
        if (/^[=+\-@]/.test(text) && isNaN(Number(text))) text = "'" + text; // stop spreadsheets running typed text as a formula
        return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
      }).join(',');
    }).join('\n');
  }

  function render() {
    const sessions = SD.store.list();
    const inProgress = SD.store.getCurrent();
    const stamp = new Date().toISOString().slice(0, 10);

    const lensHeaders = SD.LENSES.map(function (l) { return h('th', { title: l.name }, l.short); });
    const rows = sessions.slice().reverse().map(function (s) {
      const sum = summarise(s);
      return h('tr', null,
        h('td', null, s.participantCode),
        h('td', null, planName(s)),
        h('td', null, new Date(s.startedAt).toLocaleString()),
        h('td', null, s.status + (s.demo ? ' (demo)' : '')),
        h('td', { class: 'num' }, sum.warmCorrect + '/' + sum.warmTotal),
        SD.LENSES.map(function (l) { return h('td', { class: 'num' }, String(sum.lensCounts[l.id])); }),
        h('td', { class: 'num' }, sum.chaining),
        h('td', { class: 'num' }, sum.spatial),
        h('td', { class: 'num' }, sum.judgment),
        h('td', { class: 'small-cell' }, sum.systems),
        h('td', { class: 'small-cell' }, sum.patterns),
        h('td', { class: 'num' }, sum.m1),
        h('td', { class: 'num' }, sum.m2),
        h('td', { class: 'num' }, sum.m3),
        h('td', { class: 'small-cell' }, sum.fc),
        h('td', { class: 'num' }, sum.infoTests),
        h('td', { class: 'num' }, sum.openWords),
        h('td', { class: 'small-cell' }, sum.creativity),
        h('td', { class: 'small-cell' }, sum.selfReport),
        h('td', { class: 'num' }, String(sum.sandboxViews)),
        h('td', { class: 'small-cell' }, sum.persistence),
        h('td', { class: 'small-cell' }, sum.sandboxTime),
        h('td', null, sum.efforts.join(' · ')));
    });

    root.replaceChildren(
      h('p', { class: 'eyebrow', text: 'Researcher view · prototype' }),
      h('h1', { text: 'Saved sessions on this device' }),
      h('p', { class: 'notice' },
        'Raw tallies for checking the prototype. These are not profiles: the instrument is not validated, and nothing here should be shown to a student as a result.'),
      h('p', null, sessions.length + (sessions.length === 1 ? ' saved session.' : ' saved sessions.') +
        (inProgress ? ' One session is still in progress in another tab or was left unfinished.' : '')),
      h('div', { class: 'actions' },
        h('button', { class: 'primary', disabled: sessions.length === 0, onclick: function () {
          download('study-signals-sessions-' + stamp + '.json', JSON.stringify(sessions, null, 2), 'application/json');
        } }, 'Download JSON'),
        h('button', { class: 'secondary', disabled: sessions.length === 0, onclick: function () {
          download('study-signals-responses-' + stamp + '.csv', toCsv(sessions), 'text/csv');
        } }, 'Download CSV'),
        h('button', { class: 'secondary', disabled: sessions.length === 0 && !inProgress, onclick: function () {
          if (confirm('Delete all saved sessions on this device? This cannot be undone. Download a copy first if you need one.')) {
            SD.store.clearAll();
            render();
          }
        } }, 'Delete all data'),
        SD.backup.loadControl(function () { render(); }, { multiple: true, csv: true, label: 'Load backup files or shared data (CSV)' })),
      h('p', { class: 'muted small' }, 'Shared data: in the Google Sheet, open the "shares" tab and use File > Download > Comma-separated values, then load that file here.'),
      sessions.length === 0 ? h('p', { class: 'muted' }, 'No sessions saved yet.') :
        h('div', { class: 'table-wrap' },
          h('table', null,
            h('thead', null,
              h('tr', null,
                h('th', { rowspan: '2', title: 'Made automatically for each browser; nobody types it' }, 'Person ID'),
                h('th', { rowspan: '2' }, 'Session'),
                h('th', { rowspan: '2' }, 'Started'),
                h('th', { rowspan: '2' }, 'Status'),
                h('th', { rowspan: '2' }, 'Warm-up'),
                h('th', { colspan: String(SD.LENSES.length) }, 'Files opened, by lens'),
                h('th', { colspan: '8' }, 'Right / answered'),
                h('th', { rowspan: '2', title: 'Times picked “most” minus times picked “least”, per lens. Within-person only.' }, 'Forced choice (most − least)'),
                h('th', { rowspan: '2', title: 'Number of tests run before deciding, in each information round' }, 'Info tests'),
                h('th', { rowspan: '2', title: 'Length of the open-problem answer. Session 4: Session 2 words → Session 4 words (? if Session 2 is not on this device). Group-level research only' }, 'Open problem (words)'),
                h('th', { rowspan: '2', title: 'Session 4: lines written for the picture and reframing tasks, words for the invention. Exploratory, raw counts only' }, 'Creativity'),
                h('th', { rowspan: '2', title: 'Session 4: mean like/dislike rating (1–5) per lens. Validation only, never part of any profile' }, 'Self-report (1–5)'),
                h('th', { rowspan: '2', title: 'Unopened story files read during free time' }, 'Free-time reads'),
                h('th', { rowspan: '2', title: 'Session 3: go-deeper opt-ins, retries and skips, split by high- and low-interest topic' }, 'Persistence by topic'),
                h('th', { rowspan: '2', title: 'Free time at the end of the session, seconds per activity. Session 3: 5 minutes plus saved time, scored as persistence. Other sessions: only leftover time, logged but not scored' }, 'Free-time use'),
                h('th', { rowspan: '2', title: 'One rating after each part, in session order' }, 'Effort (1–9)')),
              h('tr', null, lensHeaders,
                h('th', null, 'Logic'), h('th', null, 'Shapes'),
                h('th', { title: 'Keyed subtext items only; dilemmas have no answer key yet' }, 'Judgment'),
                h('th', { title: 'Machines: links ticked correctly, and machines brought to target. Session 4 adds the cause-and-effect questions (loops)' }, 'Systems'),
                h('th', { title: 'Session 3 pattern puzzles with hints' }, 'Patterns'),
                h('th', { title: 'Post office (rules + exceptions). Session 1: same day; Session 2: after 1 week' }, 'Mem M1'),
                h('th', { title: 'Town of Maru (timeline). Session 1: same day; Session 2: after 1 week' }, 'Mem M2'),
                h('th', { title: 'Creatures of Oru (hierarchy). Session 2: same day' }, 'Mem M3'))),
            h('tbody', null, rows))),
      h('p', { class: 'footer-links' }, h('a', { href: 'index.html' }, 'Back to the session start'))
    );
  }

  render();
})();
