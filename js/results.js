/*
 * Results page: an indication for one person, built from everything saved for their
 * person in this browser. Scoring is in scoring.js. Not a validated test.
 */
(function () {
  'use strict';
  const SD = window.SD;
  const { h } = SD.util;
  const root = document.getElementById('root');
  const S = SD.scoring;

  const ZONES = {
    flow: { name: 'Flow', text: 'Strong interest, and the thinking it uses felt easier for you. Deep work here is likely to feel lighter, and curiosity is likely to last.' },
    stretch: { name: 'Stretch', text: 'Strong interest, but the thinking it uses felt harder for you right now. It is open to you: expect it to take extra effort, and remember that these skills can be practised.' },
    toolkit: { name: 'Toolkit', text: 'The thinking felt easier, but the topics pulled you less. Treat these strengths as tools you can use in any path, not as a destination.' },
    lowsignal: { name: 'Low signal right now', text: 'Neither the interest nor the ease stood out. This often changes over the next year or two, so it is not a verdict.' },
    'pull-led': { name: 'Interest-led', text: 'Strong interest. The thinking it uses felt about the same as your other areas, so interest is the main signal here.' },
    'ease-led': { name: 'Ease-led', text: 'The thinking it uses felt easier for you, and your interest was about average.' },
    'pull-low': { name: 'Lower interest', text: 'Its topics pulled you less than your other areas, and the thinking it uses felt about average. Interests can change, so this is worth checking again later.' },
    'ease-low': { name: 'Felt harder', text: 'The thinking it uses felt harder for you right now, and your interest was about average. These skills can be practised.' },
    unclear: { name: 'No clear signal', text: 'Your interest and the ease of the thinking were both about your own average.' }
  };

  const ACCURACY = {
    higher: 'More right here than in your other areas.',
    lower: 'Fewer right here than in your other areas.',
    level: 'About the same as your other areas.',
    unclear: 'Not enough other areas to compare with yet.'
  };
  const EFFORT = {
    lighter: 'Felt lighter than your other areas.',
    heavier: 'Felt heavier than your other areas.',
    usual: 'Felt about as demanding as your other areas.',
    unknown: 'No effort ratings to compare yet.'
  };
  const EASE = {
    easier: ['Easier for you', 'ease-up'],
    harder: ['Harder for you right now', 'ease-down'],
    average: ['About your average', 'ease-mid'],
    mixed: ['Mixed', 'ease-mid'],
    unknown: ['Not enough data yet', 'ease-none']
  };
  const PULL = { high: 'Clearly high', low: 'Clearly low', middle: 'About average' };

  const pct = function (x) { return Math.round(x * 100) + '%'; };
  const secs = function (ms) { return Math.round(ms / 1000) + ' s'; };
  const lensShort = function (id) { return SD.LENSES.find(function (l) { return l.id === id; }).name; };

  /*
   * What the person is choosing. The scoring is the same for every choice (four broad
   * directions); a choice only changes what each direction is called and its examples.
   */
  const SYSTEMS = {
    general: { label: 'Broad directions (any age, any country)', unit: 'direction' },
    degree: {
      label: 'A university degree or college course', unit: 'family of degrees',
      notes: { physical: 'Degrees such as engineering, physics, maths, computer science, architecture',
        life: 'Degrees such as medicine, nursing, biology, pharmacy, environmental science',
        business: 'Degrees such as economics, business, accounting, finance',
        humanities: 'Degrees such as law, history, psychology, politics, literature, design' }
    },
    work: {
      label: 'A kind of work, or a career change', unit: 'field of work',
      notes: { physical: 'Work such as engineering, software, data, energy, manufacturing',
        life: 'Work such as healthcare, research, farming, conservation',
        business: 'Work such as finance, management, sales, running a business',
        humanities: 'Work such as law, teaching, policy, media, design, social work' }
    },
    india: {
      label: 'India: Class 11 streams', unit: 'Class 11 stream',
      names: { physical: 'Science (PCM)', life: 'Science (PCB)', business: 'Commerce', humanities: 'Humanities' },
      notes: { physical: 'Physics, Chemistry, Maths', life: 'Physics, Chemistry, Biology',
        business: 'Accountancy, Business Studies, Economics', humanities: 'History, Political Science, Geography, Psychology and more' }
    },
    uk: {
      label: 'UK: A-level choices', unit: 'group of A-levels',
      notes: { physical: 'A-levels such as Maths, Further Maths, Physics, Chemistry, Computer Science',
        life: 'A-levels such as Biology, Chemistry, Psychology, often with Maths',
        business: 'A-levels such as Economics, Business, Maths, Accounting',
        humanities: 'A-levels such as History, English Literature, Geography, Politics, Sociology, Art and Design' }
    },
    ib: {
      label: 'IB Diploma: Higher Level subjects', unit: 'set of Higher Level subjects',
      notes: { physical: 'HL subjects such as Physics, Chemistry, Mathematics, Computer Science',
        life: 'HL subjects such as Biology, Chemistry, Sports, Exercise and Health Science',
        business: 'HL subjects such as Economics, Business Management, Mathematics',
        humanities: 'HL subjects such as History, Global Politics, Geography, Psychology, Visual Arts' }
    },
    us: {
      label: 'US: high-school courses and college majors', unit: 'direction',
      notes: { physical: 'Courses such as AP Physics, AP Calculus, AP Computer Science; majors such as engineering, physics, maths',
        life: 'Courses such as AP Biology, AP Chemistry; majors such as biology, nursing, public health',
        business: 'Courses such as AP Economics, AP Statistics; majors such as business, economics, finance',
        humanities: 'Courses such as AP History, AP Government, AP Psychology; majors such as history, political science, design' }
    }
  };
  const SYSTEM_KEY = 'sd.system.v1';

  function guessSystem() {
    const age = SD.store.getAge();
    if (age === '18-24') return 'degree';
    if (SD.store.isAdult(age)) return 'work';
    let zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* ignore */ }
    if (zone === 'Asia/Kolkata' || zone === 'Asia/Calcutta') return 'india';
    if (zone === 'Europe/London') return 'uk';
    return 'general';
  }

  function currentSystem() {
    let id = null;
    try { id = localStorage.getItem(SYSTEM_KEY); } catch (e) { /* ignore */ }
    return SYSTEMS[id] ? id : guessSystem();
  }

  function systemPicker() {
    const current = currentSystem();
    const select = h('select', { id: 'res-system' }, Object.keys(SYSTEMS).map(function (id) {
      return h('option', { value: id, selected: id === current }, SYSTEMS[id].label);
    }));
    select.addEventListener('change', function () {
      try { localStorage.setItem(SYSTEM_KEY, select.value); } catch (e) { /* ignore */ }
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
      const again = document.getElementById('res-system');
      if (again) again.focus();
    });
    return h('p', { class: 'res-system' }, h('label', { for: 'res-system' }, 'What are you choosing? '), select);
  }

  const dirName = function (p) { const sys = SYSTEMS[currentSystem()]; return (sys.names && sys.names[p.id]) || p.name; };
  const dirNote = function (p) { const sys = SYSTEMS[currentSystem()]; return (sys.notes && sys.notes[p.id]) || p.note; };

  function render() {
    const all = SD.store.list();
    const code = SD.store.personId();

    const head = [
      h('p', { class: 'eyebrow', text: 'Study Signals · prototype' }),
      h('h1', { text: 'Your indication' }),
      h('p', { class: 'notice' },
        h('strong', null, 'An indication, not a verdict. '),
        'This is an unvalidated prototype with no guarantee of correctness. It compares you only with yourself, never with other people, and it should not be used on its own to choose what to study or what work to do. Talk it over with people who know you well.')
    ];

    const prof = S.profile(all, code);
    if (!prof.sessionsUsed.length) {
      show(head, h('p', { class: 'muted' }, 'You have not done any sessions in this browser yet. If you did them on another device or browser, load your backup file here.'),
        h('div', { class: 'actions' },
          h('a', { class: 'link-btn', href: 'index.html' }, 'Go to the sessions'),
          SD.backup.loadControl(render, { asPerson: true })));
      return;
    }
    show(head,
      coverage(prof),
      fitMap(prof),
      interestSection(prof),
      thinkingSection(prof),
      extrasSection(prof),
      SD.share ? SD.share.box(currentSystem) : null,
      notIncluded(),
      h('div', { class: 'actions no-print' },
        h('button', { class: 'secondary', onclick: function () { window.print(); } }, 'Print or save as PDF'),
        SD.backup.saveButton('Save a backup file'),
        SD.backup.loadControl(render, { asPerson: true, label: 'Load a backup file' }),
        h('a', { class: 'link-btn', href: 'index.html' }, 'Back to the sessions'))
    );
  }

  function show() {
    root.replaceChildren(...Array.from(arguments).flat(Infinity).filter(Boolean));
  }

  function coverage(prof) {
    const names = { S1: 'Session 1', S2: 'Session 2', S3: 'Session 3', S4: 'Session 4', Q: 'the quick version' };
    const used = prof.sessionsUsed.map(function (s) { return names[s.plan] + (s.status === 'complete' ? '' : ' (unfinished)'); });
    let note = null;
    if (prof.mode === 'quick') {
      note = prof.complete
        ? 'The quick version is one sitting, so it is less precise than the four-session version, and it cannot check memory after a week or whether your interests last.'
        : 'You did not finish the quick version, so this indication is less certain.';
    } else if (!prof.complete) note = 'Some sessions are missing or unfinished, so this indication is less certain. The full picture needs all four sessions.';
    return h('section', { class: 'res-section' },
      h('p', null, 'Based on: ' + used.join(', ') + '.'),
      note ? h('p', { class: 'muted' }, note) : null);
  }

  /* ---------- Four-Zone Fit Map ---------- */
  function fitMap(prof) {
    const chip = function (p) { return h('span', { class: 'res-chip' }, dirName(p)); };
    const inZone = function (z) { return prof.pathways.filter(function (p) { return p.zone === z; }).map(chip); };
    const quad = function (z, cls) {
      return h('div', { class: 'res-quad ' + cls }, h('p', { class: 'res-quad-name' }, ZONES[z].name), h('div', { class: 'res-chips' }, inZone(z)));
    };
    const between = prof.pathways.filter(function (p) { return ['pull-led', 'ease-led', 'pull-low', 'ease-low', 'unclear'].includes(p.zone); });
    return h('section', { class: 'res-section' },
      h('h2', { text: 'Your fit map' }),
      systemPicker(),
      h('p', { class: 'muted' }, 'Each ' + SYSTEMS[currentSystem()].unit + ' is placed by two things, both compared only with your own average: how much its topics pulled you (up the side) and how easy its kind of thinking felt (along the bottom). The choice above changes only the names, not the result.'),
      h('div', { class: 'res-map', role: 'group', 'aria-label': 'Fit map' },
        h('div', { class: 'res-axis-y', 'aria-hidden': 'true' }, h('span', null, 'Pull higher'), h('span', null, 'Pull lower')),
        h('div', { class: 'res-grid' },
          quad('stretch', 'q-tl'), quad('flow', 'q-tr'), quad('lowsignal', 'q-bl'), quad('toolkit', 'q-br')),
        h('div', { class: 'res-axis-x', 'aria-hidden': 'true' }, h('span', null, 'Thinking felt harder'), h('span', null, 'Thinking felt easier'))),
      between.length ? h('div', { class: 'res-between' }, h('p', { class: 'res-quad-name' }, 'In between'),
        h('div', { class: 'res-chips' }, between.map(function (p) { return h('span', { class: 'res-chip' }, dirName(p) + ': ' + ZONES[p.zone].name.toLowerCase()); }))) : null,
      h('div', { class: 'res-cards' }, prof.pathways.map(pathwayCard)));
  }

  function pathwayCard(p) {
    const z = ZONES[p.zone];
    const pullText = p.pull === 'unknown' ? 'No interest data yet.'
      : 'Interest: ' + p.lenses.map(function (l) { return l.name + ' (' + PULL[l.pull].toLowerCase() + ')'; }).join(', ') + '.';
    const easeText = p.ease === 'unknown' ? 'Ease: not enough data yet.'
      : 'Ease of its kind of thinking: ' + ({ high: 'easier than your average', low: 'harder than your average', middle: 'about your average' })[p.ease] + '.';
    return h('article', { class: 'res-card' },
      h('h3', null, dirName(p), ' ', h('span', { class: 'muted small' }, dirNote(p))),
      h('p', { class: 'res-zone' }, z.name),
      h('p', null, z.text),
      h('p', { class: 'small' }, pullText),
      h('p', { class: 'small' }, easeText),
      p.spatialSafeguard ? h('p', { class: 'small muted' }, 'Shape puzzles felt harder, but on their own they never count against any choice: spatial skills improve a lot with practice.') : null);
  }

  /* ---------- interest ---------- */
  function interestSection(prof) {
    const it = prof.interest;
    if (!it) return h('section', { class: 'res-section' }, h('h2', { text: 'What pulls you' }), h('p', { class: 'muted' }, 'No story choices saved yet.'));
    const even = 1 / SD.LENSES.length;
    const rows = it.lenses.slice().sort(function (a, b) { return b.share - a.share; });
    const max = Math.max(0.4, Math.max.apply(null, rows.map(function (l) { return l.share; })) + 0.05);
    const tip = h('div', { class: 'res-tip', role: 'tooltip', hidden: true });
    const chart = h('div', { class: 'res-bars' },
      h('div', { class: 'res-ref', style: 'left: calc(var(--label-w) + (100% - var(--label-w) - var(--value-w)) * ' + (even / max) + ')' },
        h('span', null, 'Even share ' + pct(even))),
      rows.map(function (l) {
        const detail = l.name + ': ' + l.count + ' of ' + it.total + ' files (' + pct(l.share) + ')' +
          (l.fcNet !== null ? ' · choosing between activities: ' + (l.fcNet > 0 ? '+' : '') + l.fcNet : '');
        const row = h('div', { class: 'res-bar-row', tabindex: '0', 'aria-label': detail + '. ' + PULL[l.pull] + '.' },
          h('span', { class: 'res-bar-label' }, l.short, l.pull !== 'middle' ? h('span', { class: 'res-tag' }, PULL[l.pull]) : null),
          h('span', { class: 'res-bar-track' }, h('span', { class: 'res-bar', style: 'width: ' + (l.share / max * 100) + '%' })),
          h('span', { class: 'res-bar-value' }, pct(l.share)));
        const showTip = function () {
          tip.textContent = detail;
          tip.hidden = false;
          tip.style.top = (row.offsetTop - 34) + 'px';
        };
        row.addEventListener('mouseenter', showTip);
        row.addEventListener('focus', showTip);
        row.addEventListener('mouseleave', function () { tip.hidden = true; });
        row.addEventListener('blur', function () { tip.hidden = true; });
        return row;
      }),
      tip);
    const table = h('details', { class: 'res-table' }, h('summary', null, 'Show as a table'),
      h('div', { class: 'table-wrap' }, h('table', null,
        h('thead', null, h('tr', null, h('th', null, 'Area'), h('th', null, 'Files opened'), h('th', null, 'Share'),
          h('th', null, 'Weeks 0–1'), h('th', null, 'Weeks 4–5'), h('th', null, 'Choosing between activities'), h('th', null, 'Reading'))),
        h('tbody', null, it.lenses.map(function (l) {
          return h('tr', null, h('td', null, l.name), h('td', { class: 'num' }, String(l.count)), h('td', { class: 'num' }, pct(l.share)),
            h('td', { class: 'num' }, l.earlyShare === null ? '–' : pct(l.earlyShare)),
            h('td', { class: 'num' }, l.lateShare === null ? '–' : pct(l.lateShare)),
            h('td', { class: 'num' }, l.fcNet === null ? '–' : (l.fcNet > 0 ? '+' : '') + l.fcNet),
            h('td', null, PULL[l.pull]));
        })))));

    const notes = [];
    if (!it.anyClear) notes.push('None of the six areas stood out clearly from the others yet. Your interests look broad, or still forming.');
    if (it.durability) {
      const d = it.durability;
      notes.push(d.held
        ? 'Your strongest pull, ' + d.lens.name + ', held steady: it was above an even share both in weeks 0–1 (' + pct(d.earlyShare) + ') and in the new stories of weeks 4–5 (' + pct(d.lateShare) + ').'
        : 'Your strongest pull, ' + d.lens.name + ', was not above an even share in both periods (weeks 0–1: ' + pct(d.earlyShare) + ', weeks 4–5: ' + pct(d.lateShare) + '), so this interest may still be forming.');
    }
    const ps = it.persistence;
    if (ps) {
      const c = ps.counts;
      notes.push('In Session 3, puzzles were dressed in your top topic (' + lensShort(ps.high) + ') or your lowest (' + lensShort(ps.low) + '). ' +
        'You accepted ' + c.high.accepted + ' of ' + c.high.offered + ' bonus offers in the top topic and ' + c.low.accepted + ' of ' + c.low.offered + ' in the lowest. ' +
        'In free time you spent ' + secs(c.high.freeMs) + ' on top-topic puzzles and ' + secs(c.low.freeMs) + ' on lowest-topic puzzles.');
    }
    return h('section', { class: 'res-section' },
      h('h2', { text: 'What pulls you' }),
      h('p', { class: 'muted' }, 'In the investigation stories you chose which files to open. This shows the share of your choices in each area. Every file was equally useful, so your choices show curiosity, not skill. An area is marked only when it clearly differs from an even share.'),
      chart, table,
      notes.map(function (n) { return h('p', null, n); }));
  }

  /* ---------- thinking ---------- */
  function thinkingSection(prof) {
    const t = prof.thinking;
    const byId = {};
    t.areas.forEach(function (a) { byId[a.id] = a; });
    return h('section', { class: 'res-section' },
      h('h2', { text: 'How the thinking felt' }),
      h('p', { class: 'muted' }, 'Each area is compared only with your own average across the five. An area is marked higher or lower only when the difference is bigger than chance could explain. The tasks may differ in difficulty, so treat small differences with care. There is no overall score.'),
      t.balanced ? h('p', { class: 'res-balanced' }, h('strong', null, 'Balanced thinking profile. '),
        'None of your five areas stood out from your own average by more than chance. This is a common and positive result: your choice can rest mostly on what interests you.') : null,
      h('div', { class: 'res-areas' }, S.AREAS.map(function (meta) {
        const a = byId[meta.id];
        const ease = EASE[a.ease];
        return h('article', { class: 'res-area' },
          h('h3', null, meta.long),
          h('p', { class: 'res-ease ' + ease[1] }, ease[0]),
          h('p', { class: 'small' }, a.enough ? ACCURACY[a.accuracy] : 'Not enough answers yet (' + a.n + ' of ' + S.constants.MIN_ITEMS + ' needed).'),
          h('p', { class: 'small' }, EFFORT[a.effortFeel]),
          h('p', { class: 'small muted' }, (a.enough ? 'Based on ' + a.n + ' answers. ' : '') + 'Used in: ' + meta.subjects + '.'),
          meta.id === 'spatial' ? h('p', { class: 'small muted' }, 'Spatial skills improve a lot with practice.') : null);
      })));
  }

  function extrasSection(prof) {
    const x = prof.extras;
    const items = [];
    if (x.hints) {
      items.push('Pattern puzzles with hints: you solved ' + x.hints.firstTry + ' of ' + x.hints.total + ' at the first try and ' + x.hints.afterHint +
        ' more after a hint. You chose to try again ' + x.hints.retries + (x.hints.retries === 1 ? ' time' : ' times') + ' and skipped ' + x.hints.skipped + '.');
    }
    if (x.clues) {
      items.push('In the clue rounds you gathered about ' + x.clues.mean.toFixed(1) + ' of 10 clues before deciding. Neither gathering more nor deciding sooner is better: it is a style.');
    }
    if (!items.length) return null;
    return h('section', { class: 'res-section' }, h('h2', { text: 'How you work' }), items.map(function (t) { return h('p', null, t); }));
  }

  function notIncluded() {
    return h('section', { class: 'res-section' },
      h('h2', { text: 'What this does not include' }),
      h('ul', null,
        h('li', null, 'No overall score or IQ-style number.'),
        h('li', null, 'No comparison with other people: there are no norms yet.'),
        h('li', null, 'Your open-problem answers, creative tasks and "what do you like doing?" ratings are not scored.'),
        SD.store.isAdult(SD.store.getAge())
          ? h('li', null, 'The puzzles were written for ages 13–17. Adults may find some of them easy, which makes clear differences between areas less likely.')
          : null,
        h('li', null, 'Your marks or work record, the views of people who know you, careers information, and the practical options open to you, which all matter for a real choice.')));
  }

  render();
})();
