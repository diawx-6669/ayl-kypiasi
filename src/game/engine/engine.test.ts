import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialCaseProgress, createInitialSaveData } from './storage';
import {
  diffCalendarDays,
  evaluateLoginStreak,
  updateStreakOnClueSolved,
} from './streak';
import {
  verifyAccusation,
  verifyComparisonChallenge,
  verifyFactChallenge,
} from './verification';
import { evaluateCaseCompletionBadges } from './achievements';
import { SEASON_CASES } from '../data/cases';

test('diffCalendarDays computes exact whole day differences', () => {
  assert.equal(diffCalendarDays('2026-11-25', '2026-11-26'), 1);
  assert.equal(diffCalendarDays('2026-11-26', '2026-11-26'), 0);
  assert.equal(diffCalendarDays('2026-11-20', '2026-11-26'), 6);
});

test('updateStreakOnClueSolved initializes streak at 1 and sets lastLoginDate', () => {
  const initial = createInitialSaveData('Алихан', 'ru');
  assert.equal(initial.lastLoginDate, null);
  assert.equal(initial.streakCount, 0);

  const first = updateStreakOnClueSolved(initial, '2026-11-25');
  assert.equal(first.saveData.streakCount, 1);
  assert.equal(first.saveData.lastLoginDate, '2026-11-25');
  assert.equal(first.streakIncreased, true);

  // Solving a second clue on the same day keeps streakCount at 1
  const sameDay = updateStreakOnClueSolved(first.saveData, '2026-11-25');
  assert.equal(sameDay.saveData.streakCount, 1);
  assert.equal(sameDay.streakIncreased, false);

  // Solving on the next consecutive day increments streakCount to 2
  const nextDay = updateStreakOnClueSolved(sameDay.saveData, '2026-11-26');
  assert.equal(nextDay.saveData.streakCount, 2);
  assert.equal(nextDay.saveData.lastLoginDate, '2026-11-26');
  assert.equal(nextDay.streakIncreased, true);
});

test('evaluateLoginStreak resets stale streak after missed day and restarts at 1 on next solve', () => {
  const initial = createInitialSaveData('Алихан', 'ru');
  const day1 = updateStreakOnClueSolved(initial, '2026-11-20').saveData;
  const day2 = updateStreakOnClueSolved(day1, '2026-11-21').saveData;
  assert.equal(day2.streakCount, 2);

  // Two days missed -> login evaluation resets streakCount to 0
  const afterGap = evaluateLoginStreak(day2, '2026-11-24');
  assert.equal(afterGap.streakCount, 0);

  // Solving a clue after a gap restarts streak at 1
  const restarted = updateStreakOnClueSolved(afterGap, '2026-11-24');
  assert.equal(restarted.saveData.streakCount, 1);
  assert.equal(restarted.saveData.lastLoginDate, '2026-11-24');
});

test('verifyFactChallenge awards eye skill on exact match and scales hints on mistakes', () => {
  const case1 = SEASON_CASES[0];
  const wrong1 = verifyFactChallenge(case1.factChallenge, 'opt_f1', 0);
  assert.equal(wrong1.passed, false);
  assert.equal(wrong1.hintLevel, 1);
  assert.equal(wrong1.feedback, case1.factChallenge.hints[0]);

  const wrong2 = verifyFactChallenge(case1.factChallenge, 'opt_f3', 1);
  assert.equal(wrong2.passed, false);
  assert.equal(wrong2.hintLevel, 2);
  assert.equal(wrong2.feedback, case1.factChallenge.hints[1]);

  const right = verifyFactChallenge(case1.factChallenge, 'opt_f2', 2);
  assert.equal(right.passed, true);
  assert.equal(right.skillAwarded, 'eye');
  assert.ok(right.xpEarned > 0);
});

test('verifyComparisonChallenge awards mind skill on linking multiple documents', () => {
  const case1 = SEASON_CASES[0];
  const wrong = verifyComparisonChallenge(case1.comparisonChallenge, 'opt_c1', 0);
  assert.equal(wrong.passed, false);

  const right = verifyComparisonChallenge(case1.comparisonChallenge, 'opt_c2', 0);
  assert.equal(right.passed, true);
  assert.equal(right.skillAwarded, 'mind');
});

test('verifyAccusation enforces anti-guessing rule when culprit is picked without proof', () => {
  const case1 = SEASON_CASES[0];

  // Right culprit (Daniyar), NO documents -> must block!
  const guessedOnly = verifyAccusation(
    case1,
    'susp_daniyar',
    [],
    'exp_1',
    0
  );
  assert.equal(guessedOnly.status, 'suspect_only_unproven');
  assert.match(guessedOnly.message, /пока не доказал свою версию/);

  // Right culprit, ONLY 1 evidence doc (needs minRequiredMatches = 2) -> must block!
  const partialDocs = verifyAccusation(
    case1,
    'susp_daniyar',
    ['doc_1_schedule'],
    'exp_1',
    1
  );
  assert.equal(partialDocs.status, 'suspect_only_unproven');

  // Right culprit, valid docs, WRONG explanation -> must block!
  const wrongExplanation = verifyAccusation(
    case1,
    'susp_daniyar',
    ['doc_1_schedule', 'doc_1_witness_alma'],
    'exp_2',
    0
  );
  assert.equal(wrongExplanation.status, 'suspect_only_unproven');

  // Wrong suspect even with docs -> wrong_suspect
  const wrongSuspect = verifyAccusation(
    case1,
    'susp_erlan',
    ['doc_1_schedule', 'doc_1_witness_alma'],
    'exp_1',
    0
  );
  assert.equal(wrongSuspect.status, 'wrong_suspect');

  // Right culprit + required docs + right explanation -> proven!
  const proven = verifyAccusation(
    case1,
    'susp_daniyar',
    ['doc_1_schedule', 'doc_1_witness_alma', 'doc_1_testimony_daniyar'],
    'exp_1',
    0
  );
  assert.equal(proven.status, 'proven');
  assert.ok(proven.xpEarned > 0);
});

test('evaluateCaseCompletionBadges awards no-hint and flawless badges only when hintsCount === 0', () => {
  const case1 = SEASON_CASES[0];
  const initialSave = createInitialSaveData('Алихан', 'ru');
  const cleanProgress = {
    ...createInitialCaseProgress(),
    hintsCount: 0,
    mistakesCount: 0,
  };

  const cleanResult = evaluateCaseCompletionBadges(initialSave, case1, cleanProgress);
  assert.ok(cleanResult.badges.includes('no_hints_case'));
  assert.ok(cleanResult.badges.includes('flawless_case'));
  assert.ok(cleanResult.badges.includes('first_proof'));
  assert.ok(cleanResult.badges.includes(case1.resolution.earnedBadge));
  assert.ok(cleanResult.noHintCases.includes(case1.id));

  const hintedProgress = {
    ...createInitialCaseProgress(),
    hintsCount: 1,
    mistakesCount: 1,
  };
  const hintedResult = evaluateCaseCompletionBadges(initialSave, case1, hintedProgress);
  assert.equal(hintedResult.badges.includes('no_hints_case'), false);
  assert.equal(hintedResult.badges.includes('flawless_case'), false);
  assert.equal(hintedResult.noHintCases.includes(case1.id), false);
  assert.ok(hintedResult.badges.includes('first_proof'));
});
