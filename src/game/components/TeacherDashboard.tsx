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
import type { PlayerSaveData } from '../types/game';
import { SEASON_CASES } from '../data/cases';
import { ACHIEVEMENT_CATALOG } from '../engine/achievements';
import { playClick } from '../utils/soundFx';

interface TeacherDashboardProps {
  saveData: PlayerSaveData;
}

function calcAccuracyPct(correct: number, mistakes: number): number {
  const total = correct + mistakes;
  if (total === 0) return 50;
  return Math.round((correct / total) * 100);
}

function tierLabel(pct: number): string {
  if (pct >= 75) return 'Сильный';
  if (pct >= 50) return 'Средний';
  return 'Требует практики';
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ saveData }) => {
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
      name: `${saveData.playerName} (текущий профиль)`,
      isCurrent: true,
      eye: eyePct,
      mind: mindPct,
      intuition: intPct,
      solved: saveData.completedCases.length,
    },
    { name: 'Аружан К.', isCurrent: false, eye: 86, mind: 64, intuition: 52, solved: 2 },
    { name: 'Нурсултан Т.', isCurrent: false, eye: 62, mind: 78, intuition: 81, solved: 2 },
    { name: 'Мадина С.', isCurrent: false, eye: 79, mind: 54, intuition: 44, solved: 1 },
    { name: 'Ерасыл Б.', isCurrent: false, eye: 74, mind: 60, intuition: 58, solved: 2 },
  ];

  const avgEye = Math.round(students.reduce((s, st) => s + st.eye, 0) / students.length);
  const avgMind = Math.round(students.reduce((s, st) => s + st.mind, 0) / students.length);
  const avgInt = Math.round(
    students.reduce((s, st) => s + st.intuition, 0) / students.length
  );

  const weakestSkill =
    avgInt <= avgMind && avgInt <= avgEye
      ? 'Чутьё (поиск противоречий и ложных алиби)'
      : avgMind <= avgEye
      ? 'Ум (сопоставление двух и более источников)'
      : 'Глаз (точный поиск фактов в таблице/тексте)';

  const unlockedCount = ACHIEVEMENT_CATALOG.filter((b) =>
    saveData.badges.includes(b.id)
  ).length;

  return (
    <div className="flex-1 min-h-0 w-full native-scroll">
      <div className="max-w-6xl mx-auto px-4 py-6 md:px-6 pb-28">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#18272C]">
            Панель учителя · 8 «А» класс
          </h1>
          <p className="text-sm text-[#3E5257] mt-1">
            Анализ читательской грамотности и коллекция достижений ученика.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#E4D7BD] px-3.5 py-2 text-xs font-semibold text-[#2C454B]">
          <WifiOff className="w-4 h-4 text-teal-700" aria-hidden="true" />
          <span>Пакет дел 1 сохранён офлайн</span>
        </div>
      </div>

      {/* Section Switcher: Class Analysis vs Collection */}
      <div
        role="tablist"
        aria-label="Разделы панели учителя"
        className="inline-flex items-center gap-1 bg-[#EDE7DA] p-1 rounded-xl mb-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'analytics'}
          onClick={() => {
            playClick(saveData.soundMuted);
            setActiveTab('analytics');
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'bg-white text-[#18272C] shadow-sm'
              : 'text-[#3E5257] hover:text-[#18272C]'
          }`}
        >
          <Users className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Анализ класса</span>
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
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'collection'
              ? 'bg-white text-[#18272C] shadow-sm'
              : 'text-[#3E5257] hover:text-[#18272C]'
          }`}
        >
          <Trophy className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
          <span>
            Коллекция ({unlockedCount}/{ACHIEVEMENT_CATALOG.length})
          </span>
        </button>
      </div>

      {activeTab === 'collection' ? (
        <section aria-label="Коллекция достижений" data-testid="collection-section">
          <div className="rounded-2xl bg-[#FFF9EB] border border-amber-200 p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-[#0D1B22] flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-[#18272C]">
                  Коллекция достижений · {saveData.playerName}
                </h2>
                <p className="text-sm text-[#3E5257]">
                  Награды выдаются за точное чтение, доказательство версий и прохождение всех этапов дела без подсказок.
                </p>
              </div>
            </div>
            <div className="font-mono-tabular text-sm font-bold text-[#18272C] bg-white border border-amber-200 rounded-xl px-4 py-2">
              Открыто: {unlockedCount} / {ACHIEVEMENT_CATALOG.length} · Без подсказок:{' '}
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
                      : 'bg-[#F3EFE6]/70 border-[#DFD5C3] opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                          isUnlocked
                            ? tierAccent
                            : 'bg-[#E6DFD1] border-[#D3C9B6] text-[#7B8F95]'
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
                        {isUnlocked ? 'Получено' : 'Закрыто'}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-base text-[#18272C] mb-1">
                      {badge.title}
                    </h3>
                    <p className="text-xs text-[#3E5257] leading-relaxed mb-3">
                      {badge.description}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#EDE7DA] text-[11px] font-semibold text-[#4F6266]">
                    Условие: {badge.criteria}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      ) : (
        <>
          {/* Class Overview Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="rounded-2xl bg-white border border-[#E4D7BD] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4F6266] mb-1">
                <Users className="w-4 h-4 text-teal-700" aria-hidden="true" />
                <span>Учеников в классе</span>
              </div>
              <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">
                {students.length}
              </div>
              <p className="text-xs text-[#4F6266] mt-1">
                Раскрыто дел всего: {students.reduce((s, x) => s + x.solved, 0)}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E4D7BD] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4F6266] mb-1">
                <Eye className="w-4 h-4 text-sky-700" aria-hidden="true" />
                <span>Средний «Глаз» (Поиск)</span>
              </div>
              <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">{avgEye}%</div>
              <p className="text-xs text-[#4F6266] mt-1">Поиск времени, сумм и имён</p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E4D7BD] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4F6266] mb-1">
                <Brain className="w-4 h-4 text-teal-700" aria-hidden="true" />
                <span>Средний «Ум» (Связи)</span>
              </div>
              <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">{avgMind}%</div>
              <p className="text-xs text-[#4F6266] mt-1">Сопоставление 2–3 документов</p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E4D7BD] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4F6266] mb-1">
                <Sparkles className="w-4 h-4 text-amber-600" aria-hidden="true" />
                <span>Среднее «Чутьё» (Критика)</span>
              </div>
              <div className="font-mono-tabular font-bold text-2xl text-[#18272C]">{avgInt}%</div>
              <p className="text-xs text-[#4F6266] mt-1">Обнаружение лжи и противоречий</p>
            </div>
          </div>

          {/* Pedagogical Recommendations */}
          <div className="rounded-2xl bg-[#FFF9EB] border border-amber-200 p-5 mb-6">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-display font-bold text-base text-[#18272C]">
                  Педагогические рекомендации (вместо сухих оценок)
                </h2>
                <ul className="mt-2 space-y-1.5 text-sm text-[#243F47]">
                  <li>
                    • Главная зона роста класса сейчас: <strong>{weakestSkill}</strong>.
                  </li>
                  <li>
                    • Частая ошибка: ученики выбирают подозреваемого по мотиву, не проверяя дату чека и расписание автобуса.
                  </li>
                  <li>
                    • Рекомендация: обсудите в классе Дело 2 («Поддельное расписание») в формате парной сверки двух таблиц.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Individual Diagnostic Cards */}
          <h2 className="font-display font-bold text-lg text-[#18272C] mb-3">
            Индивидуальный анализ навыков
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {students.map((st) => {
              const focusAdvice =
                st.intuition < 60
                  ? 'Нужна практика на выявление ложных алиби'
                  : st.mind < 65
                  ? 'Рекомендуются задания на связь 2+ источников'
                  : 'Уверенно читает и доказывает версии';

              return (
                <div
                  key={st.name}
                  className={`rounded-2xl border p-4 bg-white ${
                    st.isCurrent ? 'border-teal-600 ring-2 ring-teal-500/15' : 'border-[#E4D7BD]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-display font-bold text-sm text-[#18272C]">{st.name}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Дел: {st.solved}/{SEASON_CASES.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                    <div className="rounded-lg bg-[#FBF6EC] p-2">
                      <div className="text-[#4F6266]">Глаз</div>
                      <div className="font-semibold text-[#18272C] mt-0.5">
                        {tierLabel(st.eye)} ({st.eye}%)
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#FBF6EC] p-2">
                      <div className="text-[#4F6266]">Ум</div>
                      <div className="font-semibold text-[#18272C] mt-0.5">
                        {tierLabel(st.mind)} ({st.mind}%)
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#FBF6EC] p-2">
                      <div className="text-[#4F6266]">Чутьё</div>
                      <div className="font-semibold text-[#18272C] mt-0.5">
                        {tierLabel(st.intuition)} ({st.intuition}%)
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#3E5257]">Вывод: {focusAdvice}</p>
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
