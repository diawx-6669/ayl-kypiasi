export type Language = 'ru' | 'kk' | 'en';

export type SkillType = 'eye' | 'mind' | 'intuition';

export type HighlightColor = 'yellow' | 'red' | 'blue';

export type DocumentKind =
  | 'notice'
  | 'schedule'
  | 'receipt'
  | 'chat'
  | 'ledger'
  | 'letter'
  | 'testimony'
  | 'report';

export type InvestigationStage =
  | 'intro'
  | 'inspection'
  | 'facts'
  | 'comparison'
  | 'suspects'
  | 'theory'
  | 'accusation'
  | 'resolution';

export interface DocumentLine {
  id: string;
  text: string;
  speaker?: string;
  time?: string;
}

export interface CaseDocument {
  id: string;
  title: string;
  kind: DocumentKind;
  sourceLabel: string;
  dateLabel: string;
  unlockStage: 'inspection' | 'comparison' | 'suspects';
  lines: DocumentLine[];
  tableHeaders?: string[];
  tableRows?: { id: string; cells: string[] }[];
  stampText?: string;
}

export interface Suspect {
  id: string;
  name: string;
  role: string;
  avatarColor: string;
  avatarInitials: string;
  trait: string;
  motive: string;
  alibi: string;
  statementDocId: string;
}

export interface FactChallenge {
  id: string;
  prompt: string;
  skill: SkillType;
  targetDocId: string;
  validLineIds: string[];
  options: {
    id: string;
    label: string;
    docId: string;
    lineId: string;
  }[];
  hints: [string, string, string];
  explanation: string;
}

export interface ComparisonChallenge {
  id: string;
  prompt: string;
  skill: SkillType;
  requiredDocIds: string[];
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
  }[];
  hints: [string, string, string];
  explanation: string;
}

export interface TheoryLinkOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface AccusationConfig {
  culpritId: string;
  requiredEvidenceDocIds: string[];
  minRequiredMatches: number;
  explanationOptions: {
    id: string;
    label: string;
    isCorrect: boolean;
  }[];
  hints: [string, string, string];
  unprovenMessage: string;
}

export interface CaseResolution {
  summary: string;
  whyItMakesSense: string;
  keyCluesSummary: string[];
  recurringMysteryClue: string;
  restoredLocationId: string;
  restoredLocationTitle: string;
  earnedBadge: string;
  classTheoryPrompt: string;
  classTheorySuggestions: string[];
}

export interface CaseData {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  gradeLevel: 7 | 8 | 9;
  readingFocus: string;
  locationId: string;
  isBossCase?: boolean;
  previousClassTheoryRef?: {
    fromCaseId: string;
    characterLine: string;
  };
  introNarration: string;
  maralNarrationByStage: Record<InvestigationStage, string>;
  documents: CaseDocument[];
  suspects: Suspect[];
  factChallenge: FactChallenge;
  comparisonChallenge: ComparisonChallenge;
  theoryPrompt: string;
  theoryConclusions: TheoryLinkOption[];
  accusation: AccusationConfig;
  resolution: CaseResolution;
}

export interface VillageLocation {
  id: string;
  name: string;
  nameKk: string;
  caseId: string;
  caseNumber: number;
  x: number;
  y: number;
  description: string;
  unlockedByDefault?: boolean;
}

export interface CaseProgressState {
  stage: InvestigationStage;
  openedDocIds: string[];
  archivedDocIds: string[];
  highlights: Record<string, HighlightColor>;
  factSolved: boolean;
  comparisonSolved: boolean;
  theorySuspectId: string | null;
  theoryDocId: string | null;
  theoryConclusionId: string | null;
  theorySolved: boolean;
  selectedSuspectId: string | null;
  selectedEvidenceDocIds: string[];
  selectedExplanationId: string | null;
  mistakesCount: number;
  hintsCount: number;
  currentHintLevel: number;
  classTheoryNote: string;
}

export interface SkillStats {
  correct: number;
  mistakes: number;
  hintsUsed: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  criteria: string;
  tier: 'gold' | 'teal' | 'amber';
}

/** Feature 17: dictionary analytics — «не знал слово» vs «не понял смысл» */
export interface GlossaryStats {
  lookups: number; // popovers opened
  unknown: Record<string, number>; // entryId → times «не знал слово»
  bySkill: Record<SkillType, number>; // «не знал слово» per skill stage
  byCase: Record<string, number>; // «не знал слово» per case
}

/** Feature 11: cold cases (left unsolved after ≥2 mistakes) */
export interface ColdCaseInfo {
  since: string; // ISO date
  mistakes: number;
}

export interface PlayerSaveData {
  village?: import("../../shared/settlement").Village;
  version: number;
  playerName: string;
  language: Language;
  lastLoginDate: string | null;
  streakCount: number;
  xp: number;
  skills: Record<SkillType, number>;
  skillStats: Record<SkillType, SkillStats>;
  completedCases: string[];
  noHintCases: string[];
  currentCaseId: string;
  caseProgress: Record<string, CaseProgressState>;
  restoredLocations: string[];
  badges: string[];
  classTheories: Record<string, string>;
  soundMuted: boolean;
  fontScale: 'normal' | 'large';
  syncStatus: 'offline-ready' | 'pending-sync' | 'synced';
  lastSavedAt: string;
  glossary?: GlossaryStats;
  coldCases?: Record<string, ColdCaseInfo>;
  secretB04?: { unlocked: boolean; solved: boolean; answerId?: string | null };
}

export type AppScreen = 'title' | 'map' | 'investigation' | 'archive' | 'teacher';

export type AgentMood = 'guiding' | 'thinking' | 'celebrating' | 'warning';
