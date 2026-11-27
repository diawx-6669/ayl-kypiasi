import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { Language } from '../types/game';
import { UI_TEXT } from '../data/i18n';
import { playClick } from '../utils/soundFx';

interface ResetModalProps {
  isOpen: boolean;
  language: Language;
  soundMuted: boolean;
  onCancel: () => void;
  onConfirmReset: () => void;
}

export const ResetModal: React.FC<ResetModalProps> = ({
  isOpen,
  language,
  soundMuted,
  onCancel,
  onConfirmReset,
}) => {
  if (!isOpen) return null;
  const t = UI_TEXT[language];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#13252C]/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md max-h-[88dvh] native-scroll rounded-2xl bg-[#FFFDF8] border border-[#E2DACB] p-6 shadow-2xl text-[#183138]"
      >
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="reset-modal-title" className="font-display font-bold text-lg">
              {t.resetModalTitle}
            </h2>
            <p className="text-sm text-[#4B646B] mt-1 leading-relaxed">{t.resetModalBody}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-6">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              playClick(soundMuted);
              onCancel();
            }}
            className="px-4 py-2 rounded-xl border border-[#DFD5C3] bg-white hover:bg-[#F3EFE6] text-sm font-semibold text-[#183138] cursor-pointer whitespace-nowrap"
          >
            {t.cancel}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            data-testid="confirm-reset-button"
            onClick={() => {
              playClick(soundMuted);
              onConfirmReset();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t.resetConfirm}</span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};
