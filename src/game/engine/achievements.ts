import type {
  AchievementBadge,
  CaseData,
  CaseProgressState,
  PlayerSaveData,
} from '../types/game';

export const ACHIEVEMENT_CATALOG: AchievementBadge[] = [
  {
    id: 'no_hints_case',
    title: 'Без подсказок',
    description: 'Завершены все этапы дела без единой подсказки Марал апай.',
    criteria: '0 использованных подсказок за дело',
    tier: 'gold',
  },
  {
    id: 'flawless_case',
    title: 'Безупречный детектив',
    description: 'Дело доказано с первой попытки: без подсказок и без ошибок.',
    criteria: '0 подсказок и 0 ошибок за дело',
    tier: 'gold',
  },
  {
    id: 'first_proof',
    title: 'Точная улика',
    description: 'Первое расследование доказано реальными документами.',
    criteria: 'Раскрыть любое дело через систему доказательств',
    tier: 'teal',
  },
  {
    id: 'case_master_2',
    title: 'Логик аула',
    description: 'Раскрыто два и более дела в разных локациях аула.',
    criteria: 'Раскрыть 2 разных дела сезона',
    tier: 'teal',
  },
  {
    id: 'streak_keeper',
    title: 'Ежедневный следопыт',
    description: 'Успешное решение улик с активной ежедневной серией.',
    criteria: 'Активная серия от 1 дня',
    tier: 'amber',
  },
  {
    id: 'Мастер фактов',
    title: 'Мастер фактов',
    description: 'Раскрыто Дело 1: пропавшие деньги школы возвращены.',
    criteria: 'Завершить Дело 1',
    tier: 'amber',
  },
  {
    id: 'Логик',
    title: 'Хранитель расписания',
    description: 'Раскрыто Дело 2: поддельное расписание разоблачено.',
    criteria: 'Завершить Дело 2',
    tier: 'amber',
  },
  {
    id: 'Разоблачитель',
    title: 'Разоблачитель',
    description: 'Раскрыто Дело 3: восстановлен родник аула.',
    criteria: 'Завершить Дело 3',
    tier: 'amber',
  },
];

/**
 * Computes all newly earned badges upon completing a case.
 * Explicitly rewards finishing all stages without hints (`hintsCount === 0`).
 */
export function evaluateCaseCompletionBadges(
  saveData: PlayerSaveData,
  caseData: CaseData,
  progress: CaseProgressState
): { badges: string[]; noHintCases: string[]; newlyUnlocked: string[] } {
  const nextBadges = new Set(saveData.badges);
  const nextNoHintCases = new Set(saveData.noHintCases || []);
  const nextCompletedCount = new Set([...saveData.completedCases, caseData.id]).size;

  nextBadges.add('first_proof');
  nextBadges.add(caseData.resolution.earnedBadge);

  if (progress.hintsCount === 0) {
    nextBadges.add('no_hints_case');
    nextNoHintCases.add(caseData.id);
    if (progress.mistakesCount === 0) {
      nextBadges.add('flawless_case');
    }
  }

  if (nextCompletedCount >= 2) {
    nextBadges.add('case_master_2');
  }

  if (saveData.streakCount >= 1) {
    nextBadges.add('streak_keeper');
  }

  const badgeArray = Array.from(nextBadges);
  const newlyUnlocked = badgeArray.filter((b) => !saveData.badges.includes(b));

  return {
    badges: badgeArray,
    noHintCases: Array.from(nextNoHintCases),
    newlyUnlocked,
  };
}
