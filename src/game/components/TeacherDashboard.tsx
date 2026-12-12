import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Brain,
  CheckCircle2,
  Eye,
  Lightbulb,
  Lock,
  Sparkles,
  Trophy,
  Users,
  WifiOff,
} from 'lucide-react';
import type { Language, PlayerSaveData } from '../types/game';
import { UI_TEXT } from '../data/i18n';
import { useLocale } from '../../shared/locale';
import { SEASON_CASES } from '../data/cases';
import { ACHIEVEMENT_CATALOG } from '../engine/achievements';
import { playClick } from '../utils/soundFx';
import { getGlossaryEntry } from '../data/glossary';
import { createEmptyGlossaryStats } from '../engine/storage';

// The glossary itself remains Russian–Kazakh; the surrounding report follows the site language.
const dashboardCopy = {
  kk: {
    demo: "үлгі",
    noData: "Дерек жоқ",
    startHint: "Оқушы істі ашып, асты сызылған сөздерді басқанда, мұнда алғашқы деректер көрінеді.",
    wordBarrier: "Қиындық: сөздік қор",
    wordHint: "Оқушыға мәтіннің логикасынан гөрі сөздер қиындық туғызады. Істі бастамас бұрын 5–7 негізгі сөзді қазақша және орысша талдаңыз.",
    meaningBarrier: "Қиындық: мәтінді түсіну",
    meaningHint: "Сөздер таныс, бірақ оқушы деректердің байланысын таба алмай жүр. Екі дереккөзді салыстырып, олардың қай тұста бір-біріне қайшы келетінін талқылаңыз.",
    aruzhan: "Аружан К.",
    nursultan: "Нұрсұлтан Т.",
    madina: "Мадина С.",
    yerassyl: "Ерасыл Б.",
    word: "сөз",
    meaning: "мағына",
    eyeStage: "Қырағылық (дерек)",
    mindStage: "Ақыл (салыстыру)",
    intuitionStage: "Түйсік (дәлелдеу)",
    diagnosisLabel: "Сөзді білмеу мен мәтінді түсінбеу",
    glossary: "Сөздік ru ↔ kk · талдау",
    diagnosisQuestion: "Сөзді білмеді ме, әлде мағынасын түсінбеді ме?",
    diagnosisExplanation: "Сөздікте бейтаныс сөзді белгілеу мен мәтінді оқып, қате жауап беру екі бөлек мәселе. Біріншісінде сөздік қорды байыту, екіншісінде мәтіндегі байланысты табу маңызды. Бір баға бұл айырмашылықты көрсетпейді.",
    lookups: "Сөздікті ашу саны",
    unknown: "«Сөзді білмедім»",
    errors: "Түсінудегі қателер",
    conclusion: "Қорытынды:",
    unknownList: "Оқушыға таныс емес сөздер",
    emptyWords: "Оқушы әлі бейтаныс сөздерді белгілеген жоқ.",
    wordStage: "Қай кезеңде сөздік қор жеткіліксіз болды?",
    classBreakdown: "Сынып: сөз бен мағына",
    student: "Оқушы",
    wordCount: "Бейтаныс сөздер",
    meaningErrors: "Түсіну қателері",
    barrier: "Қиындық",
    demoNote: "Үлгі оқушылар бірнеше істен кейін сынып есебі қалай көрінетінін көрсетеді. Тек ағымдағы профильдің деректері шынайы.",
    strong: "Жоғары",
    average: "Орташа",
    practice: "Жаттығу қажет",
    profile: "ағымдағы профиль",
    weakIntuition: "Түйсік (қайшылықтар мен жалған алибиді анықтау)",
    weakMind: "Ақыл (екі не одан көп дереккөзді салыстыру)",
    weakEye: "Қырағылық (кестеден немесе мәтіннен нақты дерек табу)",
    title: "Мұғалім панелі · 8 «А» сыныбы",
    subtitle: "Оқушының оқу сауаттылығын талдау және жетістіктер жинағы.",
    offline: "Бірінші істер жинағы офлайн қолжетімді",
    tabs: "Мұғалім панелінің бөлімдері",
    analysis: "Сынып талдауы",
    collection: "Жинақ",
    awards: "Жетістіктер жинағы",
    awardInfo: "Мәтінді мұқият оқығаны, болжамын дәлелдегені және істің барлық кезеңін кеңессіз аяқтағаны үшін марапат беріледі.",
    unlocked: "Ашылды:",
    noHints: "Кеңессіз:",
    earned: "Алынды",
    locked: "Жабық",
    criteria: "Шарты:",
    classNote: "Сыныптың орташа көрсеткіштері ағымдағы профиль мен 4 үлгі оқушының нәтижесі бойынша есептелген.",
    studentCount: "Сыныптағы оқушы саны",
    solvedTotal: "Ашылған істер саны:",
    avgEye: "Қырағылық (іздеу) · орташа",
    eyeDetail: "Уақытты, сомаларды және есімдерді табу",
    avgMind: "Ақыл (байланыс) · орташа",
    mindDetail: "2–3 құжатты салыстыру",
    avgIntuition: "Түйсік (сыни ойлау) · орташа",
    intuitionDetail: "Өтірік пен қайшылықтарды анықтау",
    recommendations: "Мұғалімге ұсыныстар",
    focus: "Сыныпқа қазір ең қажет дағды:",
    mistake: "Жиі кездесетін қате: оқушылар түбіртектегі күн мен автобус кестесін тексермей, күдіктіні тек әрекетінің себебіне қарап таңдайды.",
    suggestion: "Ұсыныс: 2-істі («Жалған кесте») сыныпта талқылаңыз. Оқушылар жұптасып, екі кестені салыстырсын.",
    individual: "Әр оқушының дағдыларын талдау",
    otherProfiles: "ағымдағы профильден басқасы:",
    alibiPractice: "Жалған алибиді анықтап жаттығу қажет",
    sourcesPractice: "Кемінде екі дереккөзді салыстыратын тапсырмалар ұсыныңыз",
    good: "Мәтінді сенімді оқып, болжамын дәлелдей алады",
    cases: "Істер:",
  },
  ru: {
    demo: "демо",
    noData: "Нет данных",
    startHint: "Пока нет данных: пусть ученик откроет дело и нажмёт на подчёркнутые слова.",
    wordBarrier: "Барьер — слово",
    wordHint: "Ученик спотыкается о лексику, а не о логику. Перед делом разберите 5–7 ключевых слов на русском и казахском — смысл догонит.",
    meaningBarrier: "Барьер — смысл",
    meaningHint: "Слова знакомы, но связь фактов не построена. Нужны задания «почему это противоречит?» и сверка двух источников, а не словарная работа.",
    aruzhan: "Аружан К.",
    nursultan: "Нурсултан Т.",
    madina: "Мадина С.",
    yerassyl: "Ерасыл Б.",
    word: "слово",
    meaning: "смысл",
    eyeStage: "Глаз (факты)",
    mindStage: "Ум (сверка)",
    intuitionStage: "Чутьё (доказательство)",
    diagnosisLabel: "Не знал слово или не понял смысл",
    glossary: "Словарик ru ↔ kk · диагностика",
    diagnosisQuestion: "«Не знал слово» или «не понял смысл»?",
    diagnosisExplanation: "Нажатие «Не знал слово» в словарике и неверный ответ после чтения — разные проблемы. Первую лечат лексикой, вторую — работой с логикой текста. Оценка «2» их не различает, а здесь видно сразу.",
    lookups: "Открыл словарик",
    unknown: "«Не знал слово»",
    errors: "Ошибки смысла",
    conclusion: "Вывод:",
    unknownList: "Незнакомые слова ученика",
    emptyWords: "Пока ни одного — ученик не отмечал незнакомые слова.",
    wordStage: "На каком этапе не хватало слов",
    classBreakdown: "Класс: слово или смысл",
    student: "Ученик",
    wordCount: "Не знал слов",
    meaningErrors: "Ошибок смысла",
    barrier: "Барьер",
    demoNote: "Демо-ученики показывают, как выглядит класс после нескольких дел. Реальные данные — только у текущего профиля.",
    strong: "Сильный",
    average: "Средний",
    practice: "Требует практики",
    profile: "текущий профиль",
    weakIntuition: "Чутьё (поиск противоречий и ложных алиби)",
    weakMind: "Ум (сопоставление двух и более источников)",
    weakEye: "Глаз (точный поиск фактов в таблице/тексте)",
    title: "Панель учителя · 8 «А» класс",
    subtitle: "Анализ читательской грамотности и коллекция достижений ученика.",
    offline: "Пакет дел 1 сохранён офлайн",
    tabs: "Разделы панели учителя",
    analysis: "Анализ класса",
    collection: "Коллекция",
    awards: "Коллекция достижений",
    awardInfo: "Награды выдаются за точное чтение, доказательство версий и прохождение всех этапов дела без подсказок.",
    unlocked: "Открыто:",
    noHints: "Без подсказок:",
    earned: "Получено",
    locked: "Закрыто",
    criteria: "Условие:",
    classNote: "Средние по классу считаются по текущему профилю и 4 демо-ученикам.",
    studentCount: "Учеников в классе",
    solvedTotal: "Раскрыто дел всего:",
    avgEye: "Средний «Глаз» (Поиск)",
    eyeDetail: "Поиск времени, сумм и имён",
    avgMind: "Средний «Ум» (Связи)",
    mindDetail: "Сопоставление 2–3 документов",
    avgIntuition: "Среднее «Чутьё» (Критика)",
    intuitionDetail: "Обнаружение лжи и противоречий",
    recommendations: "Педагогические рекомендации (вместо сухих оценок)",
    focus: "Главная зона роста класса сейчас:",
    mistake: "Частая ошибка: ученики выбирают подозреваемого по мотиву, не проверяя дату чека и расписание автобуса.",
    suggestion: "Рекомендация: обсудите в классе Дело 2 («Поддельное расписание») в формате парной сверки двух таблиц.",
    individual: "Индивидуальный анализ навыков",
    otherProfiles: "кроме текущего профиля —",
    alibiPractice: "Нужна практика на выявление ложных алиби",
    sourcesPractice: "Рекомендуются задания на связь 2+ источников",
    good: "Уверенно читает и доказывает версии",
    cases: "Дел:",
  },
  en: {
    demo: "demo",
    noData: "No data",
    startHint: "Ask the student to open a case and tap the underlined words to start collecting data.",
    wordBarrier: "Vocabulary gap",
    wordHint: "Vocabulary seems to be the main challenge. Before the next case, go over 5–7 key words in Kazakh and Russian.",
    meaningBarrier: "Comprehension gap",
    meaningHint: "The words are familiar, but the student is missing links between facts. Compare two sources and ask which details contradict each other and why.",
    aruzhan: "Aruzhan K.",
    nursultan: "Nursultan T.",
    madina: "Madina S.",
    yerassyl: "Yerassyl B.",
    word: "word",
    meaning: "meaning",
    eyeStage: "Observation (facts)",
    mindStage: "Reasoning (comparison)",
    intuitionStage: "Intuition (proof)",
    diagnosisLabel: "Vocabulary and comprehension",
    glossary: "Glossary ru ↔ kk · analysis",
    diagnosisQuestion: "An unfamiliar word or a missed connection?",
    diagnosisExplanation: "Marking a word as unfamiliar and giving a wrong answer after reading are different problems. The first calls for vocabulary practice, the second for reasoning about the text. A single grade cannot tell them apart.",
    lookups: "Glossary lookups",
    unknown: "Unfamiliar words",
    errors: "Comprehension errors",
    conclusion: "Summary:",
    unknownList: "Words the student marked",
    emptyWords: "The student has not marked any unfamiliar words yet.",
    wordStage: "Vocabulary gaps by stage",
    classBreakdown: "Class: vocabulary or comprehension",
    student: "Student",
    wordCount: "Unfamiliar words",
    meaningErrors: "Comprehension errors",
    barrier: "Main gap",
    demoNote: "Sample students illustrate a class after several cases. Only the current profile contains real results.",
    strong: "Strong",
    average: "Average",
    practice: "Needs practice",
    profile: "current profile",
    weakIntuition: "Intuition (spotting contradictions and false alibis)",
    weakMind: "Reasoning (comparing two or more sources)",
    weakEye: "Observation (finding facts in a table or text)",
    title: "Teacher dashboard · Class 8A",
    subtitle: "Review reading skills and the student’s achievements.",
    offline: "Case pack 1 saved offline",
    tabs: "Teacher dashboard sections",
    analysis: "Class analysis",
    collection: "Collection",
    awards: "Achievement collection",
    awardInfo: "Earn awards for close reading, proving a theory and completing every stage of a case without hints.",
    unlocked: "Unlocked:",
    noHints: "Without hints:",
    earned: "Earned",
    locked: "Locked",
    criteria: "Requirement:",
    classNote: "Class averages include the current profile and four sample students.",
    studentCount: "Students in class",
    solvedTotal: "Total cases solved:",
    avgEye: "Observation · class average",
    eyeDetail: "Finding times, amounts and names",
    avgMind: "Reasoning · class average",
    mindDetail: "Comparing 2–3 documents",
    avgIntuition: "Intuition · class average",
    intuitionDetail: "Spotting lies and contradictions",
    recommendations: "Teaching recommendations",
    focus: "Class priority:",
    mistake: "Common mistake: students choose a suspect based on motive alone, without checking the receipt date and bus timetable.",
    suggestion: "Suggestion: revisit Case 2 (“The Fake Timetable”) in class. Ask students to compare the two tables in pairs.",
    individual: "Individual skill profiles",
    otherProfiles: "all except the current profile:",
    alibiPractice: "Practise spotting false alibis",
    sourcesPractice: "Practise connecting two or more sources",
    good: "Reads confidently and supports theories with evidence",
    cases: "Cases:",
  },
} satisfies Record<Language, Record<string, string>>;

type DashboardCopy = (typeof dashboardCopy)[Language];
const DemoBadge: React.FC = () => (
  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md border border-dashed border-[#a4241c]/55 bg-[#a4241c]/5 font-mono text-[10px] font-bold tracking-[0.08em] uppercase text-[#a4241c] align-middle">
    {dashboardCopy[useLocale()].demo}
  </span>
);

/** Feature 17: separates vocabulary gaps from comprehension gaps. */
const WordVsMeaning: React.FC<{ saveData: PlayerSaveData }> = ({ saveData }) => {
  const locale = useLocale();
  const t = dashboardCopy[locale];
  const g = saveData.glossary || createEmptyGlossaryStats();
  const unknownTotal = Object.values(g.unknown).reduce((a, b) => a + b, 0);
  const meaningMistakes =
    saveData.skillStats.eye.mistakes + saveData.skillStats.mind.mistakes + saveData.skillStats.intuition.mistakes;
  const topWords = Object.entries(g.unknown)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([id, n]) => ({ e: getGlossaryEntry(id), n }))
    .filter((x) => x.e);
  const diagnosis =
    unknownTotal === 0 && meaningMistakes === 0
      ? { tag: t.noData, text: t.startHint }
      : unknownTotal >= meaningMistakes
      ? {
          tag: t.wordBarrier,
          text: t.wordHint,
        }
      : {
          tag: t.meaningBarrier,
          text: t.meaningHint,
        };
  const classmates = [
    { name: t.aruzhan, words: 1, meaning: 4 },
    { name: t.nursultan, words: 6, meaning: 1 },
    { name: t.madina, words: 7, meaning: 5 },
    { name: t.yerassyl, words: 0, meaning: 2 },
  ];
  const label = (w: number, m: number) => (w === 0 && m === 0 ? '—' : w >= m ? t.word : t.meaning);
  const skillRows: { id: 'eye' | 'mind' | 'intuition'; name: string }[] = [
    { id: 'eye', name: t.eyeStage },
    { id: 'mind', name: t.mindStage },
    { id: 'intuition', name: t.intuitionStage },
  ];
  const maxSkill = Math.max(1, ...skillRows.map((r) => g.bySkill[r.id] || 0));

  return (
    <section
      aria-label={t.diagnosisLabel}
      data-testid="word-vs-meaning"
      className="rounded-2xl bg-white border border-[#c0cfe2] p-5 mb-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-amber-700">
            {t.glossary}
          </div>
          <h2 className="font-display font-bold text-lg text-[#18272C] mt-1">{t.diagnosisQuestion}</h2>
          <p className="text-sm text-[#3E5257] mt-1 max-w-2xl">
            {t.diagnosisExplanation}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
          {saveData.playerName}: {diagnosis.tag}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 md:gap-3 mb-4">
        <div className="rounded-xl bg-[#e9f0f9] p-2.5 md:p-3.5">
          <div className="text-xs text-[#4F6266]">{t.lookups}</div>
          <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">{g.lookups}</div>
        </div>
        <div className="rounded-xl bg-[#e9f0f9] p-2.5 md:p-3.5">
          <div className="text-xs text-[#4F6266]">{t.unknown}</div>
          <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">{unknownTotal}</div>
        </div>
        <div className="rounded-xl bg-[#e9f0f9] p-2.5 md:p-3.5">
          <div className="text-xs text-[#4F6266]">{t.errors}</div>
          <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">{meaningMistakes}</div>
        </div>
      </div>

      <p className="text-sm text-[#243F47] mb-4">
        <strong>{t.conclusion}</strong> {diagnosis.text}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-xs font-bold text-[#18272C] mb-2">{t.unknownList}</h3>
          {topWords.length ? (
            <div className="flex flex-wrap gap-1.5">
              {topWords.map(({ e, n }) => (
                <span key={e!.id} className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2 py-1 text-xs text-[#18272C]">
                  <span lang="ru">{e!.ru}</span> → <span lang="kk" className="italic text-amber-800">{e!.kk}</span>
                  {n > 1 && <span className="font-mono-tabular text-[10px] text-[#4F6266]">×{n}</span>}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#4F6266]">{t.emptyWords}</p>
          )}
          <h3 className="text-xs font-bold text-[#18272C] mt-4 mb-2">{t.wordStage}</h3>
          <div className="space-y-1.5">
            {skillRows.map((r) => (
              <div key={r.id} className="flex items-center gap-2 text-xs">
                <span className="w-32 md:w-40 shrink-0 text-[#3E5257]">{r.name}</span>
                <span className="flex-1 h-2 rounded-full bg-[#dce7f4] overflow-hidden">
                  <span
                    className="block h-full rounded-full bg-amber-500"
                    style={{ width: `${((g.bySkill[r.id] || 0) / maxSkill) * 100}%` }}
                  />
                </span>
                <span className="w-5 text-right font-mono-tabular">{g.bySkill[r.id] || 0}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-xs font-bold text-[#18272C] mb-2 flex items-center gap-2">
            {t.classBreakdown} <DemoBadge />
          </h3>
          <table className="w-full text-xs border-collapse table-fixed [&_th]:px-1 [&_td]:px-1">
            <thead>
              <tr className="text-left text-[#4F6266]">
                <th className="py-1.5 font-semibold">{t.student}</th>
                <th className="py-1.5 font-semibold text-right">{t.wordCount}</th>
                <th className="py-1.5 font-semibold text-right">{t.meaningErrors}</th>
                <th className="py-1.5 font-semibold text-right">{t.barrier}</th>
              </tr>
            </thead>
            <tbody>
              {classmates.map((c) => (
                <tr key={c.name} className="border-t border-[#dce7f4]">
                  <td className="py-1.5 text-[#18272C]">{c.name}</td>
                  <td className="py-1.5 text-right font-mono-tabular">{c.words}</td>
                  <td className="py-1.5 text-right font-mono-tabular">{c.meaning}</td>
                  <td className="py-1.5 text-right font-semibold text-teal-800">{label(c.words, c.meaning)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[11px] text-[#4F6266] mt-2">
            {t.demoNote}
          </p>
        </div>
      </div>
    </section>
  );
};

interface TeacherDashboardProps {
  saveData: PlayerSaveData;
}

function calcAccuracyPct(correct: number, mistakes: number): number {
  const total = correct + mistakes;
  if (total === 0) return 50;
  return Math.round((correct / total) * 100);
}

function tierLabel(pct: number, t: DashboardCopy): string {
  if (pct >= 75) return t.strong;
  if (pct >= 50) return t.average;
  return t.practice;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ saveData }) => {
  const locale = useLocale();
  const t = dashboardCopy[locale];
  const { skills } = UI_TEXT[locale];
  const [activeTab, setActiveTab] = useState<'analytics' | 'collection'>('analytics');

  const eyePct = calcAccuracyPct(
    saveData.skillStats.eye.correct,
    saveData.skillStats.eye.mistakes
  );
  const mindPct = calcAccuracyPct(
    saveData.skillStats.mind.correct,
    saveData.skillStats.mind.mistakes
  );
  const intPct = calcAccuracyPct(
    saveData.skillStats.intuition.correct,
    saveData.skillStats.intuition.mistakes
  );

  // Demo class cohort + live active student profile
  const students = [
    {
      name: `${saveData.playerName} (${t.profile})`,
      isCurrent: true,
      eye: eyePct,
      mind: mindPct,
      intuition: intPct,
      solved: saveData.completedCases.length,
    },
    { name: t.aruzhan, isCurrent: false, eye: 86, mind: 64, intuition: 52, solved: 2 },
    { name: t.nursultan, isCurrent: false, eye: 62, mind: 78, intuition: 81, solved: 2 },
    { name: t.madina, isCurrent: false, eye: 79, mind: 54, intuition: 44, solved: 1 },
    { name: t.yerassyl, isCurrent: false, eye: 74, mind: 60, intuition: 58, solved: 2 },
  ];

  const avgEye = Math.round(students.reduce((s, st) => s + st.eye, 0) / students.length);
  const avgMind = Math.round(students.reduce((s, st) => s + st.mind, 0) / students.length);
  const avgInt = Math.round(
    students.reduce((s, st) => s + st.intuition, 0) / students.length
  );

  const weakestSkill =
    avgInt <= avgMind && avgInt <= avgEye
      ? t.weakIntuition
      : avgMind <= avgEye
      ? t.weakMind
      : t.weakEye;

  const unlockedCount = ACHIEVEMENT_CATALOG.filter((b) =>
    saveData.badges.includes(b.id)
  ).length;

  return (
    <div className="flex-1 min-h-0 w-full native-scroll [overflow-wrap:anywhere]">
      <div className="max-w-6xl mx-auto px-4 py-6 md:px-6 pb-28">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#18272C]">
            {t.title}
          </h1>
          <p className="text-sm text-[#3E5257] mt-1">
            {t.subtitle}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#c0cfe2] px-3.5 py-2 text-xs font-semibold text-[#2C454B]">
          <WifiOff className="w-4 h-4 text-teal-700" aria-hidden="true" />
          <span>{t.offline}</span>
        </div>
      </div>

      {/* Section Switcher: Class Analysis vs Collection */}
      <div
        role="tablist"
        aria-label={t.tabs}
        className="inline-flex max-w-full items-stretch gap-1 bg-[#dce7f4] p-1 rounded-xl"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'analytics'}
          onClick={() => {
            playClick(saveData.soundMuted);
            setActiveTab('analytics');
          }}
          className={`inline-flex items-center gap-1.5 px-2 sm:px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-white text-[#18272C] shadow-sm'
              : 'text-[#3E5257] hover:text-[#18272C]'
          }`}
        >
          <Users className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.analysis}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'collection'}
          data-testid="teacher-collection-tab"
          onClick={() => {
            playClick(saveData.soundMuted);
            setActiveTab('collection');
          }}
          className={`inline-flex items-center gap-1.5 px-2 sm:px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'collection'
              ? 'bg-white text-[#18272C] shadow-sm'
              : 'text-[#3E5257] hover:text-[#18272C]'
          }`}
        >
          <Trophy className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
          <span>
            {t.collection} ({unlockedCount}/{ACHIEVEMENT_CATALOG.length})
          </span>
        </button>
      </div>

      {activeTab === 'collection' ? (
        <section aria-label={t.awards} data-testid="collection-section">
          <div className="rounded-2xl bg-[#f5f9ff] border border-amber-200 p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-[#0D1B22] flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-[#18272C]">
                  {t.awards} · {saveData.playerName}
                </h2>
                <p className="text-sm text-[#3E5257]">
                  {t.awardInfo}
                </p>
              </div>
            </div>
            <div className="font-mono-tabular text-sm font-bold text-[#18272C] bg-white border border-amber-200 rounded-xl px-4 py-2">
              {t.unlocked} {unlockedCount} / {ACHIEVEMENT_CATALOG.length} · {t.noHints}{' '}
              {saveData.noHintCases.length}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ACHIEVEMENT_CATALOG.map((badge) => {
              const isUnlocked = saveData.badges.includes(badge.id);
              const tierAccent =
                badge.tier === 'gold'
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : badge.tier === 'teal'
                  ? 'bg-teal-100 text-teal-800 border-teal-300'
                  : 'bg-sky-100 text-sky-800 border-sky-300';

              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl border p-4 flex flex-col justify-between transition-colors ${
                    isUnlocked
                      ? 'bg-white border-amber-300 shadow-sm'
                      : 'bg-[#e9f0f9]/70 border-[#c0cfe2] opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                          isUnlocked
                            ? tierAccent
                            : 'bg-[#dce7f4] border-[#c0cfe2] text-[#7B8F95]'
                        }`}
                      >
                        {isUnlocked ? (
                          <Award className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <Lock className="w-4 h-4" aria-hidden="true" />
                        )}
                      </div>
                      <span
                        className={`text-[11px] font-bold ${
                          isUnlocked ? 'text-emerald-700' : 'text-[#7B8F95]'
                        }`}
                      >
                        {isUnlocked ? t.earned : t.locked}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-base text-[#18272C] mb-1">
                      {badge.title}
                    </h3>
                    <p className="text-xs text-[#3E5257] leading-relaxed mb-3">
                      {badge.description}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#dce7f4] text-[11px] font-semibold text-[#4F6266]">
                    {t.criteria} {badge.criteria}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      ) : (
        <>
          {/* Class Overview Metrics */}
          <p className="flex flex-wrap items-center gap-2 text-xs text-[#4F6266] mb-2">
            <DemoBadge /> {t.classNote}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="rounded-2xl bg-white border border-[#c0cfe2] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4F6266] mb-1">
                <Users className="w-4 h-4 text-teal-700" aria-hidden="true" />
                <span>{t.studentCount}</span>
              </div>
              <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">
                {students.length}
              </div>
              <p className="text-xs text-[#4F6266] mt-1">
                {t.solvedTotal} {students.reduce((s, x) => s + x.solved, 0)}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#c0cfe2] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4F6266] mb-1">
                <Eye className="w-4 h-4 text-sky-700" aria-hidden="true" />
                <span>{t.avgEye}</span>
              </div>
              <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">{avgEye}%</div>
              <p className="text-xs text-[#4F6266] mt-1">{t.eyeDetail}</p>
            </div>

            <div className="rounded-2xl bg-white border border-[#c0cfe2] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4F6266] mb-1">
                <Brain className="w-4 h-4 text-teal-700" aria-hidden="true" />
                <span>{t.avgMind}</span>
              </div>
              <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">{avgMind}%</div>
              <p className="text-xs text-[#4F6266] mt-1">{t.mindDetail}</p>
            </div>

            <div className="rounded-2xl bg-white border border-[#c0cfe2] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4F6266] mb-1">
                <Sparkles className="w-4 h-4 text-amber-600" aria-hidden="true" />
                <span>{t.avgIntuition}</span>
              </div>
              <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">{avgInt}%</div>
              <p className="text-xs text-[#4F6266] mt-1">{t.intuitionDetail}</p>
            </div>
          </div>

          {/* Pedagogical Recommendations */}
          <div className="rounded-2xl bg-[#f5f9ff] border border-amber-200 p-5 mb-6">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-display font-bold text-base text-[#18272C]">
                  {t.recommendations}
                </h2>
                <ul className="mt-2 space-y-1.5 text-sm text-[#243F47]">
                  <li>
                    • {t.focus} <strong>{weakestSkill}</strong>.
                  </li>
                  <li>
                    • {t.mistake}
                  </li>
                  <li>
                    • {t.suggestion}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <WordVsMeaning saveData={saveData} />

          {/* Individual Diagnostic Cards */}
          <h2 className="font-display font-bold text-lg text-[#18272C] mb-3 flex flex-wrap items-center gap-2">
            {t.individual}
            <span className="text-xs font-sans font-medium text-[#4F6266]">{t.otherProfiles}</span>
            <DemoBadge />
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {students.map((st) => {
              const focusAdvice =
                st.intuition < 60
                  ? t.alibiPractice
                  : st.mind < 65
                  ? t.sourcesPractice
                  : t.good;

              return (
                <div
                  key={st.name}
                  className={`rounded-2xl border p-4 bg-white ${
                    st.isCurrent ? 'border-teal-600 ring-2 ring-teal-500/15' : 'border-[#c0cfe2]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="font-display font-bold text-sm text-[#18272C]">{st.name}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {t.cases} {st.solved}/{SEASON_CASES.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                    <div className="rounded-lg bg-[#e9f0f9] p-2">
                      <div className="text-[#4F6266]">{skills.eye}</div>
                      <div className="font-semibold text-[#18272C] mt-0.5">
                        {tierLabel(st.eye, t)} ({st.eye}%)
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#e9f0f9] p-2">
                      <div className="text-[#4F6266]">{skills.mind}</div>
                      <div className="font-semibold text-[#18272C] mt-0.5">
                        {tierLabel(st.mind, t)} ({st.mind}%)
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#e9f0f9] p-2">
                      <div className="text-[#4F6266]">{skills.intuition}</div>
                      <div className="font-semibold text-[#18272C] mt-0.5">
                        {tierLabel(st.intuition, t)} ({st.intuition}%)
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#3E5257]">{t.conclusion} {focusAdvice}</p>
                </div>
              );
            })}
          </div>
        </>
      )}
      </div>
    </div>
  );
};
