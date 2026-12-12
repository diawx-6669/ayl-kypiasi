import { say } from '../data/copy';
import React, { useState } from 'react';
import { Archive, BookmarkCheck, Highlighter } from 'lucide-react';
import type { PlayerSaveData } from '../types/game';
import { localizedCases } from '../data/localizedCases';
import { useLocale } from '../../shared/locale';
import { DocumentViewer } from './DocumentViewer';
import { playClick, playPageFlip } from '../utils/soundFx';

interface ArchiveViewProps {
  saveData: PlayerSaveData;
  onToggleFontScale: () => void;
  onToggleArchive: (caseId: string, docId: string) => void;
  onToggleLineHighlight: (
    caseId: string,
    lineId: string,
    color: 'yellow' | 'red' | 'blue' | null
  ) => void;
  onGlossary?: (caseId: string, entryId: string, kind: 'lookup' | 'unknown') => void;
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  saveData,
  onToggleFontScale,
  onToggleArchive,
  onToggleLineHighlight,
  onGlossary,
}) => {
  const allSeenDocs = localizedCases(useLocale()).flatMap((c) => {
    const prog = saveData.caseProgress[c.id];
    const opened = prog?.openedDocIds || [];
    const archived = prog?.archivedDocIds || [];
    return c.documents
      .filter((d) => opened.includes(d.id) || archived.includes(d.id))
      .map((d) => ({
        caseData: c,
        doc: d,
        isArchived: archived.includes(d.id),
        highlights: prog?.highlights || {},
      }));
  });

  const [selectedKey, setSelectedKey] = useState<string | null>(
    allSeenDocs[0] ? `${allSeenDocs[0].caseData.id}:${allSeenDocs[0].doc.id}` : null
  );

  const activeItem =
    allSeenDocs.find((item) => `${item.caseData.id}:${item.doc.id}` === selectedKey) ||
    allSeenDocs[0];

  return (
    <div className="flex-1 min-h-0 w-full native-scroll">
      <div className="max-w-6xl mx-auto px-4 py-6 md:px-6 pb-28">
        <div className="mb-6">
        <h1 className="font-display font-bold text-2xl text-[#18272C]">{say("Архив расследования")} </h1>
        <p className="text-sm text-[#3E5257] mt-1">{say("Здесь хранятся все изученные документы и твои цветные пометки для сравнения источников.")} </p>
      </div>

      {allSeenDocs.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#c0cfe2] p-10 text-center">
          <Archive className="w-10 h-10 text-[#7B8F95] mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-display font-bold text-lg text-[#18272C]">{say("Архив пока пуст")} </h2>
          <p className="text-sm text-[#3E5257] mt-1 max-w-md mx-auto">{say("Начни расследование и открой первые документы — они автоматически появятся здесь для быстрого сравнения.")} </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Document List with Native Inertial Scroll */}
          <div className="lg:col-span-4 max-h-[34dvh] lg:max-h-[calc(100dvh-13.5rem)] native-scroll space-y-2 pb-1">
            {allSeenDocs.map((item) => {
              const key = `${item.caseData.id}:${item.doc.id}`;
              const isSelected =
                activeItem && `${activeItem.caseData.id}:${activeItem.doc.id}` === key;
              const highlightCount = Object.keys(item.highlights).filter((lid) =>
                item.doc.lines.some((l) => l.id === lid) ||
                item.doc.tableRows?.some((r) => r.id === lid)
              ).length;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    playPageFlip(saveData.soundMuted);
                    setSelectedKey(key);
                  }}
                  className={`w-full text-left rounded-xl p-3.5 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#18272C] border-[#18272C] text-white'
                      : 'bg-white border-[#c0cfe2] text-[#18272C] hover:border-amber-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs opacity-80 mb-1">
                    <span>{say("Дело")} {item.caseData.number}</span>
                    <div className="flex items-center gap-2">
                      {highlightCount > 0 && (
                        <span className="inline-flex items-center gap-0.5">
                          <Highlighter className="w-3 h-3" aria-hidden="true" />
                          {highlightCount}
                        </span>
                      )}
                      {item.isArchived && (
                        <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                      )}
                    </div>
                  </div>
                  <div className="font-semibold text-sm">{item.doc.title}</div>
                </button>
              );
            })}
          </div>

          {/* Active Document Preview */}
          <div className="lg:col-span-8 lg:max-h-[calc(100dvh-13.5rem)] lg:native-scroll">
            {activeItem && (
              <DocumentViewer
                doc={activeItem.doc}
                highlights={activeItem.highlights}
                isArchived={activeItem.isArchived}
                fontScale={saveData.fontScale}
                soundMuted={saveData.soundMuted}
                onToggleFontScale={onToggleFontScale}
                onToggleArchive={(docId) =>
                  onToggleArchive(activeItem.caseData.id, docId)
                }
                onGlossary={(entryId, kind) => onGlossary?.(activeItem.caseData.id, entryId, kind)}
                onToggleLineHighlight={(lineId, color) => {
                  playClick(saveData.soundMuted);
                  onToggleLineHighlight(activeItem.caseData.id, lineId, color);
                }}
              />
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
