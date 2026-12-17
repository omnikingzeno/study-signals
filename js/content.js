/*
 * Prototype content for Session 1 (Session 2 content is in content-s2.js).
 * Personal, non-commercial project. No guarantee of correctness.
 * All scenarios, places and puzzle entities are fictional.
 */
window.SD = window.SD || {};

/* The six provisional interest lenses (Spec §3C). One dossier per lens in every scenario. */
SD.LENSES = [
  { id: 'PSE', name: 'Physical Science & Engineering', short: 'Phys/Eng' },
  { id: 'LSH', name: 'Life Science & Health', short: 'Life/Health' },
  { id: 'EQ', name: 'Economic & Quantitative', short: 'Econ/Quant' },
  { id: 'EO', name: 'Enterprise & Organisation', short: 'Enterprise' },
  { id: 'SLP', name: 'Society, Law & Policy', short: 'Society/Law' },
  { id: 'CND', name: 'Culture, Narrative & Design', short: 'Culture/Design' }
];

/* Paas (1992) 9-point mental-effort scale (Spec §3B). */
SD.EFFORT_SCALE = [
  { value: 1, label: 'Very, very low mental effort' },
  { value: 2, label: 'Very low mental effort' },
  { value: 3, label: 'Low mental effort' },
  { value: 4, label: 'Rather low mental effort' },
  { value: 5, label: 'Neither low nor high mental effort' },
  { value: 6, label: 'Rather high mental effort' },
  { value: 7, label: 'High mental effort' },
  { value: 8, label: 'Very high mental effort' },
  { value: 9, label: 'Very, very high mental effort' }
];

/* Interest micro-scenarios. Teasers are kept to similar length and equal prestige. */
SD.SCENARIOS = [
  {
    id: 'water',
    title: 'Running dry',
    premise: 'A fast-growing city of two million people is running short of clean water. Every summer the taps run dry for days. The city council has asked you to investigate.',
    dossiers: [
      { lens: 'PSE', teaser: 'Pipe pressure logs: why do the eastern neighbourhoods lose water every evening at 7 pm?',
        detail: 'Pressure drops sharply when thousands of homes switch on their pumps at once, and some pipes are 60 years old and leak at the joints. Could the network be redesigned to share water more evenly?' },
      { lens: 'LSH', teaser: 'Clinic records: stomach infections are rising near two of the city’s oldest wells.',
        detail: 'Doctors noticed the cases cluster within 500 metres of two wells, and tests found bacteria after heavy rain. How does rainwater carry contamination underground?' },
      { lens: 'EQ', teaser: 'Price data: families buying from tankers pay five times more per litre than piped homes.',
        detail: 'The poorest areas, with no pipes, pay the most for water, and prices jump during heatwaves. What would happen to demand if piped water cost more?' },
      { lens: 'EO', teaser: 'Tanker operators: how a private delivery network grew faster than the city’s own pipes.',
        detail: 'About 3,000 tankers now deliver water across the city, run by dozens of small firms that coordinate routes over phone groups. Could this network be organised to serve the city better?' },
      { lens: 'SLP', teaser: 'Council minutes: who decides which neighbourhoods get new water connections first?',
        detail: 'Wealthier wards received connections years before informal settlements did, and residents have now filed petitions in court. What would a fair rule for deciding look like?' },
      { lens: 'CND', teaser: 'Old maps and stories: the lakes that filled every rainy season, and what replaced them.',
        detail: 'In 1960 the city had 40 lakes; today it has 9. Elders remember festivals held on the lake banks. How did people once think about water, and what was lost?' }
    ]
  },
  {
    id: 'fish',
    title: 'The catch has halved',
    premise: 'In a coastal town, fishing boats are bringing back half the fish they caught ten years ago. Families who have fished for generations are worried about what comes next.',
    dossiers: [
      { lens: 'PSE', teaser: 'Sea temperature and sonar readings from the bay, recorded every day for ten years.',
        detail: 'The bay has warmed by 1.2 °C, and sonar shows fish schools moving into deeper water. Why might warmer water push fish further out?' },
      { lens: 'LSH', teaser: 'Market samples: what the remaining fish have been eating, and why it has changed.',
        detail: 'Stomach samples show the fish now eat far less plankton than before, and a new type of algae has spread along the coast. How does one change ripple through a food web?' },
      { lens: 'EQ', teaser: 'Fuel costs against catch prices: is a day out at sea still worth it?',
        detail: 'Diesel now takes 60% of a boat’s earnings, up from 30%. Fish prices have risen, but not enough to cover it. At what point does going out stop making sense?' },
      { lens: 'EO', teaser: 'A fishing cooperative whose members kept steady incomes while others lost theirs. How?',
        detail: 'Forty families pooled their boats, share one cold-storage room and sell directly to hotels. Some members now process fish instead of catching it. What made this group work when others failed?' },
      { lens: 'SLP', teaser: 'A dispute: large trawlers against small boats over fishing close to the shore.',
        detail: 'Small-boat fishers say trawlers break a rule against fishing within 5 km of the coast; trawler owners say the rule is outdated. Who should make and enforce rules like this?' },
      { lens: 'CND', teaser: 'Fishing songs and festivals: what the town fears losing if fishing comes to an end.',
        detail: 'Only older fishers still sing the boat-launch songs, and young people are moving to cities. How does a community keep its identity when its work changes?' }
    ]
  },
  {
    id: 'heat',
    title: 'Record heat',
    premise: 'Summers in one large city are breaking heat records. Last summer the temperature stayed above 45 °C for nine days in a row. The city wants to be ready for next summer.',
    dossiers: [
      { lens: 'PSE', teaser: 'Rooftop sensors: why are some streets 6 °C hotter than other streets nearby?',
        detail: 'Streets with dark roofs, no trees and narrow lanes trap heat late into the night, and some materials stay hot for hours after sunset. Which changes would cool a street the most?' },
      { lens: 'LSH', teaser: 'Hospital admissions for heatstroke: who is most at risk, and why are they?',
        detail: 'Older people and outdoor workers make up most admissions, and many cases happen at night rather than at noon. Why might the body struggle more when nights stay hot?' },
      { lens: 'EQ', teaser: 'Electricity demand: the afternoon spike that keeps overloading the city’s grid.',
        detail: 'Demand jumps 40% between 2 pm and 5 pm as air-conditioners switch on, and two power cuts last May lasted six hours. Could prices that change by the hour smooth out the spike?' },
      { lens: 'EO', teaser: 'A young company selling reflective roof paint: can it reach a million homes?',
        detail: 'The paint lowers indoor temperatures by about 3 °C and costs about as much per roof as a pair of school shoes. The company has painted 5,000 roofs so far. What would it take to grow two hundred times bigger?' },
      { lens: 'SLP', teaser: 'Work rules: should outdoor work stop between noon and 4 pm during heatwaves?',
        detail: 'Construction workers say they cannot afford to lose wages; doctors say midday work is dangerous. How should a rule balance safety against people’s income?' },
      { lens: 'CND', teaser: 'Old courtyard houses: how traditional buildings stayed cool without any electricity.',
        detail: 'Thick walls, shaded courtyards and high windows kept rooms up to 8 °C cooler, yet few new buildings use these ideas. Why did people stop building this way?' }
    ]
  },
  {
    id: 'market',
    title: 'Going online',
    premise: 'The weekly market that serves 40 villages in one rural area is starting to sell online. The sellers are excited, but also worried about what they might lose.',
    dossiers: [
      { lens: 'PSE', teaser: 'Network coverage maps: where exactly do the mobile signal dead zones fall?',
        detail: 'Hills block the signal to 12 of the 40 villages for most of the day, so orders from those villages often fail. What could carry a signal across hilly ground?' },
      { lens: 'LSH', teaser: 'Freshness tests: what happens to vegetables during a two-day delivery?',
        detail: 'Leafy vegetables lose a third of their vitamin C within 48 hours in summer heat, while tomatoes last much longer. How do different foods change after they are picked?' },
      { lens: 'EQ', teaser: 'Sales records: which products earn more online, and which ones lose money?',
        detail: 'Handmade goods sell for 30% more online, but heavy items like rice lose money on delivery. What decides whether something is worth selling online?' },
      { lens: 'EO', teaser: 'Planning delivery routes and staff for a cooperative that covers 40 villages.',
        detail: 'Two vans and eight riders must reach 40 villages every week. Some routes overlap and others are missed entirely. How would you plan the routes and the team?' },
      { lens: 'SLP', teaser: 'Who protects the sellers when a selling app changes its fees overnight?',
        detail: 'Last month the app raised its fee from 5% to 15% without warning, and sellers had nobody to complain to. What rules should apply to platforms that small sellers depend on?' },
      { lens: 'CND', teaser: 'Designing an app that elderly sellers who cannot read can still use.',
        detail: 'Many sellers over 60 rely on pictures and voice notes instead of text, but the current app is full of small writing. What would an app built around them look and sound like?' }
    ]
  }
];

SD.SCENARIO_BY_ID = Object.fromEntries(SD.SCENARIOS.map(s => [s.id, s]));

/*
 * Deductive Chaining, Form A. Fixed order, roughly increasing depth.
 * depth = number of inference steps needed. answer = index of the correct option.
 */
SD.CHAINING = {
  A: [
    { id: 'A01', depth: 2,
      rules: ['All zorbs are glims.', 'All glims can swim.'],
      question: 'Bix is a zorb. Which must be true?',
      options: ['Bix cannot swim.', 'Bix can swim.', 'Every swimmer is a zorb.', 'Bix is not a glim.'], answer: 1 },
    { id: 'A02', depth: 2,
      rules: ['Pella is older than Quon.', 'Quon is older than Rask.'],
      question: 'Who is the youngest?',
      options: ['Pella', 'Quon', 'Rask', 'It cannot be worked out.'], answer: 2 },
    { id: 'A03', depth: 2,
      rules: ['If a frell hums, it glows.', 'If a frell glows, it attracts moths.'],
      question: 'This frell attracts no moths. Which must be true?',
      options: ['It does not hum.', 'It glows.', 'It hums but does not glow.', 'It cannot be worked out.'], answer: 0 },
    { id: 'A04', depth: 3,
      rules: ['All tarks are blue.', 'Nothing blue can fly.', 'Some birds of Velo are tarks.'],
      question: 'Which must be true?',
      options: ['No bird of Velo can fly.', 'All blue things are tarks.', 'Some tarks can fly.', 'Some birds of Velo cannot fly.'], answer: 3 },
    { id: 'A05', depth: 3,
      rules: ['The red gate is east of the blue gate.', 'The green gate is west of the blue gate.', 'The gold gate is east of the red gate.'],
      question: 'Which gate is furthest west?',
      options: ['Blue', 'Green', 'Red', 'Gold'], answer: 1 },
    { id: 'A06', depth: 3,
      rules: ['If it rains in Morva, the river rises.', 'If the river rises, the ferry stops.', 'If the ferry stops, the market closes early.'],
      question: 'Today the market did not close early. Which must be true?',
      options: ['It did not rain in Morva today.', 'The ferry stopped.', 'It rained in Morva.', 'The river rose but the ferry kept running.'], answer: 0 },
    { id: 'A07', depth: 3,
      rules: ['A lock opens only if switch A is ON and switch B is OFF.', 'Switch B is ON whenever switch C is ON.', 'Switch C is ON whenever the timer is running.'],
      question: 'The timer is running and switch A is ON. Does the lock open?',
      options: ['Yes.', 'No.', 'Yes, but only for a moment.', 'It cannot be worked out.'], answer: 1 },
    { id: 'A08', depth: 3,
      rules: ['If the light is green, the fan turns on.', 'If the fan is on and the door is closed, the room cools.', 'If the room cools, the alarm stays silent.'],
      question: 'The light is green and the door is closed. What happens to the alarm?',
      options: ['It sounds.', 'It cannot be worked out.', 'It stays silent.', 'It sounds, then stops.'], answer: 2 },
    { id: 'A09', depth: 3,
      rules: ['Every quill is either red or silver.', 'No silver quill is sharp.', 'Every quill in the box is sharp.', 'The box contains at least one quill.'],
      question: 'Which must be true?',
      options: ['All quills are red.', 'The box contains a silver quill.', 'No quill is sharp.', 'The box contains at least one red quill.'], answer: 3 },
    { id: 'A10', depth: 4,
      rules: ['Five runners took part: Tam, Ula, Vin, Wex and Xo. There were no ties.', 'Tam finished before Ula.', 'Vin finished after Ula but before Wex.', 'Xo finished before Tam.'],
      question: 'Who finished third?',
      options: ['Tam', 'Ula', 'Vin', 'Xo'], answer: 1 },
    { id: 'A11', depth: 4,
      rules: ['Every drell is a mord.', 'Every mord that lives underground is grey.', 'All drells live underground.'],
      question: 'Kip is not grey. Which must be true?',
      options: ['Kip is not a mord.', 'Kip is not a drell.', 'Kip does not live underground.', 'Kip is a mord that lives above ground.'], answer: 1 },
    { id: 'A12', depth: 4,
      rules: ['In Velo, every trader owns either a cart or a boat, never both.', 'Traders who own a boat pay the river tax.', 'Nobody who pays the river tax may vote in the hill council.'],
      question: 'Sana is a trader who votes in the hill council. What does Sana own?',
      options: ['A cart', 'A boat', 'Both a cart and a boat', 'It cannot be worked out.'], answer: 0 },
    { id: 'A13', depth: 4,
      rules: ['Five jars stand in a row: honey, salt, tea, rice and oil.', 'The honey jar is somewhere to the left of the salt jar.', 'The tea jar is somewhere to the right of the salt jar.', 'The rice jar is immediately to the left of the honey jar.', 'The oil jar is at the far right.'],
      question: 'Which jar is in the middle?',
      options: ['Honey', 'Tea', 'Salt', 'Rice'], answer: 2 },
    { id: 'A14', depth: 4,
      rules: ['Every glim in Zarn is either a farmer or a weaver.', 'All weavers own looms.', 'Nobody who owns a loom lives by the river.', 'Farmers in Zarn grow rice or millet.', 'Anyone who grows rice must live by the river.'],
      question: 'Tavi is a glim in Zarn who lives by the river. Which must be true?',
      options: ['Tavi is a weaver.', 'Tavi grows rice.', 'Tavi is a farmer.', 'Tavi owns a loom.'], answer: 2 },
    { id: 'A15', depth: 4,
      rules: ['In the Pell code, a word is valid if it starts with K or ends with M, but not both.', 'Every valid four-letter word is stored in the red file.', 'Ravi checks every word in the red file.'],
      question: 'Is the word KASM checked by Ravi?',
      options: ['Yes, because it is valid.', 'No, because it is not valid.', 'Yes, because it has four letters.', 'It cannot be worked out from the rules.'], answer: 3 },
    { id: 'A16', depth: 5,
      rules: ['Five lamps, A to E, are each either ON or OFF.', 'Lamp A is ON.', 'If A is ON, B is OFF.', 'If B is OFF, C is ON.', 'If C is ON and A is ON, D is OFF.', 'If D is OFF, E is ON.'],
      question: 'How many lamps are ON?',
      options: ['2', '4', '3', 'It cannot be worked out.'], answer: 2 },
    { id: 'A17', depth: 5,
      rules: ['If Amara joins the team, Bruno joins.', 'If Bruno joins, Clara leaves.', 'If Clara leaves, Diego becomes captain.', 'If Diego becomes captain, Elif joins.', 'If Elif joins, Gabriel stays home.'],
      question: 'Gabriel did not stay home. Which must be true?',
      options: ['Bruno joined.', 'Clara left.', 'Diego became captain.', 'Amara did not join.'], answer: 3 }
  ]
};


/*
 * Typed Memory. Each system is studied once, then probed after a time-locked
 * delay (at least 20 minutes). M1 = rule-plus-exception; M2 = narrative/timeline.
 * kind: what a probe tests. answer = index of the correct option.
 * Only the same-session delayed probes exist so far; the 1-week probes come with Session 2.
 */
SD.MEMORY = {
  M1: {
    title: 'The Kelvar Island Post Office',
    intro: 'On the made-up island of Kelvar, the post office sorts every parcel into one of five bins. Read the rules carefully: later in this session you will be asked about them.',
    sections: [
      { heading: 'The main rule: the label colour decides the bin',
        items: ['Red label → Bin 1', 'Blue label → Bin 2', 'Green label → Bin 3'] },
      { heading: 'The weight rule',
        items: ['Heavy parcels (over 5 kg) go to Bin 4, whatever colour their label is.'] },
      { heading: 'Exceptions',
        items: [
          'Parcels for the hospital always go to Bin 5. This beats every other rule.',
          'Green-label parcels are never moved to Bin 4, however heavy they are.',
          'On Fridays, blue-label parcels that are not heavy go to Bin 3 instead of Bin 2.'
        ] },
      { heading: 'Two more things to know',
        items: ['Bin 5 is emptied first every morning.', 'A parcel with no label is sent back to the sender.'] }
    ],
    probes: [
      { id: 'M1d-01', kind: 'rule', question: 'A red-label parcel weighs 2 kg. It is Monday. Which bin does it go to?',
        options: ['Bin 1', 'Bin 2', 'Bin 3', 'Bin 4'], answer: 0 },
      { id: 'M1d-02', kind: 'exception', question: 'A blue-label parcel weighs 3 kg. It is Friday. Which bin does it go to?',
        options: ['Bin 2', 'Bin 3', 'Bin 4', 'Bin 5'], answer: 1 },
      { id: 'M1d-03', kind: 'rule', question: 'A red-label parcel weighs 8 kg. It is Wednesday. Which bin does it go to?',
        options: ['Bin 1', 'Bin 3', 'Bin 4', 'Bin 5'], answer: 2 },
      { id: 'M1d-04', kind: 'exception', question: 'A green-label parcel weighs 9 kg. Which bin does it go to?',
        options: ['Bin 1', 'Bin 3', 'Bin 4', 'Bin 5'], answer: 1 },
      { id: 'M1d-05', kind: 'exception', question: 'A red-label parcel for the hospital weighs 7 kg. Which bin does it go to?',
        options: ['Bin 1', 'Bin 4', 'Bin 5', 'Bin 2'], answer: 2 },
      { id: 'M1d-06', kind: 'fact', question: 'What happens to a parcel with no label?',
        options: ['It goes to Bin 1.', 'It is sent back to the sender.', 'It goes to Bin 5.', 'It waits until Friday.'], answer: 1 },
      { id: 'M1d-07', kind: 'rule', question: 'A blue-label parcel weighs 4 kg. It is Tuesday. Which bin does it go to?',
        options: ['Bin 1', 'Bin 2', 'Bin 3', 'Bin 4'], answer: 1 },
      { id: 'M1d-08', kind: 'fact', question: 'Which bin is emptied first every morning?',
        options: ['Bin 1', 'Bin 3', 'Bin 4', 'Bin 5'], answer: 3 },
      { id: 'M1d-09', kind: 'exception', question: 'A blue-label parcel weighs 7 kg. It is Friday. Which bin does it go to?',
        options: ['Bin 2', 'Bin 3', 'Bin 4', 'Bin 5'], answer: 2 }
    ]
  },
  M2: {
    title: 'The floating town of Maru',
    intro: 'Maru is a made-up town built on the sea. Read its history carefully: later in this session you will be asked about it.',
    sections: [
      { heading: 'A short history of Maru',
        items: [
          'Year 1: A fisher named Ilsa finds a shallow reef where boats can shelter from the waves.',
          'Year 4: Twelve families tie their boats together above the reef and name their town Maru.',
          'Year 9: A storm breaks the ropes and three boats are lost. The families vote to build on bamboo platforms instead.',
          'Year 12: An engineer named Dovan builds the first rain-catcher, so Maru no longer has to fetch water from the shore.',
          'Year 15: Traders arrive from the mainland, and Maru starts a weekly floating market.',
          'Year 20: The market becomes too crowded. Ilsa’s grandson Teo makes a rule: each family may sell on only one day.',
          'Year 26: A fever spreads. A healer named Neema opens a clinic boat, Maru’s first public building.',
          'Year 31: Maru elects its first council of five people, with Teo as its head.'
        ] }
    ],
    probes: [
      { id: 'M2d-01', kind: 'event', question: 'What did the families build after the storm broke the ropes?',
        options: ['A stone harbour wall', 'Bamboo platforms', 'One very large boat', 'A rain-catcher'], answer: 1 },
      { id: 'M2d-02', kind: 'person', question: 'Who built the first rain-catcher?',
        options: ['Ilsa', 'Dovan', 'Teo', 'Neema'], answer: 1 },
      { id: 'M2d-03', kind: 'sequence', question: 'What happened next, after the weekly market began?',
        options: ['A fever spread.', 'Teo made the one-day selling rule.', 'The first council was elected.', 'Dovan built the rain-catcher.'], answer: 1 },
      { id: 'M2d-04', kind: 'sequence', question: 'Which of these happened first?',
        options: ['The clinic boat opened.', 'The first council was elected.', 'The first rain-catcher was built.', 'Teo made the one-day selling rule.'], answer: 2 },
      { id: 'M2d-05', kind: 'cause', question: 'Why did the families stop tying their boats together with ropes?',
        options: ['A storm broke the ropes.', 'The traders asked them to.', 'The ropes cost too much.', 'The council banned it.'], answer: 0 },
      { id: 'M2d-06', kind: 'person', question: 'How was Teo related to Ilsa?',
        options: ['Her son', 'Her grandson', 'Her brother', 'Not related'], answer: 1 },
      { id: 'M2d-07', kind: 'event', question: 'What was Maru’s first public building?',
        options: ['A market hall', 'A clinic boat', 'A council house', 'A school'], answer: 1 },
      { id: 'M2d-08', kind: 'person', question: 'Who was the first head of Maru’s council?',
        options: ['Ilsa', 'Dovan', 'Teo', 'Neema'], answer: 2 },
      { id: 'M2d-09', kind: 'cause', question: 'Why did Maru no longer need to fetch water from the shore?',
        options: ['A well was dug on the reef.', 'Dovan built a rain-catcher.', 'Traders brought water every week.', 'The council bought a water boat.'], answer: 1 }
    ]
  }
};

/*
 * Session plans. capSec values follow the protocol (Part A, Session 1).
 * lockAfter + minDelaySec: the block cannot start until that long after the
 * named block ended; any gap is filled with free time (the sandbox).
 * Demo mode scales caps and delays to a quarter.
 */
SD.PLANS = {
  S1: {
    id: 'S1',
    label: 'Session 1 (Phase 1a)',
    blocks: [
      { type: 'info', id: 'intro', title: 'Session 1',
        body: [
          'This session has six short parts:',
          { list: [
            'A quick warm-up with numbers.',
            'Reading about two made-up things: a post office and a town. You will be asked about them near the end.',
            'Investigation stories, where you choose which files to open. There are no right or wrong choices: open the ones you genuinely want to look into.',
            'Logic puzzles about made-up things. You do not need any school knowledge.',
            'Shape puzzles.',
            'Questions about the post office and the town.'
          ] },
          'After some parts, you will be asked how hard your brain had to work.',
          'Some parts have a time limit, shown by the thin bar at the top of the screen. Do not worry if you do not finish: nobody is expected to.',
          'You can stop at any time. At the end you can see an indication of your results. It compares you only with yourself, and it is not a verdict.'
        ],
        button: 'Start the warm-up' },
      { type: 'warmup', id: 'warmup', trials: 10, capSec: 120 },
      { type: 'effort', id: 'effort-warmup', about: 'the number warm-up' },

      { type: 'info', id: 'study-intro', title: 'Two things to remember',
        body: [
          'Next you will read about two made-up things, one after the other, for up to 3 minutes each.',
          'Try to remember as much as you can. Near the end of this session you will answer questions about them, without looking back.',
          'When you feel you know one well, you can move on.'
        ],
        button: 'Start reading' },
      { type: 'study', id: 'study-M1', system: 'M1', capSec: 180 },
      { type: 'study', id: 'study-M2', system: 'M2', capSec: 180 },

      { type: 'info', id: 'interest-intro', title: 'Investigation stories',
        body: [
          'You will see four short stories. Each one has six files you could open.',
          'You have 3 tokens per story. Tap a file to spend a token and open it.',
          'Every file is equally useful. Choose the ones you are most curious about, not the ones you think you are supposed to pick.'
        ],
        button: 'Start the stories' },
      { type: 'interest', id: 'interest-1', scenarios: ['water', 'fish', 'heat', 'market'], tokens: 3, capSec: 480 },
      { type: 'effort', id: 'effort-interest', about: 'the investigation stories' },

      { type: 'info', id: 'chaining-intro', title: 'Logic puzzles',
        body: [
          'Each puzzle gives you a few rules about made-up things. Use only those rules to answer.',
          'Some puzzles get harder as you go. Work at a comfortable pace: getting them right matters more than speed.',
          'The section ends when the time bar runs out or the puzzles run out.'
        ],
        button: 'Start the puzzles' },
      { type: 'chaining', id: 'chaining-A', form: 'A', capSec: 420 },
      { type: 'effort', id: 'effort-chaining', about: 'the logic puzzles' },

      { type: 'info', id: 'spatial-intro', title: 'Shape puzzles',
        body: [
          'There are two kinds of shape puzzle.',
          { heading: 'Turning shapes' },
          'Find the shape that is the same as the first one, only turned around. Shapes may be turned, but not flipped over like a pancake.',
          { figure: 'rotation-example' },
          { heading: 'Folded paper' },
          'A square of paper is folded, and holes are punched through every layer. Find what the paper looks like when it is opened out again.',
          { figure: 'folding-example' },
          'These are skills that improve a lot with practice. The section ends when the time bar runs out or the puzzles run out.'
        ],
        button: 'Start the shape puzzles' },
      { type: 'spatial', id: 'spatial-A', form: 'A', capSec: 360 },
      { type: 'effort', id: 'effort-spatial', about: 'the shape puzzles' },

      { type: 'info', id: 'recall-intro', title: 'What do you remember?',
        // Locked on the later reading, so both memory sets run back to back, each at least 20 minutes after its reading.
        lockAfter: 'study-M2', minDelaySec: 1200,
        body: [
          'Now some questions about the post office and the town of Maru you read about earlier.',
          'Answer from memory. If you are not sure, make your best guess.'
        ],
        button: 'Start the questions' },
      { type: 'recall', id: 'recall-M1', system: 'M1', capSec: 180 },
      { type: 'recall', id: 'recall-M2', system: 'M2', lockAfter: 'study-M2', minDelaySec: 1200, capSec: 180 },
      { type: 'effort', id: 'effort-memory', about: 'remembering the post office and the town' },
      /* Any time left over goes to free choice (protocol A2.3). Logged, but scored only in Session 3. */
      { type: 'openSandbox', id: 'free-time-end', mode: 'leftover', stories: ['water', 'fish', 'heat', 'market'] },
      { type: 'end', id: 'end' }
    ]
  }
};
