import type { PlayerSaveData } from '../types/game';

/**
 * Returns local calendar date in YYYY-MM-DD format.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns number of whole calendar days between two YYYY-MM-DD dates (b - a).
 */
export function diffCalendarDays(fromDateStr: string, toDateStr: string): number {
  const [fy, fm, fd] = fromDateStr.split('-').map(Number);
  const [ty, tm, td] = toDateStr.split('-').map(Number);
  if (!fy || !fm || !fd || !ty || !tm || !td) return 999;
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / (1000 * 60 * 60 * 24));
}

/**
 * Checks whether an existing streak is still active on login.
 * If more than 1 day has elapsed since lastLoginDate without solving a clue, resets streakCount to 0.
 */
export function evaluateLoginStreak(
  saveData: PlayerSaveData,
  todayStr: string = getLocalDateString()
): PlayerSaveData {
  if (!saveData.lastLoginDate) {
    return saveData;
  }
  const daysElapsed = diffCalendarDays(saveData.lastLoginDate, todayStr);
  if (daysElapsed > 1 && saveData.streakCount > 0) {
    return {
      ...saveData,
      streakCount: 0,
    };
  }
  return saveData;
}

/**
 * Updates streakCount and lastLoginDate when the student successfully solves a clue.
 * - First clue ever or after a gap (>1 day): streakCount becomes 1.
 * - Solved yesterday (1 day gap): streakCount increments by 1.
 * - Already solved today (0 days): preserves current streakCount (min 1).
 */
export function updateStreakOnClueSolved(
  saveData: PlayerSaveData,
  todayStr: string = getLocalDateString()
): { saveData: PlayerSaveData; streakIncreased: boolean } {
  const prevDate = saveData.lastLoginDate;
  if (!prevDate) {
    return {
      saveData: {
        ...saveData,
        lastLoginDate: todayStr,
        streakCount: 1,
      },
      streakIncreased: true,
    };
  }

  const daysElapsed = diffCalendarDays(prevDate, todayStr);
  if (daysElapsed === 0) {
    const nextCount = Math.max(1, saveData.streakCount);
    return {
      saveData: {
        ...saveData,
        lastLoginDate: todayStr,
        streakCount: nextCount,
      },
      streakIncreased: saveData.streakCount === 0,
    };
  }

  if (daysElapsed === 1) {
    return {
      saveData: {
        ...saveData,
        lastLoginDate: todayStr,
        streakCount: saveData.streakCount + 1,
      },
      streakIncreased: true,
    };
  }

  // Gap > 1 day or clock jumped backwards: restart streak at 1
  return {
    saveData: {
      ...saveData,
      lastLoginDate: todayStr,
      streakCount: 1,
    },
    streakIncreased: true,
  };
}
