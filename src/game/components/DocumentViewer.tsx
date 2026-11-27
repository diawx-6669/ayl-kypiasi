import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  BookmarkCheck,
  Eraser,
  FileText,
  Highlighter,
  MessageSquare,
  Receipt,
  CalendarClock,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { CaseDocument, HighlightColor } from '../types/game';
import { playClick, playDocHover, playHighlight } from '../utils/soundFx';

interface DocumentViewerProps {
  doc: CaseDocument;
  highlights: Record<string, HighlightColor>;
  isArchived: boolean;
  fontScale: 'normal' | 'large';
  soundMuted: boolean;
  onToggleFontScale: () => void;
  onToggleArchive: (docId: string) => void;
  onToggleLineHighlight: (lineId: string, color: HighlightColor | null) => void;
}

const HIGHLIGHT_CLASSES: Record<HighlightColor, string> = {
  yellow: 'bg-amber-200/80 text-[#183138] rounded px-1 -mx-1',
  red: 'bg-rose-200/80 text-[#183138] rounded px-1 -mx-1 underline decoration-rose-500/60',
  blue: 'bg-sky-200/80 text-[#183138] rounded px-1 -mx-1',
};

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  doc,
  highlights,
  isArchived,
  fontScale,
  soundMuted,
  onToggleFontScale,
  onToggleArchive,
  onToggleLineHighlight,
}) => {
  const [activeMarker, setActiveMarker] = useState<HighlightColor | 'erase'>('yellow');

  const KindIcon =
    doc.kind === 'chat'
      ? MessageSquare
      : doc.kind === 'receipt'
      ? Receipt
      : doc.kind === 'schedule' || doc.kind === 'ledger'
      ? CalendarClock
      : FileText;

  const kindStyle =
    doc.kind === 'receipt'
      ? 'bg-[#FFFDF7] border-dashed border-2 border-[#CFC5B1] font-mono-tabular'
      : doc.kind === 'chat'
      ? 'bg-[#F2F6F5] border border-[#D4E0DD]'
      : doc.kind === 'notice'
      ? 'bg-[#FFF9EB] border border-[#E6D6B3]'
      : 'paper-surface border border-[#DDD4C2]';

  const handleLineClick = (lineId: string) => {
    playHighlight(soundMuted);
    if (activeMarker === 'erase') {
      onToggleLineHighlight(lineId, null);
    } else {
      const current = highlights[lineId];
      onToggleLineHighlight(lineId, current === activeMarker ? null : activeMarker);
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.article
        key={doc.id}
        onMouseEnter={() => playDocHover(soundMuted)}
        initial={{ opacity: 0, y: 14, rotate: -0.6, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, rotate: 0.5, scale: 0.985 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className={`relative rounded-2xl p-5 md:p-6 shadow-md shadow-[#183138]/5 ${kindStyle}`}
      >
        {/* Document Header + Controls */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 mb-4 border-b border-[#E3DAC7]">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#183138]/8 text-[#183138] flex items-center justify-center shrink-0">
              <KindIcon className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base md:text-lg text-[#183138] leading-snug">
                {doc.title}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#597178] mt-0.5">
                <span>{doc.sourceLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{doc.dateLabel}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => {
                playClick(soundMuted);
                onToggleFontScale();
              }}
              aria-label="Изменить размер текста документа"
              title="Увеличить или уменьшить шрифт"
              className="min-h-[40px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#DED5C3] text-xs font-semibold text-[#37535B] hover:text-[#183138] cursor-pointer whitespace-nowrap"
            >
              {fontScale === 'large' ? (
                <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{fontScale === 'large' ? 'A' : 'A+'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => {
                playClick(soundMuted);
                onToggleArchive(doc.id);
              }}
              aria-label={isArchived ? 'Убрать из архива' : 'Сохранить в архив'}
              className={`min-h-[40px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                isArchived
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white border-[#DED5C3] text-[#37535B] hover:text-[#183138]'
              }`}
            >
              {isArchived ? (
                <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isArchived ? 'В архиве' : 'В архив'}</span>
            </motion.button>
          </div>
        </div>

        {/* Manual Highlighter Toolbar */}
        <div className="flex flex-wrap items-center gap-1.5 mb-4 text-xs">
          <span className="inline-flex items-center gap-1 text-[#597178] mr-1 font-medium">
            <Highlighter className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Маркер:</span>
          </span>
          {(
            [
              { id: 'yellow', label: 'Важно', dot: 'bg-amber-400' },
              { id: 'red', label: 'Подозрительно', dot: 'bg-rose-500' },
              { id: 'blue', label: 'Время/место', dot: 'bg-sky-500' },
            ] as const
          ).map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => {
                playClick(soundMuted);
                setActiveMarker(tool.id);
              }}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeMarker === tool.id
                  ? 'bg-[#183138] text-white border-[#183138]'
                  : 'bg-white/80 text-[#37535B] border-[#DED5C3] hover:bg-white'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${tool.dot}`} aria-hidden="true" />
              <span>{tool.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              playClick(soundMuted);
              setActiveMarker('erase');
            }}
            className={`min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeMarker === 'erase'
                ? 'bg-[#183138] text-white border-[#183138]'
                : 'bg-white/80 text-[#37535B] border-[#DED5C3] hover:bg-white'
            }`}
          >
            <Eraser className="w-3 h-3" aria-hidden="true" />
            <span>Стереть</span>
          </button>
        </div>

        {/* Optional Structured Table (Schedule / Ledger) */}
        {doc.tableHeaders && doc.tableRows && (
          <div className="w-full overflow-hidden mb-4 rounded-xl border border-[#DFD5C3] bg-white">
            <table className="w-full table-auto text-left border-collapse">
              <thead>
                <tr className="bg-[#EFECE4] text-[11px] sm:text-xs font-semibold text-[#37535B]">
                  {doc.tableHeaders.map((header) => (
                    <th key={header} className="px-2 py-2 sm:px-3 border-b border-[#DFD5C3] break-words">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {doc.tableRows.map((row) => {
                  const rowHl = highlights[row.id];
                  return (
                    <tr
                      key={row.id}
                      onClick={() => handleLineClick(row.id)}
                      className={`cursor-pointer transition-colors ${
                        rowHl ? HIGHLIGHT_CLASSES[rowHl] : 'hover:bg-[#FAF7F0]'
                      } ${fontScale === 'large' ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'}`}
                    >
                      {row.cells.map((cell, idx) => (
                        <td
                          key={`${row.id}-${idx}`}
                          className={`px-2 py-2 sm:px-3 sm:py-2.5 break-words align-top ${
                            idx === 0 ? 'font-mono-tabular font-semibold whitespace-nowrap' : ''
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Document Lines (Chat or Prose) */}
        <div className="space-y-2.5">
          {doc.lines.map((line) => {
            const hl = highlights[line.id];
            const sizeClass = fontScale === 'large' ? 'text-[17px] leading-relaxed' : 'text-[15px] leading-relaxed';

            if (doc.kind === 'chat' && line.speaker) {
              return (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => handleLineClick(line.id)}
                  className={`w-full text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                    hl
                      ? 'border-amber-400 bg-amber-50'
                      : 'border-[#DCE5E2] bg-white hover:border-teal-400'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[#597178] mb-1">
                    <span className="font-bold text-[#183138]">{line.speaker}</span>
                    {line.time && <span className="font-mono-tabular">{line.time}</span>}
                  </div>
                  <p className={`${sizeClass} ${hl ? HIGHLIGHT_CLASSES[hl] : 'text-[#1E3A42]'}`}>
                    {line.text}
                  </p>
                </button>
              );
            }

            return (
              <button
                key={line.id}
                type="button"
                onClick={() => handleLineClick(line.id)}
                className={`block w-full text-left px-2 py-1.5 rounded-lg transition-colors cursor-pointer hover:bg-[#183138]/5 ${sizeClass}`}
              >
                <span className={hl ? HIGHLIGHT_CLASSES[hl] : 'text-[#1E3A42]'}>
                  {line.text}
                </span>
              </button>
            );
          })}
        </div>

        {/* Stamp Badge if present */}
        {doc.stampText && (
          <div className="mt-4 flex justify-end">
            <span className="inline-block px-3 py-1 border-2 border-teal-700/40 text-teal-800/70 font-mono-tabular text-xs font-bold tracking-wider rounded rotate-[-4deg] select-none">
              {doc.stampText}
            </span>
          </div>
        )}

        <p className="mt-3 text-[11px] text-[#6B7E84]">
          Совет: нажми на любую строчку или строку таблицы, чтобы выделить её выбранным маркером.
        </p>
      </motion.article>
    </AnimatePresence>
  );
};
