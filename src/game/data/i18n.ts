import type { Language } from '../types/game';

export const UI_TEXT: Record<
  Language,
  {
    brandTitle: string;
    brandSub: string;
    startGame: string;
    continueGame: string;
    yourNameLabel: string;
    controlHint: string;
    streakLabel: string;
    streakDaysSuffix: string;
    streakTooltip: string;
    skills: {
      eye: string;
      mind: string;
      intuition: string;
    };
    nav: {
      map: string;
      investigation: string;
      archive: string;
      teacher: string;
      reset: string;
    };
    maralTitle: string;
    maralHintBtn: string;
    resetModalTitle: string;
    resetModalBody: string;
    resetConfirm: string;
    cancel: string;
    offlineBadge: string;
  }
> = {
  ru: {
    brandTitle: 'Ауыл құпиясы',
    brandSub: 'Тайна аула · Школьный детектив',
    startGame: 'Начать расследование',
    continueGame: 'Продолжить игру',
    yourNameLabel: 'Имя следователя',
    controlHint: 'Читай документы · Выделяй улики · Доказывай версию',
    streakLabel: 'Серия',
    streakDaysSuffix: 'дн.',
    streakTooltip: 'Дней подряд с решёнными уликами',
    skills: {
      eye: 'Глаз',
      mind: 'Ум',
      intuition: 'Чутьё',
    },
    nav: {
      map: 'Карта аула',
      investigation: 'Дело',
      archive: 'Архив',
      teacher: 'Учителю',
      reset: 'Сброс',
    },
    maralTitle: 'Марал апай',
    maralHintBtn: 'Подсказка',
    resetModalTitle: 'Начать игру с самого начала?',
    resetModalBody:
      'Весь прогресс (восстановленные места аула, навыки, архив, серия дней и решённые дела) будет сброшен до старта.',
    resetConfirm: 'Сбросить всё и начать заново',
    cancel: 'Отмена',
    offlineBadge: 'Офлайн-готовность',
  },
  kk: {
    brandTitle: 'Ауыл құпиясы',
    brandSub: 'Тайна аула · Мектеп детективы',
    startGame: 'Тергеуді бастау',
    continueGame: 'Ойынды жалғастыру',
    yourNameLabel: 'Тергеушінің есімі',
    controlHint: 'Құжаттарды оқы · Дәлел тап · Нұсқаңды дәлелде',
    streakLabel: 'Серия',
    streakDaysSuffix: 'күн',
    streakTooltip: 'Қатарынан шешілген жұмбақ күндері',
    skills: {
      eye: 'Қырағылық',
      mind: 'Ақыл',
      intuition: 'Түйсік',
    },
    nav: {
      map: 'Ауыл картасы',
      investigation: 'Іс',
      archive: 'Мұрағат',
      teacher: 'Мұғалімге',
      reset: 'Қалпына келтіру',
    },
    maralTitle: 'Марал апай',
    maralHintBtn: 'Кеңес алу',
    resetModalTitle: 'Ойынды басынан бастау керек пе?',
    resetModalBody:
      'Барлық жетістіктер (ауыл нысандары, дағдылар, мұрағат, күндер сериясы) бастапқы күйге қайтарылады.',
    resetConfirm: 'Бәрін тазартып, басынан бастау',
    cancel: 'Болдырмау',
    offlineBadge: 'Офлайн дайын',
  },
};
