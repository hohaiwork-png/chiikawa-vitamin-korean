export type MascotId = 'chiikawa' | 'hachiware' | 'usagi';
export type MascotMood = 'happy' | 'cheer' | 'thinking' | 'proud';

export interface ChapterCulture {
  title: string;
  body: string;
}

export interface Chapter {
  id: string;
  book: 1 | 2;
  num: number;
  ko: string;
  vi: string;
  desc: string;
  color: string;
  textCol: string;
  nodeBg: string;
  nodeShadow: string;
  badge: string;
  culture?: ChapterCulture;
  mascot?: MascotId;
}

export interface OutputTask {
  scene: string;
  partner: string;
  partnerKo: string;
  partnerVi: string;
  taskVi: string;
  targetKo: string;
  writePrompt: string;
}

export interface VocabItem {
  ko: string;
  pron: string;
  vi: string;
  cat: string;
}

export type VocabSource = 'Vitamin Korean' | 'TOPIK I' | 'Sejong' | 'TTMIK';
export type PartOfSpeech = 'N' | 'V' | 'Adj' | 'Adv' | 'Expr';

export interface TopicVocabItem {
  id: string;
  ko: string;
  vi: string;
  pos: PartOfSpeech;
  source: VocabSource;
  level: 'TOPIK 1-1' | 'TOPIK 1-2';
  hanjaVi?: string;
  collocation: string;
  example: { ko: string; vi: string };
  synonym?: string;
  antonym?: string;
}

export interface VocabEntry extends VocabItem {
  id: string;
  unitId: string;
  unitCode: string;
  book: 1 | 2;
  topicId?: string;
  topicTitle?: string;
  pos?: PartOfSpeech;
  source?: VocabSource;
  hanjaVi?: string;
  collocation?: string;
  example?: { ko: string; vi: string };
  synonym?: string;
  antonym?: string;
}

export interface GrammarExample {
  ko: string;
  vi: string;
}

export interface GrammarPoint {
  title: string;
  meaning: string;
  form: string;
  tip?: string;
  examples: GrammarExample[];
}

export interface ConjugationRow {
  condition: string;
  rule: string;
  sample: string;
}

export interface SupplementalGrammarPoint {
  id: string;
  title: string;
  topicId: string;
  linkedUnitIds: string[];
  level: 'TOPIK 1-1' | 'TOPIK 1-2';
  source: VocabSource;
  meaning: string;
  conjugationRows: ConjugationRow[];
  vietnameseTrap: string;
  examples: GrammarExample[];
}

export interface GrammarComparisonPair {
  id: string;
  title: string;
  leftForm: string;
  rightForm: string;
  topicIds: string[];
  summaryVi: string;
  leftUsage: string;
  rightUsage: string;
  compareExamples: {
    leftKo: string;
    leftVi: string;
    rightKo: string;
    rightVi: string;
  };
  tipVi: string;
}

export interface GrammarDrillItem {
  id: string;
  topicId: string;
  category: 'conjugation' | 'particle' | 'comparison';
  prompt: string;
  hintVi: string;
  options: string[];
  ans: number;
  explanation: string;
}

export interface TopicPack {
  id: string;
  book: 1 | 2;
  emoji: string;
  koTitle: string;
  viTitle: string;
  subtitle: string;
  pastel: string;
  linkedUnitIds: string[];
  mascot: MascotId;
  vocab: TopicVocabItem[];
  grammar: SupplementalGrammarPoint[];
}

export interface DialogueLine {
  speaker: string;
  ko: string;
  vi: string;
}

export interface WordBuilder {
  vi: string;
  tokens: string[];
  distractors: string[];
}

export interface QuizQuestion {
  q: string;
  options: string[];
  ans: number;
  exp: string;
}

export interface Unit {
  id: string;
  book: 1 | 2;
  chapterId: string;
  code: string;
  koTitle: string;
  viTitle: string;
  tag?: string;
  output: OutputTask;
  vocab: VocabItem[];
  grammar: GrammarPoint[];
  dialogue: DialogueLine[];
  builder: WordBuilder;
  quiz: QuizQuestion[];
  culture?: string;
}

export interface RoleplayChoice {
  id: string;
  ko: string;
  vi: string;
  grammarHint: string;
  partnerFollowUpKo: string;
  partnerFollowUpVi: string;
}

export interface RoleplayTurn {
  turnIndex: number;
  partnerKo: string;
  partnerVi: string;
  promptVi: string;
  choices: RoleplayChoice[];
}

export interface RoleplayScenario {
  unitId: string;
  setting: string;
  partnerName: string;
  partnerMascot: MascotId;
  partnerGender: 'female' | 'male';
  goalVi: string;
  targetGrammar: string[];
  turns: RoleplayTurn[];
  closingKo: string;
  closingVi: string;
}

export interface TopikQuestion {
  id: string;
  book: 1 | 2;
  section: 'reading' | 'listening';
  type: string;
  q: string;
  audioText?: string;
  audioDialogue?: { speaker: 'female' | 'male'; text: string }[];
  options: string[];
  ans: number;
  exp: string;
}

export interface SrsCardState {
  cardId: string;
  reps: number;
  intervalDays: number;
  easeFactor: number;
  lapses: number;
  dueAt: number;
  lastReviewedAt?: number;
}

export interface MistakeItem {
  id: string;
  source: 'quiz' | 'topik' | 'speaking' | 'canvas' | 'grammar' | 'minigame';
  unitId?: string;
  prompt: string;
  correctAnswer: string;
  userAnswer?: string;
  explanation: string;
  addedAt: number;
  resolved: boolean;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  metric: 'roleplay' | 'canvas' | 'srs' | 'xp';
  target: number;
  progress: number;
  rewardXp: number;
  claimed: boolean;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  mascot: MascotId;
  emoji: string;
  color: string;
}

export interface CafeRpgState {
  companion: MascotId;
  berryCoins: number;
  totalCoinsEarned: number;
  ownedItems: string[];
  equippedDecor: string[];
  equippedOutfit: string;
  unlockedRecipes: string[];
  defeatedBosses: string[];
  powerUps: {
    hint5050: number;
    heartPotion: number;
  };
  doubleCoinUntil: number;
  minigameBestScores: Record<string, number>;
}

export type ActiveView =
  | 'roadmap'
  | 'lesson'
  | 'topics'
  | 'cafe'
  | 'canvas'
  | 'flashcards'
  | 'phonetics'
  | 'topik';
export type LessonTab = 'output' | 'write' | 'practice' | 'study' | 'dialogue';

export interface UserProgressState {
  schemaVersion: 2;
  profileId: string;
  displayName: string;
  activeView: ActiveView;
  activeBook: 1 | 2;
  activeUnitId: string;
  lessonTab: LessonTab;
  ttsRate: number;
  soundOn: boolean;
  hearts: number;
  streak: number;
  bestStreak: number;
  streakFreezes: number;
  lastStudyDate: string | null;
  lastFreezeGrantWeek: string | null;
  xp: number;
  dailyXp: number;
  dailyGoal: number;
  dailyDate: string;
  dailyQuests: DailyQuest[];
  completedUnits: string[];
  spokenUnits: string[];
  roleplayCompletedUnits: string[];
  masteredWords: string[];
  masteredGrammar: string[];
  writtenWords: string[];
  canvasBestScores: Record<string, number>;
  srsCards: Record<string, SrsCardState>;
  mistakeBank: MistakeItem[];
  unlockedBadges: string[];
  topikBestScores: Record<string, number>;
  cafeRpg: CafeRpgState;
  updatedAt: number;
}
