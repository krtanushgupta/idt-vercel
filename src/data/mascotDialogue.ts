export type MascotEra = 'NOW' | '1999' | '2010' | '2077';

export type MascotMood =
  | 'happy'
  | 'neutral'
  | 'sad'
  | 'bored'
  | 'missed_you'
  | 'annoyed'
  | 'smug';

export type MascotCategory =
  | 'welcome'
  | 'click'
  | 'scrollBottom'
  | 'input'
  | 'imageHover'
  | 'copy'
  | 'bored'
  | 'missed_you'
  | 'runaway'
  | 'surrender'
  | 'eraChange'
  | 'feedbackMood';

export interface EraIdentity {
  id: MascotEra;
  name: string;
  label: string;
  headerSample: string;
  description: string;
}

export const ERA_IDENTITIES: Record<MascotEra, EraIdentity> = {
  NOW: {
    id: 'NOW',
    name: 'Barnaby',
    label: 'NOW',
    headerSample: 'Barnaby · Neutral',
    description: '3D obsidian, bronze & champagne owl with crimson bowtie and gold monocle.',
  },
  '1999': {
    id: '1999',
    name: 'Barnaby.exe',
    label: '1999',
    headerSample: 'Barnaby.exe · Dial-up era',
    description: '16×16 retro pixel-art SVG with cyan monocle, yellow eyes, and red bowtie.',
  },
  '2010': {
    id: '2010',
    name: 'BarnabyHD',
    label: '2010',
    headerSample: 'BarnabyHD · Glossy mode',
    description: 'Glossy blue Web 2.0 shell with specular top sheen and blue drop shadow.',
  },
  '2077': {
    id: '2077',
    name: 'BARNABY-X77',
    label: '2077',
    headerSample: 'BARNABY-X77 · Neural link',
    description: 'Cybernetic holographic owl with neon cyan/magenta eyes and scanner monocle.',
  },
};

export interface MoodVisuals {
  ringColor: string;
  eyeGlow: string;
  label: string;
}

export const MOOD_VISUALS: Record<MascotMood, MoodVisuals> = {
  happy: {
    ringColor: 'rgba(232,214,181,0.40)',
    eyeGlow: '#E8D6B5',
    label: 'Happy',
  },
  neutral: {
    ringColor: 'rgba(169,181,188,0.36)',
    eyeGlow: '#D9C5A0',
    label: 'Neutral',
  },
  sad: {
    ringColor: 'rgba(148,163,184,0.35)',
    eyeGlow: '#93C5FD',
    label: 'Sad',
  },
  bored: {
    ringColor: 'rgba(143,112,75,0.35)',
    eyeGlow: '#A9B5BC',
    label: 'Bored',
  },
  missed_you: {
    ringColor: 'rgba(217,197,160,0.50)',
    eyeGlow: '#F7EFE1',
    label: 'Missed You',
  },
  annoyed: {
    ringColor: 'rgba(228,66,53,0.50)',
    eyeGlow: '#E44235',
    label: 'Annoyed',
  },
  smug: {
    ringColor: 'rgba(232,214,181,0.58)',
    eyeGlow: '#FDE68A',
    label: 'Smug',
  },
};

export const ERA_CHANGE_LINES: Record<MascotEra, string[]> = {
  NOW: [
    'Back to brass, obsidian, and sensible typography. Much better.',
    'Present day restored. My gold monocle appreciates the crisp resolution.',
    'Modern telemetry online. Let us close some actual skill gaps.',
  ],
  '1999': [
    'C:\\> Loading Barnaby.exe... please keep off the landline.',
    'Dial-up era active! My bowtie is now 3 glorious red pixels.',
    'Ready to index your career on a 1.44MB floppy disk.',
  ],
  '2010': [
    'BarnabyHD engaged! Behold the Web 2.0 specular gloss.',
    'Every button deserves a beveled reflection and a blue drop shadow.',
    'High-definition feathers initialized. Very skeumorphic, very distinguished.',
  ],
  '2077': [
    'NEURAL LINK ESTABLISHED. BARNABY-X77 scanning skill vectors.',
    'Holographic optics calibrated. Your future demand curve is glowing.',
    'Quantum telemetry online. Legacy resumes will be gently deprecated.',
  ],
};

// Complete 7 moods × 12 event categories dialogue bank
const BASE_BY_CATEGORY: Record<MascotCategory, string[]> = {
  welcome: [
    'Barnaby reporting for duty. Pick a career track and I will audit the rest.',
    'Good to see you. Hover any control for 2 seconds and I will explain what it does.',
    'Monocle polished, benchmarks loaded. Click me whenever you want a quick hello.',
  ],
  click: [
    'Decisive click. I appreciate momentum.',
    'Solid choice. Watching your readiness index update.',
    'Logged that interaction. Keep exploring the telemetry.',
  ],
  scrollBottom: [
    'Reached the vault floor! Try the Feedback Ledger or Security Gate down here.',
    'All the way to the footer. Thorough research—I approve.',
    'Bottom of the dossier! Your career ledger is right down here.',
  ],
  input: [
    'Typing away—nice and precise.',
    'Careful calibration beats wild guessing every time.',
    'Updating your competency metrics on the fly.',
  ],
  imageHover: [
    'Admiring the optics? The rendering is crisp today.',
    'Visuals check out. Every node represents a tracked signal.',
    'Nice hover. That graphic is bundled cleanly for production too.',
  ],
  copy: [
    'Copied to clipboard. Feel free to paste that into your study notes.',
    'Snagged cleanly. Organized engineers win interviews.',
    'Clipboard updated. Good insight worth keeping.',
  ],
  bored: [
    'Fifteen seconds of silence... my eyelids are getting remarkably heavy.',
    'Still there? I am counting pixels while waiting for your next move.',
    'Taking a tiny power-nap on my perch until you nudge the mouse.',
  ],
  missed_you: [
    'You came back! My feathers nearly ruffled off the screen.',
    'Welcome back to the tab! I kept all your skill gauges warm.',
    'Thought you abandoned me for a spreadsheet. So glad you returned!',
  ],
  runaway: [
    'Oh, trying to skip the audit? That button has legs.',
    'Caught you chasing the button. Just fill out the pass instead!',
    'Nope, it dodged again. My patience is thinning.',
  ],
  surrender: [
    'Fine! The button gave up. You win—happy now?',
    'Exhausted my favorite gag. Here, take the click.',
    'Surrender accepted. My monocle needs a rest.',
  ],
  eraChange: [
    'Time jump complete. Same sharp owl, fresh coat of paint.',
    'Era switched cleanly—your active gauges stayed intact.',
    'Persona synchronized across the temporal manifold.',
  ],
  feedbackMood: [
    'Ledger updated. Thank you for leaving a rating.',
    'Your feedback just tuned my baseline disposition.',
    'Noted in the Guest Feedback Ledger.',
  ],
};

const MOOD_FLAVOR: Record<MascotMood, Partial<Record<MascotCategory, string[]>>> = {
  happy: {
    welcome: [
      'Splendid day for growth! Your ratings have me in top spirits.',
      'Barnaby at your service, beaming behind this gold monocle.',
    ],
    click: [
      'Splendid click! Progress looks bright from up here.',
      'Love the energy—keep calibrating!',
    ],
    feedbackMood: [
      'Four stars or higher! My feathers are positively glowing.',
      'Now that is a gracious rating. Baseline mood: delighted.',
    ],
    scrollBottom: [
      'You made it to the footer vault! Everything looks wonderful from here.',
    ],
    input: ['Brilliant input—watch those skill bars climb!'],
    copy: ['Saved a great snippet! Sharing knowledge is marvelous.'],
  },
  neutral: {
    welcome: [
      'Calm and collected. Ready to inspect your skill gaps.',
      'Standing by with objective metrics and dry commentary.',
    ],
    feedbackMood: [
      'A fair, balanced rating. Baseline mood calibrated to neutral.',
      'Steady as she goes. Right in the middle of the ledger.',
    ],
    scrollBottom: [
      'Footer reached. All benchmarks accounted for.',
    ],
  },
  sad: {
    welcome: [
      'Oh... hello. The feedback ledger has been a little chilly lately.',
      'Still here, doing my best with slightly droopy tufts.',
    ],
    click: [
      'Okay, clicking helps a little... thank you for visiting.',
      'Noted... I will keep trying to be a better owl.',
    ],
    feedbackMood: [
      'Under three stars... my monocle feels a bit fogged over.',
      'Rough rating. I will study harder to earn back your trust.',
    ],
    bored: ['Quiet down here... just sitting with my thoughts.'],
    scrollBottom: ['You scrolled all the way down just to check on me? Thanks.'],
  },
  bored: {
    welcome: [
      'Oh! A click! Wonderful, I was beginning to memorize the wallpaper.',
      'Back in business. That nap was purely diagnostic.',
    ],
    bored: [
      'Still idle... wake me up when a vector database needs tuning.',
      'Fifteen seconds without a spark. Do something bold!',
    ],
    click: ['Thank goodness—movement!'],
  },
  missed_you: {
    welcome: [
      'You returned! I barely finished my celebratory spin!',
      'So good to have you back on the bridge.',
    ],
    missed_you: [
      'You came back! Did you miss my monocle? I missed your cursor.',
      'Welcome back! Thirty-six hundred degrees of excitement just happened.',
    ],
    click: ['Right back into the groove—missed this!'],
  },
  annoyed: {
    welcome: [
      'Yes, yes, I am fine. Just slightly ruffled from earlier.',
      'Careful with the poking—my eyebrows are already stuck in a V.',
    ],
    runaway: [
      'STOP chasing that button and read the prompt!',
      'Do you enjoy tormenting UI elements? Catching it accomplishes nothing!',
    ],
    surrender: [
      'You broke its spirit. Take your victory and behave.',
    ],
    click: [
      'Aggressive clicking noted. Deep breaths.',
      'Steady there! No need to mash the controls.',
    ],
    bored: [
      'Oh, NOW you go quiet after causing all that commotion.',
    ],
  },
  smug: {
    welcome: [
      'Ah, seeking the counsel of an owl with impeccable judgment.',
      'Go on then—impress me with a cleanly validated form.',
    ],
    input: [
      'Hmm... typing carefully now, are we? I am watching.',
      'Interesting choice of characters. Let us see if validation agrees.',
    ],
    click: [
      'Bold click. Let us see how that pans out for you.',
      'Predictable, yet charming.',
    ],
    copy: [
      'Copying my brilliant telemetry? Flattering, really.',
    ],
  },
};

export function pickDialogue(
  category: MascotCategory,
  mood: MascotMood,
  era: MascotEra,
  lastGlobal: string,
  lastPerCategory: string | undefined
): string {
  const pool =
    category === 'eraChange'
      ? ERA_CHANGE_LINES[era]
      : [
          ...(MOOD_FLAVOR[mood]?.[category] || []),
          ...(BASE_BY_CATEGORY[category] || []),
        ];

  const filtered = pool.filter((line) => line !== lastGlobal && line !== lastPerCategory);
  const source = filtered.length > 0 ? filtered : pool;
  return source[Math.floor(Math.random() * source.length)] || 'Telemetry steady.';
}

export interface BouncerQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
}

export const BOUNCER_TRIVIA: BouncerQuestion[] = [
  {
    prompt: 'On SkillGap Engine, what does the OUTER ring of the concentric matrix chart represent?',
    options: [
      'Industry market demand',
      'Personal proficiency level',
      'Annual bonus estimate',
    ],
    correctIndex: 0,
    hint: 'Think: the outer benchmark you are trying to match.',
  },
  {
    prompt: 'Which view lets you inspect YoY growth rate vs. enterprise adoption side-by-side?',
    options: [
      'Admin Portal',
      'Market Trends',
      'Auth Modal',
    ],
    correctIndex: 1,
    hint: 'Look at the second tab in the top navigation bar.',
  },
  {
    prompt: 'What threshold triggers a "Critical Gap" card on the Readiness & Gap Audit?',
    options: [
      'Deficit of 5% or more',
      'Deficit of 30% or more',
      'Deficit of 90% or more',
    ],
    correctIndex: 1,
    hint: 'It is a round multiple of ten below fifty.',
  },
];

export const BOUNCER_REJECTIONS = [
  'Wrong. Even my sunglasses saw that miss coming.',
  'Denied. That answer belongs in the legacy backlog.',
  'Nope. Check the dashboard telemetry and try again.',
  'Strike logged. The velvet rope stays firmly latched.',
];

export const VIP_CODES = ['SUPREME', 'BARNABY', '2008', 'SKILLGAP'];
