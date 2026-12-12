import type { Language, CaseProgressState, GlossaryStats, PlayerSaveData } from '../types/game';

export function createEmptyGlossaryStats(): GlossaryStats {
  return { lookups: 0, unknown: {}, bySkill: { eye: 0, mind: 0, intuition: 0 }, byCase: {} };
}
import { evaluateLoginStreak } from './streak';

export const SAVE_STORAGE_KEY = 'auyl_qupiyasy_save_v1';

export function createInitialCaseProgress(): CaseProgressState {
  return {
    stage: 'intro',
    openedDocIds: [],
    archivedDocIds: [],
    highlights: {},
    factSolved: false,
    comparisonSolved: false,
    theorySuspectId: null,
    theoryDocId: null,
    theoryConclusionId: null,
    theorySolved: false,
    selectedSuspectId: null,
    selectedEvidenceDocIds: [],
    selectedExplanationId: null,
    mistakesCount: 0,
    hintsCount: 0,
    currentHintLevel: 0,
    classTheoryNote: '',
  };
}

export function createInitialSaveData(
  playerName = 'Алихан',
  language: Language = 'kk'
): PlayerSaveData {
  return {
    version: 1,
    playerName,
    language,
    lastLoginDate: null,
    streakCount: 0,
    xp: 0,
    skills: {
      eye: 1,
      mind: 1,
      intuition: 1,
    },
    skillStats: {
      eye: { correct: 0, mistakes: 0, hintsUsed: 0 },
      mind: { correct: 0, mistakes: 0, hintsUsed: 0 },
      intuition: { correct: 0, mistakes: 0, hintsUsed: 0 },
    },
    completedCases: [],
    noHintCases: [],
    currentCaseId: 'case_01_school_funds',
    caseProgress: {
      case_01_school_funds: createInitialCaseProgress(),
    },
    restoredLocations: [],
    badges: [],
    classTheories: {},
    soundMuted: false,
    fontScale: 'normal',
    syncStatus: 'offline-ready',
    lastSavedAt: new Date().toISOString(),
    glossary: createEmptyGlossaryStats(),
    coldCases: {},
    secretB04: { unlocked: false, solved: false, answerId: null },
  };
}

export function loadSaveData(): PlayerSaveData {
  if (typeof window === 'undefined') {
    return createInitialSaveData();
  }
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      return createInitialSaveData();
    }
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
    const base = createInitialSaveData(
      parsed.playerName || 'Алихан',
      parsed.language === 'ru' || parsed.language === 'en' ? parsed.language : 'kk'
    );
    const merged: PlayerSaveData = {
      ...base,
      ...parsed,
      language: base.language,
      skills: { ...base.skills, ...(parsed.skills || {}) },
      skillStats: {
        eye: { ...base.skillStats.eye, ...(parsed.skillStats?.eye || {}) },
        mind: { ...base.skillStats.mind, ...(parsed.skillStats?.mind || {}) },
        intuition: {
          ...base.skillStats.intuition,
          ...(parsed.skillStats?.intuition || {}),
        },
      },
      caseProgress: {
        ...base.caseProgress,
        ...(parsed.caseProgress || {}),
      },
      noHintCases: Array.isArray(parsed.noHintCases) ? parsed.noHintCases : [],
      lastLoginDate: parsed.lastLoginDate ?? null,
      streakCount: typeof parsed.streakCount === 'number' ? parsed.streakCount : 0,
      glossary: {
        ...createEmptyGlossaryStats(),
        ...(parsed.glossary || {}),
        bySkill: { ...createEmptyGlossaryStats().bySkill, ...(parsed.glossary?.bySkill || {}) },
      },
      coldCases: parsed.coldCases && typeof parsed.coldCases === 'object' ? parsed.coldCases : {},
      secretB04: { unlocked: false, solved: false, answerId: null, ...(parsed.secretB04 || {}) },
    };
    return evaluateLoginStreak(merged);
  } catch {
    return createInitialSaveData();
  }
}

export function persistSaveData(data: PlayerSaveData): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PlayerSaveData = {
      ...data,
      lastSavedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage quota full or disabled; keep running in memory
  }
}

export function resetSaveData(
  playerName = 'Алихан',
  language: Language = 'kk'
): PlayerSaveData {
  const fresh = createInitialSaveData(playerName, language);
  persistSaveData(fresh);
  return fresh;
}
