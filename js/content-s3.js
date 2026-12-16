/*
 * Prototype content for Session 3 (Phase 2: Depth & Friction).
 * Personal, non-commercial project. No guarantee of correctness.
 * All places, systems and entities are fictional. Load after content.js and content-s2.js.
 *
 * Friction wrapping (protocol A4): the same underlying logic is shown in the surface
 * theme of a lens. Each puzzle is a template; each lens has a "pack" of words that fills
 * it. The template fixes the rules, the options and the answer, so every lens version of
 * a puzzle has identical logic.
 */
window.SD = window.SD || {};

(function () {
  'use strict';
  const SD = window.SD;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const listOf = names => names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];

  /* ---------- lens packs ---------- */
  SD.PACKS = {
    PSE: {
      label: 'Machines & energy',
      ordering: { things: 'turbines', names: ['Turbine A', 'Turbine B', 'Turbine C', 'Turbine D', 'Turbine E'],
        more: 'is more powerful than', less: 'is less powerful than',
        q2: 'Which turbine is the second most powerful?', q3: 'Which turbine is the third most powerful?' },
      chain: [['the pump runs', 'the pump does not run'], ['the pressure rises', 'the pressure does not rise'],
        ['the valve opens', 'the valve does not open'], ['the tank fills', 'the tank does not fill'],
        ['the turbine spins', 'the turbine does not spin'], ['the lights come on', 'the lights do not come on']],
      cats: { A: 'titanium bolts', B: 'heavy parts', E: 'parts stored on the ground floor', C: 'drone parts', D: 'parts in crate 7' },
      devices: { group: 'valves', names: ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7'], on: 'open', off: 'closed' },
      row: { things: 'machines', verb: 'stand in a row on the factory floor', names: ['the pump', 'the drill', 'the press', 'the lathe', 'the boiler'] },
      system: { title: 'The pump room', intro: 'In the pump room of the Varn power station, pumps control two gauges.',
        inputs: ['Pump K', 'Pump M', 'Pump T'], outputs: ['Pressure', 'Temperature'] },
      seriesNum: 'Readings from a pressure gauge, taken every hour',
      seriesLetter: 'Codes stamped on parts leaving the factory'
    },
    LSH: {
      label: 'Living things & health',
      ordering: { things: 'patients', names: ['Patient A', 'Patient B', 'Patient C', 'Patient D', 'Patient E'],
        more: 'recovered faster than', less: 'recovered more slowly than',
        q2: 'Which patient was the second fastest to recover?', q3: 'Which patient was the third fastest to recover?' },
      chain: [['the patient has a fever', 'the patient does not have a fever'], ['the white-cell count rises', 'the white-cell count does not rise'],
        ['the doctor orders a scan', 'the doctor does not order a scan'], ['the scan finds an infection', 'the scan does not find an infection'],
        ['the patient gets antibiotics', 'the patient does not get antibiotics'], ['the nurse calls the family', 'the nurse does not call the family']],
      cats: { A: 'night-blooming plants', B: 'moth-pollinated plants', E: 'plants with pale flowers', C: 'plants that grow in deep shade', D: 'plants in the east garden' },
      devices: { group: 'test samples', names: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7'], on: 'positive', off: 'negative' },
      row: { things: 'plant pots', verb: 'stand in a row in the greenhouse', names: ['the fern', 'the orchid', 'the cactus', 'the bamboo', 'the moss'] },
      system: { title: 'The fish tank', intro: 'In a research fish tank, nutrients can be added each day. Two things are measured.',
        inputs: ['Nutrient K', 'Nutrient M', 'Nutrient T'], outputs: ['Fish growth', 'Algae level'] },
      seriesNum: 'A bacteria count in a lab dish, checked every hour',
      seriesLetter: 'Labels on samples in a hospital lab'
    },
    EQ: {
      label: 'Money & numbers',
      ordering: { things: 'funds', names: ['Fund A', 'Fund B', 'Fund C', 'Fund D', 'Fund E'],
        more: 'earned more than', less: 'earned less than',
        q2: 'Which fund earned the second most?', q3: 'Which fund earned the third most?' },
      chain: [['interest rates rise', 'interest rates do not rise'], ['loans get more expensive', 'loans do not get more expensive'],
        ['house sales fall', 'house sales do not fall'], ['house prices drop', 'house prices do not drop'],
        ['builders cut jobs', 'builders do not cut jobs'], ['cement sales slow', 'cement sales do not slow']],
      cats: { A: 'bonds sold in Zarn', B: 'long-term investments', E: 'investments taxed at 10 per cent', C: 'savings that can be withdrawn any day', D: 'products sold by Bank Q' },
      devices: { group: 'accounts', names: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'], on: 'in profit', off: 'in loss' },
      row: { things: 'stalls', verb: 'stand in a row at the market', names: ['the rice stall', 'the oil stall', 'the tea stall', 'the salt stall', 'the spice stall'] },
      system: { title: 'The trading desk', intro: 'At a trading desk, funds can be topped up each week. Two numbers are tracked.',
        inputs: ['Fund K', 'Fund M', 'Fund T'], outputs: ['Sales', 'Savings'] },
      seriesNum: 'A fund’s value in lakh rupees, at the end of each year',
      seriesLetter: 'Codes printed on a series of bank cheques'
    },
    EO: {
      label: 'Business & teams',
      ordering: { things: 'branches', names: ['Branch A', 'Branch B', 'Branch C', 'Branch D', 'Branch E'],
        more: 'sold more than', less: 'sold less than',
        q2: 'Which branch sold the second most?', q3: 'Which branch sold the third most?' },
      chain: [['the shop wins the big order', 'the shop does not win the big order'], ['the team works the weekend', 'the team does not work the weekend'],
        ['the delivery leaves on Monday', 'the delivery does not leave on Monday'], ['the client pays early', 'the client does not pay early'],
        ['the shop buys a new van', 'the shop does not buy a new van'], ['the owner hires a driver', 'the owner does not hire a driver']],
      cats: { A: 'night-shift workers', B: 'warehouse staff', E: 'staff who wear safety boots', C: 'office managers', D: 'people at the Tuesday meeting' },
      devices: { group: 'shops', names: ['Shop 1', 'Shop 2', 'Shop 3', 'Shop 4', 'Shop 5', 'Shop 6', 'Shop 7'], on: 'open', off: 'closed' },
      row: { things: 'desks', verb: 'stand in a row in the office', names: ['the sales desk', 'the hiring desk', 'the delivery desk', 'the accounts desk', 'the help desk'] },
      system: { title: 'The packing hall', intro: 'In a packing hall, teams can be given extra shifts each day. Two numbers are tracked.',
        inputs: ['Team K', 'Team M', 'Team T'], outputs: ['Orders packed', 'Orders delivered'] },
      seriesNum: 'Orders received by a new business, each week',
      seriesLetter: 'Codes on a company’s delivery boxes'
    },
    SLP: {
      label: 'Society & law',
      ordering: { things: 'wards', names: ['Ward A', 'Ward B', 'Ward C', 'Ward D', 'Ward E'],
        more: 'had a higher voter turnout than', less: 'had a lower voter turnout than',
        q2: 'Which ward had the second highest turnout?', q3: 'Which ward had the third highest turnout?' },
      chain: [['the council passes the water rule', 'the council does not pass the water rule'], ['farms must cut their water use', 'farms do not have to cut their water use'],
        ['the river stays above the danger mark', 'the river does not stay above the danger mark'], ['the fishing ban is lifted', 'the fishing ban is not lifted'],
        ['the fishers drop their court case', 'the fishers do not drop their court case'], ['the mayor holds a public meeting', 'the mayor does not hold a public meeting']],
      cats: { A: 'judges in Vashara', B: 'public officials', E: 'people who must publish their income', C: 'anonymous donors', D: 'people on the river committee' },
      devices: { group: 'council members', names: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7'], on: 'in favour', off: 'against' },
      row: { things: 'officials', verb: 'sit in a row on the council stage', names: ['the mayor', 'the judge', 'the clerk', 'the treasurer', 'the speaker'] },
      system: { title: 'The town council', intro: 'A town council can fund schemes each month. Two things are measured.',
        inputs: ['Scheme K', 'Scheme M', 'Scheme T'], outputs: ['Jobs created', 'Complaints'] },
      seriesNum: 'Signatures on a petition, counted each day',
      seriesLetter: 'Codes on a series of new laws'
    },
    CND: {
      label: 'Culture, stories & design',
      ordering: { things: 'exhibitions', names: ['Exhibition A', 'Exhibition B', 'Exhibition C', 'Exhibition D', 'Exhibition E'],
        more: 'drew more visitors than', less: 'drew fewer visitors than',
        q2: 'Which exhibition drew the second most visitors?', q3: 'Which exhibition drew the third most visitors?' },
      chain: [['the museum gets the grant', 'the museum does not get the grant'], ['the old murals are restored', 'the old murals are not restored'],
        ['the exhibition opens in May', 'the exhibition does not open in May'], ['the school groups visit', 'the school groups do not visit'],
        ['the guidebook is reprinted', 'the guidebook is not reprinted'], ['the artist gives a public talk', 'the artist does not give a public talk']],
      cats: { A: 'shadow puppets', B: 'hand-made objects', E: 'objects listed in the catalogue', C: 'borrowed items', D: 'items in the spring show' },
      devices: { group: 'stage lights', names: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'], on: 'on', off: 'off' },
      row: { things: 'paintings', verb: 'hang in a row in the gallery', names: ['the portrait', 'the seascape', 'the map', 'the sketch', 'the still life'] },
      system: { title: 'The theatre', intro: 'A theatre can run workshops each week. Two numbers are tracked.',
        inputs: ['Workshop K', 'Workshop M', 'Workshop T'], outputs: ['Audience size', 'Review score'] },
      seriesNum: 'Visitors to an exhibition, counted each day',
      seriesLetter: 'Catalogue codes on a set of paintings'
    }
  };

  /* ---------- Deductive Chaining Form B templates (harder; friction-wrapped) ---------- */
  const T = {
    order4: function (p) {
      const o = p.ordering, n = o.names;
      return { level: 3,
        rules: ['Four ' + o.things + ' were compared: ' + listOf(n.slice(0, 4)) + '.',
          n[0] + ' ' + o.more + ' ' + n[1] + '.', n[2] + ' ' + o.less + ' ' + n[1] + '.', n[3] + ' ' + o.more + ' ' + n[0] + '.'],
        question: o.q2, options: [n[1], n[0], n[3], n[2]], answer: 1 };
    },
    chain5: function (p) {
      const e = p.chain;
      return { level: 5,
        rules: ['If ' + e[0][0] + ', ' + e[1][0] + '.', 'If ' + e[1][0] + ', ' + e[2][0] + '.', 'If ' + e[2][0] + ', ' + e[3][0] + '.',
          'If ' + e[3][0] + ', ' + e[4][0] + '.', 'Today, ' + e[4][1] + '.'],
        question: 'Which must be true?',
        options: [cap(e[0][1]) + '.', cap(e[2][0]) + '.', cap(e[1][0]) + ', but ' + e[2][1] + '.', 'It cannot be worked out.'], answer: 0 };
    },
    syllo3: function (p) {
      const c = p.cats;
      return { level: 4,
        rules: ['All ' + c.A + ' are ' + c.B + '.', 'No ' + c.B + ' are ' + c.C + '.', 'Some ' + c.D + ' are ' + c.A + '.'],
        question: 'Which must be true?',
        options: ['No ' + c.D + ' are ' + c.C + '.', 'Some ' + c.D + ' are not ' + c.C + '.', 'All ' + c.B + ' are ' + c.A + '.', 'Some ' + c.A + ' are ' + c.C + '.'], answer: 1 };
    },
    lamps5: function (p) {
      const d = p.devices, n = d.names;
      return { level: 5,
        rules: ['Five ' + d.group + ', ' + n[0] + ' to ' + n[4] + ', are each either ' + d.on + ' or ' + d.off + '.',
          n[0] + ' is ' + d.on + '.', 'If ' + n[0] + ' is ' + d.on + ', ' + n[1] + ' is ' + d.off + '.',
          'If ' + n[1] + ' is ' + d.off + ', ' + n[2] + ' is ' + d.on + '.',
          'If ' + n[2] + ' is ' + d.on + ' and ' + n[0] + ' is ' + d.on + ', ' + n[3] + ' is ' + d.on + '.',
          'If ' + n[3] + ' is ' + d.on + ', ' + n[4] + ' is ' + d.on + '.'],
        question: 'How many are ' + d.on + '?', options: ['2', '3', '4', 'It cannot be worked out.'], answer: 2 };
    },
    row5: function (p) {
      const r = p.row, m = r.names;
      return { level: 4,
        rules: ['Five ' + r.things + ' ' + r.verb + ': ' + listOf(m) + '.',
          cap(m[4]) + ' is at the far left.', cap(m[1]) + ' is immediately to the right of ' + m[3] + '.',
          cap(m[2]) + ' is somewhere to the right of ' + m[1] + '.', cap(m[0]) + ' is immediately to the left of ' + m[2] + '.'],
        question: 'Which is in the middle?', options: [cap(m[0]), cap(m[1]), cap(m[3]), cap(m[2])], answer: 1 };
    },
    either: function (p) {
      const e = p.chain;
      return { level: 4,
        rules: ['At least one of these is true: ' + e[0][0] + '; ' + e[5][0] + '.', 'If ' + e[0][0] + ', ' + e[2][0] + '.',
          'If ' + e[5][0] + ', ' + e[2][0] + '.', 'If ' + e[2][0] + ', ' + e[3][0] + '.'],
        question: 'Which must be true?',
        options: [cap(e[0][0]) + '.', cap(e[5][0]) + '.', 'It cannot be worked out.', cap(e[3][0]) + '.'], answer: 3 };
    },
    /* go-deeper bonus templates (harder) */
    order5open: function (p) {
      const o = p.ordering, n = o.names;
      return { level: 5,
        rules: ['Five ' + o.things + ' were compared: ' + listOf(n) + '.',
          n[0] + ' ' + o.more + ' ' + n[1] + '.', n[2] + ' ' + o.less + ' ' + n[1] + '.',
          n[3] + ' ' + o.more + ' ' + n[2] + '.', n[4] + ' ' + o.less + ' ' + n[0] + '.'],
        question: o.q3, options: [n[1], n[3], n[4], 'It cannot be worked out.'], answer: 3 };
    },
    syllo4: function (p) {
      const c = p.cats;
      return { level: 5,
        rules: ['All ' + c.A + ' are ' + c.B + '.', 'All ' + c.B + ' are ' + c.E + '.', 'No ' + c.E + ' are ' + c.C + '.', 'Some ' + c.C + ' are ' + c.D + '.'],
        question: 'Which must be true?',
        options: ['No ' + c.D + ' are ' + c.A + '.', 'Some ' + c.A + ' are ' + c.C + '.', 'Some ' + c.D + ' are not ' + c.A + '.', 'All ' + c.D + ' are ' + c.C + '.'], answer: 2 };
    },
    lamps7: function (p) {
      const d = p.devices, n = d.names;
      return { level: 7,
        rules: ['Seven ' + d.group + ', ' + n[0] + ' to ' + n[6] + ', are each either ' + d.on + ' or ' + d.off + '.',
          n[3] + ' is ' + d.off + '.', 'If ' + n[0] + ' is ' + d.on + ', ' + n[3] + ' is ' + d.on + '.',
          'If ' + n[0] + ' is ' + d.off + ', ' + n[1] + ' is ' + d.on + '.', 'If ' + n[1] + ' is ' + d.on + ', ' + n[2] + ' is ' + d.off + '.',
          'If ' + n[2] + ' is ' + d.off + ' and ' + n[3] + ' is ' + d.off + ', ' + n[4] + ' is ' + d.on + '.',
          'If ' + n[4] + ' is ' + d.on + ', ' + n[5] + ' is ' + d.off + '.',
          n[6] + ' is ' + d.on + ' only if ' + n[5] + ' is ' + d.on + '.'],
        question: 'How many are ' + d.on + '?', options: ['1', '2', '3', 'It cannot be worked out.'], answer: 1 };
    },
    /* sandbox pool (used once each, in whichever lens the student picks) */
    row5b: function (p) {
      const r = p.row, m = r.names;
      return { level: 4,
        rules: ['Five ' + r.things + ' ' + r.verb + ': ' + listOf(m) + '.',
          cap(m[1]) + ' is at the far right.', cap(m[0]) + ' is immediately to the left of ' + m[2] + '.',
          cap(m[3]) + ' is somewhere to the left of ' + m[0] + '.', cap(m[4]) + ' is immediately to the right of ' + m[2] + '.'],
        question: 'Which is second from the left?', options: [cap(m[3]), cap(m[2]), cap(m[0]), cap(m[4])], answer: 2 };
    },
    onlyIf: function (p) {
      const e = p.chain;
      return { level: 3,
        rules: [cap(e[2][0]) + ' only if ' + e[1][0] + '.', cap(e[1][0]) + ' only if ' + e[0][0] + '.', 'Today, ' + e[2][0] + '.'],
        question: 'Which must be true?',
        options: [cap(e[0][1]) + '.', cap(e[0][0]) + '.', cap(e[3][0]) + '.', 'It cannot be worked out.'], answer: 1 };
    },
    order5: function (p) {
      const o = p.ordering, n = o.names;
      return { level: 4,
        rules: ['Five ' + o.things + ' were compared: ' + listOf(n) + '.',
          n[0] + ' ' + o.more + ' ' + n[1] + '.', n[3] + ' ' + o.less + ' ' + n[1] + '.',
          n[4] + ' ' + o.less + ' ' + n[3] + '.', n[2] + ' ' + o.less + ' ' + n[4] + '.'],
        question: o.q3, options: [n[1], n[3], n[4], n[2]], answer: 1 };
    },
    lamps4: function (p) {
      const d = p.devices, n = d.names;
      return { level: 4,
        rules: ['Four ' + d.group + ', ' + n[0] + ' to ' + n[3] + ', are each either ' + d.on + ' or ' + d.off + '.',
          'If ' + n[0] + ' is ' + d.on + ', ' + n[1] + ' is ' + d.off + '.', 'If ' + n[1] + ' is ' + d.off + ', ' + n[2] + ' is ' + d.off + '.',
          n[2] + ' is ' + d.on + '.'],
        question: 'Which must be true?',
        options: [n[0] + ' is ' + d.on + '.', n[0] + ' is ' + d.off + '.', n[1] + ' is ' + d.off + '.', 'It cannot be worked out.'], answer: 1 };
    }
  };

  /* Build one puzzle in one lens. Item ids are template + lens, e.g. "CB-chain5-PSE". */
  SD.wrapChaining = function (templateId, lens) {
    const item = T[templateId](SD.PACKS[lens]);
    return Object.assign({ id: 'CB-' + templateId + '-' + lens, template: templateId, kind: 'chainingB', lens: lens }, item);
  };
  SD.CHAINING_B = {
    main: ['order4', 'chain5', 'syllo3', 'lamps5', 'row5', 'either'],
    /* After main items 2, 3 and 6, a "go deeper" bonus is offered in the same lens. Items 2 and 6 share one wrapper
       and item 3 has the other, so each pattern gets a mix; with the two machine offers the split is 3:2. */
    bonus: { 1: 'order5open', 2: 'syllo4', 5: 'lamps7' },
    sandbox: ['row5b', 'onlyIf', 'order5', 'lamps4']
  };

  /* ---------- Systems & Cause-Effect Form A (MicroDYN-style) ----------
   * Each round the student sets every control to 0–3. Then each output changes by
   * drift[j] + sum over i of effects[i][j] × control i.
   * Phases: explore (up to 5 rounds), say which links exist, then reach the targets in 3 rounds.
   * Controls have letter names (K, M, T), so prior knowledge cannot reveal the links.
   */
  SD.SYSTEMS = {
    main: [
      { id: 'SYS1', inputs: 2, start: [10, 10], effects: [[2, 0], [0, 1]], drift: [0, 0], targets: [20, 14] },
      { id: 'SYS2', inputs: 3, start: [10, 10], effects: [[2, 0], [-1, 0], [0, 2]], drift: [0, 0], targets: [16, 18] },
      { id: 'SYS3', inputs: 3, start: [10, 10], effects: [[0, 1], [2, 0], [0, 0]], drift: [0, 2], targets: [18, 20] }
    ],
    bonus: {
      0: { id: 'SYS1-deeper', inputs: 3, start: [10, 10], effects: [[1, 1], [0, -2], [2, 0]], drift: [0, 0], targets: [20, 12] },
      1: { id: 'SYS2-deeper', inputs: 3, start: [10, 10], effects: [[0, 2], [1, 0], [0, 0]], drift: [-1, 0], targets: [12, 16] }
    },
    exploreRounds: 5,
    controlRounds: 3,
    maxInput: 3
  };

  /* ---------- Dynamic assessment: series with feedback, hints and retry-or-skip ---------- */
  SD.DYNAMIC = [
    { id: 'DA01', type: 'num', series: '3, 6, 12, 24, ?', options: ['30', '36', '48', '42'], answer: 2,
      hints: ['Compare each number with the one before it.', 'Each number is double the one before.'], explain: '24 × 2 = 48.' },
    { id: 'DA02', type: 'num', series: '2, 5, 9, 14, ?', options: ['18', '19', '20', '21'], answer: 2,
      hints: ['Look at how much each number goes up by.', 'It goes up by 3, then 4, then 5, so next by 6.'], explain: '14 + 6 = 20.' },
    { id: 'DA03', type: 'num', series: '1, 4, 9, 16, 25, ?', options: ['30', '34', '36', '49'], answer: 2,
      hints: ['Try multiplying whole numbers by themselves.', '1×1, 2×2, 3×3, 4×4, 5×5…'], explain: '6 × 6 = 36.' },
    { id: 'DA04', type: 'letter', series: 'A, C, F, J, ?', options: ['M', 'N', 'O', 'P'], answer: 2,
      hints: ['Count how many letters each step skips forward.', 'The steps are 2, 3, 4, so the next step is 5.'], explain: 'J + 5 letters = O.' },
    { id: 'DA05', type: 'num', series: '10, 9, 7, 4, ?', options: ['1', '0', '−1', '2'], answer: 1,
      hints: ['Look at how much each number goes down by.', 'It goes down by 1, then 2, then 3, so next by 4.'], explain: '4 − 4 = 0.' },
    { id: 'DA06', type: 'num', series: '81, 27, 9, 3, ?', options: ['0', '1', '2', '6'], answer: 1,
      hints: ['Compare each number with the one before it.', 'Each number is the one before divided by 3.'], explain: '3 ÷ 3 = 1.' },
    { id: 'DA07', type: 'num', series: '5, 10, 8, 16, 14, ?', options: ['12', '18', '28', '30'], answer: 2,
      hints: ['Two different steps take turns.', 'Double, then take away 2, then double, then take away 2…'], explain: '14 × 2 = 28.' },
    { id: 'DA08', type: 'num', series: '2, 3, 5, 8, 13, ?', options: ['18', '21', '26', '20'], answer: 1,
      hints: ['Look at the two numbers just before each one.', 'Each number is the sum of the two before it.'], explain: '8 + 13 = 21.' },
    { id: 'DA09', type: 'letter', series: 'Z, X, U, Q, ?', options: ['M', 'L', 'K', 'N'], answer: 1,
      hints: ['The letters go backwards through the alphabet.', 'The steps back are 2, 3, 4, so the next step is 5.'], explain: 'Q − 5 letters = L.' },
    { id: 'DA10', type: 'num', series: '3, 4, 7, 11, 18, ?', options: ['25', '27', '29', '31'], answer: 2,
      hints: ['Look at the two numbers just before each one.', 'Each number is the sum of the two before it.'], explain: '11 + 18 = 29.' },
    { id: 'DA11', type: 'num', series: '1, 2, 6, 24, 120, ?', options: ['240', '600', '720', '840'], answer: 2,
      hints: ['Compare each number with the one before it, using multiplication.', '×2, ×3, ×4, ×5, so next ×6.'], explain: '120 × 6 = 720.' },
    { id: 'DA12', type: 'letter', series: 'B, D, G, K, P, ?', options: ['T', 'U', 'V', 'W'], answer: 2,
      hints: ['Count how many letters each step skips forward.', 'The steps are 2, 3, 4, 5, so the next step is 6.'], explain: 'P + 6 letters = V.' }
  ];

  /* ---------- 1-week probes for M3 ---------- */
  SD.MEMORY.M3.weekProbes = [
    { id: 'M3w-01', kind: 'inherit', question: 'How many legs does a Crag have?', options: ['None', 'Four', 'Six', 'Eight'], answer: 2 },
    { id: 'M3w-02', kind: 'fact', question: 'What do Skyfins feed on?', options: ['Dust', 'Sunlight', 'Mistels', 'Rocks'], answer: 1 },
    { id: 'M3w-03', kind: 'inherit', question: 'Which of these creatures is blind?', options: ['Pebbit', 'Skyfin', 'Grubel', 'Crag'], answer: 2 },
    { id: 'M3w-04', kind: 'link', question: 'What do Tunnaks eat?', options: ['Grubels', 'Dust', 'Pebbits', 'Sunlight'], answer: 0 },
    { id: 'M3w-05', kind: 'path', question: 'Which group do Mistels belong to?', options: ['Crawlers', 'Burrowers', 'Rockers', 'Floaters'], answer: 3 },
    { id: 'M3w-06', kind: 'link', question: 'Which creature rides on the back of another?', options: ['Grubel', 'Pebbit', 'Mistel', 'Tunnak'], answer: 1 },
    { id: 'M3w-07', kind: 'inherit', question: 'A creature walks on six legs and changes colour to match rocks. Which group is it in?',
      options: ['Burrowers', 'Floaters', 'Rockers', 'Skyfins'], answer: 2 }
  ];

  /* ---------- Session 3 plan (protocol Part A4) ---------- */
  SD.PLANS.S3 = {
    id: 'S3',
    label: 'Session 3 (Phase 2: Depth & Friction)',
    wrappers: true,
    blocks: [
      { type: 'info', id: 'intro', title: 'Session 3',
        body: [
          'Welcome back. This session has some harder puzzles:',
          { list: [
            'A quick warm-up, then questions about the creatures of Oru from last week.',
            'Logic puzzles set in different topics.',
            'Machines to work out: find what each control does, then use them to reach a goal.',
            'Pattern puzzles with hints if you get stuck.',
            'Shape puzzles.',
            'Free time at the end, where you choose what to do.'
          ] },
          'Some parts offer you a choice to go deeper or move on. Either choice is fine.',
          'Some parts have a time limit, shown by the thin bar at the top of the screen. Do not worry if you do not finish: nobody is expected to.',
          'You can stop at any time. At the end you can see an indication of your results. It compares you only with yourself, and it is not a verdict.'
        ],
        button: 'Start the warm-up' },
      { type: 'warmup', id: 'warmup', trials: 10, capSec: 120 },
      { type: 'effort', id: 'effort-warmup', about: 'the number warm-up' },

      { type: 'info', id: 'week-recall-intro', title: 'Do you remember?',
        body: ['Last week you read about the creatures of the planet Oru. Answer these questions from memory. If you are not sure, make your best guess.'],
        button: 'Start the questions' },
      { type: 'recall', id: 'week-recall-M3', system: 'M3', probeSet: 'weekProbes', since: 'previous-session', capSec: 120 },
      { type: 'effort', id: 'effort-week-recall', about: 'remembering the creatures of Oru' },

      { type: 'info', id: 'chaining-intro', title: 'Logic puzzles',
        body: [
          'Each puzzle gives you a few rules. Use only those rules to answer, even if they sound unlike real life.',
          'These are harder than last time. Now and then you will be offered a bonus puzzle: take it if you want, or move on.'
        ],
        button: 'Start the puzzles' },
      { type: 'wrappedChaining', id: 'chaining-B', capSec: 420 },
      { type: 'effort', id: 'effort-chaining', about: 'the logic puzzles' },

      { type: 'info', id: 'systems-intro', title: 'Machines to work out',
        body: [
          'Each machine has controls and two readings. You do not know what the controls do.',
          { list: [
            'Explore: set the controls and press "Run a round" to see how the readings change. You have up to 5 rounds.',
            'Then say which controls change which readings.',
            'Finally, use the controls to bring the readings to target values.'
          ] },
          'Tip: change one control at a time. Sometimes a reading also changes by itself.'
        ],
        button: 'Start' },
      { type: 'systems', id: 'systems-A', capSec: 360 },
      { type: 'effort', id: 'effort-systems', about: 'the machines' },

      { type: 'info', id: 'dynamic-intro', title: 'Pattern puzzles with hints',
        body: [
          'Find the next item in each pattern.',
          'If an answer is not right, you will get a hint. Then you can try again or skip to the next puzzle. Both are fine.'
        ],
        button: 'Start' },
      { type: 'dynamic', id: 'dynamic-A', capSec: 480 },
      { type: 'effort', id: 'effort-dynamic', about: 'the pattern puzzles' },

      { type: 'info', id: 'spatial-intro', title: 'Shape puzzles',
        body: [
          'The same two kinds as in Session 1, but harder.',
          { figure: 'rotation-example' },
          { figure: 'folding-example' }
        ],
        button: 'Start the shape puzzles' },
      { type: 'spatial', id: 'spatial-B', form: 'B', capSec: 360 },
      { type: 'effort', id: 'effort-spatial', about: 'the shape puzzles' },

      { type: 'info', id: 'open-sandbox-intro', title: 'Free time',
        body: [
          'For the rest of this session, you choose what to do. You can switch whenever you like.',
          'You can do more puzzles, read story files, or rest. Nothing here affects anything else.'
        ],
        button: 'Show the choices' },
      { type: 'openSandbox', id: 'open-sandbox', baseSec: 300 },
      { type: 'end', id: 'end' }
    ]
  };
})();
