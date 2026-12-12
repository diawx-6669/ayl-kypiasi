import { say } from '../data/copy';
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, X } from 'lucide-react';
import { playClick, playError, playPuzzleSolved, playStamp } from '../utils/soundFx';

/**
 * Feature 18 — «Тайна Б-04»: hidden mini-case for the most attentive readers.
 * Unlocked by tapping «Б-04» in documents 3 times or via /game?b04=1.
 * Puzzle: 12 листов − 10 на месте = 2 пропало; в журнале записан только лист 7 (схема) →
 * второй пропавший лист — квитанция подрядчика (листы 10–12), взята без записи.
 */

export const B04_ANSWER_ID = 'b04_c';

export const GoldSeal: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="b04gold" cx="38%" cy="32%" r="70%">
        <stop offset="0" stopColor="#dce7f4" />
        <stop offset="0.55" stopColor="#95a9c1" />
        <stop offset="1" stopColor="#243852" />
      </radialGradient>
    </defs>
    <path
      d="M32 2l5 5 7-2 3 6 7 1 0 7 6 4-3 6 3 6-6 4 0 7-7 1-3 6-7-2-5 5-5-5-7 2-3-6-7-1 0-7-6-4 3-6-3-6 6-4 0-7 7-1 3-6 7 2z"
      fill="url(#b04gold)"
      stroke="#243852"
      strokeWidth="1.5"
    />
    <circle cx="32" cy="32" r="17" fill="none" stroke="#243852" strokeWidth="1.2" strokeDasharray="2 2" />
    <text x="32" y="37" textAnchor="middle" fontSize="13" fontWeight="800" fill="#243852" fontFamily="JetBrains Mono Variable, monospace">
      Б-04
    </text>
  </svg>
);

const Paper: React.FC<{ title: string; meta: string; children: React.ReactNode }> = ({ title, meta, children }) => (
  <article className="paper-surface rounded-xl border border-[#c0cfe2] p-4 shadow-sm">
    <h3 className="font-display font-bold text-[15px] text-[#18272C] leading-snug">{title}</h3>
    <p className="text-[11px] text-[#4F6266] mb-2.5">{meta}</p>
    <div className="text-[14px] leading-relaxed text-[#1E3A42] space-y-1.5">{children}</div>
  </article>
);

interface SecretB04Props {
  open: boolean;
  solved: boolean;
  soundMuted: boolean;
  onClose: () => void;
  onSolve: (answerId: string) => void;
}

export const SecretB04: React.FC<SecretB04Props> = ({ open, solved, soundMuted, onClose, onSolve }) => {
const OPTIONS = [
  { id: 'b04_a', label: say("Ничего не пропало без записи — всё есть в журнале выдачи.") },
  { id: 'b04_b', label: say("Один лист — Тимур взял лист 7 и не вернул его.") },
  {
    id: 'b04_c',
    label:
      say("Один лист без записи — квитанция подрядчика: не хватает двух листов, а в журнале записан только лист 7 (схема)."),
  },
  { id: 'b04_d', label: say("Два листа — их унёс завхоз Ерлан 11 октября.") },
];

const HINTS: Record<string, string> = {
  b04_a: say("Сравни число листов в описи и в записке библиотекаря. Сходится ли?"),
  b04_b: say("Лист 7 записан в журнале. Но сколько листов не хватает по записке?"),
  b04_d: say("Посмотри графу «Вернул»: что завхоз вернул 13 октября?"),
};

  const [pick, setPick] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const check = () => {
    if (!pick) return;
    if (pick === B04_ANSWER_ID) {
      playPuzzleSolved(soundMuted);
      playStamp(soundMuted);
      setFeedback(null);
      onSolve(pick);
    } else {
      playError(soundMuted);
      setFeedback(HINTS[pick] || say("Перечитай три документа ещё раз."));
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] bg-[#081217]/80 backdrop-blur-sm flex items-end sm:items-center justify-center sm:pt-14 sm:pb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={say("Секретное дело «Тайна Б-04»")}
            data-testid="secret-b04"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full sm:max-w-3xl max-h-[88dvh] sm:max-h-[calc(100dvh-88px)] native-scroll rounded-t-3xl sm:rounded-3xl bg-[#dce7f4] border border-amber-400/40 shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center gap-3 px-4 sm:px-6 py-3 bg-[#0D1B22] text-[#e9f0f9] rounded-t-3xl">
              <motion.span
                initial={{ rotate: -40, scale: 0.4 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 12, delay: 0.15 }}
              >
                <GoldSeal className="w-11 h-11" />
              </motion.span>
              <div className="min-w-0">
                <div className="font-mono text-[10px] font-semibold tracking-[0.18em] uppercase text-amber-400">{say("Секретное дело · для самых внимательных")} </div>
                <div className="font-display text-lg sm:text-xl font-semibold leading-tight">{say("Тайна «Б-04»: опись папки")}</div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={say("Закрыть секретное дело")}
                className="ml-auto p-2 rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              <p className="text-sm text-[#243F47]">{say("Ты заметил то, мимо чего проходят все: код «Б-04» на школьных бумагах. В библиотеке нашлась старая папка с этим кодом. Прочитай три документа и ответь на один вопрос.")} </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Paper title={say("Опись архивной папки «Б-04»")} meta={say("Школьная библиотека · 1998 год")}>
                  <p>{say("Папка «Б-04» — смета водопровода к школе. Всего листов:")} <b>12</b>.</p>
                  <p>{say("Листы 1–4: смета. Листы 5–9: схема веток водопровода. Листы 10–12: квитанции подрядчика.")}</p>
                  <p>{say("Выдача только с записью в журнале.")}</p>
                </Paper>
                <Paper title={say("Журнал выдачи библиотеки")} meta={say("Октябрь · записи библиотекаря")}>
                  <div className="overflow-hidden rounded-lg border border-[#c0cfe2] bg-white">
                    <table className="w-full text-[12px]">
                      <thead className="bg-[#e9f0f9] text-[#2C454B]">
                        <tr>
                          <th className="px-1.5 py-1 text-left">{say("Дата")}</th>
                          <th className="px-1.5 py-1 text-left">{say("Кто · что")}</th>
                          <th className="px-1.5 py-1 text-left">{say("Вернул")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e9f0f9]">
                        <tr>
                          <td className="px-1.5 py-1 font-mono-tabular">11.10</td>
                          <td className="px-1.5 py-1">{say("Завхоз Ерлан · папка, листы 1–12")}</td>
                          <td className="px-1.5 py-1">{say("13.10, все 12")}</td>
                        </tr>
                        <tr>
                          <td className="px-1.5 py-1 font-mono-tabular">15.10</td>
                          <td className="px-1.5 py-1">{say("Тимур, 8 «А» · лист 7")}</td>
                          <td className="px-1.5 py-1">{say("не вернул")}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </Paper>
                <Paper title={say("Записка библиотекаря")} meta={say("20 октября · проверка фонда")}>
                  <p>{say("Пересчитала папку «Б-04»: на месте")} <b>10</b> {say("листов. Не хватает одного листа схемы и одной квитанции.")} </p>
                  <p className="text-[12px] text-[#4F6266]">{say("Других записей о выдаче папки нет.")}</p>
                </Paper>
              </div>

              {!solved ? (
                <div className="rounded-2xl bg-white border border-[#c0cfe2] p-4">
                  <h3 className="font-display font-bold text-base text-[#18272C] mb-3">{say("Сколько листов пропало из папки без записи в журнале — и какой это лист?")} </h3>
                  <div className="space-y-2">
                    {OPTIONS.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => {
                          playClick(soundMuted);
                          setPick(o.id);
                          setFeedback(null);
                        }}
                        className={`w-full text-left rounded-xl p-3 border text-sm font-medium transition-colors cursor-pointer ${
                          pick === o.id
                            ? 'bg-[#18272C] border-[#18272C] text-white'
                            : 'bg-[#e9f0f9] border-[#c0cfe2] text-[#18272C] hover:border-amber-500'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                  {feedback && (
                    <p role="alert" className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950">{say("Подсказка:")} {feedback}
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={!pick}
                    onClick={check}
                    data-testid="b04-check"
                    className="btn-ochre mt-3 w-full min-h-[48px] rounded-xl text-[#243852] font-bold text-sm disabled:opacity-45 cursor-pointer"
                  >{say("Проверить по документам")} </button>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative rounded-2xl bg-[#0D1B22] text-[#e9f0f9] p-5 overflow-hidden"
                  data-testid="b04-solved"
                >
                  <motion.div
                    initial={{ scale: 2.4, rotate: -20, opacity: 0 }}
                    animate={{ scale: 1, rotate: -8, opacity: 1 }}
                    transition={{ duration: 0.4, ease: 'easeIn' }}
                    className="absolute right-4 top-4"
                  >
                    <GoldSeal className="w-16 h-16 sm:w-20 sm:h-20" />
                  </motion.div>
                  <div className="font-mono text-[10px] font-semibold tracking-[0.18em] uppercase text-amber-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> {say("Тайна найдена")} </div>
                  <p className="font-display text-xl font-semibold mt-1 pr-20">{say("Пропала квитанция — и никто её не записал.")}</p>
                  <p className="text-sm text-white/75 mt-2 pr-16">{say("12 − 10 = 2 листа. Лист 7 (схему) взял Тимур — это есть в журнале. Квитанцию подрядчика 1998 года унесли без записи. Кому понадобилась старая квитанция? Ответ — в финальном деле сезона.")} </p>
                  <p className="text-xs text-amber-300 mt-3">{say("Золотая печать «Б-04» теперь стоит на твоей карте.")}</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
