import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  FileCheck2,
  FileSearch,
  HelpCircle,
  MapPin,
  Scale,
  UserCheck,
  Snowflake,
} from 'lucide-react';
import type {
  AgentMood,
  CaseData,
  CaseProgressState,
  HighlightColor,
  InvestigationStage,
  PlayerSaveData,
  SkillType,
} from '../types/game';
import { EvidenceLens, Fingerprint, StageMark } from './CaseMarks';
import { SolvedStamp } from './SolvedStamp';
import { getStageIllustration } from '../utils/imageGenerator';
import {
  verifyAccusation,
  verifyComparisonChallenge,
  verifyFactChallenge,
} from '../engine/verification';
import { DocumentViewer } from './DocumentViewer';
import {
  playClick,
  playDocHover,
  playError,
  playPageFlip,
  playPuzzleSolved,
  playStamp,
} from '../utils/soundFx';

interface InvestigationViewProps {
  caseData: CaseData;
  progress: CaseProgressState;
  saveData: PlayerSaveData;
  hasNextCase: boolean;
  onUpdateProgress: (updater: (prev: CaseProgressState) => CaseProgressState) => void;
  onClueSolved: (skill: SkillType, xp: number) => void;
  onMistake: (skill: SkillType) => void;
  onUseHint: (skill: SkillType) => void;
  onCaseCompleted: (caseData: CaseData, classTheory: string) => void;
  onToggleFontScale: () => void;
  onGoToMap: () => void;
  onNextCase: () => void;
  onOpenHelp?: () => void;
  onAgentFeedback: (message: string, mood: AgentMood) => void;
  onGlossary?: (entryId: string, kind: 'lookup' | 'unknown') => void;
  onSecretTap?: () => void;
  coldInfo?: { since: string; mistakes: number } | null;
  coldHint?: string;
  onShelveCase?: () => void;
}

const STAGES: { id: InvestigationStage; num: string; shortLabel: string; label: string }[] = [
  { id: 'intro', num: '1', shortLabel: 'Дело', label: '1. Дело и документы' },
  { id: 'facts', num: '2', shortLabel: 'Факты', label: '2. Факты' },
  { id: 'comparison', num: '3', shortLabel: 'Сверка', label: '3. Сравнение и версии' },
  { id: 'accusation', num: '4', shortLabel: 'Докажи', label: '4. Докажи' },
  { id: 'resolution', num: '5', shortLabel: 'Финал', label: '5. Развязка' },
];

function normalizeStage(stage: InvestigationStage): InvestigationStage {
  if (stage === 'inspection') return 'intro';
  if (stage === 'suspects' || stage === 'theory') return 'comparison';
  return stage;
}

export const InvestigationView: React.FC<InvestigationViewProps> = ({
  caseData,
  progress,
  saveData,
  hasNextCase,
  onUpdateProgress,
  onClueSolved,
  onMistake,
  onUseHint,
  onCaseCompleted,
  onToggleFontScale,
  onGoToMap,
  onNextCase,
  onOpenHelp,
  onAgentFeedback,
  onGlossary,
  onSecretTap,
  coldInfo,
  coldHint,
  onShelveCase,
}) => {
  const stage = normalizeStage(progress.stage);

  const availableDocs = useMemo(() => {
    const stageRank: Record<InvestigationStage, number> = {
      intro: 1,
      inspection: 1,
      facts: 1,
      comparison: 3,
      suspects: 3,
      theory: 3,
      accusation: 3,
      resolution: 3,
    };
    const currentRank = stageRank[stage];
    return caseData.documents.filter((d) => {
      const docRank =
        d.unlockStage === 'inspection' ? 1 : d.unlockStage === 'comparison' ? 2 : 3;
      return docRank <= currentRank;
    });
  }, [caseData.documents, stage]);

  const [activeDocId, setActiveDocId] = useState<string>(
    availableDocs[0]?.id || caseData.documents[0].id
  );
  const [selectedFactOpt, setSelectedFactOpt] = useState<string | null>(null);
  const [factSourceDoc, setFactSourceDoc] = useState<string | null>(null);
  // options shuffled once per mount, so the right answer is not always in the same place
  const factOptions = useMemo(
    () => [...caseData.factChallenge.options].sort(() => Math.random() - 0.5),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [caseData.id]
  );
  const [selectedCompOpt, setSelectedCompOpt] = useState<string | null>(null);
  const [stageFeedback, setStageFeedback] = useState<{
    type: 'success' | 'hint' | 'warning';
    text: string;
  } | null>(null);
  const [theoryInput, setTheoryInput] = useState<string>(
    progress.classTheoryNote || caseData.resolution.classTheorySuggestions[0] || ''
  );
  const [pageTurnDir, setPageTurnDir] = useState<number>(1);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const activeDoc =
    availableDocs.find((d) => d.id === activeDocId) ||
    availableDocs[0];

  const sceneArt = getStageIllustration(caseData.id, stage, caseData.title);

  const goToStage = (nextStage: InvestigationStage) => {
    const curIdx = STAGES.findIndex((s) => s.id === stage);
    const nextIdx = STAGES.findIndex((s) => s.id === nextStage);
    setPageTurnDir(nextIdx >= curIdx ? 1 : -1);
    playPageFlip(saveData.soundMuted);
    setStageFeedback(null);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    onUpdateProgress((prev) => ({
      ...prev,
      stage: nextStage,
      openedDocIds:
        availableDocs[0] && prev.openedDocIds.length === 0
          ? [availableDocs[0].id]
          : prev.openedDocIds,
    }));
    onAgentFeedback(caseData.maralNarrationByStage[nextStage], 'guiding');
  };

  const readerRef = useRef<HTMLDivElement>(null);
  const taskRef = useRef<HTMLDivElement>(null);
  const showReader = stage === 'intro' || stage === 'facts' || stage === 'comparison';
  const unread = availableDocs.find(doc => !progress.openedDocIds.includes(doc.id));
  const docIndex = availableDocs.findIndex(doc => doc.id === activeDoc?.id);

  const jumpTo = (target: HTMLDivElement | null) => {
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  };

  const selectDocument = (docId: string) => {
    playPageFlip(saveData.soundMuted);
    setActiveDocId(docId);
    requestAnimationFrame(() => jumpTo(readerRef.current));
    onUpdateProgress((prev) => ({
      ...prev,
      openedDocIds: Array.from(new Set([...prev.openedDocIds, docId])),
    }));
  };

  const toggleArchiveDoc = (docId: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.archivedDocIds.includes(docId);
      return {
        ...prev,
        archivedDocIds: exists
          ? prev.archivedDocIds.filter((id) => id !== docId)
          : [...prev.archivedDocIds, docId],
      };
    });
  };

  const toggleHighlight = (lineId: string, color: HighlightColor | null) => {
    onUpdateProgress((prev) => {
      const next = { ...prev.highlights };
      if (color === null) {
        delete next[lineId];
      } else {
        next[lineId] = color;
      }
      return { ...prev, highlights: next };
    });
  };

  const handleCheckFact = () => {
    if (!selectedFactOpt || !factSourceDoc) return;
    const result = verifyFactChallenge(
      caseData.factChallenge,
      selectedFactOpt,
      progress.mistakesCount,
      factSourceDoc
    );
    if (result.passed) {
      playPuzzleSolved(saveData.soundMuted);
      setStageFeedback({
        type: 'success',
        text: `${result.feedback} ${result.explanation || ''}`,
      });
      onUpdateProgress((prev) => ({ ...prev, factSolved: true }));
      onClueSolved('eye', result.xpEarned);
      onAgentFeedback(
        'Точно в цель! Навык «Глаз» вырос. Переходим к сравнению документов и версий.',
        'celebrating'
      );
    } else {
      playError(saveData.soundMuted);
      setStageFeedback({
        type: 'hint',
        text: `Подсказка (уровень ${result.hintLevel}/3): ${result.feedback}`,
      });
      onMistake('eye');
      onUseHint('eye');
      onUpdateProgress((prev) => ({
        ...prev,
        mistakesCount: prev.mistakesCount + 1,
        hintsCount: prev.hintsCount + 1,
      }));
      onAgentFeedback(result.feedback, 'thinking');
    }
  };

  const handleCheckComparison = () => {
    if (!selectedCompOpt) return;
    const result = verifyComparisonChallenge(
      caseData.comparisonChallenge,
      selectedCompOpt,
      progress.mistakesCount
    );
    if (result.passed) {
      playPuzzleSolved(saveData.soundMuted);
      setStageFeedback({
        type: 'success',
        text: `${result.feedback} ${result.explanation || ''}`,
      });
      onUpdateProgress((prev) => ({ ...prev, comparisonSolved: true }));
      onClueSolved('mind', result.xpEarned);
      onAgentFeedback(
        'Великолепная логика! Ты связал несколько источников — пора доказать версию.',
        'celebrating'
      );
    } else {
      playError(saveData.soundMuted);
      setStageFeedback({
        type: 'hint',
        text: `Подсказка (уровень ${result.hintLevel}/3): ${result.feedback}`,
      });
      onMistake('mind');
      onUseHint('mind');
      onUpdateProgress((prev) => ({
        ...prev,
        mistakesCount: prev.mistakesCount + 1,
        hintsCount: prev.hintsCount + 1,
      }));
      onAgentFeedback(result.feedback, 'thinking');
    }
  };

  const handleProveAccusation = () => {
    const result = verifyAccusation(
      caseData,
      progress.selectedSuspectId,
      progress.selectedEvidenceDocIds,
      progress.selectedExplanationId,
      progress.mistakesCount
    );

    if (result.status === 'proven') {
      setPageTurnDir(1);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
      playPuzzleSolved(saveData.soundMuted);
      playStamp(saveData.soundMuted);
      setStageFeedback(null);
      onClueSolved('intuition', result.xpEarned);
      onCaseCompleted(caseData, theoryInput);
      onUpdateProgress((prev) => ({
        ...prev,
        stage: 'resolution',
        classTheoryNote: theoryInput,
      }));
      onAgentFeedback(caseData.maralNarrationByStage.resolution, 'celebrating');
    } else if (result.status === 'suspect_only_unproven') {
      playError(saveData.soundMuted);
      setStageFeedback({
        type: 'warning',
        text: `${result.message} Подсказка: ${result.hint || ''}`,
      });
      onMistake('intuition');
      onUseHint('intuition');
      onUpdateProgress((prev) => ({
        ...prev,
        mistakesCount: prev.mistakesCount + 1,
        hintsCount: prev.hintsCount + 1,
      }));
      onAgentFeedback(result.message, 'warning');
    } else {
      playError(saveData.soundMuted);
      setStageFeedback({
        type: 'hint',
        text: `${result.message} Подсказка: ${result.hint || ''}`,
      });
      onMistake('intuition');
      onUseHint('intuition');
      onUpdateProgress((prev) => ({
        ...prev,
        mistakesCount: prev.mistakesCount + 1,
        hintsCount: prev.hintsCount + 1,
      }));
      onAgentFeedback(result.hint || result.message, 'thinking');
    }
  };

  const currentStageIdx = Math.max(
    0,
    STAGES.findIndex((s) => s.id === stage)
  );
  const prevClassTheory =
    caseData.previousClassTheoryRef &&
    saveData.classTheories[caseData.previousClassTheoryRef.fromCaseId];
  const solvedWithoutHints = progress.hintsCount === 0;
  const solvedFlawlessly = progress.hintsCount === 0 && progress.mistakesCount === 0;

  return (
    <div ref={scrollContainerRef} className="flex-1 min-h-0 w-full native-scroll">
      <motion.div
        key={caseData.id}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-6xl mx-auto px-3.5 py-4 md:px-6 md:py-5 pb-[250px] md:pb-[210px]"
      >
      {/* Compact Case Header + Step Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#4F6266]">
            <span>Дело {caseData.number}</span>
            <span aria-hidden="true">·</span>
            <span>{caseData.gradeLevel} класс</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">{caseData.readingFocus}</span>
          </div>
          <h1 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-[#18272C]">
            {caseData.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick(saveData.soundMuted);
            onGoToMap();
          }}
          className="min-h-[40px] hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D9C7A3] hover:border-[#18272C]/35 text-xs font-semibold text-[#2C454B] cursor-pointer whitespace-nowrap"
        >
          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Карта</span>
        </button>
      </div>

      {/* 5-Step Zero-Scroll Stage Stepper */}
      <div
        aria-label="Этапы расследования"
        className="st3 grid grid-cols-5 gap-1 sm:gap-1.5 mb-4"
        style={{ '--p': String(currentStageIdx / Math.max(1, STAGES.length - 1)) } as React.CSSProperties}
      >
        {STAGES.map((st, idx) => {
          const isActive = st.id === stage;
          const isReachable =
            idx <= currentStageIdx ||
            st.id === 'facts' ||
            (st.id === 'comparison' && progress.factSolved) ||
            (st.id === 'accusation' && progress.comparisonSolved);

          return (
            <button
              key={st.id}
              type="button"
              disabled={!isReachable && idx > currentStageIdx}
              onClick={() => {
                if (isReachable || idx <= currentStageIdx) {
                  goToStage(st.id);
                }
              }}
              aria-label={st.label}
              data-st={isActive ? 'on' : idx < currentStageIdx ? 'done' : undefined}
              className={`st3-step min-h-[44px] px-1 sm:px-2.5 py-1.5 rounded-xl text-center font-semibold transition-colors flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 leading-tight ${
                isActive
                  ? 'bg-[#18272C] text-white shadow-sm cursor-pointer'
                  : isReachable || idx <= currentStageIdx
                  ? 'bg-white border border-[#D9C7A3] text-[#2C454B] hover:border-amber-600 cursor-pointer'
                  : 'bg-[#E9E1D0]/70 text-[#8A9BA0] cursor-not-allowed'
              }`}
            >
              <StageMark index={idx} done={idx < currentStageIdx} />
              <span className="sm:hidden block text-[11px] font-bold leading-tight">
                {st.shortLabel}
              </span>
              <span className="hidden sm:inline text-xs leading-tight">
                {st.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Feature 11: cold-case banner */}
      {coldInfo && stage !== 'resolution' && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          data-testid="cold-case-banner"
          className="relative overflow-hidden rounded-2xl border border-sky-300 bg-gradient-to-br from-sky-50 to-[#eaf3f7] p-3.5 sm:p-4 mb-4"
        >
          <Snowflake className="absolute -right-3 -top-3 w-20 h-20 text-sky-200" aria-hidden="true" />
          <div className="relative flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-sky-700 text-white flex items-center justify-center shrink-0">
              <Snowflake className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <div className="font-mono text-[10px] font-bold tracking-[0.16em] uppercase text-sky-800">
                Холодное дело · ошибок было: {coldInfo.mistakes}
              </div>
              <p className="text-sm font-semibold text-[#18272C] mt-0.5">Вернись к делу: {coldHint}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Atmospheric Scene Illustration Banner */}
      <div className="cover3 relative rounded-2xl overflow-hidden border border-[#CFC2A8] mb-5 bg-[#18272C] shadow-sm">
        <Fingerprint key={stage} />
        <span key={caseData.id} className="cover3-stamp" aria-hidden="true">Дело №{caseData.number}</span>
        <img
          src={sceneArt.src}
          alt={sceneArt.alt}
          referrerPolicy="no-referrer"
          className="w-full h-28 sm:h-40 md:h-48 object-cover object-center"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(19,37,44,0.1) 0%, rgba(19,37,44,0.82) 100%)',
          }}
        />
        <div className="absolute bottom-0 inset-x-0 px-3.5 py-2.5 sm:px-5 sm:py-3 flex flex-wrap items-end justify-between gap-2 text-white">
          <div>
            <p className="text-[11px] sm:text-xs text-amber-200 font-semibold">
              {STAGES[currentStageIdx]?.label}
            </p>
            <p className="text-xs sm:text-base font-medium leading-snug">{sceneArt.caption}</p>
          </div>
        </div>
      </div>

      {showReader && activeDoc && (
        <div className="case-tools">
          <div aria-live="polite">
            <strong>Открыто {progress.openedDocIds.length} из {caseData.documents.length}</strong>
            <div className="case-meter" aria-hidden="true">
              {caseData.documents.map(doc => (
                <i key={doc.id} data-open={progress.openedDocIds.includes(doc.id)} />
              ))}
            </div>
          </div>
          <button type="button" onClick={() => selectDocument((unread ?? activeDoc).id)}>
            <EvidenceLens />
            {unread ? 'Новый документ' : 'Читать снова'}
          </button>
        </div>
      )}

      <div className="relative overflow-x-clip">
        <AnimatePresence mode="wait" custom={pageTurnDir}>
          <motion.div
            key={stage}
            custom={pageTurnDir}
            variants={{
              enter: (dir: number) => ({
                x: dir >= 0 ? 56 : -56,
                rotate: dir >= 0 ? 1.2 : -1.2,
                scale: 0.985,
                opacity: 0,
              }),
              center: {
                x: 0,
                rotate: 0,
                scale: 1,
                opacity: 1,
              },
              exit: (dir: number) => ({
                x: dir >= 0 ? -56 : 56,
                rotate: dir >= 0 ? -1.2 : 1.2,
                scale: 0.985,
                opacity: 0,
              }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            {/* Animated Paper Grain Texture Sweep Overlay */}
            <motion.div
              key={`paper-sweep-${stage}`}
              aria-hidden="true"
              initial={{ opacity: 0.85, x: '0%' }}
              animate={{ opacity: 0, x: pageTurnDir >= 0 ? '-10%' : '10%' }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-0 z-20 rounded-2xl paper-grain-overlay"
            />

      {/* STAGES 1–3: DOCUMENT VIEWER + COMPACT TASK PANEL */}
      {showReader && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Document Shelf & Animated Document Viewer (below task on mobile, left on desktop) */}
          <div className="lg:col-span-7 space-y-3.5 order-2 lg:order-1 lg:max-h-[calc(100dvh-13.5rem)] lg:native-scroll">
            <div
              aria-label="Документы дела"
              className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-stretch gap-1.5"
            >
              {availableDocs.map((doc) => {
                const isActive = activeDoc?.id === doc.id;
                const isOpened = progress.openedDocIds.includes(doc.id);
                return (
                  <motion.button
                    key={doc.id}
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    onMouseEnter={() => playDocHover(saveData.soundMuted)}
                    onClick={() => selectDocument(doc.id)}
                    className={`min-h-[44px] w-full lg:w-auto inline-flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs font-semibold border transition-colors cursor-pointer whitespace-normal ${
                      isActive
                        ? 'bg-[#18272C] border-[#18272C] text-white'
                        : isOpened
                        ? 'bg-white border-[#D9C7A3] text-[#18272C] hover:border-amber-600'
                        : 'bg-[#FFF7E2] border-amber-400 text-amber-950 hover:bg-amber-100'
                    }`}
                  >
                    <span className="leading-snug">{doc.title}</span>
                    {!isOpened && (
                      <span className="text-[10px] font-bold text-amber-700 shrink-0">
                        · Новый
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {activeDoc && (
              <div ref={readerRef} tabIndex={-1} className="case-reader">
                <div className="case-controls">
                  <button type="button" onClick={() => jumpTo(taskRef.current)}>
                    <ArrowUp size={16} /> К заданию
                  </button>
                  <button type="button" aria-label="Предыдущий документ" disabled={docIndex <= 0}
                    onClick={() => selectDocument(availableDocs[docIndex - 1].id)}>
                    <ArrowLeft size={18} />
                  </button>
                  <span aria-live="polite">{docIndex + 1} / {availableDocs.length}</span>
                  <button type="button" aria-label="Следующий документ" disabled={docIndex >= availableDocs.length - 1}
                    onClick={() => selectDocument(availableDocs[docIndex + 1].id)}>
                    <ArrowRight size={18} />
                  </button>
                </div>
                <DocumentViewer
                  doc={activeDoc}
                  highlights={progress.highlights}
                  isArchived={progress.archivedDocIds.includes(activeDoc.id)}
                  fontScale={saveData.fontScale}
                  soundMuted={saveData.soundMuted}
                  onToggleFontScale={onToggleFontScale}
                  onToggleArchive={toggleArchiveDoc}
                  onToggleLineHighlight={toggleHighlight}
                  onGlossary={onGlossary}
                  onSecretTap={onSecretTap}
                />
                <div className="case-controls case-footer mt-3">
                  <button type="button" onClick={() => jumpTo(taskRef.current)}>
                    <ArrowUp size={16} /> К заданию
                  </button>
                  {unread && unread.id !== activeDoc.id && (
                    <button type="button" onClick={() => selectDocument(unread.id)}>
                      Ещё документ <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Task & Question Panel (shown FIRST on mobile so student immediately knows what to do) */}
          <div ref={taskRef} tabIndex={-1} className="case-task lg:col-span-5 space-y-4 order-1 lg:order-2 lg:max-h-[calc(100dvh-13.5rem)] lg:native-scroll">
            {stage === 'intro' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-white border border-[#E4D7BD] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-amber-700">
                    Шаг 1 · Вводная и первые улики
                  </span>
                  {onOpenHelp && (
                    <button
                      type="button"
                      onClick={() => {
                        playClick(saveData.soundMuted);
                        onOpenHelp();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:text-amber-700 cursor-pointer whitespace-nowrap"
                    >
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Как играть?</span>
                    </button>
                  )}
                </div>
                <h2 className="font-display font-bold text-lg text-[#18272C] mb-2">
                  Что произошло?
                </h2>
                <p className="text-sm text-[#243F47] leading-relaxed mb-3.5">
                  {caseData.introNarration}
                </p>

                <div className="rounded-xl bg-[#F8F4EA] border border-[#E3DAC6] p-3 mb-4">
                  <p className="text-xs font-bold text-[#18272C] mb-1.5">
                    Что нужно делать (3 простых шага):
                  </p>
                  <ol className="space-y-1 text-xs text-[#2C454B] list-decimal list-inside">
                    <li>Изучи документы дела и выделяй важные строчки маркером.</li>
                    <li>Нажми кнопку ниже и найди точный факт, затем сравни версии.</li>
                    <li>Выбери виновного и подтверди это двумя документами.</li>
                  </ol>
                </div>

                {caseData.previousClassTheoryRef && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 mb-4">
                    <p className="text-xs font-bold text-amber-900 mb-1">
                      Связь с прошлым делом:
                    </p>
                    <p className="text-xs text-[#18272C]">
                      {caseData.previousClassTheoryRef.characterLine}
                    </p>
                    {prevClassTheory && (
                      <p className="text-xs text-[#3E5257] mt-1">
                        Ваша заметка: «{prevClassTheory}»
                      </p>
                    )}
                  </div>
                )}

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => goToStage('facts')}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl btn-ochre text-[#0D1B22] font-bold text-sm px-4 py-3 mb-4 cursor-pointer"
                >
                  <FileSearch className="w-4 h-4" aria-hidden="true" />
                  <span>Перейти к поиску фактов</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </motion.button>

                <div className="space-y-1.5">
                  {availableDocs.map((d) => {
                    const opened = progress.openedDocIds.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => selectDocument(d.id)}
                        className="w-full flex items-center justify-between gap-2 text-left text-xs px-3 py-2 rounded-lg bg-[#FBF6EC] hover:bg-[#F1EDE3] border border-[#EDE7DA] cursor-pointer transition-colors"
                      >
                        <span className="font-medium text-[#18272C]">{d.title}</span>
                        <span
                          className={`shrink-0 ${
                            opened ? 'text-emerald-700 font-semibold' : 'text-amber-800 font-semibold'
                          }`}
                        >
                          {opened ? 'Прочитано' : 'Открыть'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {stage === 'facts' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-white border border-[#E4D7BD] p-4 sm:p-5"
              >
                <div className="text-xs font-semibold text-sky-700 mb-1">
                  Навык «Глаз» · Поиск точной информации
                </div>
                <h2 className="font-display font-bold text-lg text-[#18272C] mb-1">
                  {caseData.factChallenge.prompt}
                </h2>
                <p className="text-xs text-[#4F6266] mb-3">
                  Сверь ответ с документами (на телефоне они сразу под этим блоком, на компьютере — слева).
                </p>

                <div className="space-y-2 my-4">
                  {factOptions.map((opt) => (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        playClick(saveData.soundMuted);
                        setSelectedFactOpt(opt.id);
                      }}
                      className={`w-full text-left rounded-xl p-3 border text-sm font-medium transition-colors cursor-pointer ${
                        selectedFactOpt === opt.id
                          ? 'bg-[#18272C] border-[#18272C] text-white'
                          : 'bg-[#FBF6EC] border-[#E4D7BD] text-[#18272C] hover:border-amber-500'
                      }`}
                    >
                      {opt.label}
                    </motion.button>
                  ))}
                </div>

                <div className="mb-4">
                  <div className="text-xs font-semibold text-[#18272C] mb-2">Где ты это прочитал? Без источника ответ не засчитывается.</div>
                  <div className="flex flex-wrap gap-1.5">
                    {caseData.documents.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          playClick(saveData.soundMuted);
                          setFactSourceDoc(d.id);
                        }}
                        aria-pressed={factSourceDoc === d.id}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                          factSourceDoc === d.id
                            ? 'bg-[#c8202b] border-[#c8202b] text-white'
                            : 'bg-white border-[#E4D7BD] text-[#18272C] hover:border-[#c8202b]'
                        }`}
                      >
                        {d.title}
                      </button>
                    ))}
                  </div>
                </div>

                {stageFeedback && (
                  <div
                    className={`rounded-xl p-3 text-xs leading-relaxed mb-4 border ${
                      stageFeedback.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}
                  >
                    {stageFeedback.text}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {!progress.factSolved ? (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      disabled={!selectedFactOpt || !factSourceDoc}
                      onClick={handleCheckFact}
                      className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl btn-ochre disabled:opacity-45 text-[#0D1B22] font-bold text-sm px-4 py-3 cursor-pointer"
                    >
                      <span>Проверить факт</span>
                    </motion.button>
                  ) : (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => goToStage('comparison')}
                      className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm px-4 py-3 cursor-pointer"
                    >
                      <span>Сравнить документы и версии</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}

            {stage === 'comparison' && (
              <>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl bg-white border border-[#E4D7BD] p-4 sm:p-5"
                >
                  <div className="text-xs font-semibold text-teal-700 mb-1">
                    Навык «Ум» · Сопоставление источников
                  </div>
                  <h2 className="font-display font-bold text-lg text-[#18272C] mb-2">
                    {caseData.comparisonChallenge.prompt}
                  </h2>
                  <p className="text-xs text-[#4F6266] mb-3">
                    Открылись все показания и журналы! Сверь вкладки документов по делу.
                  </p>

                  <div className="space-y-2 my-4">
                    {caseData.comparisonChallenge.options.map((opt) => (
                      <motion.button
                        key={opt.id}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          playClick(saveData.soundMuted);
                          setSelectedCompOpt(opt.id);
                        }}
                        className={`w-full text-left rounded-xl p-3 border text-sm font-medium transition-colors cursor-pointer ${
                          selectedCompOpt === opt.id
                            ? 'bg-[#18272C] border-[#18272C] text-white'
                            : 'bg-[#FBF6EC] border-[#E4D7BD] text-[#18272C] hover:border-amber-500'
                        }`}
                      >
                        {opt.label}
                      </motion.button>
                    ))}
                  </div>

                  {stageFeedback && (
                    <div
                      className={`rounded-xl p-3 text-xs leading-relaxed mb-4 border ${
                        stageFeedback.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-950'
                      }`}
                    >
                      {stageFeedback.text}
                    </div>
                  )}

                  {!progress.comparisonSolved ? (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      disabled={!selectedCompOpt}
                      onClick={handleCheckComparison}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl btn-ochre disabled:opacity-45 text-[#0D1B22] font-bold text-sm px-4 py-3 cursor-pointer"
                    >
                      <span>Проверить сопоставление</span>
                    </motion.button>
                  ) : (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => goToStage('accusation')}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm px-4 py-3 cursor-pointer"
                    >
                      <span>Перейти к доказательству</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                  )}
                </motion.div>

                {/* Compact Suspect Dossiers integrated into Stage 3 */}
                <div className="rounded-2xl bg-[#FAF6EC] border border-[#DFD5C3] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#18272C]">
                    <UserCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
                    <span>Подозреваемые и алиби</span>
                  </div>
                  <div className="space-y-2">
                    {caseData.suspects.map((s) => (
                      <div
                        key={s.id}
                        className="rounded-xl bg-white border border-[#E4D7BD] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-6 h-6 rounded-full text-white font-display font-bold flex items-center justify-center text-[10px] shrink-0"
                              style={{ backgroundColor: s.avatarColor }}
                            >
                              {s.avatarInitials}
                            </span>
                            <span className="font-bold text-[#18272C]">{s.name}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => selectDocument(s.statementDocId)}
                            className="text-teal-700 hover:text-teal-900 font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Показание →
                          </button>
                        </div>
                        <p className="text-[#3E5257] leading-snug">
                          <strong className="text-[#18272C]">Алиби:</strong> {s.alibi}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* STAGE 4: PROVE ACCUSATION (ANTI-GUESSING GUARD) */}
      {stage === 'accusation' && (
        <section className="paper-surface rounded-2xl border border-[#D9C7A3] p-5 md:p-6 space-y-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 mb-1">
              <Scale className="w-4 h-4" aria-hidden="true" />
              <span>Навык «Чутьё» · Докажи свою версию</span>
            </div>
            <h2 className="font-display font-bold text-xl text-[#18272C]">
              Официальное обвинение по документам
            </h2>
            <p className="text-sm text-[#3E5257] mt-1">
              Недостаточно просто угадать имя: выбери подозреваемого, минимум 2 подтверждающих документа и верное логическое объяснение.
            </p>
          </div>

          {/* Step A: Pick Culprit */}
          <div>
            <h3 className="text-sm font-bold text-[#18272C] mb-2.5">
              1. Кто нарушил правила / скрыл правду?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {caseData.suspects.map((s) => (
                <motion.button
                  key={s.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    playClick(saveData.soundMuted);
                    onUpdateProgress((prev) => ({ ...prev, selectedSuspectId: s.id }));
                  }}
                  className={`flex items-center gap-2.5 rounded-xl p-3 border text-left transition-colors cursor-pointer ${
                    progress.selectedSuspectId === s.id
                      ? 'bg-[#18272C] border-[#18272C] text-white'
                      : 'bg-[#FBF6EC] border-[#E4D7BD] text-[#18272C] hover:border-amber-500'
                  }`}
                >
                  <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="font-bold text-xs">{s.name}</div>
                    <div className="text-[11px] opacity-75">{s.role}</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Step B: Pick 2+ Evidence Documents */}
          <div>
            <h3 className="text-sm font-bold text-[#18272C] mb-2.5">
              2. Какие документы это доказывают? (выбери от 2 источников)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {caseData.documents.map((doc) => {
                const checked = progress.selectedEvidenceDocIds.includes(doc.id);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onMouseEnter={() => playDocHover(saveData.soundMuted)}
                    onClick={() => {
                      playClick(saveData.soundMuted);
                      onUpdateProgress((prev) => {
                        const exists = prev.selectedEvidenceDocIds.includes(doc.id);
                        return {
                          ...prev,
                          selectedEvidenceDocIds: exists
                            ? prev.selectedEvidenceDocIds.filter((id) => id !== doc.id)
                            : [...prev.selectedEvidenceDocIds, doc.id],
                        };
                      });
                    }}
                    className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 border text-left text-xs font-semibold transition-colors cursor-pointer ${
                      checked
                        ? 'bg-teal-50 border-teal-600 text-teal-950'
                        : 'bg-[#FBF6EC] border-[#E4D7BD] text-[#2C454B] hover:border-amber-500'
                    }`}
                  >
                    <span>{doc.title}</span>
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${
                        checked
                          ? 'bg-teal-700 border-teal-700 text-white'
                          : 'bg-white border-[#CFC5B1]'
                      }`}
                    >
                      {checked ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step C: Pick Explanation */}
          <div>
            <h3 className="text-sm font-bold text-[#18272C] mb-2.5">
              3. Объясни, почему эти документы опровергают его версию:
            </h3>
            <div className="space-y-2">
              {caseData.accusation.explanationOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playClick(saveData.soundMuted);
                    onUpdateProgress((prev) => ({
                      ...prev,
                      selectedExplanationId: opt.id,
                    }));
                  }}
                  className={`w-full text-left rounded-xl p-3.5 border text-sm leading-relaxed transition-colors cursor-pointer ${
                    progress.selectedExplanationId === opt.id
                      ? 'bg-[#18272C] border-[#18272C] text-white'
                      : 'bg-[#FBF6EC] border-[#E4D7BD] text-[#18272C] hover:border-amber-500'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {stageFeedback && (
            <div
              role="alert"
              className={`rounded-xl p-4 text-sm font-medium border ${
                stageFeedback.type === 'warning'
                  ? 'bg-rose-50 border-rose-300 text-rose-900'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              {stageFeedback.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => goToStage('comparison')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3E5257] hover:text-[#18272C] cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>Вернуться и перечитать документы</span>
            </button>
            {onShelveCase && progress.mistakesCount >= 2 && !coldInfo && (
              <button
                type="button"
                data-testid="shelve-case-button"
                onClick={() => {
                  playClick(saveData.soundMuted);
                  onShelveCase();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 hover:text-sky-950 cursor-pointer"
              >
                <Snowflake className="w-4 h-4" aria-hidden="true" />
                <span>Отложить в «холодные дела»</span>
              </button>
            )}

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              data-testid="prove-accusation-button"
              onClick={handleProveAccusation}
              className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl btn-ochre text-[#0D1B22] font-bold text-sm px-6 py-3.5 shadow-sm cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" aria-hidden="true" />
              <span>Предъявить доказательства</span>
            </motion.button>
          </div>
        </section>
      )}

      {/* STAGE 5: RESOLUTION */}
      {stage === 'resolution' && (
        <motion.section
          initial={{ x: 0 }}
          animate={{ x: [0, 0, -7, 6, -4, 3, -1, 0], y: [0, 0, 3, -2, 1, 0, 0, 0] }}
          transition={{ duration: 0.62, times: [0, 0.5, 0.58, 0.66, 0.74, 0.82, 0.9, 1] }}
          className="paper-surface rounded-2xl border border-[#D9C7A3] p-5 md:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 border-2 border-emerald-700 text-emerald-800 font-mono-tabular text-xs font-bold rounded animate-stamp-pop mb-2">
                ДЕЛО РАСКРЫТО · ОБЪЕКТ ВОССТАНОВЛЕН
              </span>
              <h2 className="font-display font-bold text-2xl text-[#18272C]">
                {caseData.resolution.restoredLocationTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-sm font-bold text-amber-900">
                <Award className="w-5 h-5 text-amber-600" aria-hidden="true" />
                <span>Награда: «{caseData.resolution.earnedBadge}»</span>
              </div>
              {solvedWithoutHints && (
                <div
                  data-testid="no-hints-badge-banner"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2 text-sm font-bold text-emerald-900"
                >
                  <FileCheck2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>
                    Достижение: «{solvedFlawlessly ? 'Безупречный детектив' : 'Без подсказок'}»
                  </span>
                </div>
              )}
            </div>
          </div>

          <SolvedStamp />

          <p className="text-base text-[#243F47] leading-relaxed">
            {caseData.resolution.summary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FBF6EC] border border-[#E4D7BD] p-4">
              <h3 className="font-display font-bold text-sm text-[#18272C] mb-2">
                Почему твоя версия была правильной
              </h3>
              <p className="text-sm text-[#2C454B] leading-relaxed">
                {caseData.resolution.whyItMakesSense}
              </p>
            </div>

            <div className="rounded-xl bg-[#FBF6EC] border border-[#E4D7BD] p-4">
              <h3 className="font-display font-bold text-sm text-[#18272C] mb-2">
                Ключевые доказательства из текстов
              </h3>
              <ul className="space-y-1.5 text-sm text-[#2C454B]">
                {caseData.resolution.keyCluesSummary.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Positive Reading Stats */}
          <div className="rounded-xl bg-[#F2F6F5] border border-[#D4E0DD] p-4">
            <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
              <span className="font-bold text-[#18272C]">
                {solvedWithoutHints
                  ? 'Блестяще! Ты прошёл все этапы дела без единой подсказки — достижение добавлено в «Коллекцию».'
                  : 'Ты внимательно изучил источники и не поддался на угадывание!'}
              </span>
              <div className="flex flex-wrap items-center gap-4 font-mono-tabular text-xs font-semibold text-[#2C454B]">
                <span>Глаз: {saveData.skills.eye}</span>
                <span>Ум: {saveData.skills.mind}</span>
                <span>Чутьё: {saveData.skills.intuition}</span>
                <span>Ошибок: {progress.mistakesCount}</span>
                <span>Подсказок: {progress.hintsCount}</span>
              </div>
            </div>
          </div>

          {/* Recurring Mystery Clue + Class Theory */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-3">
            <p className="text-sm font-semibold text-amber-950">
              Загадка сезона: {caseData.resolution.recurringMysteryClue}
            </p>
            <div>
              <label
                htmlFor="class-theory-input"
                className="block text-xs font-bold text-[#18272C] mb-1.5"
              >
                {caseData.resolution.classTheoryPrompt}
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {caseData.resolution.classTheorySuggestions.map((sugg) => (
                  <button
                    key={sugg}
                    type="button"
                    onClick={() => {
                      playClick(saveData.soundMuted);
                      setTheoryInput(sugg);
                      onCaseCompleted(caseData, sugg);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs border cursor-pointer transition-colors ${
                      theoryInput === sugg
                        ? 'bg-[#18272C] text-white border-[#18272C]'
                        : 'bg-white text-[#2C454B] border-[#DED5C3]'
                    }`}
                  >
                    {sugg}
                  </button>
                ))}
              </div>
              <input
                id="class-theory-input"
                type="text"
                value={theoryInput}
                onChange={(e) => {
                  setTheoryInput(e.target.value);
                  onCaseCompleted(caseData, e.target.value);
                }}
                className="w-full rounded-xl bg-white border border-[#DED5C3] px-3.5 py-2 text-sm text-[#18272C]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                playClick(saveData.soundMuted);
                onGoToMap();
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DED5C3] bg-white hover:bg-[#FBF6EC] text-[#18272C] font-bold text-sm px-5 py-3 cursor-pointer"
            >
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Посмотреть восстановленный аул</span>
            </motion.button>

            {hasNextCase && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  playClick(saveData.soundMuted);
                  onNextCase();
                }}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-xl btn-ochre text-[#0D1B22] font-bold text-sm px-6 py-3 cursor-pointer"
              >
                <span>Следующее дело</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            )}
          </div>
        </motion.section>
      )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
    </div>
  );
};
