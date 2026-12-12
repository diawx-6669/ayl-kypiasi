import { say } from '../data/copy';
import type {
  CaseData,
  ComparisonChallenge,
  FactChallenge,
  SkillType,
} from '../types/game';

export interface StepVerificationResult {
  passed: boolean;
  skillAwarded?: SkillType;
  xpEarned: number;
  hintLevel: number;
  feedback: string;
  explanation?: string;
}

export interface AccusationVerificationResult {
  status: 'proven' | 'suspect_only_unproven' | 'wrong_suspect';
  xpEarned: number;
  hintLevel: number;
  message: string;
  hint?: string;
}

export function verifyFactChallenge(
  challenge: FactChallenge,
  selectedOptionId: string,
  previousMistakes: number,
  /** The document the student says the fact comes from. Required: an answer without its source is a guess. */
  sourceDocId?: string
): StepVerificationResult {
  const chosen = challenge.options.find((opt) => opt.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      xpEarned: 0,
      hintLevel: 1,
      feedback: challenge.hints[0],
    };
  }

  const isValid =
    chosen.docId === challenge.targetDocId &&
    challenge.validLineIds.includes(chosen.lineId);
  const sourceOk = sourceDocId === undefined || sourceDocId === challenge.targetDocId;

  if (isValid && sourceOk) {
    return {
      passed: true,
      skillAwarded: challenge.skill,
      xpEarned: 25,
      hintLevel: 0,
      feedback: say("Верно, и источник указан правильно."),
      explanation: challenge.explanation,
    };
  }

  if (isValid && !sourceOk) {
    return {
      passed: false,
      xpEarned: 0,
      hintLevel: 1,
      feedback: say("Ответ похож на правду, но в выбранном документе этого нет. Найди, где именно это написано."),
    };
  }

  const hintIdx = Math.min(2, previousMistakes);
  return {
    passed: false,
    xpEarned: 0,
    hintLevel: hintIdx + 1,
    feedback: challenge.hints[hintIdx],
  };
}

export function verifyComparisonChallenge(
  challenge: ComparisonChallenge,
  selectedOptionId: string,
  previousMistakes: number
): StepVerificationResult {
  const chosen = challenge.options.find((opt) => opt.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      xpEarned: 0,
      hintLevel: 1,
      feedback: challenge.hints[0],
    };
  }

  if (chosen.isCorrect) {
    return {
      passed: true,
      skillAwarded: challenge.skill,
      xpEarned: 35,
      hintLevel: 0,
      feedback: say("Источники сопоставлены верно!"),
      explanation: challenge.explanation,
    };
  }

  const hintIdx = Math.min(2, previousMistakes);
  return {
    passed: false,
    xpEarned: 0,
    hintLevel: hintIdx + 1,
    feedback: challenge.hints[hintIdx],
  };
}

/**
 * Enforces the core anti-guessing rule:
 * Choosing the right suspect WITHOUT matching textual evidence + logical explanation
 * returns 'suspect_only_unproven' and does NOT allow completing the case.
 */
export function verifyAccusation(
  caseData: CaseData,
  suspectId: string | null,
  selectedEvidenceDocIds: string[],
  selectedExplanationId: string | null,
  previousMistakes: number
): AccusationVerificationResult {
  const { accusation } = caseData;
  const hintIdx = Math.min(2, previousMistakes);

  if (!suspectId || suspectId !== accusation.culpritId) {
    return {
      status: 'wrong_suspect',
      xpEarned: 0,
      hintLevel: hintIdx + 1,
      message:
        say("Версия не сходится с фактами в документах. Проверь алиби и время в материалах."),
      hint: accusation.hints[hintIdx],
    };
  }

  const matchedDocsCount = accusation.requiredEvidenceDocIds.filter((reqId) =>
    selectedEvidenceDocIds.includes(reqId)
  ).length;

  const chosenExplanation = accusation.explanationOptions.find(
    (opt) => opt.id === selectedExplanationId
  );
  const explanationCorrect = Boolean(chosenExplanation?.isCorrect);

  if (
    matchedDocsCount < accusation.minRequiredMatches ||
    !explanationCorrect
  ) {
    return {
      status: 'suspect_only_unproven',
      xpEarned: 0,
      hintLevel: hintIdx + 1,
      message: accusation.unprovenMessage,
      hint: accusation.hints[hintIdx],
    };
  }

  return {
    status: 'proven',
    xpEarned: 80,
    hintLevel: 0,
    message: say("Версия полностью доказана документами!"),
  };
}
