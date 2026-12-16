/*
 * Prototype content for Session 2 (Phase 1b).
 * Personal, non-commercial project. No guarantee of correctness.
 * All scenarios, places, societies and creatures are fictional.
 * Load after content.js.
 */
window.SD = window.SD || {};

(function () {
  'use strict';
  const SD = window.SD;

  /* ---------- interest micro-scenarios 5–8 ---------- */
  SD.SCENARIOS.push(
    {
      id: 'forest',
      title: 'Elephants in the fields',
      premise: 'Around the village of Kadugudi, the forest is shrinking. Elephants now walk into the fields at night, and farmers are losing whole crops. Nobody wants the elephants harmed.',
      dossiers: [
        { lens: 'PSE', teaser: 'Sensor trial: can cheap motion sensors warn farmers before elephants reach the fields?',
          detail: 'A test line of 20 sensors along the forest edge sent alerts to phones, but rain and cattle set off false alarms. How could the system tell an elephant from a cow?' },
        { lens: 'LSH', teaser: 'Field notes: why the same herd keeps returning to the same three farms.',
          detail: 'Rangers tracked one herd for a year. It follows old routes to water, and the young elephants copy the older females. What makes an animal choose a route?' },
        { lens: 'EQ', teaser: 'Crop-loss figures: what the raids really cost each family over a year.',
          detail: 'Some farms lose almost nothing while a few lose half their income. Would insurance, compensation or changing crops be the cheapest way to protect families?' },
        { lens: 'EO', teaser: 'A village group that turned night watches into a paid wildlife-tour business.',
          detail: 'Twelve young people now guide visitors to watch elephants safely and share the money with farmers who lose crops. What would it take to make this work in other villages?' },
        { lens: 'SLP', teaser: 'Compensation claims: why most farmers never receive the payments they are promised.',
          detail: 'The law promises payment within 30 days, but forms need three officials’ signatures and many claims wait over a year. How should a fair claims process be designed?' },
        { lens: 'CND', teaser: 'Village stories: how older songs describe elephants as neighbours, not enemies.',
          detail: 'Elders sing songs that warn people to leave the forest edge unplanted in certain months. Could old stories change how young people react to elephants today?' }
      ]
    },
    {
      id: 'traffic',
      title: 'Stuck in traffic',
      premise: 'In the city of Kalinagar, a 10-kilometre trip to work now takes over an hour. Buses are crowded, roads are jammed, and the city has asked for fresh ideas.',
      dossiers: [
        { lens: 'PSE', teaser: 'Signal timing data: why three junctions cause half of the morning jam.',
          detail: 'Traffic lights at three junctions run on fixed timers set years ago. Could signals that respond to the actual traffic cut waiting time?' },
        { lens: 'LSH', teaser: 'Health survey: what two hours a day in traffic does to drivers’ bodies.',
          detail: 'Bus drivers report back pain, poor sleep and high blood pressure far more often than other workers. How does daily stress and sitting affect the body?' },
        { lens: 'EQ', teaser: 'Fare data: would cheaper bus tickets take more cars off the road?',
          detail: 'When one bus route cut fares by a third for a month, riders rose by 40 per cent. Would the city gain or lose money if fares were cut everywhere?' },
        { lens: 'EO', teaser: 'A start-up that runs shared office vans for 2,000 workers a day.',
          detail: 'The company plans routes overnight using workers’ addresses and fills each van to 90 per cent. What would it need to grow to the whole city?' },
        { lens: 'SLP', teaser: 'Planning records: who decided to build a flyover instead of a bus lane?',
          detail: 'Residents along the route were never consulted, and the flyover has filled with cars within two years. Who should have a say in how a city’s roads are used?' },
        { lens: 'CND', teaser: 'Street design: what makes people choose to walk in one area but not another?',
          detail: 'One market street with shade, benches and painted crossings has three times more walkers than a similar street nearby. How does design change how people move?' }
      ]
    },
    {
      id: 'festival',
      title: 'Too many visitors',
      premise: 'The temple town of Devgiri hosts a festival every year. Ten years ago, 50,000 people came. This year, half a million are expected, and the town is not ready.',
      dossiers: [
        { lens: 'PSE', teaser: 'Crowd-flow models: where people get dangerously packed on the narrow bridge.',
          detail: 'Video from last year shows crowds bunching at the bridge entrance when two streams of people meet. Could the paths be redesigned to keep people moving safely?' },
        { lens: 'LSH', teaser: 'First-aid records: why heat illness cases doubled on the festival’s busiest day.',
          detail: 'Most cases came from people who had queued for hours without water in the afternoon sun. What happens to the body in extreme heat, and how can it be prevented?' },
        { lens: 'EQ', teaser: 'Visitor numbers: forecasting how many people will arrive in each hour.',
          detail: 'Train bookings, bus tickets and past years’ data could predict the peak hours. How accurate would a forecast need to be to plan staff and water points?' },
        { lens: 'EO', teaser: 'Local businesses: how 300 food stalls could be organised so none run out.',
          detail: 'Last year some stalls sold out by noon while others threw food away. Could stall owners share supplies and plan together like one large business?' },
        { lens: 'SLP', teaser: 'Town meetings: should the festival limit numbers, and who would decide?',
          detail: 'Some residents want entry passes; others say a religious festival must stay open to all. How should a town balance safety with people’s rights?' },
        { lens: 'CND', teaser: 'Festival history: how the rituals and processions have changed over 200 years.',
          detail: 'Old paintings show a smaller procession that took a different route through the town. What should stay the same as a tradition grows, and what can change?' }
      ]
    },
    {
      id: 'ewaste',
      title: 'Mountains of old phones',
      premise: 'Behind the market in Lohapur, a yard of broken phones, chargers and laptops grows taller every month. Workers take them apart by hand to recover anything valuable.',
      dossiers: [
        { lens: 'PSE', teaser: 'Lab tests: how much gold, copper and lithium is really inside a tonne of old phones.',
          detail: 'A tonne of phones holds more gold than a tonne of gold ore, but most of it is lost when circuit boards are burned. Is there a cleaner way to get the metals out?' },
        { lens: 'LSH', teaser: 'Health checks: why workers in the yard have high levels of lead in their blood.',
          detail: 'Blood tests of 80 workers, including some teenagers, found lead levels well above safe limits. How does lead enter the body, and what does it do there?' },
        { lens: 'EQ', teaser: 'Price tracking: what each part of an old phone sells for, and who earns the most.',
          detail: 'Workers earn a few rupees per phone, while traders further up the chain earn twenty times more. Where in the chain is the money actually made?' },
        { lens: 'EO', teaser: 'A small repair shop that refurbishes 1,000 phones a month and resells them.',
          detail: 'The owner trained ten young people to fix screens and batteries, and sells phones with a six-month guarantee. Could repair become bigger than recycling?' },
        { lens: 'SLP', teaser: 'Rules on paper: why the law on e-waste is rarely followed in practice.',
          detail: 'Companies are supposed to take back old devices, but almost none reach official recyclers. What would make a rule like this work in real life?' },
        { lens: 'CND', teaser: 'Art from scrap: a collective that turns circuit boards into sculptures and jewellery.',
          detail: 'Their exhibition drew thousands of visitors and started conversations about waste. Can art change the way people think about what they throw away?' }
      ]
    }
  );
  SD.SCENARIO_BY_ID = Object.fromEntries(SD.SCENARIOS.map(s => [s.id, s]));

  /* ---------- Typed Memory: M3 (hierarchical/networked) and 1-week probes for M1, M2 ---------- */
  SD.MEMORY.M3 = {
    title: 'The creatures of Oru',
    intro: 'Oru is a made-up planet. Its creatures are sorted into groups, and each group shares certain features. Read carefully: later in this session you will be asked about them.',
    sections: [
      { heading: 'Two great groups',
        items: ['Floaters drift through the air and have no legs.', 'Crawlers walk on six legs.'] },
      { heading: 'The Floaters',
        items: ['Skyfins have wings and feed on sunlight.', 'Mistels have no wings and feed on dust.'] },
      { heading: 'The Crawlers',
        items: [
          'Burrowers live underground, and all of them are blind. There are two kinds: Tunnaks (long, with a hard shell) and Grubels (short and soft).',
          'Rockers live on rocks and change colour to match them. There are two kinds: Crags (large and slow) and Pebbits (tiny and quick).'
        ] },
      { heading: 'Who connects to whom',
        items: ['Skyfins hunt Mistels.', 'Tunnaks eat Grubels.', 'Pebbits ride on the backs of Crags.'] }
    ],
    probes: [
      { id: 'M3d-01', kind: 'inherit', question: 'How many legs does a Grubel have?',
        options: ['None', 'Four', 'Six', 'Eight'], answer: 2 },
      { id: 'M3d-02', kind: 'member', question: 'Which creature has wings?',
        options: ['Skyfin', 'Mistel', 'Tunnak', 'Crag'], answer: 0 },
      { id: 'M3d-03', kind: 'inherit', question: 'Can a Tunnak see?',
        options: ['Yes, very well', 'Only in the dark', 'No, it is blind', 'The rules do not say'], answer: 2 },
      { id: 'M3d-04', kind: 'fact', question: 'What do Mistels feed on?',
        options: ['Sunlight', 'Dust', 'Grubels', 'Rocks'], answer: 1 },
      { id: 'M3d-05', kind: 'path', question: 'Which group do Pebbits belong to?',
        options: ['Floaters → Skyfins', 'Crawlers → Burrowers', 'Floaters → Mistels', 'Crawlers → Rockers'], answer: 3 },
      { id: 'M3d-06', kind: 'link', question: 'Which creature hunts Mistels?',
        options: ['Crags', 'Tunnaks', 'Skyfins', 'Pebbits'], answer: 2 },
      { id: 'M3d-07', kind: 'inherit', question: 'What can a Crag do?',
        options: ['Change colour to match rocks', 'Drift through the air', 'Feed on sunlight', 'Dig tunnels underground'], answer: 0 },
      { id: 'M3d-08', kind: 'member', question: 'Which two are both Burrowers?',
        options: ['Crag and Pebbit', 'Tunnak and Grubel', 'Skyfin and Mistel', 'Tunnak and Crag'], answer: 1 },
      { id: 'M3d-09', kind: 'path', question: 'A creature drifts through the air and has no wings. What is it?',
        options: ['Skyfin', 'Pebbit', 'Grubel', 'Mistel'], answer: 3 }
    ]
  };

  /* 1-week probes: new questions about the same systems (not repeats of the delayed probes). */
  SD.MEMORY.M1.weekProbes = [
    { id: 'M1w-01', kind: 'rule', question: 'A green-label parcel weighs 2 kg. It is Friday. Which bin does it go to?',
      options: ['Bin 2', 'Bin 3', 'Bin 4', 'Bin 5'], answer: 1 },
    { id: 'M1w-02', kind: 'exception', question: 'A blue-label parcel for the hospital weighs 1 kg. It is Friday. Which bin does it go to?',
      options: ['Bin 2', 'Bin 3', 'Bin 5', 'Bin 4'], answer: 2 },
    { id: 'M1w-03', kind: 'rule', question: 'A red-label parcel weighs 6 kg. It is Friday. Which bin does it go to?',
      options: ['Bin 4', 'Bin 1', 'Bin 3', 'Bin 5'], answer: 0 },
    { id: 'M1w-04', kind: 'rule', question: 'A blue-label parcel weighs exactly 5 kg. It is Monday. Which bin does it go to?',
      options: ['Bin 1', 'Bin 2', 'Bin 4', 'Bin 3'], answer: 1 },
    { id: 'M1w-05', kind: 'exception', question: 'Which rule beats every other rule?',
      options: ['The weight rule', 'The Friday rule', 'The hospital rule', 'The green-label rule'], answer: 2 },
    { id: 'M1w-06', kind: 'rule', question: 'On an ordinary day, which label colour goes to Bin 1?',
      options: ['Blue', 'Green', 'No label', 'Red'], answer: 3 },
    { id: 'M1w-07', kind: 'exception', question: 'On which day do light blue-label parcels go to Bin 3?',
      options: ['Monday', 'Wednesday', 'Friday', 'Sunday'], answer: 2 }
  ];
  SD.MEMORY.M2.weekProbes = [
    { id: 'M2w-01', kind: 'person', question: 'Who first found the reef where Maru was built?',
      options: ['Ilsa', 'Teo', 'Neema', 'Dovan'], answer: 0 },
    { id: 'M2w-02', kind: 'event', question: 'How many families founded Maru?',
      options: ['Five', 'Eight', 'Twelve', 'Twenty'], answer: 2 },
    { id: 'M2w-03', kind: 'event', question: 'What did Neema do when the fever spread?',
      options: ['Closed the market', 'Became head of the council', 'Opened a clinic boat', 'Built a rain-catcher'], answer: 2 },
    { id: 'M2w-04', kind: 'sequence', question: 'Which of these happened last?',
      options: ['The weekly market started.', 'Teo made the one-day selling rule.', 'The clinic boat opened.', 'The first council was elected.'], answer: 3 },
    { id: 'M2w-05', kind: 'cause', question: 'Why did Teo make a rule about selling days?',
      options: ['A fever was spreading.', 'The market had become too crowded.', 'Traders were cheating.', 'The council asked him to.'], answer: 1 },
    { id: 'M2w-06', kind: 'event', question: 'How many boats were lost in the storm?',
      options: ['One', 'Three', 'Five', 'Twelve'], answer: 1 },
    { id: 'M2w-07', kind: 'event', question: 'Who arrived from the mainland in Year 15?',
      options: ['Soldiers', 'Traders', 'Teachers', 'Fishers'], answer: 1 }
  ];

  /*
   * Equal-prestige forced choice (Spec §3E). 12 triplets, 36 statements, 6 per lens.
   * Every lens appears in 6 triplets and every pair of lenses meets 2–3 times.
   * All statements are positively keyed, so scores are read within-person only.
   */
  const FC_STATEMENTS = {
    PSE: [
      'Work out why a new bridge vibrates in strong wind.',
      'Test which battery materials store the most energy for their weight.',
      'Measure how quickly pollution spreads along a river.',
      'Build and tune a robot that sorts waste for recycling.',
      'Find the best angle for solar panels on a hillside.',
      'Design a cooling system for a hall that has no air conditioning.'
    ],
    LSH: [
      'Study how a new medicine travels through the human body.',
      'Track how an illness spreads through a village, and why.',
      'Find out which plants can repair damaged soil.',
      'Investigate why some people recover from injuries faster than others.',
      'Compare the gut bacteria of people who eat very different diets.',
      'Test whether a new screening check catches an illness early.'
    ],
    EQ: [
      'Build a model that predicts next month’s vegetable prices.',
      'Work out whether a free-bus scheme would pay for itself.',
      'Analyse ten years of data to find what really drives household savings.',
      'Calculate how a change in interest rates affects small farmers’ loans.',
      'Design a fair way to price electricity at different times of day.',
      'Use statistics to check whether a new teaching method really worked.'
    ],
    EO: [
      'Turn a home kitchen into a business that supplies three offices.',
      'Lead a team that must launch a new product in six weeks.',
      'Negotiate a deal between a supplier and a chain of shops.',
      'Reorganise a hospital’s supply store so that nothing runs out.',
      'Pitch a new idea to investors and win their support.',
      'Plan how a growing company should open in a new city.'
    ],
    SLP: [
      'Draft a fair rule for how a town shares water in a drought.',
      'Argue a case before a panel that is settling a land dispute.',
      'Study why some government schemes reach poor families and others do not.',
      'Interview villagers to understand why a new law is being ignored.',
      'Compare how two countries protect the rights of workers.',
      'Advise a city council on how to reduce conflict between neighbourhoods.'
    ],
    CND: [
      'Write a story that helps readers understand life during a flood.',
      'Design a museum exhibition about the history of trade.',
      'Make a short documentary about a local craft that is dying out.',
      'Study how old songs changed as they travelled between regions.',
      'Design an app screen that elderly people find easy and beautiful.',
      'Explain the meaning of the patterns in an old woven textile.'
    ]
  };
  const FC_DESIGN = [
    ['LSH', 'EO', 'SLP'], ['PSE', 'LSH', 'SLP'], ['PSE', 'EQ', 'SLP'], ['LSH', 'SLP', 'CND'],
    ['PSE', 'EQ', 'EO'], ['PSE', 'SLP', 'CND'], ['EQ', 'EO', 'SLP'], ['EQ', 'EO', 'CND'],
    ['PSE', 'LSH', 'EQ'], ['LSH', 'EQ', 'CND'], ['PSE', 'EO', 'CND'], ['LSH', 'EO', 'CND']
  ];
  const used = {};
  SD.FORCED_CHOICE = FC_DESIGN.map(function (lenses, i) {
    return {
      id: 'FC' + String(i + 1).padStart(2, '0'),
      statements: lenses.map(function (lens) {
        used[lens] = (used[lens] || 0) + 1;
        return { id: lens + '-' + used[lens], lens: lens, text: FC_STATEMENTS[lens][used[lens] - 1] };
      })
    };
  });

  /* ---------- Incubation seed problem (revisited in Session 4; group-level research only) ---------- */
  SD.INCUBATION = {
    id: 'INC-heat-school',
    title: 'The hot classroom',
    prompt: 'A government school in a hot, dry town has no money for fans or air conditioning. In April, its classrooms reach 40 °C by noon, and students find it hard to concentrate.',
    task: 'Write down as many ideas as you can to make things better. Then say which idea you think is best, and why.',
    placeholder: 'Your ideas…'
  };

  /*
   * Judgment Under Ambiguity, Form A (Spec §4; protocol B4).
   * subtext: keyed (answer = index). dilemma: no answer key; scored later by
   * consensus against an expert panel. info: commit-vs-gather task; each test
   * result is fixed in advance so every student sees the same evidence.
   */
  SD.JUDGMENT = {
    A: [
      { id: 'JA01', kind: 'subtext',
        dialogue: [['Asha', 'Did you finish the poster for tomorrow?'], ['Ravi', 'I’ve been really busy with the maths test.']],
        question: 'What is Ravi most likely telling Asha?',
        options: ['The poster is not finished.', 'The maths test was easy.', 'He wants Asha to do his maths.', 'The poster is ready.'], answer: 0 },
      { id: 'JA02', kind: 'subtext',
        dialogue: [['Host', 'Would anyone like more rice?'], ['Meena', '(looking at her plate) Oh, it was so filling already!']],
        question: 'What does Meena most likely mean?',
        options: ['She would like more rice.', 'She does not want more, and is saying so politely.', 'She did not like the food.', 'She wants a smaller plate.'], answer: 1 },
      { id: 'JA03', kind: 'dilemma',
        setting: 'On the island of Vashara, the only doctor can see just one patient in the next hour.',
        question: 'There is an elder who helped build the island and has a painful but not dangerous injury, and a fisher’s child with a fever that could become serious. Who should the doctor see first?',
        options: ['The elder, because of everything they have done for the island.', 'The child, because the risk of serious harm is greater.', 'Whoever arrived first.', 'Toss a coin, so it is fair to both.'] },
      { id: 'JA04', kind: 'info', title: 'Which well is clean?',
        setup: 'One of two wells, North or South, is clean. Each water test points to one well and is right about 3 times out of 4. You have 10 coins, and each test costs 1 coin. Decide when you feel ready.',
        choices: ['North', 'South'], truth: 0,
        sequence: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0] },
      { id: 'JA05', kind: 'subtext',
        dialogue: [['Coach', 'Great goal today. Imagine how many more we’d score if the ball moved around a bit more.']],
        question: 'What is the coach most likely saying to the player?',
        options: ['Only that the goal was great.', 'The player should try to score more on their own.', 'The player should pass to teammates more.', 'The coach is unhappy with the other players.'], answer: 2 },
      { id: 'JA06', kind: 'subtext',
        dialogue: [['Customer', 'Is this phone any good?'], ['Shopkeeper', 'Well… it’s very cheap, and the box is lovely.']],
        question: 'What is the shopkeeper most likely suggesting?',
        options: ['It is an excellent phone.', 'The price is too high.', 'He wants to sell the box separately.', 'The phone may not be very good.'], answer: 3 },
      { id: 'JA07', kind: 'dilemma',
        setting: 'A rule in Vashara says every shop must close on festival day.',
        question: 'A medicine shop owner wants to open, because a sick neighbour urgently needs medicine. What should the island council do?',
        options: ['Keep the rule for everyone, with no exceptions.', 'Allow medicine shops to open, and write that into the rule.', 'Let every shop decide for itself.', 'Allow the sale this time, but fine the owner.'] },
      { id: 'JA08', kind: 'info', title: 'Which bridge has the crack?',
        setup: 'One of two bridges, Red or Blue, has a hidden crack. Each sensor reading points to one bridge and is right about 3 times out of 4. You have 10 coins, and each reading costs 1 coin. Decide when you feel ready.',
        choices: ['Red', 'Blue'], truth: 1,
        sequence: [1, 0, 1, 1, 0, 1, 1, 1, 0, 1] },
      { id: 'JA09', kind: 'subtext',
        dialogue: [['Head', 'Thank you, Ira. That’s certainly an interesting idea. Let’s hear from someone else now.']],
        question: 'What does the head most likely think of Ira’s idea?',
        options: ['The head is not convinced, and is moving on.', 'The head loves it and will use it.', 'The head wants Ira to explain it again.', 'The head did not hear it.'], answer: 0 },
      { id: 'JA10', kind: 'dilemma',
        setting: 'A Vashara journalist finds out that a popular minister made a mistake that cost the island a lot of money.',
        question: 'Publishing the story now might cause panic just before an important harvest. What should the journalist do?',
        options: ['Publish now: people have a right to know.', 'Wait until after the harvest, then publish everything.', 'Tell the minister privately and give them a chance to fix it.', 'Never publish: the panic would do more harm than good.'] },
      { id: 'JA11', kind: 'info', title: 'Which seeds are fresh?',
        setup: 'One of two sacks of seeds, Left or Right, is fresh. Each sprouting test points to one sack and is right about 3 times out of 4. You have 10 coins, and each test costs 1 coin. Decide when you feel ready.',
        choices: ['Left', 'Right'], truth: 0,
        sequence: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0] },
      { id: 'JA12', kind: 'subtext',
        dialogue: [['Kiran', 'I got into the city college!'], ['Dev', '(who applied and was not accepted) Wow. Congratulations. Really. That’s… great.']],
        question: 'How does Dev most likely feel?',
        options: ['Purely delighted.', 'Angry with Kiran.', 'Happy for Kiran, but disappointed for himself.', 'Confused by the news.'], answer: 2 },
      { id: 'JA13', kind: 'dilemma',
        setting: 'Two Vashara villages share a lake.',
        question: 'The upstream village wants to build a dam to water its farms. The downstream village would then have less water for fishing. What is the fairest way forward?',
        options: ['The upstream village decides: it is their land.', 'Build the dam only if the downstream village is paid for its losses.', 'Ban the dam: the lake should stay as it is.', 'Agree a fixed share of water for each village, checked by someone neutral.'] }
    ]
  };

  /* ---------- Session 2 plan (protocol Part A4) ---------- */
  SD.PLANS.S2 = {
    id: 'S2',
    label: 'Session 2 (Phase 1b)',
    blocks: [
      { type: 'info', id: 'intro', title: 'Session 2',
        body: [
          'Welcome back. This session has seven short parts:',
          { list: [
            'A quick warm-up with numbers.',
            'Questions about the post office and the town of Maru from last week.',
            'Reading about something new: the creatures of a made-up planet.',
            'Four new investigation stories.',
            'Choosing between activities.',
            'An open problem to think about.',
            'Puzzles about people and decisions, where you use your judgment.'
          ] },
          'At the end there are questions about the creatures.',
          'Some parts have a time limit, shown by the thin bar at the top of the screen. Do not worry if you do not finish: nobody is expected to.',
          'You can stop at any time. At the end you can see an indication of your results. It compares you only with yourself, and it is not a verdict.'
        ],
        button: 'Start the warm-up' },
      { type: 'warmup', id: 'warmup', trials: 10, capSec: 120 },
      { type: 'effort', id: 'effort-warmup', about: 'the number warm-up' },

      { type: 'info', id: 'week-recall-intro', title: 'Do you remember?',
        body: [
          'Last week you read about the Kelvar Island Post Office and the floating town of Maru.',
          'Answer these questions from memory. If you are not sure, make your best guess. Nobody is expected to remember everything after a week.'
        ],
        button: 'Start the questions' },
      { type: 'recall', id: 'week-recall-M1', system: 'M1', probeSet: 'weekProbes', since: 'previous-session', capSec: 120 },
      { type: 'recall', id: 'week-recall-M2', system: 'M2', probeSet: 'weekProbes', since: 'previous-session', capSec: 120 },
      { type: 'effort', id: 'effort-week-recall', about: 'remembering last week’s post office and town' },

      { type: 'info', id: 'study-intro', title: 'Something new to remember',
        body: [
          'Next you will read about the creatures of a made-up planet, for up to 3 minutes.',
          'Try to remember as much as you can. At the end of this session you will answer questions about them, without looking back.'
        ],
        button: 'Start reading' },
      { type: 'study', id: 'study-M3', system: 'M3', capSec: 180 },

      { type: 'info', id: 'interest-intro', title: 'Investigation stories',
        body: [
          'Four new stories, each with six files. You have 3 tokens per story.',
          'As before, every file is equally useful. Choose the ones you are most curious about.'
        ],
        button: 'Start the stories' },
      { type: 'interest', id: 'interest-2', scenarios: ['forest', 'traffic', 'festival', 'ewaste'], tokens: 3, capSec: 480 },
      { type: 'effort', id: 'effort-interest', about: 'the investigation stories' },

      { type: 'info', id: 'fc-intro', title: 'Which would you rather do?',
        body: [
          'You will see groups of three activities. All of them are interesting, important jobs, and none is better than the others.',
          'For each group, first pick the one you would most like to do, then the one you would least like to do.',
          'Go with your first feeling: there are no right answers.'
        ],
        button: 'Start' },
      { type: 'forcedChoice', id: 'forced-choice', capSec: 360 },

      { type: 'info', id: 'incubation-intro', title: 'An open problem',
        body: [
          'This problem has no single right answer. You have up to 3 minutes.',
          'Please do not write your name or anyone else’s name in your answer.'
        ],
        button: 'Show the problem' },
      { type: 'incubation', id: 'incubation-seed', capSec: 180 },

      { type: 'info', id: 'judgment-intro', title: 'People and decisions',
        body: [
          'These puzzles are about everyday situations, and decisions where there is no perfect answer.',
          { list: [
            'In some, you read a short conversation and work out what someone really means.',
            'In some, you choose what you think is the best thing to do in a difficult situation.',
            'In some, you collect clues and decide when you have enough to make a choice.'
          ] },
          'The section ends when the time bar runs out or the puzzles run out.'
        ],
        button: 'Start the puzzles' },
      { type: 'judgment', id: 'judgment-A', form: 'A', capSec: 360 },
      { type: 'effort', id: 'effort-judgment', about: 'the people-and-decisions puzzles' },

      { type: 'info', id: 'recall-intro', title: 'What do you remember?',
        lockAfter: 'study-M3', minDelaySec: 1200,
        body: [
          'Now some questions about the creatures of Oru you read about earlier.',
          'Answer from memory. If you are not sure, make your best guess.'
        ],
        button: 'Start the questions' },
      { type: 'recall', id: 'recall-M3', system: 'M3', capSec: 180 },
      { type: 'effort', id: 'effort-memory', about: 'remembering the creatures of Oru' },
      /* Any time left over goes to free choice (protocol A2.3). Logged, but scored only in Session 3. */
      { type: 'openSandbox', id: 'free-time-end', mode: 'leftover', stories: ['water', 'fish', 'heat', 'market', 'forest', 'traffic', 'festival', 'ewaste'] },
      { type: 'end', id: 'end' }
    ]
  };
})();
