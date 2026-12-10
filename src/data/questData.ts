import type { TTSStylePreset } from "../utils/ttsEngine";

export const GAME_IMAGES = {
  pilot: "/src/assets/images/illust_pilot_1796865145817.jpg",
  zookeeper: "/src/assets/images/illust_zookeeper_1796865145875.jpg",
  astronomer: "/src/assets/images/illust_astronomer_1796865147989.jpg",
  baseballPlayer: "/src/assets/images/illust_baseball_player_1796865149064.jpg",
  parkComic: "/src/assets/images/illust_park_comic_1796865149704.jpg",
  catTownMeadow: "/src/assets/images/illust_cat_town_meadow_1796865149806.jpg",
  teacherPenny: "/src/assets/images/teacher_penny_avatar_1796871871960.jpg",
} as const;

export type ZoneId = "spelling" | "chant" | "grammar" | "builder" | "story";

export interface CatBreed {
  id: string;
  name: string;
  bodyColor: string;
  bellyColor: string;
  stripeColor: string;
  earInner: string;
  cheekColor: string;
  accessory?: "ribbon" | "scarf" | "glasses" | "star" | "crown" | "cap";
  isKing?: boolean;
}

export const CAT_ROSTER: CatBreed[] = [
  { id: "mochi", name: "Mochi", bodyColor: "#FFF5E4", bellyColor: "#FFFFFF", stripeColor: "#F59E0B", earInner: "#FDA4AF", cheekColor: "#FBCFE8", accessory: "ribbon" },
  { id: "sunny", name: "Sunny", bodyColor: "#FDBA74", bellyColor: "#FFF7ED", stripeColor: "#EA580C", earInner: "#FCA5A5", cheekColor: "#FDE68A", accessory: "cap" },
  { id: "boba", name: "Boba", bodyColor: "#78716C", bellyColor: "#F5F5F4", stripeColor: "#44403C", earInner: "#F9A8D4", cheekColor: "#FBCFE8", accessory: "glasses" },
  { id: "luna", name: "Luna", bodyColor: "#93C5FD", bellyColor: "#EFF6FF", stripeColor: "#3B82F6", earInner: "#FBCFE8", cheekColor: "#BFDBFE", accessory: "star" },
  { id: "peach", name: "Peach", bodyColor: "#FCA5A5", bellyColor: "#FFF1F2", stripeColor: "#F43F5E", earInner: "#FECDD3", cheekColor: "#FDE047", accessory: "ribbon" },
  { id: "milo", name: "Milo", bodyColor: "#FDE047", bellyColor: "#FEFCE8", stripeColor: "#CA8A04", earInner: "#FDA4AF", cheekColor: "#FED7AA", accessory: "scarf" },
  { id: "nori", name: "Nori", bodyColor: "#475569", bellyColor: "#F8FAFC", stripeColor: "#1E293B", earInner: "#F9A8D4", cheekColor: "#FBCFE8", accessory: "scarf" },
  { id: "coco", name: "Coco", bodyColor: "#D6A87C", bellyColor: "#FEF3C7", stripeColor: "#92400E", earInner: "#FDBA74", cheekColor: "#FECACA", accessory: "glasses" },
  { id: "mint", name: "Mint", bodyColor: "#86EFAC", bellyColor: "#F0FDF4", stripeColor: "#16A34A", earInner: "#FBCFE8", cheekColor: "#FEF08A", accessory: "star" },
  { id: "pudding", name: "Pudding", bodyColor: "#FCD34D", bellyColor: "#FFFBEB", stripeColor: "#B45309", earInner: "#FDA4AF", cheekColor: "#FECDD3", accessory: "cap" },
  { id: "berry", name: "Berry", bodyColor: "#C4B5FD", bellyColor: "#F5F3FF", stripeColor: "#7C3AED", earInner: "#F9A8D4", cheekColor: "#FBCFE8", accessory: "ribbon" },
  { id: "pip", name: "Pip", bodyColor: "#FDBA74", bellyColor: "#FFFFFF", stripeColor: "#C2410C", earInner: "#FECDD3", cheekColor: "#FDE68A" },
  { id: "daisy", name: "Daisy", bodyColor: "#FEF08A", bellyColor: "#FFFFFF", stripeColor: "#D97706", earInner: "#FDA4AF", cheekColor: "#FBCFE8", accessory: "ribbon" },
  { id: "cloud", name: "Cloud", bodyColor: "#E2E8F0", bellyColor: "#FFFFFF", stripeColor: "#94A3B8", earInner: "#F9A8D4", cheekColor: "#FECDD3", accessory: "scarf" },
  { id: "toffee", name: "Toffee", bodyColor: "#E5B285", bellyColor: "#FFFBEB", stripeColor: "#78350F", earInner: "#FCA5A5", cheekColor: "#FDE68A", accessory: "cap" },
  { id: "star", name: "Starry", bodyColor: "#A5B4FC", bellyColor: "#EEF2FF", stripeColor: "#4338CA", earInner: "#FBCFE8", cheekColor: "#FEF08A", accessory: "star" },
  { id: "olive", name: "Olive", bodyColor: "#A7F3D0", bellyColor: "#ECFDF5", stripeColor: "#059669", earInner: "#FDA4AF", cheekColor: "#FEF08A", accessory: "glasses" },
  { id: "mango", name: "Mango", bodyColor: "#FB923C", bellyColor: "#FFF7ED", stripeColor: "#9A3412", earInner: "#FECDD3", cheekColor: "#FDE047", accessory: "scarf" },
  { id: "pearl", name: "Pearl", bodyColor: "#F8FAFC", bellyColor: "#FFFFFF", stripeColor: "#CBD5E1", earInner: "#F9A8D4", cheekColor: "#FECDD3", accessory: "ribbon" },
  { id: "honey", name: "Honey", bodyColor: "#FDE68A", bellyColor: "#FFFBEB", stripeColor: "#B45309", earInner: "#FDA4AF", cheekColor: "#FBCFE8", accessory: "star" },
  { id: "kiwi", name: "Kiwi", bodyColor: "#BEF264", bellyColor: "#F7FEE7", stripeColor: "#4D7C0F", earInner: "#FBCFE8", cheekColor: "#FDE68A", accessory: "cap" },
  { id: "clover", name: "Clover", bodyColor: "#6EE7B7", bellyColor: "#ECFDF5", stripeColor: "#047857", earInner: "#FDA4AF", cheekColor: "#FEF08A", accessory: "glasses" },
];

export const GOLDEN_CAT_KING: CatBreed = {
  id: "golden_king",
  name: "King Goldie",
  bodyColor: "#FACC15",
  bellyColor: "#FEF9C3",
  stripeColor: "#CA8A04",
  earInner: "#FDE047",
  cheekColor: "#FB923C",
  accessory: "crown",
  isKing: true,
};

/* --- Zone 1: Part A — Spelling --- */
export interface SpellingQuestion {
  id: string;
  catIndex: number;
  word: string;
  article: "a" | "an";
  image: string;
  prefilledIndices: number[];
  extraDistractors: string[];
  ttsText: string;
  hintClue: string;
}

export const SPELLING_QUESTIONS: SpellingQuestion[] = [
  {
    id: "sp-1",
    catIndex: 0,
    word: "pilot",
    article: "a",
    image: GAME_IMAGES.pilot,
    prefilledIndices: [0, 4], // p _ _ _ t
    extraDistractors: ["e", "r"],
    ttsText: "a pilot. pilot.",
    hintClue: "Flies an airplane in the sky!",
  },
  {
    id: "sp-2",
    catIndex: 1,
    word: "zookeeper",
    article: "a",
    image: GAME_IMAGES.zookeeper,
    prefilledIndices: [0, 3, 6, 8], // z _ _ k _ _ p _ r
    extraDistractors: ["a", "t"],
    ttsText: "a zookeeper. zookeeper.",
    hintClue: "Feeds happy animals at the zoo!",
  },
  {
    id: "sp-3",
    catIndex: 2,
    word: "astronomer",
    article: "an",
    image: GAME_IMAGES.astronomer,
    prefilledIndices: [0, 3, 5, 7, 9], // a _ _ r _ n _ m _ r
    extraDistractors: ["u", "i"],
    ttsText: "an astronomer. astronomer.",
    hintClue: "Uses a telescope to study stars!",
  },
  {
    id: "sp-4",
    catIndex: 3,
    word: "baseball player",
    article: "a",
    image: GAME_IMAGES.baseballPlayer,
    prefilledIndices: [0, 2, 4, 6, 7, 9, 11, 13, 14], // b _ s _ b _ l l  p _ a _ e r
    extraDistractors: ["o", "i"],
    ttsText: "a baseball player. baseball player.",
    hintClue: "Swings a bat on the green field!",
  },
];

/* --- Zone 2: Part B — Chant & Listen --- */
export interface ChantQuestion {
  id: string;
  catIndex: number;
  line1Before: string;
  line1Answer: string;
  line1After: string;
  line2Before: string;
  line2Answer: string;
  line2After: string;
  wordChoices: string[];
  ttsText: string;
}

export const FULL_CHANT_TTS =
  "What does your father do? He's a pilot. What does your mother do? She's an office worker. What does your brother do? He's an office worker. What does an astronomer do? I'm not sure!";

export const EXAM_CHANT_WORD_BANK = [
  "astronomer",
  "brother",
  "father",
  "mother",
  "office worker",
  "office worker",
  "pilot",
  "sure",
];

export const CHANT_QUESTIONS: ChantQuestion[] = [
  {
    id: "ch-1",
    catIndex: 4,
    line1Before: "What does your",
    line1Answer: "father",
    line1After: "do?",
    line2Before: "He's a",
    line2Answer: "pilot",
    line2After: ".",
    wordChoices: ["father", "pilot", "mother", "sure"],
    ttsText: "What does your father do? He's a pilot.",
  },
  {
    id: "ch-2",
    catIndex: 5,
    line1Before: "What does your",
    line1Answer: "mother",
    line1After: "do?",
    line2Before: "She's an",
    line2Answer: "office worker",
    line2After: ".",
    wordChoices: ["mother", "office worker", "brother", "pilot"],
    ttsText: "What does your mother do? She's an office worker.",
  },
  {
    id: "ch-3",
    catIndex: 6,
    line1Before: "What does your",
    line1Answer: "brother",
    line1After: "do?",
    line2Before: "He's an",
    line2Answer: "office worker",
    line2After: ".",
    wordChoices: ["brother", "office worker", "father", "astronomer"],
    ttsText: "What does your brother do? He's an office worker.",
  },
  {
    id: "ch-4",
    catIndex: 7,
    line1Before: "What does an",
    line1Answer: "astronomer",
    line1After: "do?",
    line2Before: "I'm not",
    line2Answer: "sure",
    line2After: "!",
    wordChoices: ["astronomer", "sure", "pilot", "mother"],
    ttsText: "What does an astronomer do? I'm not sure!",
  },
];

/* --- Zone 3: Part C — Grammar & Articles --- */
export type GrammarVisual = "dad" | "chef" | "office_worker" | "zookeeper_img" | "astronomer_img";

export interface GrammarQuestion {
  id: string;
  catIndex: number;
  before: string;
  after: string;
  options: [string, string];
  answer: string;
  visual: GrammarVisual;
  ttsPrompt: string;
  ttsFull: string;
  tip: string;
}

export const GRAMMAR_QUESTIONS: GrammarQuestion[] = [
  {
    id: "gr-1",
    catIndex: 8,
    before: "What does your",
    after: "do?",
    options: ["father", "mother"],
    answer: "father",
    visual: "dad",
    ttsPrompt: "Look at the picture. What does your... do?",
    ttsFull: "What does your father do?",
    tip: "Look at the smiling dad!",
  },
  {
    id: "gr-2",
    catIndex: 9,
    before: "",
    after: "a chef.",
    options: ["He's", "She's"],
    answer: "He's",
    visual: "chef",
    ttsPrompt: "Look at the chef. He's, or She's a chef?",
    ttsFull: "He's a chef.",
    tip: "He is a man chef -> He's!",
  },
  {
    id: "gr-3",
    catIndex: 10,
    before: "My mother is",
    after: "office worker.",
    options: ["a", "an"],
    answer: "an",
    visual: "office_worker",
    ttsPrompt: "My mother is... office worker.",
    ttsFull: "My mother is an office worker.",
    tip: "'office' starts with vowel O -> an!",
  },
  {
    id: "gr-4",
    catIndex: 11,
    before: "She's",
    after: "zookeeper.",
    options: ["a", "an"],
    answer: "a",
    visual: "zookeeper_img",
    ttsPrompt: "She's... zookeeper.",
    ttsFull: "She's a zookeeper.",
    tip: "'zookeeper' starts with Z -> a!",
  },
  {
    id: "gr-5",
    catIndex: 12,
    before: "She's",
    after: "astronomer.",
    options: ["a", "an"],
    answer: "an",
    visual: "astronomer_img",
    ttsPrompt: "She's... astronomer.",
    ttsFull: "She's an astronomer.",
    tip: "'astronomer' starts with vowel A -> an!",
  },
];

/* --- Zone 4: Part D — Sentence Builder --- */
export interface BuilderQuestion {
  id: string;
  catIndex: number;
  image: string;
  imageAlt: string;
  familyAnswer: "mother" | "father";
  questionFull: string;
  answerBlocks: string[];
  distractorBlocks: string[];
  answerFull: string;
  ttsBoth: string;
}

export const BUILDER_QUESTIONS: BuilderQuestion[] = [
  {
    id: "bd-1",
    catIndex: 13,
    image: GAME_IMAGES.pilot,
    imageAlt: "A smiling woman pilot beside a red airplane",
    familyAnswer: "mother",
    questionFull: "What does your mother do?",
    answerBlocks: ["She's", "a", "pilot."],
    distractorBlocks: ["He's", "an"],
    answerFull: "She's a pilot.",
    ttsBoth: "What does your mother do? She's a pilot.",
  },
  {
    id: "bd-2",
    catIndex: 14,
    image: GAME_IMAGES.baseballPlayer,
    imageAlt: "A smiling man baseball player swinging a bat",
    familyAnswer: "father",
    questionFull: "What does your father do?",
    answerBlocks: ["He's", "a", "baseball", "player."],
    distractorBlocks: ["She's", "an"],
    answerFull: "He's a baseball player.",
    ttsBoth: "What does your father do? He's a baseball player.",
  },
  {
    id: "bd-3",
    catIndex: 15,
    image: GAME_IMAGES.zookeeper,
    imageAlt: "A smiling woman zookeeper feeding a baby elephant",
    familyAnswer: "mother",
    questionFull: "What does your mother do?",
    answerBlocks: ["She's", "a", "zookeeper."],
    distractorBlocks: ["He's", "an"],
    answerFull: "She's a zookeeper.",
    ttsBoth: "What does your mother do? She's a zookeeper.",
  },
  {
    id: "bd-4",
    catIndex: 16,
    image: GAME_IMAGES.astronomer,
    imageAlt: "A smiling man astronomer looking through a brass telescope",
    familyAnswer: "father",
    questionFull: "What does your father do?",
    answerBlocks: ["He's", "an", "astronomer."],
    distractorBlocks: ["She's", "a"],
    answerFull: "He's an astronomer.",
    ttsBoth: "What does your father do? He's an astronomer.",
  },
];

/* --- Zone 5: Part E — Story Detective (Park Bench Comic + YES / NO) --- */
export interface ComicDialogueLine {
  id: string;
  speaker: "Girl" | "Boy";
  text: string;
  preset: TTSStylePreset;
  clueImage?: string;
  clueLabel?: string;
}

export const COMIC_DIALOGUE: ComicDialogueLine[] = [
  {
    id: "c1",
    speaker: "Girl",
    text: "What does your father do?",
    preset: "girl",
  },
  {
    id: "c2",
    speaker: "Boy",
    text: "He's a zookeeper.",
    preset: "boy",
    clueImage: GAME_IMAGES.zookeeper,
    clueLabel: "Feeding an elephant!",
  },
  {
    id: "c3",
    speaker: "Girl",
    text: "My mother's an astronomer.",
    preset: "girl",
    clueImage: GAME_IMAGES.astronomer,
    clueLabel: "Looking at stars!",
  },
  {
    id: "c4",
    speaker: "Boy",
    text: "Oh. What does an astronomer do?",
    preset: "boy",
  },
  {
    id: "c5",
    speaker: "Girl",
    text: "I'm not sure!",
    preset: "girl",
  },
];

export const FULL_COMIC_TTS =
  "What does your father do? He's a zookeeper. My mother's an astronomer. Oh. What does an astronomer do? I'm not sure!";

export interface StoryQuestion {
  id: string;
  catIndex: number;
  statement: string;
  answer: boolean; // true = YES, false = NO
  explanation: string;
}

export const STORY_QUESTIONS: StoryQuestion[] = [
  {
    id: "st-1",
    catIndex: 17,
    statement: "The boy's father is a zookeeper.",
    answer: true,
    explanation: 'The boy says: "He\'s a zookeeper."',
  },
  {
    id: "st-2",
    catIndex: 18,
    statement: "The zookeeper is feeding a monkey.",
    answer: false,
    explanation: "Look closely! The zookeeper is feeding an elephant, not a monkey.",
  },
  {
    id: "st-3",
    catIndex: 19,
    statement: "The girl's mother is an astronomer.",
    answer: true,
    explanation: 'The girl says: "My mother\'s an astronomer."',
  },
  {
    id: "st-4",
    catIndex: 20,
    statement: 'The boy asks, "What does an astronomer do?"',
    answer: true,
    explanation: 'Yes! The boy asks, "What does an astronomer do?"',
  },
  {
    id: "st-5",
    catIndex: 21,
    statement: "The girl knows what an astronomer does.",
    answer: false,
    explanation: 'The girl shrugs and says: "I\'m not sure!"',
  },
];

export interface ZoneMeta {
  id: ZoneId;
  number: number;
  partLabel: string;
  shortTitle: string;
  landmark: string;
  totalQuestions: number;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  badgeColor: string;
  // Coordinates on the Adventure Saga Map SVG (0-100 percentage space)
  mapX: number;
  mapY: number;
  previewCatIndex: number;
}

export const ZONES: ZoneMeta[] = [
  {
    id: "spelling",
    number: 1,
    partLabel: "Part A",
    shortTitle: "SPELLING",
    landmark: "Sunny Airfield",
    totalQuestions: SPELLING_QUESTIONS.length,
    accentBg: "bg-amber-400",
    accentBorder: "border-amber-600",
    accentText: "text-amber-950",
    badgeColor: "#F59E0B",
    mapX: 20,
    mapY: 79,
    previewCatIndex: 0,
  },
  {
    id: "chant",
    number: 2,
    partLabel: "Part B",
    shortTitle: "CHANT",
    landmark: "Windmill Meadow",
    totalQuestions: CHANT_QUESTIONS.length,
    accentBg: "bg-emerald-400",
    accentBorder: "border-emerald-600",
    accentText: "text-emerald-950",
    badgeColor: "#10B981",
    mapX: 74,
    mapY: 64,
    previewCatIndex: 4,
  },
  {
    id: "grammar",
    number: 3,
    partLabel: "Part C",
    shortTitle: "A / AN",
    landmark: "Brick Castle",
    totalQuestions: GRAMMAR_QUESTIONS.length,
    accentBg: "bg-sky-400",
    accentBorder: "border-sky-600",
    accentText: "text-sky-950",
    badgeColor: "#0EA5E9",
    mapX: 24,
    mapY: 48,
    previewCatIndex: 8,
  },
  {
    id: "builder",
    number: 4,
    partLabel: "Part D",
    shortTitle: "SENTENCE",
    landmark: "Starlight Hill",
    totalQuestions: BUILDER_QUESTIONS.length,
    accentBg: "bg-violet-400",
    accentBorder: "border-violet-600",
    accentText: "text-violet-950",
    badgeColor: "#8B5CF6",
    mapX: 74,
    mapY: 32,
    previewCatIndex: 13,
  },
  {
    id: "story",
    number: 5,
    partLabel: "Part E",
    shortTitle: "STORY",
    landmark: "Cat King Park",
    totalQuestions: STORY_QUESTIONS.length,
    accentBg: "bg-rose-400",
    accentBorder: "border-rose-600",
    accentText: "text-rose-950",
    badgeColor: "#F43F5E",
    mapX: 46,
    mapY: 16,
    previewCatIndex: 17,
  },
];

export const TOTAL_EXAM_QUESTIONS = ZONES.reduce((sum, z) => sum + z.totalQuestions, 0);

export interface CatTownItem {
  id: string;
  name: string;
  cost: number;
  type: "treat" | "decor";
  emoji: string;
  tagline: string;
}

export const CAT_TOWN_SHOP: CatTownItem[] = [
  { id: "catnip", name: "Catnip Snack", cost: 20, type: "treat", emoji: "🌿", tagline: "Happy purrs!" },
  { id: "yarn", name: "Yarn Ball", cost: 35, type: "treat", emoji: "🧶", tagline: "Play & jump!" },
  { id: "fish", name: "Fish Cookie", cost: 50, type: "treat", emoji: "🐟", tagline: "Mega hearts!" },
  { id: "tower", name: "Cat Tower", cost: 80, type: "decor", emoji: "🪵", tagline: "Cozy treehouse" },
  { id: "cushion", name: "Royal Cushion", cost: 120, type: "decor", emoji: "👑", tagline: "Velvet throne" },
];
