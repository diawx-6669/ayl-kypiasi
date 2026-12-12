import { getLocale, type Locale as Language } from '../../shared/localeState';
import type {
  AchievementBadge,
  CaseData,
  CaseProgressState,
  PlayerSaveData,
} from '../types/game';

const originalCatalog: AchievementBadge[] = [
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

type BadgeText = Pick<AchievementBadge, 'title' | 'description' | 'criteria'>;

// Use stable IDs rather than translated names so old saves retain their earned awards.
const achievementCopy: Record<Exclude<Language, 'ru'>, Record<string, BadgeText>> = {
  kk: {
    "no_hints_case": {
      title: "Кеңессіз",
      description: "Істің барлық кезеңін Марал апайдың көмегінсіз аяқтады.",
      criteria: "Бір істе бірде-бір кеңес алмау",
    },
    "flawless_case": {
      title: "Мінсіз детектив",
      description: "Істі бірден, қатесіз әрі кеңессіз ашты.",
      criteria: "Бір істі қатесіз және кеңессіз аяқтау",
    },
    "first_proof": {
      title: "Нақты айғақ",
      description: "Алғашқы істегі болжамын құжаттармен дәлелдеді.",
      criteria: "Кез келген істі айғақтармен дәлелдеп ашу",
    },
    "case_master_2": {
      title: "Ауылдың ойшылы",
      description: "Ауылдың әр жерінде кем дегенде екі істі ашты.",
      criteria: "Осы маусымда екі түрлі істі ашу",
    },
    "streak_keeper": {
      title: "Күнделікті із кесуші",
      description: "Күн сайын ізденіп, айғақтарды сәтті тапты.",
      criteria: "Кемінде бір күн қатарынан тапсырма орындау",
    },
    "Мастер фактов": {
      title: "Дерек шебері",
      description: "1-іс ашылды: мектептің жоғалған ақшасы қайтарылды.",
      criteria: "1-істі аяқтау",
    },
    "Логик": {
      title: "Кесте сақшысы",
      description: "2-іс ашылды: кестенің жалған екені анықталды.",
      criteria: "2-істі аяқтау",
    },
    "Разоблачитель": {
      title: "Шындықты ашушы",
      description: "3-іс ашылды: ауылдың бұлағы қалпына келтірілді.",
      criteria: "3-істі аяқтау",
    },
  },
  en: {
    "no_hints_case": {
      title: "No hints",
      description: "Completed every stage without a hint from Ms Maral.",
      criteria: "Finish a case without hints",
    },
    "flawless_case": {
      title: "Flawless detective",
      description: "Solved a case on the first try, without hints or mistakes.",
      criteria: "Finish a case with no hints and no mistakes",
    },
    "first_proof": {
      title: "Decisive clue",
      description: "Proved a theory for the first time using documents.",
      criteria: "Solve any case using evidence",
    },
    "case_master_2": {
      title: "Village thinker",
      description: "Solved at least two cases in different parts of the village.",
      criteria: "Solve two different cases this season",
    },
    "streak_keeper": {
      title: "Daily tracker",
      description: "Found clues while keeping a daily streak.",
      criteria: "Maintain a streak of at least one day",
    },
    "Мастер фактов": {
      title: "Fact finder",
      description: "Case 1 solved: the missing school funds were returned.",
      criteria: "Complete Case 1",
    },
    "Логик": {
      title: "Timetable keeper",
      description: "Case 2 solved: the fake timetable was exposed.",
      criteria: "Complete Case 2",
    },
    "Разоблачитель": {
      title: "Truth seeker",
      description: "Case 3 solved: the village spring was restored.",
      criteria: "Complete Case 3",
    },
  },
};


function badgeCopy(badge: AchievementBadge) {
  const lang = getLocale();
  return lang === 'ru' ? badge : achievementCopy[lang][badge.id] ?? badge;
}
export const ACHIEVEMENT_CATALOG: AchievementBadge[] = originalCatalog.map(badge => ({
  ...badge,
  get title() {return badgeCopy(badge).title;},
  get description() {return badgeCopy(badge).description;},
  get criteria() {return badgeCopy(badge).criteria;},
}));
