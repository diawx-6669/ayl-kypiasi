import { say } from '../data/copy';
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
import { playClick, playHighlight } from '../utils/soundFx';
import { GlossaryPopover, GlossaryText } from './GlossaryText';
import type { GlossaryEntry } from '../data/glossary';

interface DocumentViewerProps {
  doc: CaseDocument;
  highlights: Record<string, HighlightColor>;
  isArchived: boolean;
  fontScale: 'normal' | 'large';
  soundMuted: boolean;
  onToggleFontScale: () => void;
  onToggleArchive: (docId: string) => void;
  onToggleLineHighlight: (lineId: string, color: HighlightColor | null) => void;
  /** feature 17: dictionary lookups ('lookup' = opened, 'unknown' = «не знал слово») */
  onGlossary?: (entryId: string, kind: 'lookup' | 'unknown') => void;
  /** feature 18: tap on «Б-04» */
  onSecretTap?: () => void;
}

const HIGHLIGHT_CLASSES: Record<HighlightColor, string> = {
  yellow: 'hl-ink hl-yellow text-[#18272C] rounded px-1 -mx-1',
  red: 'hl-ink hl-red text-[#18272C] rounded px-1 -mx-1 underline decoration-rose-500/60',
  blue: 'hl-ink hl-blue text-[#18272C] rounded px-1 -mx-1',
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
  onGlossary,
  onSecretTap,
}) => {
  const [activeMarker, setActiveMarker] = useState<HighlightColor | 'erase'>('yellow');
  const [term, setTerm] = useState<{ entry: GlossaryEntry; el: HTMLElement } | null>(null);
  const [unknownIds, setUnknownIds] = useState<string[]>([]);
  const openTerm = (entry: GlossaryEntry, el: HTMLElement) => {
    playClick(soundMuted);
    setTerm({ entry, el });
    onGlossary?.(entry.id, 'lookup');
  };
  const renderText = (text: string) => (
    <GlossaryText text={text} onTerm={openTerm} onSecret={onSecretTap} />
  );
  const lineKey = (lineId: string) => (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleLineClick(lineId);
    }
  };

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
      ? 'bg-[#f5f9ff] border-dashed border-2 border-[#c0cfe2] font-mono-tabular'
      : doc.kind === 'chat'
      ? 'bg-[#F2F6F5] border border-[#D4E0DD]'
      : doc.kind === 'notice'
      ? 'bg-[#f5f9ff] border border-[#c0cfe2]'
      : 'paper-surface border border-[#c0cfe2]';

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
        initial={{ opacity: 0, rotateX: -24, y: 26, rotate: -1.2, scale: 0.97 }}
        animate={{ opacity: 1, rotateX: 0, y: 0, rotate: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, rotate: 0.8, scale: 0.98 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformPerspective: 1100, transformOrigin: '50% 0%' }}
        className={`aq-evidence relative rounded-2xl p-5 md:p-6 shadow-md shadow-[#18272C]/5 ${kindStyle}`}
      >
        {/* Document Header + Controls */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 mb-4 border-b border-[#c0cfe2]">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#18272C]/8 text-[#18272C] flex items-center justify-center shrink-0">
              <KindIcon className="doc-symbol w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base md:text-lg text-[#18272C] leading-snug">
                {doc.title}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#4F6266] mt-0.5">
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
              aria-label={say("Изменить размер текста документа")}
              title={say("Увеличить или уменьшить шрифт")}
              className="min-h-[40px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#c0cfe2] text-xs font-semibold text-[#2C454B] hover:text-[#18272C] cursor-pointer whitespace-nowrap"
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
              aria-label={isArchived ? say("Убрать из архива") : say("Сохранить в архив")}
              className={`min-h-[40px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                isArchived
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white border-[#c0cfe2] text-[#2C454B] hover:text-[#18272C]'
              }`}
            >
              {isArchived ? (
                <BookmarkCheck className="archive-mark w-4 h-4" aria-hidden="true" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isArchived ? say("В архиве") : say("В архив")}</span>
            </motion.button>
          </div>
        </div>

        {/* Manual Highlighter Toolbar */}
        <div className="flex flex-wrap items-center gap-1.5 mb-4 text-xs">
          <span className="inline-flex items-center gap-1 text-[#4F6266] mr-1 font-medium">
            <Highlighter className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{say("Маркер:")}</span>
          </span>
          {(
            [
              { id: 'yellow', label: say("Важно"), dot: 'bg-violet-400' },
              { id: 'red', label: say("Подозрительно"), dot: 'bg-rose-500' },
              { id: 'blue', label: say("Время/место"), dot: 'bg-sky-500' },
            ] as const
          ).map((tool) => (
            <button
              key={tool.id}
              aria-pressed={activeMarker === tool.id}
              type="button"
              onClick={() => {
                playClick(soundMuted);
                setActiveMarker(tool.id);
              }}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeMarker === tool.id
                  ? 'bg-[#18272C] text-white border-[#18272C]'
                  : 'bg-white/80 text-[#2C454B] border-[#c0cfe2] hover:bg-white'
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
                ? 'bg-[#18272C] text-white border-[#18272C]'
                : 'bg-white/80 text-[#2C454B] border-[#c0cfe2] hover:bg-white'
            }`}
          >
            <Eraser className="w-3 h-3" aria-hidden="true" />
            <span>{say("Стереть")}</span>
          </button>
        </div>

        {/* Optional Structured Table (Schedule / Ledger) */}
        {doc.tableHeaders && doc.tableRows && (
          <div className="w-full overflow-x-auto mb-4 rounded-xl border border-[#c0cfe2] bg-white">
            <table className="w-full table-auto text-left border-collapse">
              <thead>
                <tr className="bg-[#e9f0f9] text-[11px] sm:text-xs font-semibold text-[#2C454B]">
                  {doc.tableHeaders.map((header) => (
                    <th key={header} className="px-2 py-2 sm:px-3 border-b border-[#c0cfe2] break-words">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9f0f9]">
                {doc.tableRows.map((row) => {
                  const rowHl = highlights[row.id];
                  return (
                    <tr
                      key={row.id}
                      tabIndex={0}
                      onKeyDown={lineKey(row.id)}
                      onClick={() => handleLineClick(row.id)}
                      className={`cursor-pointer transition-colors ${
                        rowHl ? HIGHLIGHT_CLASSES[rowHl] : 'hover:bg-[#f5f9ff]'
                      } ${fontScale === 'large' ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'}`}
                    >
                      {row.cells.map((cell, idx) => (
                        <td
                          key={`${row.id}-${idx}`}
                          className={`px-2 py-2 sm:px-3 sm:py-2.5 break-words align-top ${
                            idx === 0 ? 'font-mono-tabular font-semibold whitespace-nowrap' : ''
                          }`}
                        >
                          {idx === 0 ? cell : renderText(cell)}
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
                <div
                  key={line.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleLineClick(line.id)}
                  onKeyDown={lineKey(line.id)}
                  className={`w-full text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                    hl
                      ? 'border-amber-400 bg-amber-50'
                      : 'border-[#DCE5E2] bg-white hover:border-teal-400'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[#4F6266] mb-1">
                    <span className="font-bold text-[#18272C]">{line.speaker}</span>
                    {line.time && <span className="font-mono-tabular">{line.time}</span>}
                  </div>
                  <p className={`${sizeClass} ${hl ? HIGHLIGHT_CLASSES[hl] : 'text-[#1E3A42]'}`}>
                    {renderText(line.text)}
                  </p>
                </div>
              );
            }

            return (
              <div
                key={line.id}
                role="button"
                tabIndex={0}
                onClick={() => handleLineClick(line.id)}
                onKeyDown={lineKey(line.id)}
                className={`block w-full text-left px-2 py-1.5 rounded-lg transition-colors cursor-pointer hover:bg-[#18272C]/5 ${sizeClass}`}
              >
                <span className={hl ? HIGHLIGHT_CLASSES[hl] : 'text-[#1E3A42]'}>
                  {renderText(line.text)}
                </span>
              </div>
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

        <p className="mt-3 text-[11px] text-[#6B7E84]">{say("Совет: нажми на строчку, чтобы выделить её маркером. Подчёркнутое")}{' '}
          <span className="underline decoration-dotted decoration-[#1f6f69]/70 underline-offset-[3px]">{say("слово")}</span> {say("— открой словарик ru → kk.")} </p>
        <GlossaryPopover
          entry={term?.entry || null}
          anchor={term?.el || null}
          markedUnknown={Boolean(term && unknownIds.includes(term.entry.id))}
          onUnknown={() => {
            if (!term) return;
            setUnknownIds((ids) => [...ids, term.entry.id]);
            onGlossary?.(term.entry.id, 'unknown');
          }}
          onClose={() => setTerm(null)}
        />
      </motion.article>
    </AnimatePresence>
  );
};
