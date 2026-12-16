/*
 * Prototype content for Session 4 (Phase 3: Persistence & Incubation).
 * Personal, non-commercial project. No guarantee of correctness. First draft.
 * All scenarios, places and societies are fictional.
 * Load after content-s3.js.
 */
window.SD = window.SD || {};

(function () {
  'use strict';
  const SD = window.SD;

  /*
   * Interest micro-scenarios 9–12: fresh disguises of Session 1–2 themes (protocol A4).
   * Same issue as the original story, new place and surface details. `disguiseOf` pairs
   * each one with its original, for the pull-durability comparison. `fresh: true` keeps
   * them out of the Session 3 free-time files, so students do not see them early.
   */
  SD.SCENARIOS.push(
    {
      id: 'springs', disguiseOf: 'water', fresh: true,
      title: 'The springs are drying',
      premise: 'In the hill town of Pahargaon, the mountain springs that have always supplied water now give less every year. People queue for tankers, and some walk an hour to fetch water.',
      dossiers: [
        { lens: 'PSE', teaser: 'Pipe survey: how much spring water leaks away before it reaches any home?',
          detail: 'Old pipes run 6 kilometres down the hill, and a pressure test found water escaping at many joints. Where would fixing the pipes save the most water?' },
        { lens: 'LSH', teaser: 'Health clinic records: stomach illness rises every time the springs run low.',
          detail: 'When spring water runs short, families store water in open drums for days. How does stored water become unsafe, and what keeps it clean?' },
        { lens: 'EQ', teaser: 'Tanker prices: why a drum of water costs four times more in May than in August.',
          detail: 'Tanker owners raise prices when the springs fail and lower them after the rains. Is this fair pricing, and could the town plan ahead to keep costs down?' },
        { lens: 'EO', teaser: 'Two students who started a rainwater-tank installation service for hill homes.',
          detail: 'They fit tanks to roofs for a fee paid over a year and have 40 customers. What would it take to reach every home in the valley?' },
        { lens: 'SLP', teaser: 'Town meeting notes: who decides which neighbourhood gets the spring water first?',
          detail: 'Lower neighbourhoods get water first because the pipes go downhill, so upper ones complain. What would a fair sharing rule look like, and who should enforce it?' },
        { lens: 'CND', teaser: 'Old photographs: how the town’s spring-fed ponds once shaped its streets and festivals.',
          detail: 'Many ponds were filled in to build shops. Could a public design that brings back a pond also make people care about the springs?' }
      ]
    },
    {
      id: 'fieldheat', disguiseOf: 'heat', fresh: true,
      title: 'Working in the heat',
      premise: 'In the farming district of Suryapalli, heatwaves now arrive earlier every spring. Farm workers still harvest in the afternoon sun, and several fell ill last year.',
      dossiers: [
        { lens: 'PSE', teaser: 'Field test: can a low-cost cooling vest keep a worker’s body temperature down?',
          detail: 'A vest with water pockets kept workers cooler for two hours, but it was heavy when wet. How could the design keep the cooling and lose the weight?' },
        { lens: 'LSH', teaser: 'Nurse’s notes: the warning signs that came before each worker fainted.',
          detail: 'Most workers felt dizzy and stopped sweating before they collapsed. What happens inside the body during heat stroke, and how early can it be spotted?' },
        { lens: 'EQ', teaser: 'Harvest data: how much less work gets done in the hottest hours of the day.',
          detail: 'Output per hour falls by almost half after 1 p.m. Would starting at dawn and resting at noon produce more, even with fewer hours?' },
        { lens: 'EO', teaser: 'A farm owner who sells shaded rest tents to neighbouring farms.',
          detail: 'Her folding tents cost less than one day’s lost harvest and now sell across three villages. How could she reach farms that cannot pay up front?' },
        { lens: 'SLP', teaser: 'Labour rules: why no rule limits outdoor work during a heatwave.',
          detail: 'Factory workers are protected by hours rules, but farm workers often are not. What should a fair heat rule say, and how could it be checked on small farms?' },
        { lens: 'CND', teaser: 'Work songs: how older harvest songs set a slower pace in summer.',
          detail: 'Elders say the songs once kept a steady rhythm and marked rest times. Could songs or posters help today’s workers notice when to stop?' }
      ]
    },
    {
      id: 'schoolroute', disguiseOf: 'traffic', fresh: true,
      title: 'The long way to school',
      premise: 'The new district school in Ramnagar serves 30 villages. Many students spend over an hour each way on crowded shared jeeps and busy roads, and some have stopped coming.',
      dossiers: [
        { lens: 'PSE', teaser: 'Route map: which stretch of road causes most of the delay each morning?',
          detail: 'GPS data from five jeeps shows a narrow bridge where traffic stops for 20 minutes. Would widening it, or timing a signal, help more?' },
        { lens: 'LSH', teaser: 'Teachers’ notes: students who travel the longest are the most tired by noon.',
          detail: 'Many leave home at 6 a.m. without breakfast. How do sleep and food affect how well a teenager learns?' },
        { lens: 'EQ', teaser: 'Fare figures: what families really spend on travel to school each month.',
          detail: 'Some families spend a tenth of their income on jeep fares. Would a school bus, a bicycle scheme or a fare subsidy cost the district least per student?' },
        { lens: 'EO', teaser: 'A young driver who runs a booking app for shared school jeeps.',
          detail: 'Parents book seats the night before, so jeeps are never overloaded. How could the app pay for itself without raising fares?' },
        { lens: 'SLP', teaser: 'Safety rules: why overloaded jeeps keep running despite the law.',
          detail: 'The law sets a limit of 10 passengers, but many jeeps carry 20. Who should be responsible: drivers, parents, the school or the police?' },
        { lens: 'CND', teaser: 'Students’ drawings: what their journey to school looks and feels like.',
          detail: 'An art teacher asked students to draw their route, and the drawings showed fear at one crossing. How could the drawings be used to persuade officials?' }
      ]
    },
    {
      id: 'oldclothes', disguiseOf: 'ewaste', fresh: true,
      title: 'Mountains of old clothes',
      premise: 'Every week, trucks bring used clothes from big cities to the town of Kapaspur. Workers sort them by hand, but more and more end up in a growing dump outside town.',
      dossiers: [
        { lens: 'PSE', teaser: 'Lab report: can old cotton and polyester be separated and spun into new thread?',
          detail: 'A shredding machine turns cotton into new yarn, but mixed fabrics jam it. How could a machine tell the two fibres apart?' },
        { lens: 'LSH', teaser: 'Health check: sorters report coughs from the dust in the sorting halls.',
          detail: 'Fibre dust hangs in the air all day. How does fine dust affect the lungs, and what simple steps protect workers?' },
        { lens: 'EQ', teaser: 'Sorting yard accounts: which kinds of clothes make money and which cost money.',
          detail: 'Denim and wool sell well, but cheap synthetic clothes cost more to handle than they earn. Should the yard charge cities for the clothes nobody can sell?' },
        { lens: 'EO', teaser: 'A group of tailors who sell bags and quilts made from unsold clothes.',
          detail: 'Their quilts sell in city shops, but they can use only a small share of what arrives. What would it take to grow from 10 tailors to 100?' },
        { lens: 'SLP', teaser: 'Who is responsible? Cities send the clothes, but the town pays for the dump.',
          detail: 'No rule says who must pay when donated clothes become waste. Should the brands, the cities or the buyers pay, and how?' },
        { lens: 'CND', teaser: 'A fashion show where students designed outfits from sorted waste.',
          detail: 'The show drew a large crowd and changed how people saw second-hand clothes. Could design make people buy fewer new clothes?' }
      ]
    }
  );
  SD.SCENARIO_BY_ID = Object.fromEntries(SD.SCENARIOS.map(s => [s.id, s]));

  /*
   * Judgment Under Ambiguity, Form B: parallel to Form A (same kinds, same order).
   * subtext: keyed. dilemma: no key (consensus scoring later). info: fixed evidence;
   * the true answer is favoured 8/10, 7/10 and 7/10, as in Form A.
   */
  SD.JUDGMENT.B = [
    { id: 'JB01', kind: 'subtext',
      dialogue: [['Teacher', 'Your essay has some very… original spelling, Rohan.']],
      question: 'What is the teacher most likely telling Rohan?',
      options: ['His ideas are very original.', 'His essay has many spelling mistakes.', 'He should write a longer essay.', 'His handwriting is hard to read.'], answer: 1 },
    { id: 'JB02', kind: 'subtext',
      dialogue: [['Neha', 'Do you want to come to the cinema with us on Saturday?'], ['Arjun', 'Saturday… I’ll have to see. My cousins might visit, and there’s a lot of homework.']],
      question: 'What is Arjun most likely telling Neha?',
      options: ['He will definitely come.', 'He wants Neha to visit his cousins.', 'He would rather go on Sunday.', 'He probably will not come.'], answer: 3 },
    { id: 'JB03', kind: 'dilemma',
      setting: 'The island of Vashara has enough money this year for only one project.',
      question: 'The school’s science lab has no working equipment, and the library roof leaks so badly that the books are being ruined. Which should the island fund?',
      options: ['The lab, because students cannot learn science without it.', 'The library roof, because ruined books cannot be replaced.', 'Split the money, even if neither job is done properly.', 'Let the students vote.'] },
    { id: 'JB04', kind: 'info', title: 'Which road is open?',
      setup: 'After a storm, one of two mountain roads, East or West, is open. Each traveller’s report points to one road and is right about 3 times out of 4. You have 10 coins, and each report costs 1 coin. Decide when you feel ready.',
      choices: ['East', 'West'], truth: 1,
      sequence: [1, 1, 0, 1, 1, 1, 0, 1, 1, 1] },
    { id: 'JB05', kind: 'subtext',
      dialogue: [['Priya', 'What do you think of my new shirt?'], ['Kavya', 'It’s very… bright! You’ll definitely be noticed.']],
      question: 'What does Kavya most likely think of the shirt?',
      options: ['She does not really like it.', 'She loves it and wants one.', 'She thinks it is too expensive.', 'She thinks it is the wrong size.'], answer: 0 },
    { id: 'JB06', kind: 'subtext',
      dialogue: [['Mother', 'The dishes won’t wash themselves, you know.']],
      question: 'What does the mother most likely want?',
      options: ['She wants to buy a dishwasher.', 'She is explaining how dishes get clean.', 'She wants someone to wash the dishes.', 'She is complaining about the dishes being broken.'], answer: 2 },
    { id: 'JB07', kind: 'dilemma',
      setting: 'Vashara bans fishing for one month every year, so that the fish can breed.',
      question: 'During that month, a poor family with no other food catches fish to eat. What should the island council do?',
      options: ['Fine them like anyone else: the rule protects everyone’s future food.', 'Let them off this time, and give the family food for the rest of the month.', 'Allow anyone who is hungry to fish during the ban.', 'Take the fish away, but give no fine.'] },
    { id: 'JB08', kind: 'info', title: 'Which batch of medicine is safe?',
      setup: 'One of two batches of medicine, Batch 1 or Batch 2, is safe. Each lab test points to one batch and is right about 3 times out of 4. You have 10 coins, and each test costs 1 coin. Decide when you feel ready.',
      choices: ['Batch 1', 'Batch 2'], truth: 0,
      sequence: [0, 1, 0, 0, 1, 0, 0, 0, 1, 0] },
    { id: 'JB09', kind: 'subtext',
      dialogue: [['Tara', 'How was my singing at the function?'], ['Uncle', 'You were very brave to choose such a difficult song!']],
      question: 'What is the uncle most likely saying?',
      options: ['The singing was excellent.', 'Tara should sing more often.', 'He did not hear the song.', 'The singing did not go very well, and he is being kind.'], answer: 3 },
    { id: 'JB10', kind: 'dilemma',
      setting: 'A Vashara teacher finds that the island’s best student copied part of a project. The project decides who wins a scholarship to study abroad.',
      question: 'What should the teacher do?',
      options: ['Report it: the scholarship must go to someone who earned it fairly.', 'Talk to the student privately and let them redo the project.', 'Ignore it this once: the student is clearly talented.', 'Give the project a lower mark, but say nothing.'] },
    { id: 'JB11', kind: 'info', title: 'Which pump is broken?',
      setup: 'One of two water pumps, Pump A or Pump B, is broken. Each flow reading points to one pump and is right about 3 times out of 4. You have 10 coins, and each reading costs 1 coin. Decide when you feel ready.',
      choices: ['Pump A', 'Pump B'], truth: 1,
      sequence: [0, 1, 1, 0, 1, 1, 0, 1, 1, 1] },
    { id: 'JB12', kind: 'subtext',
      dialogue: [['Riya', 'Sorry, I’m going to the party with Meera instead of coming to your house.'], ['Sana', '(quietly) That’s fine. Really. Have fun.']],
      question: 'How does Sana most likely feel?',
      options: ['Relieved to have the evening free.', 'Hurt, but not saying so.', 'Angry with Meera.', 'Excited for Riya.'], answer: 1 },
    { id: 'JB13', kind: 'dilemma',
      setting: 'Vashara can afford one new bus route.',
      question: 'It could serve the crowded market town, where 5,000 people would use it, or the remote hill village, where 300 people have no transport at all. Which should it serve?',
      options: ['The market town: it helps the most people.', 'The hill village: those people have nothing at all.', 'Run a smaller bus to both, less often.', 'Whichever place offers to pay part of the cost.'] }
  ];

  /*
   * Systems & Cause-Effect, Form B (not topic-wrapped). Same rules as Form A: each round,
   * reading j changes by drift[j] + sum over controls of (setting × effects[i][j]).
   * Form B adds a control that does nothing and a control that changes both readings.
   * Reachability, checked by hand:
   *   SYSB1 [10,10] → [18,12]: rounds (2,1,0), (1,1,2), (0,0,0).
   *   SYSB2 [10,10] → [16,13]: rounds (1,2,0) three times.
   */
  SD.SYSTEMS_B = [
    { id: 'SYSB1', inputs: 3, effects: [[2, 0], [1, 2], [0, -1]], drift: [0, 0], start: [10, 10], targets: [18, 12],
      text: { title: 'The school garden', intro: 'The school garden club can add water, compost and weeding each week. Two things are measured.',
        inputs: ['Water (buckets)', 'Compost (bags)', 'Weeding (hours)'], outputs: ['Plant height', 'Weeds'] } },
    { id: 'SYSB2', inputs: 3, effects: [[2, 1], [1, 0], [0, 0]], drift: [-2, 0], start: [10, 10], targets: [16, 13],
      text: { title: 'The village water tank', intro: 'The village can run two pumps and send repair teams each day. Two readings are taken.',
        inputs: ['Pump A', 'Pump B', 'Repair teams'], outputs: ['Tank level', 'Pipe pressure'] } }
  ];

  /* Feedback-loop and second-order-effect items (Systems Form B, keyed). */
  SD.ITEM_SETS = SD.ITEM_SETS || {};
  SD.ITEM_SETS.LOOPS = [
    { id: 'SL01', kind: 'loop', level: 1,
      text: 'In a school, a rumour spreads. The more students who know it, the more students there are to pass it on.',
      question: 'If nothing stops it, how does the number of students who know the rumour change?',
      options: ['It grows slowly and steadily, by the same amount each day.', 'It grows faster and faster, until almost everyone knows.', 'It stays about the same.', 'It grows for a day, then shrinks.'], answer: 1 },
    { id: 'SL02', kind: 'loop', level: 1,
      text: 'A heater switches on when the room is colder than 20 °C and switches off when it is warmer than 20 °C.',
      question: 'What happens to the room temperature over a cold evening?',
      options: ['It stays close to 20 °C.', 'It keeps rising.', 'It keeps falling.', 'It jumps between 10 °C and 30 °C.'], answer: 0 },
    { id: 'SL03', kind: 'loop', level: 2,
      text: 'A city makes bus rides free. Many people take the bus instead of driving, so the roads become clearer.',
      question: 'If nothing else changes, what is most likely a few months later?',
      options: ['The roads become completely empty.', 'Traffic becomes much worse than before.', 'Nothing changes at all.', 'The roads stay a little clearer, but some people start driving again because the roads are clearer.'], answer: 3 },
    { id: 'SL04', kind: 'loop', level: 2,
      text: 'Mango prices were very high this year, so many farmers are planting new mango trees. New trees take 4 years to give fruit.',
      question: 'What is most likely to happen to mango prices in about 4 years?',
      options: ['They stay very high.', 'They rise even higher.', 'They fall, because many new trees start giving fruit at the same time.', 'They do not change, because the trees are new.'], answer: 2 },
    { id: 'SL05', kind: 'loop', level: 3,
      text: 'In a lake, more fish-eating birds means fewer fish. Fewer fish means fewer birds the next year, because there is less food.',
      question: 'The birds are suddenly protected, and their number doubles. What is most likely over the next few years?',
      options: ['The fish fall, then the birds fall, and both keep rising and falling in turns.', 'Both the fish and the birds keep increasing.', 'The fish disappear and the birds stay doubled forever.', 'Nothing changes, because the lake is large.'], answer: 0 },
    { id: 'SL06', kind: 'loop', level: 3,
      text: 'A town wants fewer rats, so it pays a reward for every dead rat brought in. A year later there are more rats than before.',
      question: 'What is the most likely reason?',
      options: ['Rats became harder to catch.', 'Some people started breeding rats to collect the reward.', 'The reward was too small.', 'Nobody wanted the reward.'], answer: 1 }
  ];

  /*
   * Creativity tasks (exploratory signal only; Spec §6). Free text, scored later by
   * human raters on a subsample plus semantic distance. Never on an individual report.
   */
  SD.CREATIVITY = [
    { id: 'CR-visual', type: 'visual', sec: 100, title: 'What could it be?',
      prompt: 'Look at this picture. What could it be? Write as many different ideas as you can, one on each line. Unusual ideas are welcome.',
      placeholder: 'One idea on each line…' },
    { id: 'CR-combine', type: 'combinatorial', sec: 100, title: 'Invent something',
      prompt: 'Choose any two of these: a bicycle, an umbrella, a school bag, a torch. Combine them into a new invention. Describe what it does, and who it would help.',
      placeholder: 'Your invention…' },
    { id: 'CR-reframe', type: 'reframing', sec: 100, title: 'Ask it a different way',
      prompt: 'A town library is almost empty every evening. Instead of asking “How do we get more people into the library?”, write other ways to ask the question that might lead to new ideas. Write one question on each line.',
      placeholder: 'For example: How could the library go to the people instead?' }
  ];

  /*
   * Self-report interest check (protocol A4): validation only, never scored into any
   * profile. 3 statements per lens, written for this prototype (different from the
   * forced-choice statements). 5-point like/dislike scale.
   */
  SD.SELF_REPORT = {
    scale: ['Dislike a lot', 'Dislike a little', 'Not sure', 'Like a little', 'Like a lot'],
    items: [
      { id: 'SR01', lens: 'PSE', text: 'Building or repairing machines and gadgets' },
      { id: 'SR02', lens: 'PSE', text: 'Finding out how engines or electricity work' },
      { id: 'SR03', lens: 'PSE', text: 'Doing experiments in a physics or chemistry lab' },
      { id: 'SR04', lens: 'LSH', text: 'Learning how the human body works' },
      { id: 'SR05', lens: 'LSH', text: 'Caring for people or animals who are unwell' },
      { id: 'SR06', lens: 'LSH', text: 'Looking at cells and tiny creatures under a microscope' },
      { id: 'SR07', lens: 'EQ', text: 'Finding patterns in numbers and data' },
      { id: 'SR08', lens: 'EQ', text: 'Working out the costs and profits of a business' },
      { id: 'SR09', lens: 'EQ', text: 'Predicting how prices or savings will change' },
      { id: 'SR10', lens: 'EO', text: 'Starting and running my own small business' },
      { id: 'SR11', lens: 'EO', text: 'Persuading people to try a new product' },
      { id: 'SR12', lens: 'EO', text: 'Leading a team to get a project done' },
      { id: 'SR13', lens: 'SLP', text: 'Learning how laws are made and changed' },
      { id: 'SR14', lens: 'SLP', text: 'Debating questions about what is fair' },
      { id: 'SR15', lens: 'SLP', text: 'Studying how communities and governments make decisions' },
      { id: 'SR16', lens: 'CND', text: 'Designing posters, clothes or rooms' },
      { id: 'SR17', lens: 'CND', text: 'Writing stories, poems or scripts' },
      { id: 'SR18', lens: 'CND', text: 'Learning about art, music or old cultures' }
    ]
  };

  /* ---------- Session 4 plan (protocol Part A4) ---------- */
  SD.PLANS.S4 = {
    id: 'S4',
    label: 'Session 4 (Phase 3)',
    final: true,
    blocks: [
      { type: 'info', id: 'intro', title: 'Session 4',
        body: [
          'Welcome back. This is the last session. It has seven short parts:',
          { list: [
            'A quick warm-up with numbers.',
            'Four new investigation stories.',
            'The open problem from Session 2, one more time.',
            'More puzzles about people and decisions.',
            'Machines to work out, and some cause-and-effect questions.',
            'Some creative tasks.',
            'A few quick questions about what you like doing.'
          ] },
          'Some parts have a time limit, shown by the thin bar at the top of the screen. Do not worry if you do not finish: nobody is expected to.',
          'You can stop at any time. At the end you can see an indication of your results. It compares you only with yourself, and it is not a verdict.'
        ],
        button: 'Start the warm-up' },
      { type: 'warmup', id: 'warmup', trials: 10, capSec: 120 },
      { type: 'effort', id: 'effort-warmup', about: 'the number warm-up' },

      { type: 'info', id: 'interest-intro', title: 'Investigation stories',
        body: [
          'Four new stories, each with six files. You have 3 tokens per story.',
          'As before, every file is equally useful. Choose the ones you are most curious about.'
        ],
        button: 'Start the stories' },
      { type: 'interest', id: 'interest-3', scenarios: ['springs', 'fieldheat', 'schoolroute', 'oldclothes'], tokens: 3, capSec: 480 },
      { type: 'effort', id: 'effort-interest', about: 'the investigation stories' },

      { type: 'info', id: 'incubation-intro', title: 'The open problem again',
        body: [
          'In Session 2 you worked on an open problem. Here it is again, with what you wrote last time (if it was saved on this device).',
          'You can keep your ideas, change them, or add new ones. You have up to 4 minutes.',
          'Please do not write your name or anyone else’s name in your answer.'
        ],
        button: 'Show the problem' },
      { type: 'incubation', id: 'incubation-revisit', revisit: true, capSec: 240 },

      { type: 'info', id: 'judgment-intro', title: 'People and decisions',
        body: [
          'More puzzles about everyday situations, like the ones in Session 2.',
          { list: [
            'In some, you read a short conversation and work out what someone really means.',
            'In some, you choose what you think is the best thing to do in a difficult situation.',
            'In some, you collect clues and decide when you have enough to make a choice.'
          ] },
          'The section ends when the time bar runs out or the puzzles run out.'
        ],
        button: 'Start the puzzles' },
      { type: 'judgment', id: 'judgment-B', form: 'B', capSec: 360 },
      { type: 'effort', id: 'effort-judgment', about: 'the people-and-decisions puzzles' },

      { type: 'info', id: 'systems-intro', title: 'Machines to work out',
        body: [
          'Two new machines, like the ones in Session 3. Each has controls you can set from 0 to 3, and two readings.',
          { list: [
            'First, explore: set the controls and run a few rounds to see what changes what.',
            'Then say which links you think exist. Some controls may do nothing, and a reading may change by itself.',
            'Finally, use the controls to bring the readings to their targets.'
          ] },
          'After the machines there are some short questions about causes and effects.'
        ],
        button: 'Start the machines' },
      { type: 'systems', id: 'systems-B', form: 'B', capSec: 240 },
      { type: 'items', id: 'loops-B', set: 'LOOPS', eyebrow: 'Cause and effect', capSec: 120 },
      { type: 'effort', id: 'effort-systems', about: 'the machines and cause-and-effect questions' },

      { type: 'info', id: 'creativity-intro', title: 'Creative tasks',
        body: [
          'Three short tasks with no right answers. Each has its own time limit of under 2 minutes.',
          'Write down whatever comes to mind. Unusual ideas are welcome, and spelling does not matter.',
          'Please do not write anyone’s name.'
        ],
        button: 'Start' },
      { type: 'creativity', id: 'creativity', capSec: 320 },
      { type: 'effort', id: 'effort-creativity', about: 'the creative tasks' },

      { type: 'info', id: 'self-report-intro', title: 'What do you like doing?',
        body: [
          'Last part. For each activity, say how much you would like doing it.',
          'There are no right answers, and this is not a test. Go with your first feeling.'
        ],
        button: 'Start' },
      { type: 'selfReport', id: 'self-report', capSec: 180 },
      /* Any time left over goes to free choice (protocol A2.3). Logged, but scored only in Session 3. */
      { type: 'openSandbox', id: 'free-time-end', mode: 'leftover', stories: SD.SCENARIOS.map(function (sc) { return sc.id; }) },
      { type: 'end', id: 'end' }
    ]
  };
})();
