import { getLocale } from '../../shared/localeState';
import { say } from '../data/copy';
import type { InvestigationStage } from '../types/game';

export interface SceneIllustration {
  src: string;
  alt: string;
  caption: string;
  moodColor: string;
}

const PREBAKED_SCENES = {
  title: '/motion/koktal.svg',
  schoolHallway: '/motion/school.svg',
  busStop: '/motion/bus.svg',
  deskLedger: '/motion/ledger.svg',
  springBridge: '/motion/spring.svg',
} as const;

const sceneCache = new Map<string, SceneIllustration>();

/**
 * Image Generator Utility:
 * Returns atmospheric scene illustrations tailored to each case and investigation stage.
 * Uses pre-generated local game illustrations (offline-first, zero latency) and supports
 * procedural SVG data-URI fallback generation for any custom teacher-created cases.
 */
export function getStageIllustration(
  caseId: string,
  stage: InvestigationStage,
  caseTitle?: string
): SceneIllustration {
  const cacheKey = `${getLocale()}:${caseId}:${stage}`;
  const cached = sceneCache.get(cacheKey);
  if (cached) return cached;

  let result: SceneIllustration;

  if (caseId === 'case_01_school_funds') {
    switch (stage) {
      case 'intro':
      case 'inspection':
        result = {
          src: PREBAKED_SCENES.schoolHallway,
          alt: say("Коридор школы и открытый кабинет директора с пустым ящиком"),
          caption: say("Кабинет №102 и школьная доска объявлений после уроков"),
          moodColor: '#D97706',
        };
        break;
      case 'facts':
      case 'comparison':
        result = {
          src: PREBAKED_SCENES.busStop,
          alt: say("Автобусная остановка у школьных ворот с расписанием и оброненным чеком"),
          caption: say("Утренняя остановка маршрута №12 у ворот школы"),
          moodColor: '#0F766E',
        };
        break;
      case 'suspects':
      case 'theory':
      case 'accusation':
        result = {
          src: PREBAKED_SCENES.deskLedger,
          alt: say("Стол следователя в библиотеке с журналами, чеками и лупой"),
          caption: say("Рабочий стол в библиотеке: время сверять улики"),
          moodColor: '#B45309',
        };
        break;
      case 'resolution':
        result = {
          src: PREBAKED_SCENES.title,
          alt: say("Вечерняя школа аула Көктал с тёплым светом в окнах"),
          caption: say("Деньги возвращены — спортзал школы будет отремонтирован!"),
          moodColor: '#059669',
        };
        break;
    }
  } else if (caseId === 'case_02_fake_schedule') {
    switch (stage) {
      case 'intro':
      case 'inspection':
        result = {
          src: PREBAKED_SCENES.springBridge,
          alt: say("Деревянный мост в ауле на закате"),
          caption: say("Стенд с расписанием возле деревянного моста"),
          moodColor: '#0F766E',
        };
        break;
      case 'facts':
      case 'comparison':
        result = {
          src: PREBAKED_SCENES.busStop,
          alt: say("Остановка и дорожный график аула"),
          caption: say("Сверяем время выезда и журнал печати"),
          moodColor: '#2563EB',
        };
        break;
      case 'resolution':
        result = {
          src: PREBAKED_SCENES.springBridge,
          alt: say("Восстановленный деревянный мост в тёплом свете фонаря"),
          caption: say("Олимпиада спасена, а мост приведён в порядок!"),
          moodColor: '#059669',
        };
        break;
      default:
        result = {
          src: PREBAKED_SCENES.deskLedger,
          alt: say("Стол следователя с расписаниями и заметками"),
          caption: say("Анализ печатных документов и переписок"),
          moodColor: '#D97706',
        };
        break;
    }
  } else if (caseId === 'case_03_missing_water') {
    switch (stage) {
      case 'intro':
      case 'inspection':
      case 'resolution':
        result = {
          src: PREBAKED_SCENES.springBridge,
          alt: say("Каменный родник и ручей в ауле на закате"),
          caption: say("Старый родник аула и водомер у ручья"),
          moodColor: '#0F766E',
        };
        break;
      default:
        result = {
          src: PREBAKED_SCENES.deskLedger,
          alt: say("Архивные схемы и показания ночного водомера"),
          caption: say("Архивная папка «Б-04» и таблицы расхода воды"),
          moodColor: '#B45309',
        };
        break;
    }
  } else {
    result = {
      src: generateDynamicSceneSvgUri(caseTitle || say("Новое расследование"), stage),
      alt: say("Иллюстрация сцены: {0}", caseTitle || caseId),
      caption: say("Атмосферная сцена расследования"),
      moodColor: '#0F766E',
    };
  }

  sceneCache.set(cacheKey, result);
  return result;
}

/**
 * Generates a lightweight, offline-safe stylized SVG illustration for custom/future cases
 * so the Image Generator utility always produces a valid atmospheric backdrop.
 */
export function generateDynamicSceneSvgUri(
  title: string,
  stage: InvestigationStage
): string {
  const paletteByStage: Record<InvestigationStage, [string, string, string]> = {
    intro: ['#1A3640', '#2E5B66', '#F2B45A'],
    inspection: ['#263A47', '#3D5E6D', '#FBBF24'],
    facts: ['#1E3A3A', '#2D5A57', '#38BDF8'],
    comparison: ['#2E2C47', '#4B4870', '#F2B45A'],
    suspects: ['#38282B', '#5C4044', '#FB7185'],
    theory: ['#1F333C', '#345563', '#FBBF24'],
    accusation: ['#3A2322', '#5B3432', '#EF4444'],
    resolution: ['#1A3A31', '#2B6151', '#34D399'],
  };
  const [skyTop, skyBottom, glow] = paletteByStage[stage];
  const safeTitle = title.replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="100%" stop-color="${skyBottom}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#g)"/>
    <circle cx="620" cy="120" r="64" fill="${glow}" opacity="0.22"/>
    <circle cx="620" cy="120" r="34" fill="${glow}" opacity="0.45"/>
    <path d="M0 320 Q200 265 420 305 T800 285 L800 450 L0 450 Z" fill="#0D1B22" opacity="0.7"/>
    <path d="M0 365 Q280 330 560 365 T800 350 L800 450 L0 450 Z" fill="#0D1A20"/>
    <rect x="90" y="210" width="160" height="145" rx="6" fill="#21353D" stroke="#FBF6EC" stroke-opacity="0.18"/>
    <rect x="118" y="242" width="38" height="44" rx="3" fill="${glow}" opacity="0.85"/>
    <rect x="180" y="242" width="38" height="44" rx="3" fill="${glow}" opacity="0.6"/>
    <title>${safeTitle}</title>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
