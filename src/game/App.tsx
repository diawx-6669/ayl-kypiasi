import { say } from './data/copy';
import { useLocale } from '../shared/locale';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type {
  AgentMood,
  AppScreen,
  CaseData,
  CaseProgressState,
  PlayerSaveData,
  SkillType,
} from './types/game';
import { localizedCases } from './data/localizedCases';
import {
  createEmptyGlossaryStats,
  createInitialCaseProgress,
  loadSaveData,
  persistSaveData,
  resetSaveData,
} from './engine/storage';
import { updateStreakOnClueSolved } from './engine/streak';
import { evaluateCaseCompletionBadges } from './engine/achievements';
import { TitleScreen } from './components/TitleScreen';
import { GameHud } from './components/GameHud';
import { InvestigationView } from './components/InvestigationView';
import { VillageMap } from './components/VillageMap';
import { ArchiveView } from './components/ArchiveModal';
import { TeacherDashboard } from './components/TeacherDashboard';
import { Agent } from './components/Agent';
import { ResetModal } from './components/ResetModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { TapFeedbackLayer } from './components/TapFeedbackLayer';
import { playClick, syncHowlerMute } from './utils/soundFx';
import { NetBanner } from '../shared/SiteBar';
import { build, finishLead, makeSandbox, readVillage } from './engine/village';
import { FieldDialog } from './components/FieldDialog';
import { SecretB04 } from './components/SecretB04';

/** A fresh (mid-level) hint for a returning cold case, based on where the student stopped. */
export function coldCaseHint(c: CaseData, stage: string): string {
  if (stage === 'accusation') return say("Подсказка: {0}", c.accusation.hints[1]);
  if (stage === 'comparison' || stage === 'suspects' || stage === 'theory')
    return say("Подсказка: {0}", c.comparisonChallenge.hints[1]);
  return say("Подсказка: {0}", c.factChallenge.hints[1]);
}

export default function App() {
  const language = useLocale();
  const SEASON_CASES = localizedCases(language);
  const [player, setPlayer] = useState<PlayerSaveData>(() => ({ ...loadSaveData(), language }));
  useEffect(() => {
    document.title = ({kk:'Ойнау',ru:'Играть',en:'Play'})[language] + ' · Ауыл құпиясы';
  }, [language]);

  // Only player is persisted. A sandbox is a new, isolated playthrough in memory.
  const [sandbox,setSandbox] = useState<PlayerSaveData | null>(null);
  const demo = sandbox !== null;
  const profile = sandbox ?? player;
  const saveData = profile.language === language ? profile : { ...profile, language };
  const setSaveData = demo ? setSandbox : setPlayer;
  const [askDemo,setAskDemo]=useState(false);
  const kk = saveData.language === 'kk';
  const isAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [screen, setScreen] = useState<AppScreen>(isAutostart ? 'investigation' : 'title');
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);

  // Feature 18: «Тайна Б-04» — 3 taps on «Б-04» in a document, or /game?b04=1
  const [secretOpen, setSecretOpen] = useState(false);
  const secretTapsRef = useRef(0);
  const unlockSecret = useCallback(() => {
    setSaveData((prev) => ({
      ...prev,
      secretB04: { solved: false, answerId: null, ...(prev.secretB04 || {}), unlocked: true },
    }));
    setSecretOpen(true);
  }, [setSaveData]);
  const deepLinkChecked = useRef(false);
  useEffect(() => {
    if (!deepLinkChecked.current && new URLSearchParams(window.location.search).get('b04') === '1') unlockSecret();
    deepLinkChecked.current = true;
  }, [unlockSecret]);
  const handleSecretTap = () => {
    secretTapsRef.current += 1;
    if (secretTapsRef.current >= 3) {
      secretTapsRef.current = 0;
      unlockSecret();
    } else {
      setAgentState({
        message: secretTapsRef.current === 1 ? say("Хм… «Б-04». Странный код, правда?") : say("Ещё раз — и, кажется, что-то откроется…"),
        mood: 'thinking',
      });
    }
  };

  const activeCase =
    SEASON_CASES.find((c) => c.id === saveData.currentCaseId) || SEASON_CASES[0];
  const activeProgress: CaseProgressState =
    saveData.caseProgress[activeCase.id] || createInitialCaseProgress();

  const [agentState, setAgentState] = useState<{ message: string; mood: AgentMood }>({
    message: activeCase.maralNarrationByStage[activeProgress.stage],
    mood: 'guiding',
  });

  useEffect(()=>{ persistSaveData(player); },[player]);
  useEffect(() => {
    if (!demo && player.language !== language) setPlayer(prev => ({ ...prev, language }));
    setAgentState({ message: activeCase.maralNarrationByStage[activeProgress.stage], mood:'guiding' });
  }, [language, demo]);
  useEffect(()=>{ syncHowlerMute(saveData.soundMuted); },[saveData.soundMuted]);
  useEffect(()=>{
    document.documentElement.lang = saveData.language;
  },[saveData.language]);
  useEffect(()=>{
    const key = (e:KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (resetModalOpen) setResetModalOpen(false);
      if (howToPlayOpen) setHowToPlayOpen(false);
    };
    document.addEventListener('keydown',key);
    return ()=>document.removeEventListener('keydown',key);
  },[resetModalOpen,howToPlayOpen]);

  // Sync body state attribute for Game Shell discipline
  useEffect(() => {
    document.body.dataset.state = screen === 'title' ? 'title' : 'playing';
    window.scrollTo({ top: 0 });
  }, [screen]);

  // Feature 11: cold cases — leaving an unsolved case after ≥2 mistakes «freezes» it
  const freezeIfNeeded = useCallback((caseId: string) => {
    if (demo) return;
    setPlayer((prev) => {
      const prog = prev.caseProgress[caseId];
      if (!prog || prev.completedCases.includes(caseId) || prog.mistakesCount < 2) return prev;
      if (prev.coldCases?.[caseId]) return prev;
      return {
        ...prev,
        coldCases: {
          ...(prev.coldCases || {}),
          [caseId]: { since: new Date().toISOString(), mistakes: prog.mistakesCount },
        },
      };
    });
  }, [demo]);
  const prevScreenRef = useRef<AppScreen>(screen);
  const activeCaseIdRef = useRef<string>(saveData.currentCaseId);
  useEffect(() => {
    if (prevScreenRef.current === 'investigation' && screen !== 'investigation') {
      freezeIfNeeded(activeCaseIdRef.current);
    }
    prevScreenRef.current = screen;
  }, [screen, freezeIfNeeded]);
  useEffect(() => {
    activeCaseIdRef.current = saveData.currentCaseId;
  }, [saveData.currentCaseId]);

  const switchProfile = (next: boolean, destination: AppScreen='map') => {
    // Do not freeze a case or write statistics in the other profile while switching.
    prevScreenRef.current = destination;
    secretTapsRef.current = 0;
    setSecretOpen(false);
    setAskDemo(false);
    setSandbox(next ? makeSandbox(player) : null);
    setScreen(destination);
  };
  const toggleDemo = () => demo ? switchProfile(false) : setAskDemo(true);

  const handleStartGame = useCallback(
    (playerName: string, map = false) => {
      setSaveData((prev) => ({
        ...prev,
        playerName,
      }));
      setScreen(map ? 'map' : 'investigation');
      const currentCase =
        SEASON_CASES.find((c) => c.id === saveData.currentCaseId) || SEASON_CASES[0];
      const prog =
        saveData.caseProgress[currentCase.id] || createInitialCaseProgress();
      setAgentState({
        message: currentCase.maralNarrationByStage[prog.stage],
        mood: 'guiding',
      });
    },
    [saveData.caseProgress, saveData.currentCaseId, language]
  );

  const handleSelectCase = (caseId: string) => {
    const targetCase = SEASON_CASES.find((c) => c.id === caseId);
    if (!targetCase) return;
    setSaveData((prev) => ({
      ...prev,
      currentCaseId: caseId,
      caseProgress: {
        ...prev.caseProgress,
        [caseId]: prev.caseProgress[caseId] || createInitialCaseProgress(),
      },
    }));
    const prog = saveData.caseProgress[caseId] || createInitialCaseProgress();
    const cold = saveData.coldCases?.[caseId];
    setAgentState(
      cold
        ? { message: say("Холодное дело вернулось! {0}", coldCaseHint(targetCase, prog.stage)), mood: 'thinking' }
        : { message: targetCase.maralNarrationByStage[prog.stage], mood: 'guiding' }
    );
    setScreen('investigation');
  };

  const handleUpdateProgress = (
    updater: (prev: CaseProgressState) => CaseProgressState
  ) => {
    setSaveData((prev) => {
      const current = prev.caseProgress[activeCase.id] || createInitialCaseProgress();
      return {
        ...prev,
        caseProgress: {
          ...prev.caseProgress,
          [activeCase.id]: updater(current),
        },
      };
    });
  };

  const handleClueSolved = (skill: SkillType, xp: number) => {
    setSaveData((prev) => {
      const { saveData: withStreak } = updateStreakOnClueSolved(prev);
      return {
        ...withStreak,
        xp: withStreak.xp + xp,
        skills: {
          ...withStreak.skills,
          [skill]: withStreak.skills[skill] + 1,
        },
        skillStats: {
          ...withStreak.skillStats,
          [skill]: {
            ...withStreak.skillStats[skill],
            correct: withStreak.skillStats[skill].correct + 1,
          },
        },
      };
    });
  };

  const handleMistake = (skill: SkillType) => {
    setSaveData((prev) => ({
      ...prev,
      skillStats: {
        ...prev.skillStats,
        [skill]: {
          ...prev.skillStats[skill],
          mistakes: prev.skillStats[skill].mistakes + 1,
        },
      },
    }));
  };

  const handleUseHint = (skill: SkillType) => {
    setSaveData((prev) => ({
      ...prev,
      skillStats: {
        ...prev.skillStats,
        [skill]: {
          ...prev.skillStats[skill],
          hintsUsed: prev.skillStats[skill].hintsUsed + 1,
        },
      },
    }));
  };

  const handleCaseCompleted = (caseData: CaseData, classTheory: string) => {
    setSaveData((prev) => {
      const prog = prev.caseProgress[caseData.id] || createInitialCaseProgress();
      const { badges, noHintCases } = evaluateCaseCompletionBadges(prev, caseData, prog);
      const coldCases = { ...(prev.coldCases || {}) };
      delete coldCases[caseData.id];
      return {
        ...prev,
        coldCases,
        completedCases: Array.from(new Set([...prev.completedCases, caseData.id])),
        noHintCases,
        restoredLocations: Array.from(
          new Set([...prev.restoredLocations, caseData.resolution.restoredLocationId])
        ),
        badges,
        classTheories: {
          ...prev.classTheories,
          [caseData.id]: classTheory,
        },
      };
    });
  };

  // Feature 17: dictionary analytics (stage → skill the student was practising)
  const handleGlossary = (caseId: string, entryId: string, kind: 'lookup' | 'unknown') => {
    const stage = saveData.caseProgress[caseId]?.stage || 'intro';
    const skill: SkillType =
      stage === 'accusation' || stage === 'resolution'
        ? 'intuition'
        : stage === 'comparison' || stage === 'suspects' || stage === 'theory'
        ? 'mind'
        : 'eye';
    setSaveData((prev) => {
      const g = prev.glossary || createEmptyGlossaryStats();
      if (kind === 'lookup') return { ...prev, glossary: { ...g, lookups: g.lookups + 1 } };
      return {
        ...prev,
        glossary: {
          ...g,
          unknown: { ...g.unknown, [entryId]: (g.unknown[entryId] || 0) + 1 },
          bySkill: { ...g.bySkill, [skill]: (g.bySkill[skill] || 0) + 1 },
          byCase: { ...g.byCase, [caseId]: (g.byCase[caseId] || 0) + 1 },
        },
      };
    });
  };

  const handleFullReset = () => {
    if (demo) return;
    const fresh = resetSaveData(say("Алихан"), saveData.language);
    setSaveData(fresh);
    setResetModalOpen(false);
    setAgentState({
      message: SEASON_CASES[0].maralNarrationByStage.intro,
      mood: 'guiding',
    });
    setScreen('title');
  };

  const handleRequestMaralHint = () => {
    const stage = activeProgress.stage;
    let hintText = activeCase.maralNarrationByStage[stage];
    let skillUsed: SkillType | null = null;
    if (stage === 'facts') {
      hintText = activeCase.factChallenge.hints[Math.min(2, activeProgress.hintsCount)];
      skillUsed = 'eye';
    } else if (stage === 'comparison' || stage === 'suspects' || stage === 'theory') {
      hintText =
        activeCase.comparisonChallenge.hints[Math.min(2, activeProgress.hintsCount)];
      skillUsed = 'mind';
    } else if (stage === 'accusation') {
      hintText =
        activeCase.accusation.hints[Math.min(2, activeProgress.hintsCount)];
      skillUsed = 'intuition';
    }
    if (skillUsed) {
      handleUseHint(skillUsed);
      handleUpdateProgress((prev) => ({
        ...prev,
        hintsCount: prev.hintsCount + 1,
      }));
    }
    setAgentState({ message: hintText, mood: 'thinking' });
  };

  const currentIdx = SEASON_CASES.findIndex((c) => c.id === activeCase.id);
  const nextCase = SEASON_CASES[currentIdx + 1];

  const hasExistingProgress =
    Object.keys(readVillage(saveData).structures).length > 0 || !!saveData.village?.leads?.length ||
    saveData.completedCases.length > 0 ||
    saveData.streakCount > 0 ||
    Object.values(saveData.caseProgress).some(
      (p) => p.openedDocIds.length > 0 || p.stage !== 'intro'
    );

  return (
    <MotionConfig reducedMotion="user">
      <div data-screen={screen} data-demo={demo} className="aq-shell h-dvh w-full overflow-hidden flex flex-col bg-[#dce7f4] text-[#18272C]">
        <TapFeedbackLayer />
        {screen === 'title' ? (
          <TitleScreen
            playerName={saveData.playerName}
            language={saveData.language}
            hasExistingProgress={hasExistingProgress}
            soundMuted={saveData.soundMuted}
            structures={readVillage(saveData).structures}
            onToggleMute={()=>setPlayer(prev=>({...prev,soundMuted:!prev.soundMuted}))}
            onStart={handleStartGame}
            onOpenReset={() => setResetModalOpen(true)}
          />
        ) : (
          <>
            <GameHud
              saveData={saveData}
              demo={demo}
              onToggleDemo={toggleDemo}
              activeScreen={screen}
              activeCaseNumber={activeCase.number}
              onNavigate={(next) => {
                setScreen(next);
                if (next === 'map') {
                  setAgentState({
                    message:
                      say("На карте видно, какие части аула мы уже восстановили. Выбери любое доступное дело!"),
                    mood: 'guiding',
                  });
                } else if (next === 'archive') {
                  setAgentState({
                    message:
                      say("В архиве удобно сравнивать документы и твои цветные выделения из разных источников."),
                    mood: 'guiding',
                  });
                } else if (next === 'teacher') {
                  setAgentState({
                    message:
                      say("Здесь учитель видит развитие навыков «Глаз», «Ум» и «Чутьё» и педагогические подсказки."),
                    mood: 'thinking',
                  });
                } else if (next === 'investigation') {
                  setAgentState({
                    message: activeCase.maralNarrationByStage[activeProgress.stage],
                    mood: 'guiding',
                  });
                }
              }}
              onToggleMute={() => {
                playClick(!saveData.soundMuted);
                setSaveData((prev) => ({ ...prev, soundMuted: !prev.soundMuted }));
              }}
              onOpenHelp={() => setHowToPlayOpen(true)}
              onOpenReset={() => setResetModalOpen(true)}
              onBackToTitle={() => demo ? switchProfile(false,'title') : setScreen('title')}
            />

            <main className="aq-play flex-1 min-h-0 flex flex-col relative overflow-hidden">
              {screen === 'investigation' && (
                <InvestigationView
                  key={activeCase.id}
                  demo={demo}
                  caseData={activeCase}
                  progress={activeProgress}
                  saveData={saveData}
                  hasNextCase={Boolean(nextCase)}
                  onUpdateProgress={handleUpdateProgress}
                  onClueSolved={handleClueSolved}
                  onMistake={handleMistake}
                  onUseHint={handleUseHint}
                  onCaseCompleted={handleCaseCompleted}
                  onToggleFontScale={() =>
                    setSaveData((prev) => ({
                      ...prev,
                      fontScale: prev.fontScale === 'normal' ? 'large' : 'normal',
                    }))
                  }
                  onGoToMap={() => setScreen('map')}
                  onNextCase={() => {
                    if (nextCase) handleSelectCase(nextCase.id);
                  }}
                  onOpenHelp={() => setHowToPlayOpen(true)}
                  onAgentFeedback={(message, mood) => setAgentState({ message, mood })}
                  onGlossary={(entryId, kind) => handleGlossary(activeCase.id, entryId, kind)}
                  onSecretTap={handleSecretTap}
                  coldInfo={saveData.coldCases?.[activeCase.id] || null}
                  coldHint={coldCaseHint(activeCase, activeProgress.stage)}
                  onShelveCase={() => {
                    setSaveData((prev) => ({
                      ...prev,
                      coldCases: {
                        ...(prev.coldCases || {}),
                        [activeCase.id]: {
                          since: new Date().toISOString(),
                          mistakes: activeProgress.mistakesCount,
                        },
                      },
                    }));
                    setAgentState({
                      message: say("Дело ушло в «холодные». Вернись к нему позже — я подготовлю новую подсказку."),
                      mood: 'guiding',
                    });
                    setScreen('map');
                  }}
                />
              )}

              {screen === 'map' && (
                <VillageMap
                  saveData={saveData}
                  demo={demo}
                  onToggleDemo={toggleDemo}
                  onBuild={(i,b)=>setSaveData(prev=>build(prev,i,b,demo))}
                  onFinishLead={(lead,answer,proof)=>setSaveData(prev=>finishLead(prev,lead,answer,proof,demo))}
                  onSelectCase={handleSelectCase}
                  onOpenSecret={() => setSecretOpen(true)}
                />
              )}

              {screen === 'archive' && (
                <ArchiveView
                  saveData={saveData}
                  onToggleFontScale={() =>
                    setSaveData((prev) => ({
                      ...prev,
                      fontScale: prev.fontScale === 'normal' ? 'large' : 'normal',
                    }))
                  }
                  onToggleArchive={(caseId, docId) => {
                    setSaveData((prev) => {
                      const prog =
                        prev.caseProgress[caseId] || createInitialCaseProgress();
                      const exists = prog.archivedDocIds.includes(docId);
                      return {
                        ...prev,
                        caseProgress: {
                          ...prev.caseProgress,
                          [caseId]: {
                            ...prog,
                            archivedDocIds: exists
                              ? prog.archivedDocIds.filter((id) => id !== docId)
                              : [...prog.archivedDocIds, docId],
                          },
                        },
                      };
                    });
                  }}
                  onGlossary={handleGlossary}
                  onToggleLineHighlight={(caseId, lineId, color) => {
                    setSaveData((prev) => {
                      const prog =
                        prev.caseProgress[caseId] || createInitialCaseProgress();
                      const nextHl = { ...prog.highlights };
                      if (color === null) delete nextHl[lineId];
                      else nextHl[lineId] = color;
                      return {
                        ...prev,
                        caseProgress: {
                          ...prev.caseProgress,
                          [caseId]: { ...prog, highlights: nextHl },
                        },
                      };
                    });
                  }}
                />
              )}

              {screen === 'teacher' && <TeacherDashboard saveData={player} />}
            </main>

            {screen === 'investigation' && <Agent
              message={agentState.message}
              mood={agentState.mood}
              canRequestHint={
                screen === 'investigation' &&
                (activeProgress.stage === 'facts' ||
                  activeProgress.stage === 'comparison' ||
                  activeProgress.stage === 'accusation')
              }
              soundMuted={saveData.soundMuted}
              onRequestHint={handleRequestMaralHint}
            />}
          </>
        )}

        {askDemo && <FieldDialog title={say("Режим разработчика")} tag={say("Отдельный аул")} kk={kk} close={()=>setAskDemo(false)}>
          <p>{say("Все дома, дела, улики и награды открыты. Монеты бесконечные. Пробуй любые постройки: при выходе вернётся твой обычный аул, а изменения в этом режиме исчезнут.")}</p>
          <button type="button" className="aq-btn aq-main" data-testid="start-developer" onClick={()=>switchProfile(true)}>{say("Включить режим")}</button>
        </FieldDialog>}
        <ResetModal
          isOpen={resetModalOpen}
          language={saveData.language}
          soundMuted={saveData.soundMuted}
          onCancel={() => setResetModalOpen(false)}
          onConfirmReset={handleFullReset}
        />

        <HowToPlayModal
          isOpen={howToPlayOpen}
          soundMuted={saveData.soundMuted}
          onClose={() => setHowToPlayOpen(false)}
        />
        <SecretB04
          open={secretOpen}
          solved={Boolean(saveData.secretB04?.solved)}
          soundMuted={saveData.soundMuted}
          onClose={() => setSecretOpen(false)}
          onSolve={(answerId) => {
            setSaveData((prev) => ({
              ...prev,
              xp: prev.xp + 50,
              secretB04: { unlocked: true, solved: true, answerId },
            }));
            setAgentState({
              message: say("Ты раскрыл тайну «Б-04»! Золотая печать теперь на карте аула."),
              mood: 'celebrating',
            });
          }}
        />
        <NetBanner />
      </div>
    </MotionConfig>
  );
}
