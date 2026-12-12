import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Compass, Lock, Play, Star, ShieldAlert, Snowflake } from 'lucide-react';
import type { PlayerSaveData } from '../types/game';
import { SEASON_CASES, VILLAGE_LOCATIONS } from '../data/cases';
import { playClick, playLevelEnter } from '../utils/soundFx';
import { GoldSeal } from './SecretB04';
import { Aul3D } from './Aul3D';

interface VillageMapProps {
  saveData: PlayerSaveData;
  onSelectCase: (caseId: string) => void;
  onOpenSecret?: () => void;
}

interface SagaNode {
  number: number;
  caseId?: string;
  title: string;
  x: number;
  y: number;
  isBoss?: boolean;
}

const DESKTOP_SAGA_NODES: SagaNode[] = [
  { number: 1, caseId: 'case_01_school_funds', title: 'Школа', x: 10, y: 40 },
  { number: 2, caseId: 'case_02_fake_schedule', title: 'Мост', x: 21, y: 66 },
  { number: 3, caseId: 'case_03_missing_water', title: 'Родник', x: 34, y: 43 },
  { number: 4, title: 'Столовая', x: 45, y: 72 },
  { number: 5, title: 'Медпункт', x: 56, y: 52 },
  { number: 6, title: 'Клуб', x: 64, y: 27 },
  { number: 7, title: 'Почта', x: 75, y: 38 },
  { number: 8, title: 'Старый склад', x: 83, y: 66 },
  { number: 9, title: 'Архив аула', x: 91, y: 48 },
  { number: 10, title: 'Тайна «Б-04»', x: 88, y: 22, isBoss: true },
];

const MOBILE_SAGA_NODES: SagaNode[] = [
  { number: 1, caseId: 'case_01_school_funds', title: 'Школа', x: 22, y: 17 },
  { number: 2, caseId: 'case_02_fake_schedule', title: 'Мост', x: 52, y: 24 },
  { number: 3, caseId: 'case_03_missing_water', title: 'Родник', x: 78, y: 34 },
  { number: 4, title: 'Столовая', x: 54, y: 45 },
  { number: 5, title: 'Медпункт', x: 24, y: 51 },
  { number: 6, title: 'Клуб', x: 24, y: 68 },
  { number: 7, title: 'Почта', x: 56, y: 69 },
  { number: 8, title: 'Склад', x: 80, y: 75 },
  { number: 9, title: 'Архив', x: 54, y: 88 },
  { number: 10, title: 'Тайна «Б-04»', x: 22, y: 87, isBoss: true },
];

const SEEN_KEY = 'auyl_seen_restored_v1';

/** Gold sparks + expanding ring when a building is restored for the first time. */
const RestoreBurst: React.FC = () => {
  const sparks = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const d = 34 + (i % 3) * 12;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 4 + (i % 3) * 2, c: i % 2 ? '#9ecaff' : '#c0cfe2' };
  });
  return (
    <span className="absolute left-1/2 top-1/2 pointer-events-none z-10" aria-hidden="true">
      <motion.span
        className="absolute rounded-full border-2 border-amber-300"
        style={{ width: 40, height: 40, left: -20, top: -20 }}
        initial={{ scale: 0.4, opacity: 0.9 }}
        animate={{ scale: 3.2, opacity: 0 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
      />
      {sparks.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{ width: p.s, height: p.s, left: -p.s / 2, top: -p.s / 2, background: p.c, boxShadow: '0 0 8px #9ecaff' }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
          animate={{ x: p.x, y: p.y + 10, opacity: [0, 1, 0], scale: [0.4, 1.2, 0.6] }}
          transition={{ duration: 1.2, delay: 0.35 + (i % 4) * 0.04, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
    </span>
  );
};

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

export const VillageMap: React.FC<VillageMapProps> = ({ saveData, onSelectCase, onOpenSecret }) => {
  const secret = saveData.secretB04;
  const isMobile = useIsMobileViewport();
  const [enteringNode, setEnteringNode] = useState<{
    caseId: string;
    x: number;
    y: number;
  } | null>(null);

  const restoredCount = saveData.restoredLocations.length;
  // Cases whose restoration the player has not "seen" yet → play a burst once
  const [freshIds] = useState<string[]>(() => {
    try {
      const seen: string[] = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
      return saveData.completedCases.filter((id) => !seen.includes(id));
    } catch {
      return [];
    }
  });
  useEffect(() => {
    if (!freshIds.length) return;
    const t = window.setTimeout(() => {
      try {
        const seen: string[] = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
        localStorage.setItem(SEEN_KEY, JSON.stringify(Array.from(new Set([...seen, ...freshIds]))));
      } catch {
        /* ignore */
      }
    }, 1600);
    return () => window.clearTimeout(t);
  }, [freshIds]);
  const playableIds = new Set(SEASON_CASES.map((c) => c.id));
  const activeNodes = isMobile ? MOBILE_SAGA_NODES : DESKTOP_SAGA_NODES;

  const getCaseStars = (caseId: string): number => {
    if (!saveData.completedCases.includes(caseId)) return 0;
    const prog = saveData.caseProgress[caseId];
    if (prog && prog.hintsCount === 0) return 3;
    if (prog && prog.mistakesCount <= 1) return 2;
    return 1;
  };

  const triggerZoomEnter = (caseId: string, x = 22, y = 48) => {
    if (enteringNode) return;
    playLevelEnter(saveData.soundMuted);
    setEnteringNode({ caseId, x, y });
    window.setTimeout(() => {
      onSelectCase(caseId);
    }, 360);
  };

  return (
    <div className="flex-1 min-h-0 w-full native-scroll">
      <div className="max-w-[1440px] mx-auto px-3.5 py-4 sm:px-6 md:py-6 pb-[250px] md:pb-[200px]">
      {/* Header & Clean Unboxed Progress Counter */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#4F6266] mb-0.5">
            <span>Сезон 1</span>
            <span aria-hidden="true">·</span>
            <span>Карта маршрута аула Көктал</span>
          </div>
          <h1 className="font-display font-bold text-xl sm:text-2xl md:text-3xl text-[#18272C]">
            Путь следователя
          </h1>
        </div>

        <div className="w-full sm:w-64">
          <div className="flex items-center justify-between text-xs font-semibold text-[#18272C] mb-1">
            <span>Восстановлено мест</span>
            <span className="font-mono-tabular text-teal-800">
              {restoredCount} / {VILLAGE_LOCATIONS.length}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#c0cfe2] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${Math.round((restoredCount / VILLAGE_LOCATIONS.length) * 100)}%`,
              }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-teal-700 rounded-full"
            />
          </div>
        </div>
      </div>

      <Aul3D saveData={saveData} onOpen={(id) => triggerZoomEnter(id)} />

      <div className="flex items-center gap-3 mb-2 mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#47545c]"><span className="h-px w-6 bg-[#c8202b]" />Схема маршрута</div>

      {/* Zero-Scroll Illustrated Parchment Saga Progression Map */}
      <div className="relative rounded-2xl border-2 border-[#95a9c1] bg-[#dce7f4] overflow-hidden shadow-md mb-6">
        <motion.div
          animate={enteringNode ? { scale: 1.88 } : { scale: 1 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          style={
            enteringNode
              ? { transformOrigin: `${enteringNode.x}% ${enteringNode.y}%` }
              : { transformOrigin: '50% 50%' }
          }
          className="relative w-full h-[500px] md:h-[430px] select-none overflow-hidden"
        >
          {isMobile ? (
            /* Mobile Portrait Topographic Parchment Terrain SVG (Zero horizontal scroll) */
            <svg
              viewBox="0 0 400 500"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="parchmentVignetteMobile" cx="50%" cy="50%" r="72%">
                  <stop offset="0%" stopColor="#dce7f4" />
                  <stop offset="72%" stopColor="#c0cfe2" />
                  <stop offset="100%" stopColor="#95a9c1" />
                </radialGradient>
                <linearGradient id="steppeRiverMobile" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#639FA3" />
                  <stop offset="100%" stopColor="#4A8388" />
                </linearGradient>
              </defs>

              <rect width="400" height="500" fill="url(#parchmentVignetteMobile)" />

              {/* Topographic contour areas */}
              <path
                d="M-20 70 Q120 35 230 65 T420 50 L420 0 L-20 0 Z"
                fill="#c0cfe2"
                opacity="0.6"
              />
              <path
                d="M-20 465 Q160 420 290 460 T420 440 L420 510 L-20 510 Z"
                fill="#c0cfe2"
                opacity="0.55"
              />

              {/* Steppe Stream + Wooden Footbridge between nodes 2 and 3 */}
              <path
                d="M275 0 C255 95, 290 155, 230 220 C170 285, 340 315, 305 500"
                fill="none"
                stroke="#95a9c1"
                strokeWidth="26"
                strokeLinecap="round"
              />
              <path
                d="M275 0 C255 95, 290 155, 230 220 C170 285, 340 315, 305 500"
                fill="none"
                stroke="url(#steppeRiverMobile)"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <g transform="translate(262, 145) rotate(24)">
                <rect x="-18" y="-9" width="36" height="18" rx="3" fill="#516680" stroke="#243852" strokeWidth="1.8" />
                <line x1="-10" y1="-9" x2="-10" y2="9" stroke="#243852" strokeWidth="1.4" />
                <line x1="0" y1="-9" x2="0" y2="9" stroke="#243852" strokeWidth="1.4" />
                <line x1="10" y1="-9" x2="10" y2="9" stroke="#243852" strokeWidth="1.4" />
              </g>

              {/* Tree clusters placed away from nodes */}
              {[
                [48, 175], [76, 185], [348, 92], [368, 250], [160, 295], [188, 304], [352, 445],
              ].map(([tx, ty], i) => (
                <g key={i} transform={`translate(${tx}, ${ty})`}>
                  <ellipse cx="0" cy="11" rx="10" ry="4" fill="#516680" opacity="0.45" />
                  <circle cx="-5" cy="2" r="9" fill="#8D9867" stroke="#4A5434" strokeWidth="1.4" />
                  <circle cx="5" cy="3" r="8" fill="#7B8757" stroke="#4A5434" strokeWidth="1.4" />
                  <circle cx="0" cy="-5" r="9" fill="#9DA775" stroke="#4A5434" strokeWidth="1.4" />
                </g>
              ))}

              {/* Serpentine Winding Trail connecting all 10 mobile nodes */}
              <path
                d="M88 85 C140 85, 165 112, 208 120 C268 130, 305 142, 312 170 C318 200, 265 215, 216 225 C155 235, 108 232, 96 255 C84 282, 82 325, 96 340 C122 365, 175 342, 224 345 C272 348, 314 352, 320 375 C328 408, 275 435, 216 440 C165 445, 125 440, 88 435"
                fill="none"
                stroke="#95a9c1"
                strokeWidth="22"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M88 85 C140 85, 165 112, 208 120 C268 130, 305 142, 312 170 C318 200, 265 215, 216 225 C155 235, 108 232, 96 255 C84 282, 82 325, 96 340 C122 365, 175 342, 224 345 C272 348, 314 352, 320 375 C328 408, 275 435, 216 440 C165 445, 125 440, 88 435"
                fill="none"
                stroke="#243852"
                strokeWidth="3"
                strokeDasharray="8 7"
                strokeLinecap="round"
              />

              {/* Parchment Region Banner */}
              <g transform="translate(200, 28)">
                <path
                  d="M-76 -12 L76 -12 L68 0 L76 12 L-76 12 L-68 0 Z"
                  fill="#dce7f4"
                  stroke="#243852"
                  strokeWidth="1.6"
                />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fill="#243852"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="Literata Variable, Georgia, serif"
                >
                  АУЛ КӨКТАЛ
                </text>
              </g>
            </svg>
          ) : (
            /* Desktop Landscape Topographic Parchment Terrain SVG */
            <svg
              viewBox="0 0 1000 520"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="parchmentVignette" cx="50%" cy="50%" r="70%">
                  <stop offset="0%" stopColor="#dce7f4" />
                  <stop offset="72%" stopColor="#c0cfe2" />
                  <stop offset="100%" stopColor="#95a9c1" />
                </radialGradient>
                <linearGradient id="steppeRiver" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#639FA3" />
                  <stop offset="100%" stopColor="#4A8388" />
                </linearGradient>
              </defs>

              {/* Parchment base */}
              <rect width="1000" height="520" fill="url(#parchmentVignette)" />

              {/* Subtle topographic contour rings */}
              <path
                d="M-30 130 Q180 70 390 120 T840 90 L1030 110 L1030 0 L-30 0 Z"
                fill="#c0cfe2"
                opacity="0.65"
              />
              <path
                d="M120 470 Q320 400 520 450 T960 420 L1030 530 L-20 530 Z"
                fill="#c0cfe2"
                opacity="0.55"
              />

              {/* Steppe Stream + Wooden Footbridge */}
              <path
                d="M360 0 C395 110, 290 210, 320 315 C345 395, 250 450, 225 520"
                fill="none"
                stroke="#95a9c1"
                strokeWidth="34"
                strokeLinecap="round"
              />
              <path
                d="M360 0 C395 110, 290 210, 320 315 C345 395, 250 450, 225 520"
                fill="none"
                stroke="url(#steppeRiver)"
                strokeWidth="24"
                strokeLinecap="round"
              />
              {/* Wooden bridge planks near node 2 -> 3 */}
              <g transform="translate(278, 260) rotate(-28)">
                <rect x="-24" y="-12" width="48" height="24" rx="3" fill="#516680" stroke="#243852" strokeWidth="2" />
                <line x1="-14" y1="-12" x2="-14" y2="12" stroke="#243852" strokeWidth="1.5" />
                <line x1="0" y1="-12" x2="0" y2="12" stroke="#243852" strokeWidth="1.5" />
                <line x1="14" y1="-12" x2="14" y2="12" stroke="#243852" strokeWidth="1.5" />
              </g>

              {/* Hand-drawn Tree Groves */}
              {[
                [170, 120], [205, 110], [235, 130], [185, 148],
                [465, 150], [495, 140], [525, 158], [485, 178],
                [695, 275], [730, 265], [715, 305], [755, 290],
                [560, 415], [595, 405], [630, 425], [80, 360], [115, 375],
              ].map(([tx, ty], i) => (
                <g key={i} transform={`translate(${tx}, ${ty})`}>
                  <ellipse cx="0" cy="14" rx="13" ry="5" fill="#516680" opacity="0.45" />
                  <circle cx="-6" cy="2" r="12" fill="#8D9867" stroke="#4A5434" strokeWidth="1.6" />
                  <circle cx="7" cy="4" r="10" fill="#7B8757" stroke="#4A5434" strokeWidth="1.6" />
                  <circle cx="0" cy="-6" r="11" fill="#9DA775" stroke="#4A5434" strokeWidth="1.6" />
                </g>
              ))}

              {/* Winding Dirt Trail under the dashed path */}
              <path
                d="M100 208 C140 310, 170 355, 210 343 C275 322, 290 245, 340 223 C405 196, 405 385, 450 374 C500 362, 520 295, 560 270 C605 242, 600 155, 640 140 C695 120, 715 170, 750 198 C795 232, 795 348, 830 343 C875 336, 900 275, 910 250 C920 215, 900 145, 880 114"
                fill="none"
                stroke="#95a9c1"
                strokeWidth="26"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Crisp Cartographer Ink Trail */}
              <path
                d="M100 208 C140 310, 170 355, 210 343 C275 322, 290 245, 340 223 C405 196, 405 385, 450 374 C500 362, 520 295, 560 270 C605 242, 600 155, 640 140 C695 120, 715 170, 750 198 C795 232, 795 348, 830 343 C875 336, 900 275, 910 250 C920 215, 900 145, 880 114"
                fill="none"
                stroke="#243852"
                strokeWidth="3.5"
                strokeDasharray="9 8"
                strokeLinecap="round"
              />

              {/* Parchment Region Banner */}
              <g transform="translate(465, 62)">
                <path
                  d="M-85 -14 L85 -14 L76 0 L85 14 L-85 14 L-76 0 Z"
                  fill="#dce7f4"
                  stroke="#243852"
                  strokeWidth="1.8"
                />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fill="#243852"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="Literata Variable, Georgia, serif"
                >
                  АУЛ КӨКТАЛ
                </text>
              </g>

              {/* Compass Rose Bottom-Left */}
              <g transform="translate(60, 462)" opacity="0.68">
                <circle cx="0" cy="0" r="22" fill="none" stroke="#243852" strokeWidth="1.4" />
                <polygon points="0,-18 4,-4 0,-7 -4,-4" fill="#243852" />
                <polygon points="0,18 4,4 0,7 -4,4" fill="#516680" />
                <polygon points="-18,0 -4,-4 -7,0 -4,4" fill="#516680" />
                <polygon points="18,0 4,-4 7,0 4,4" fill="#516680" />
              </g>
            </svg>
          )}

          {/* Interactive Level Medallions along the Winding Path */}
          {activeNodes.map((node) => {
            const isPlayable = Boolean(node.caseId && playableIds.has(node.caseId));
            const isCompleted = Boolean(
              node.caseId && saveData.completedCases.includes(node.caseId)
            );
            const isCurrent = Boolean(
              node.caseId && saveData.currentCaseId === node.caseId
            );
            const stars = node.caseId ? getCaseStars(node.caseId) : 0;
            const isCold = Boolean(node.caseId && !isCompleted && saveData.coldCases?.[node.caseId]);

            if (node.isBoss && secret?.unlocked) {
              return (
                <div
                  key={node.number}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                >
                  <motion.button
                    type="button"
                    data-testid="map-secret-b04"
                    whileHover={{ scale: 1.1, rotate: -6 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => {
                      playClick(saveData.soundMuted);
                      onOpenSecret?.();
                    }}
                    aria-label={secret.solved ? 'Тайна «Б-04» — раскрыта' : 'Секретное дело «Тайна Б-04»'}
                    className="relative cursor-pointer drop-shadow-[0_6px_14px_rgba(201,162,74,0.55)]"
                  >
                    <GoldSeal className={`w-14 h-14 md:w-[72px] md:h-[72px] ${secret.solved ? '' : 'animate-pulse'}`} />
                  </motion.button>
                  <span className="mt-1 px-1.5 md:px-2 py-0.5 rounded bg-[#0D1B22] border border-amber-400 text-[9px] md:text-[10px] font-bold text-amber-300 shadow-sm whitespace-nowrap">
                    {secret.solved ? 'Б-04 · раскрыто' : 'Секретное дело'}
                  </span>
                </div>
              );
            }

            if (node.isBoss) {
              return (
                <div
                  key={node.number}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                >
                  <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-[#18272C] border-[3px] border-amber-500 shadow-lg flex flex-col items-center justify-center text-amber-200">
                    <ShieldAlert className="w-5 h-5 md:w-6 md:h-6 text-amber-400" aria-hidden="true" />
                    <span className="font-mono-tabular text-[9px] md:text-[10px] font-bold tracking-wider">
                      Б-04
                    </span>
                  </div>
                  <span className="mt-1 px-1.5 md:px-2 py-0.5 rounded bg-[#e9f0f9]/95 border border-[#95a9c1] text-[9px] md:text-[10px] font-bold text-[#243852] shadow-sm whitespace-nowrap">
                    {node.title}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={node.number}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              >
                {/* 3-Star Rating Bar above Playable Nodes */}
                {isPlayable && (
                  <div
                    aria-label={`${stars} из 3 звёзд`}
                    className="flex items-center gap-0.5 mb-0.5 md:mb-1 px-1.5 py-0.5 rounded-full bg-[#243852]/75"
                  >
                    {[1, 2, 3].map((sIdx) => (
                      <Star
                        key={sIdx}
                        className={`w-2.5 h-2.5 md:w-3 md:h-3 ${
                          sIdx <= stars
                            ? 'text-amber-300 fill-amber-400'
                            : 'text-white/30'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                )}

                {/* Active Player Pin beside Current Level */}
                {isCurrent && (
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -top-6 -right-3 md:-top-8 md:-right-4 w-6 h-6 md:w-7 md:h-7 rounded-full border-2 border-white shadow-md overflow-hidden bg-[#18272C] pointer-events-none"
                  >
                    <img
                      src="/img/maral_apai_portrait.webp"
                      alt="Текущее дело"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </motion.div>
                )}

                {isCompleted && node.caseId && freshIds.includes(node.caseId) && <RestoreBurst />}
                {isCold && (
                  <span
                    className="absolute -top-1 -left-2 z-10 w-6 h-6 rounded-full bg-sky-600 border-2 border-white text-white flex items-center justify-center shadow"
                    title="Холодное дело"
                    aria-hidden="true"
                  >
                    <Snowflake className="w-3.5 h-3.5" />
                  </span>
                )}
                {/* Tactile Numbered Medallion */}
                <motion.button
                  type="button"
                  data-testid={node.caseId ? `map-node-${node.number}` : undefined}
                  disabled={!isPlayable}
                  whileHover={isPlayable ? { scale: 1.12, y: -2 } : undefined}
                  whileTap={isPlayable ? { scale: 0.9 } : undefined}
                  onClick={() => {
                    if (node.caseId && isPlayable) {
                      triggerZoomEnter(node.caseId, node.x, node.y);
                    }
                  }}
                  aria-label={
                    isPlayable
                      ? `Дело ${node.number}: ${node.title}${isCold ? ' (холодное дело)' : ''}`
                      : `${node.title} — откроется позже`
                  }
                  className={`w-10 h-10 md:w-12 md:h-12 rounded-full border-[3px] font-display font-bold text-base md:text-lg flex items-center justify-center shadow-md transition-colors ${
                    isCompleted
                      ? 'bg-emerald-600 border-amber-300 text-white cursor-pointer'
                      : isCurrent
                      ? 'bg-amber-500 border-[#f5f9ff] text-[#0D1B22] cursor-pointer ring-4 ring-amber-400/50'
                      : isPlayable
                      ? 'bg-[#18272C] border-amber-400 text-white cursor-pointer hover:bg-[#1D3A43]'
                      : 'bg-[#c0cfe2] border-[#516680] text-[#243852] cursor-not-allowed'
                  }`}
                >
                  {isPlayable ? (
                    <span>{node.number}</span>
                  ) : (
                    <Lock className="w-3.5 h-3.5 md:w-4 md:h-4" aria-hidden="true" />
                  )}
                </motion.button>

                {/* Uncluttered Parchment Ribbon Title */}
                <span className="mt-0.5 md:mt-1 px-1.5 md:px-2 py-0.5 rounded bg-[#e9f0f9]/95 border border-[#95a9c1] text-[10px] md:text-[11px] font-bold text-[#243852] shadow-sm whitespace-nowrap">
                  {node.title}
                </span>
              </div>
            );
          })}

          {/* Paper Aperture Transition Overlay during Zoom-In Level Entry */}
          {enteringNode && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.92 }}
              transition={{ duration: 0.34, ease: 'easeIn' }}
              className="absolute inset-0 z-30 paper-grain-overlay pointer-events-none"
            />
          )}
        </motion.div>

        {/* Clean Mobile Instruction Footer (no swipe needed!) */}
        <div className="md:hidden px-3 py-2 bg-[#c0cfe2] border-t border-[#95a9c1] flex items-center gap-1.5 text-[11px] font-semibold text-[#243852]">
          <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Нажми на медальон 1–3, чтобы войти в дело</span>
        </div>
      </div>

      {/* Mobile-First Thumb Case Dossier Cards */}
      <h2 className="font-display font-bold text-lg text-[#18272C] mb-3">
        Доступные расследования
      </h2>
      {secret?.unlocked && (
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          onClick={() => {
            playClick(saveData.soundMuted);
            onOpenSecret?.();
          }}
          className="w-full mb-3.5 flex items-center gap-3 text-left rounded-xl bg-[#0D1B22] text-[#e9f0f9] border border-amber-400/50 p-3.5 cursor-pointer"
        >
          <GoldSeal className="w-12 h-12 shrink-0" />
          <span className="min-w-0">
            <span className="block font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-amber-400">
              Секретное дело
            </span>
            <span className="block font-display font-bold text-base">Тайна «Б-04»: опись папки</span>
            <span className="block text-xs text-white/70">
              {secret.solved ? 'Раскрыто · золотая печать получена' : 'Для самых внимательных · 3 документа, 1 вопрос'}
            </span>
          </span>
        </motion.button>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {SEASON_CASES.map((c) => {
          const isCompleted = saveData.completedCases.includes(c.id);
          const stars = getCaseStars(c.id);
          const loc = VILLAGE_LOCATIONS.find((l) => l.caseId === c.id);
          const cold = !isCompleted ? saveData.coldCases?.[c.id] : undefined;

          return (
            <motion.div
              key={c.id}
              whileHover={{ y: -2 }}
              data-testid={cold ? 'cold-case-card' : undefined}
              className={`rounded-xl border p-4 flex flex-col justify-between shadow-sm relative overflow-hidden ${
                cold
                  ? 'bg-gradient-to-br from-sky-50 via-[#eef5f8] to-[#dcebf2] border-sky-300'
                  : 'paper-surface border-[#c0cfe2]'
              }`}
            >
              {cold && (
                <Snowflake className="absolute -right-4 -bottom-4 w-24 h-24 text-sky-200/70 pointer-events-none" aria-hidden="true" />
              )}
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#4F6266] mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-[#18272C]">Дело {c.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{c.gradeLevel} класс</span>
                  </div>
                  <div className="flex items-center gap-1 font-semibold">
                    {isCompleted ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span className="text-emerald-800">{stars}/3 ★</span>
                      </>
                    ) : cold ? (
                      <span className="inline-flex items-center gap-1 text-sky-800">
                        <Snowflake className="w-3.5 h-3.5" aria-hidden="true" /> Холодное дело
                      </span>
                    ) : (
                      <span className="text-amber-800">Открыто</span>
                    )}
                  </div>
                </div>

                <h3 className="font-display font-bold text-base text-[#18272C] mb-1">
                  {c.title}
                </h3>
                <p className="text-xs text-[#3E5257] leading-relaxed mb-4">
                  {c.readingFocus}
                </p>
                {cold && (
                  <p className="relative text-xs font-semibold text-sky-900 bg-white/70 rounded-lg px-2.5 py-2 mb-3 border border-sky-200">
                    Вернись — дело ждёт с новой подсказкой. Ошибок было: {cold.mistakes}.
                  </p>
                )}
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  playClick(saveData.soundMuted);
                  triggerZoomEnter(c.id, loc?.x || 25, loc?.y || 45);
                }}
                className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  isCompleted
                    ? 'bg-[#dce7f4] hover:bg-[#c0cfe2] text-[#18272C]'
                    : 'bg-[#18272C] hover:bg-[#1D3A43] text-white'
                }`}
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>{isCompleted ? 'Перепройти дело' : cold ? 'Разморозить дело' : 'Войти в дело'}</span>
              </motion.button>
            </motion.div>
          );
        })}
      </div>
      </div>
    </div>
  );
};
