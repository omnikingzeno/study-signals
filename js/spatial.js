/*
 * Spatial Reasoning items: 2D mental rotation and paper folding.
 * Items are generated from a fixed seed, so a form is identical for every
 * student and every browser. Exposes SD.SPATIAL[form] and SD.spatial (renderers).
 */
window.SD = window.SD || {};

(function () {
  'use strict';
  const SD = window.SD;
  const NS ='http://www.w3.org/2000/svg';

  /* ---------- seeded random (mulberry32) ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seededShuffle(array, rand) {
    const a = array.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /*
   * The correct option goes to the next position in a balanced sequence, so each
   * of A-D is the answer about equally often; distractor order is shuffled.
   */
  let answerPositions = [];
  function placeAnswer(correct, distractors, rand) {
    const options = seededShuffle(distractors, rand);
    options.splice(answerPositions.shift(), 0, correct);
    return options;
  }

  /* ---------- polyomino geometry ---------- */
  function normalize(cells) {
    const minR = Math.min(...cells.map(c => c[0]));
    const minC = Math.min(...cells.map(c => c[1]));
    return cells.map(c => [c[0] - minR, c[1] - minC]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  }
  const key = cells => normalize(cells).map(c => c.join(',')).join(';');
  const rot90 = cells => normalize(cells.map(c => [c[1], -c[0]]));
  const mirror = cells => normalize(cells.map(c => [c[0], -c[1]]));
  function connected(cells) {
    const set = new Set(cells.map(c => c.join(',')));
    const seen = new Set([cells[0].join(',')]);
    const stack = [cells[0]];
    while (stack.length) {
      const c = stack.pop();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => {
        const k = (c[0] + d[0]) + ',' + (c[1] + d[1]);
        if (set.has(k) && !seen.has(k)) { seen.add(k); stack.push([c[0] + d[0], c[1] + d[1]]); }
      });
    }
    return seen.size === cells.length;
  }

  function rotate(cells, quarterTurns) {
    let out = normalize(cells);
    for (let i = 0; i < quarterTurns; i++) out = rot90(out);
    return out;
  }

  /*
   * Rotation item: the correct option is the target turned by 90/180/270 degrees;
   * the three distractors are its mirror image at the other angles.
   * Shapes must be chiral and have no rotational symmetry, which is checked here.
   */
  function rotationItem(id, level, shape, quarterTurns, rand) {
    const base = normalize(shape);
    const mirrored = mirror(base);
    const rotKeys = [0, 1, 2, 3].map(k => key(rotate(base, k)));
    if (new Set(rotKeys).size !== 4) throw new Error(id + ': shape has rotational symmetry');
    if (rotKeys.includes(key(mirrored))) throw new Error(id + ': shape is not chiral');
    if (!connected(base)) throw new Error(id + ': shape is not one connected piece');
    if (Math.max(...base.map(c => c[0])) > 3 || Math.max(...base.map(c => c[1])) > 3) throw new Error(id + ': shape is larger than 4 x 4');

    const correct = rotate(base, quarterTurns);
    const distractors = [0, 1, 2, 3].filter(k => k !== quarterTurns).map(k => rotate(mirrored, (k + 1) % 4)).slice(0, 3);
    const options = placeAnswer({ cells: correct, ok: true }, distractors.map(d => ({ cells: d, ok: false })), rand);
    const keys = new Set(options.map(o => key(o.cells)));
    if (keys.size !== 4) throw new Error(id + ': options are not all different');
    return {
      id: id, kind: 'rotation', level: level, angle: quarterTurns * 90,
      stimulus: { cells: base },
      options: options.map(o => ({ cells: o.cells })),
      answer: options.findIndex(o => o.ok)
    };
  }

  /*
   * Paper folding on a 4x4 grid of hole positions.
   * Folds: 'L' = left half over onto the right, 'R' = right over left,
   * 'T' = top half down onto the bottom, 'B' = bottom up onto the top.
   * Holes are punched (in folded-paper coordinates) through every layer.
   */
  const N = 4;
  const holeKey = holes => holes.map(h => h.join(',')).sort().join(';');
  function uniq(holes) {
    const seen = new Set();
    return holes.filter(h => { const k = h.join(','); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  function reflect(holes, fold) {
    if (fold === 'L' || fold === 'R') return holes.map(h => [h[0], N - 1 - h[1]]);
    return holes.map(h => [N - 1 - h[0], h[1]]);
  }
  function translate(holes, fold) {
    if (fold === 'L') return holes.map(h => [h[0], h[1] - 2]);
    if (fold === 'R') return holes.map(h => [h[0], h[1] + 2]);
    if (fold === 'T') return holes.map(h => [h[0] - 2, h[1]]);
    return holes.map(h => [h[0] + 2, h[1]]);
  }
  function unfold(holes, folds) {
    let out = holes.slice();
    for (let i = folds.length - 1; i >= 0; i--) out = uniq(out.concat(reflect(out, folds[i])));
    return out;
  }
  function visibleRegion(folds) {
    const region = { r0: 0, r1: N - 1, c0: 0, c1: N - 1 };
    folds.forEach(f => {
      if (f === 'L') region.c0 = 2;
      if (f === 'R') region.c1 = 1;
      if (f === 'T') region.r0 = 2;
      if (f === 'B') region.r1 = 1;
    });
    return region;
  }
  const otherAxis = f => ({ L: 'T', R: 'B', T: 'L', B: 'R' })[f];

  function foldingItem(id, level, folds, punched, rand) {
    const region = visibleRegion(folds);
    punched.forEach(h => {
      if (h[0] < region.r0 || h[0] > region.r1 || h[1] < region.c0 || h[1] > region.c1) throw new Error(id + ': hole outside folded paper');
    });
    const correct = unfold(punched, folds);
    const inGrid = holes => holes.every(h => h[0] >= 0 && h[0] < N && h[1] >= 0 && h[1] < N);
    const candidates = [
      punched,                                                     // forgot to unfold
      unfold(punched, folds.map(otherAxis)),                       // unfolded along the wrong line
      uniq(punched.concat(translate(punched, folds[folds.length - 1]))), // slid across instead of mirrored
      folds.length > 1 ? unfold(punched, folds.slice(0, 1)) : null,      // only undid one fold
      folds.length > 1 ? unfold(punched, folds.slice(1)) : null,
      unfold(punched.map(h => [h[0], h[1]]).map(h => [h[0] === region.r0 ? region.r1 : region.r0, h[1]]), folds) // wrong row
    ];
    const used = new Set([holeKey(correct)]);
    const distractors = [];
    candidates.forEach(c => {
      if (!c || distractors.length >= 3 || !inGrid(c)) return;
      const k = holeKey(c);
      if (used.has(k)) return;
      used.add(k);
      distractors.push(c);
    });
    if (distractors.length < 3) throw new Error(id + ': not enough distractors');
    const options = placeAnswer({ holes: correct, ok: true }, distractors.map(d => ({ holes: d, ok: false })), rand);
    return {
      id: id, kind: 'folding', level: level,
      stimulus: { folds: folds, punched: punched },
      options: options.map(o => ({ holes: o.holes })),
      answer: options.findIndex(o => o.ok)
    };
  }

  /* ---------- Form A ---------- */
  const SHAPES = {
    L4: [[0, 0], [1, 0], [2, 0], [2, 1]],
    P5: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]],
    F5: [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1]],
    N5: [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1]],
    Y5: [[0, 1], [1, 0], [1, 1], [2, 1], [3, 1]],
    H6: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [2, 3]],
    J6: [[0, 1], [0, 2], [1, 1], [2, 1], [2, 0], [3, 0]],
    S7: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 2], [3, 2], [3, 3]],
    W7: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [3, 2], [3, 1]],
    /* Form B: larger shapes (6–8 cells), all fitting a 4 x 4 box */
    M6: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [3, 2]],
    Q6: [[0, 1], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
    R7: [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [1, 3], [2, 1]],
    U7: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [2, 0], [2, 1]],
    B8: [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 2], [3, 2], [3, 3]],
    F8: [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 3], [3, 3], [3, 2]],
    G8: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [1, 3], [3, 1]],
    V8: [[0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1], [3, 1]],
    X8: [[0, 1], [0, 2], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 0]]
  };

  function buildFormA() {
    const rand = rng(20261216);
    answerPositions = seededShuffle([0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1], rand);
    const items = [
      rotationItem('SA01', 1, SHAPES.L4, 1, rand),
      foldingItem('SA02', 1, ['L'], [[1, 2]], rand),
      rotationItem('SA03', 1, SHAPES.P5, 3, rand),
      foldingItem('SA04', 1, ['T'], [[3, 0]], rand),
      rotationItem('SA05', 2, SHAPES.F5, 1, rand),
      foldingItem('SA06', 2, ['R'], [[0, 0], [2, 1]], rand),
      rotationItem('SA07', 2, SHAPES.N5, 2, rand),
      foldingItem('SA08', 2, ['B'], [[0, 1], [1, 3]], rand),
      rotationItem('SA09', 2, SHAPES.Y5, 3, rand),
      foldingItem('SA10', 3, ['L', 'T'], [[2, 2]], rand),
      rotationItem('SA11', 3, SHAPES.H6, 2, rand),
      foldingItem('SA12', 3, ['R', 'B'], [[1, 0]], rand),
      rotationItem('SA13', 3, SHAPES.J6, 1, rand),
      foldingItem('SA14', 4, ['L', 'B'], [[0, 3], [1, 2]], rand),
      rotationItem('SA15', 4, SHAPES.S7, 3, rand),
      foldingItem('SA16', 4, ['T', 'R'], [[2, 1], [3, 0]], rand),
      rotationItem('SA17', 4, SHAPES.W7, 2, rand),
      foldingItem('SA18', 4, ['B', 'L'], [[1, 2], [0, 3]], rand)
    ];
    return items;
  }

  /* Form B (Session 3): bigger shapes, and two folds with two or three holes. */
  function buildFormB() {
    const rand = rng(20261230);
    answerPositions = seededShuffle([0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 2, 3], rand);
    return [
      rotationItem('SB01', 2, SHAPES.M6, 1, rand),
      foldingItem('SB02', 2, ['R'], [[0, 1], [2, 0], [3, 1]], rand),
      rotationItem('SB03', 2, SHAPES.Q6, 3, rand),
      foldingItem('SB04', 3, ['T', 'L'], [[2, 3], [3, 2]], rand),
      rotationItem('SB05', 3, SHAPES.R7, 2, rand),
      foldingItem('SB06', 3, ['B', 'R'], [[0, 0], [1, 1]], rand),
      rotationItem('SB07', 3, SHAPES.U7, 1, rand),
      foldingItem('SB08', 4, ['L', 'B'], [[0, 2], [1, 3], [0, 3]], rand),
      rotationItem('SB09', 4, SHAPES.B8, 3, rand),
      foldingItem('SB10', 4, ['R', 'T'], [[2, 0], [3, 1], [2, 1]], rand),
      rotationItem('SB11', 4, SHAPES.F8, 2, rand),
      foldingItem('SB12', 4, ['T', 'R'], [[3, 0], [2, 1]], rand),
      rotationItem('SB13', 5, SHAPES.G8, 1, rand),
      foldingItem('SB14', 5, ['B', 'L'], [[0, 3], [1, 2], [1, 3]], rand),
      rotationItem('SB15', 5, SHAPES.V8, 3, rand),
      foldingItem('SB16', 5, ['L', 'T'], [[2, 2], [3, 3], [3, 2]], rand),
      rotationItem('SB17', 5, SHAPES.X8, 2, rand),
      foldingItem('SB18', 5, ['R', 'B'], [[1, 0], [0, 1], [1, 1]], rand)
    ];
  }

  SD.SPATIAL = { A: buildFormA(), B: buildFormB() };

  /* ---------- rendering ---------- */
  function svg(width, height, label) {
    const el = document.createElementNS(NS, 'svg');
    el.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    el.setAttribute('width', width);
    el.setAttribute('height', height);
    el.setAttribute('role', 'img');
    if (label) el.setAttribute('aria-label', label);
    return el;
  }
  function node(tag, attrs) {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  /* Draws a polyomino centred in a size x size box. */
  function shapeSvg(cells, size, label) {
    const box = size || 120;
    const rows = Math.max(...cells.map(c => c[0])) + 1;
    const cols = Math.max(...cells.map(c => c[1])) + 1;
    const cell = Math.floor((box - 16) / 4);
    const ox = (box - cols * cell) / 2;
    const oy = (box - rows * cell) / 2;
    const el = svg(box, box, label || 'A shape');
    cells.forEach(c => {
      el.append(node('rect', { x: ox + c[1] * cell, y: oy + c[0] * cell, width: cell, height: cell, class: 'sp-cell' }));
    });
    return el;
  }

  /* An unfolded sheet with holes. */
  function sheetSvg(holes, size, label) {
    const box = size || 120;
    const pad = 10;
    const cell = (box - 2 * pad) / N;
    const el = svg(box, box, label || 'Unfolded paper');
    el.append(node('rect', { x: pad, y: pad, width: box - 2 * pad, height: box - 2 * pad, class: 'sp-paper' }));
    holes.forEach(h => {
      el.append(node('circle', { cx: pad + (h[1] + 0.5) * cell, cy: pad + (h[0] + 0.5) * cell, r: cell * 0.22, class: 'sp-hole' }));
    });
    return el;
  }

  /*
   * One step of the folding story. The paper still visible is drawn solid,
   * the part already folded away is a faint outline. If nextFold is given,
   * the fold line is dashed and the flap that will move is shaded.
   */
  function foldStepSvg(foldsDone, nextFold, punched, size) {
    const box = size || 120;
    const pad = 10;
    const cell = (box - 2 * pad) / N;
    const reg = visibleRegion(foldsDone);
    const el = svg(box, box, 'Folding step');
    el.append(node('rect', { x: pad, y: pad, width: box - 2 * pad, height: box - 2 * pad, class: 'sp-ghost' }));
    const x0 = pad + reg.c0 * cell, y0 = pad + reg.r0 * cell;
    const w = (reg.c1 - reg.c0 + 1) * cell, h = (reg.r1 - reg.r0 + 1) * cell;
    el.append(node('rect', { x: x0, y: y0, width: w, height: h, class: 'sp-paper' }));
    if (nextFold) {
      let flap, line;
      if (nextFold === 'L') { flap = [x0, y0, w / 2, h]; line = [x0 + w / 2, y0, x0 + w / 2, y0 + h]; }
      if (nextFold === 'R') { flap = [x0 + w / 2, y0, w / 2, h]; line = [x0 + w / 2, y0, x0 + w / 2, y0 + h]; }
      if (nextFold === 'T') { flap = [x0, y0, w, h / 2]; line = [x0, y0 + h / 2, x0 + w, y0 + h / 2]; }
      if (nextFold === 'B') { flap = [x0, y0 + h / 2, w, h / 2]; line = [x0, y0 + h / 2, x0 + w, y0 + h / 2]; }
      el.append(node('rect', { x: flap[0], y: flap[1], width: flap[2], height: flap[3], class: 'sp-flap' }));
      el.append(node('line', { x1: line[0], y1: line[1], x2: line[2], y2: line[3], class: 'sp-foldline' }));
      // arrow from the flap's centre across the fold line
      const cx = flap[0] + flap[2] / 2, cy = flap[1] + flap[3] / 2;
      const dx = { L: 1, R: -1, T: 0, B: 0 }[nextFold] * w / 2;
      const dy = { L: 0, R: 0, T: 1, B: -1 }[nextFold] * h / 2;
      el.append(node('path', { d: 'M' + cx + ' ' + cy + ' L' + (cx + dx) + ' ' + (cy + dy), class: 'sp-arrow', 'marker-end': 'url(#sp-arrowhead)' }));
      const defs = node('defs', {});
      const marker = node('marker', { id: 'sp-arrowhead', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' });
      marker.append(node('path', { d: 'M0 0 L10 5 L0 10 z', class: 'sp-arrowhead' }));
      defs.append(marker);
      el.prepend(defs);
    }
    (punched || []).forEach(hole => {
      el.append(node('circle', { cx: pad + (hole[1] + 0.5) * cell, cy: pad + (hole[0] + 0.5) * cell, r: cell * 0.22, class: 'sp-hole' }));
    });
    return el;
  }

  const FOLD_WORDS = {
    L: 'Fold the left half over to the right.',
    R: 'Fold the right half over to the left.',
    T: 'Fold the top half down.',
    B: 'Fold the bottom half up.'
  };

  /* The full stimulus for a folding item: one panel per fold, then the punch. */
  function foldingStimulus(stim, h) {
    const panels = [];
    stim.folds.forEach((f, i) => {
      panels.push(h('figure', { class: 'sp-panel' }, foldStepSvg(stim.folds.slice(0, i), f, null), h('figcaption', null, FOLD_WORDS[f])));
    });
    panels.push(h('figure', { class: 'sp-panel' }, foldStepSvg(stim.folds, null, stim.punched),
      h('figcaption', null, stim.punched.length === 1 ? 'Punch a hole.' : 'Punch ' + stim.punched.length + ' holes.')));
    return h('div', { class: 'sp-steps' }, panels);
  }

  function optionSvg(item, option, index) {
    const label = 'Option ' + String.fromCharCode(65 + index);
    return item.kind === 'rotation' ? shapeSvg(option.cells, 110, label) : sheetSvg(option.holes, 110, label);
  }

  /* Static worked examples for the intro screen (not scored). */
  function example(name, h) {
    if (name === 'rotation-example') {
      const base = normalize(SHAPES.L4);
      return h('div', { class: 'sp-example' },
        h('figure', { class: 'sp-panel' }, shapeSvg(base, 96, 'Example shape'), h('figcaption', null, 'This shape…')),
        h('figure', { class: 'sp-panel ok' }, shapeSvg(rotate(base, 1), 96, 'Same shape, turned'), h('figcaption', null, '✓ the same shape, turned')),
        h('figure', { class: 'sp-panel no' }, shapeSvg(rotate(mirror(base), 1), 96, 'Flipped shape'), h('figcaption', null, '✗ flipped over: not the same')));
    }
    if (name === 'folding-example') {
      return h('div', { class: 'sp-example' },
        h('figure', { class: 'sp-panel' }, foldStepSvg([], 'L', null, 96), h('figcaption', null, 'Fold left over right')),
        h('figure', { class: 'sp-panel' }, foldStepSvg(['L'], null, [[1, 3]], 96), h('figcaption', null, 'Punch a hole')),
        h('figure', { class: 'sp-panel ok' }, sheetSvg(unfold([[1, 3]], ['L']), 96, 'Opened paper with two holes'), h('figcaption', null, '✓ opened: two holes, mirrored')));
    }
    return null;
  }

  SD.spatial = { shapeSvg, sheetSvg, foldingStimulus, optionSvg, example };
})();
