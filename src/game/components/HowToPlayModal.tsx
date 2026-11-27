import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpenCheck, FileCheck2, Highlighter, Search, X } from 'lucide-react';
import { playClick } from '../utils/soundFx';

interface HowToPlayModalProps {
  isOpen: boolean;
  soundMuted: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  isOpen,
  soundMuted,
  onClose,
}) => {
  const steps = [
    {
      num: '1',
      title: 'Читай документы и отмечай факты',
      desc: 'Переключай записки, таблицы и чеки. Нажимай на важные строчки, чтобы выделить их цветным маркером.',
      Icon: Highlighter,
    },
    {
      num: '2',
      title: 'Сверяй время, суммы и показания',
      desc: 'Ответь на вопрос «Глаз» (поиск факта) и «Ум» (сопоставление нескольких источников), чтобы открыть новые улики.',
      Icon: Search,
    },
    {
      num: '3',
      title: 'Докажи виновного документами',
      desc: 'Одного имени недостаточно: выбери подозреваемого, минимум 2 документа-доказательства и точное объяснение.',
      Icon: FileCheck2,
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0D1B22]/55 p-0 sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="how-to-play-title"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="paper-surface w-full sm:max-w-lg max-h-[88dvh] native-scroll rounded-t-3xl sm:rounded-2xl border border-[#D9C7A3] p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#18272C] text-amber-300 flex items-center justify-center shrink-0">
                  <BookOpenCheck className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="how-to-play-title"
                    className="font-display font-bold text-lg text-[#18272C]"
                  >
                    Как играть в «Ауыл құпиясы»
                  </h2>
                  <p className="text-xs text-[#4F6266]">
                    Короткая памятка следователя
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick(soundMuted);
                  onClose();
                }}
                aria-label="Закрыть инструкцию"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-[#D9C7A3] bg-white text-[#3E5257] hover:text-[#18272C] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 mb-5">
              {steps.map(({ num, title, desc, Icon }) => (
                <div
                  key={num}
                  className="flex items-start gap-3 rounded-xl bg-white border border-[#E4D7BD] p-3.5"
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 font-display font-bold text-sm flex items-center justify-center shrink-0">
                    {num}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 font-display font-bold text-sm text-[#18272C]">
                      <Icon className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                      <span>{title}</span>
                    </div>
                    <p className="text-xs text-[#3E5257] leading-relaxed mt-0.5">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-[#4F6266] mb-4">
              Совет: если пройдёшь все этапы дела без подсказок Марал апай, получишь золотую награду в раздел «Коллекция».
            </p>

            <button
              type="button"
              onClick={() => {
                playClick(soundMuted);
                onClose();
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#18272C] hover:bg-[#1D3A43] text-white font-bold text-sm cursor-pointer"
            >
              Понятно, вернуться к делу
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
