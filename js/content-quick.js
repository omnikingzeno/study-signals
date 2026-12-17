/*
 * Quick version: one sitting of about 45 minutes, built from the same tasks as the
 * full version. Every scored area gets at least 8 answers and an effort rating.
 * It cannot include what needs time between sessions: memory after a week, whether
 * interests last, and the Session 3 topic and persistence measures.
 */
window.SD = window.SD || {};

(function () {
  'use strict';
  const S1 = SD.PLANS.S1.blocks, S2 = SD.PLANS.S2.blocks;
  const from = function (blocks, id) {
    const b = blocks.find(function (x) { return x.id === id; });
    if (!b) throw new Error('Quick version: missing block ' + id);
    return b;
  };

  SD.PLANS.Q = {
    id: 'Q',
    label: 'Quick version',
    final: true,
    blocks: [
      { type: 'info', id: 'intro', title: 'The quick version',
        body: [
          'Everything happens in this one sitting, which takes about 45 minutes. There are seven parts:',
          { list: [
            'Reading about two made-up things: a post office and a town. You will be asked about them later.',
            'Investigation stories, where you choose which files to open. There are no right or wrong choices: open the ones you genuinely want to look into.',
            'Choosing which activities you would rather do.',
            'Logic puzzles about made-up things. You do not need any school knowledge.',
            'Shape puzzles.',
            'Puzzles about people and decisions, then the questions about the post office and the town.',
            'Machines to work out, and some short questions about causes and effects.'
          ] },
          'After some parts, you will be asked how hard your brain had to work.',
          'Some parts have a time limit, shown by the thin bar at the top of the screen. Do not worry if you do not finish: nobody is expected to.',
          'You can stop at any time. At the end you can see an indication of your results. It compares you only with yourself, and it is not a verdict.'
        ],
        button: 'Start' },

      from(S1, 'study-intro'),
      from(S1, 'study-M1'),
      from(S1, 'study-M2'),

      from(S1, 'interest-intro'),
      from(S1, 'interest-1'),
      from(S1, 'effort-interest'),

      /* Forced choice adds interest evidence: with only 12 story picks, a clear pull needs it. */
      from(S2, 'fc-intro'),
      from(S2, 'forced-choice'),

      from(S1, 'chaining-intro'),
      from(S1, 'chaining-A'),
      from(S1, 'effort-chaining'),

      from(S1, 'spatial-intro'),
      from(S1, 'spatial-A'),
      from(S1, 'effort-spatial'),

      /* Placed before the memory questions so the 20-minute gap after reading has usually passed. */
      from(S2, 'judgment-intro'),
      from(S2, 'judgment-A'),
      from(S2, 'effort-judgment'),

      from(S1, 'recall-intro'),
      from(S1, 'recall-M1'),
      from(S1, 'recall-M2'),
      from(S1, 'effort-memory'),

      { type: 'info', id: 'systems-intro', title: 'Machines to work out',
        body: [
          'Each machine has controls you can set from 0 to 3, and two readings. You do not know what the controls do.',
          { list: [
            'Explore: set the controls and run a few rounds to see how the readings change.',
            'Then say which controls change which readings. Some controls may do nothing.',
            'Finally, use the controls to bring the readings to their targets.'
          ] },
          'Tip: change one control at a time. Sometimes a reading also changes by itself.',
          'After the machines there are some short questions about causes and effects.'
        ],
        button: 'Start the machines' },
      { type: 'systems', id: 'systems-B', form: 'B', capSec: 240 },
      { type: 'items', id: 'loops-B', set: 'LOOPS', eyebrow: 'Cause and effect', capSec: 120 },
      { type: 'effort', id: 'effort-systems', about: 'the machines and cause-and-effect questions' },

      { type: 'end', id: 'end' }
    ]
  };
})();
