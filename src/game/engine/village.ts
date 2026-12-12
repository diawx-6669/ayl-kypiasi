import { DESIGNS, PLOTS, KINDS, type Building, type Layout, type Village } from '../../shared/settlement';
import type { PlayerSaveData } from '../types/game';
import { SEASON_CASES, VILLAGE_LOCATIONS } from '../data/cases';
import { LEADS, type Lead } from '../data/leads';
import { ACHIEVEMENT_CATALOG } from './achievements';
import { createInitialCaseProgress } from './storage';

export const START_COINS = 150;
export const CASE_REWARD = 150;
export const LEAD_REWARD = 60;
export const UPGRADE_PRICE = 40;

export function solvedCases(save: PlayerSaveData) {
  return SEASON_CASES.filter(c => save.completedCases.includes(c.id)).length;
}

export function isUnlocked(save: PlayerSaveData, lead: Lead, demo: boolean) {
  return demo || solvedCases(save) >= lead.after;
}

export function correctProof(lead: Lead, answer: number | null, proof: number[]) {
  return answer === lead.answer && proof.length === lead.evidence.length &&
    lead.evidence.every(n => proof.includes(n));
}

export function finishLead(save: PlayerSaveData, lead: Lead, answer: number | null, proof: number[], demo: boolean) {
  if (!isUnlocked(save, lead, demo) || !correctProof(lead, answer, proof)) return save;
  const village = readVillage(save);
  if (village.leads.includes(lead.site)) return save;
  return {
    ...save,
    village: { ...village, leads: [...village.leads, lead.site] },
    restoredLocations: Array.from(new Set([...save.restoredLocations, lead.site])),
  };
}

/** Keep the v1 save compatible. Never trust negative costs or previously stored balances. */
export function readVillage(save: PlayerSaveData): Village {
  const structures: Layout = {};
  PLOTS.forEach((_, i) => {
    const b = save.village?.structures?.[i];
    if (b && KINDS.includes(b.kind)) structures[i] = {
      kind: b.kind, turn: Number.isInteger(b.turn) ? b.turn % 4 : 0, upgraded: b.upgraded === true,
    };
  });
  const answers = save.village?.leads;
  const leads = LEADS.map(l => l.site).filter(id => Array.isArray(answers) && answers.includes(id));
  return { structures, leads };
}

export const value = (b?: Building) => b ? DESIGNS[b.kind].cost + (b.upgraded ? UPGRADE_PRICE : 0) : 0;

/** A solved story / lead pays exactly once, even if revisited, replayed or edited. */
export function balance(save: PlayerSaveData) {
  const { leads, structures } = readVillage(save);
  const earned = START_COINS + solvedCases(save) * CASE_REWARD + leads.length * LEAD_REWARD +
    (save.secretB04?.solved ? LEAD_REWARD : 0);
  return earned - Object.values(structures).reduce((sum, b) => sum + value(b), 0);
}

export function build(save: PlayerSaveData, index: number, next: Building | null, demo: boolean) {
  if (!Number.isInteger(index) || !PLOTS[index]) return save;
  const village = readVillage(save);
  const old = village.structures[index];
  if (next) {
    if (!KINDS.includes(next.kind) || !Number.isInteger(next.turn)) return save;
    if (!demo && (solvedCases(save) < DESIGNS[next.kind].cases || balance(save) + value(old) < value(next))) return save;
    village.structures[index] = { kind: next.kind, turn: next.turn % 4, upgraded: !!next.upgraded };
  } else delete village.structures[index];
  return { ...save, village };
}

/** Never persist this profile. No flags, achievements, or free buildings leak to the player. */
export function makeSandbox(player: PlayerSaveData): PlayerSaveData {
  return {
    ...player,
    skills: { eye: 10, mind: 10, intuition: 10 },
    xp: Math.max(player.xp, 1000),
    restoredLocations: VILLAGE_LOCATIONS.map(l => l.id),
    badges: ACHIEVEMENT_CATALOG.map(b => b.id),
    completedCases: SEASON_CASES.map(c => c.id),
    noHintCases: SEASON_CASES.map(c => c.id),
    coldCases: {},
    caseProgress: Object.fromEntries(SEASON_CASES.map(c => [c.id, {
      ...createInitialCaseProgress(), openedDocIds: c.documents.map(d => d.id),
      factSolved: true, comparisonSolved: true, theorySolved: true,
    }])),
    secretB04: { unlocked: true, solved: false, answerId: null },
    village: { ...readVillage(player), leads: LEADS.map(l => l.site) },
  };
}
