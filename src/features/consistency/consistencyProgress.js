import { CONSISTENCY_CONFIG } from "./consistencyConfig.js";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: CONSISTENCY_CONFIG.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
});

function toLearningDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const parts = dateFormatter.formatToParts(date);
  const part = (type) => parts.find((item) => item.type === type)?.value;
  const year = part("year");
  const month = part("month");
  const day = part("day");

  return year && month && day ? `${year}-${month}-${day}` : null;
}

function dayNumber(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

function uniqueSortedLearningDates(completedAtValues) {
  if (!Array.isArray(completedAtValues)) return [];

  return [...new Set(
    completedAtValues
      .map(toLearningDate)
      .filter(Boolean)
  )].sort();
}

/**
 * Rebuilds progression from completed learning-session timestamps.
 *
 * Only one point is awarded per local calendar day. When a learner returns
 * after at least three missed calendar days, the active tier restarts at
 * Beginner and half of the unfinished points toward the next promotion is
 * retained. The highest tier ever reached remains recorded as a best tier.
 */
export function calculateConsistencyProgress(completedAtValues = []) {
  const learningDates = uniqueSortedLearningDates(completedAtValues);
  const tiers = CONSISTENCY_CONFIG.tiers;
  const lastTierIndex = tiers.length - 1;
  const interval = CONSISTENCY_CONFIG.promotionIntervalPoints;

  let activeTierIndex = 0;
  let highestTierIndex = 0;
  let pointsTowardNextPromotion = 0;
  let resetCount = 0;
  let previousLearningDate = null;

  for (const learningDate of learningDates) {
    if (previousLearningDate) {
      const calendarGap = dayNumber(learningDate) - dayNumber(previousLearningDate);
      const missedDays = Math.max(0, calendarGap - 1);

      if (missedDays >= CONSISTENCY_CONFIG.resetAfterConsecutiveMissedDays) {
        activeTierIndex = 0;
        pointsTowardNextPromotion *= CONSISTENCY_CONFIG.resetProgressRetention;
        resetCount += 1;
      }
    }

    // Primo is the final tier. Further qualifying days maintain it but do
    // not accumulate an unbounded point balance.
    if (activeTierIndex < lastTierIndex) {
      pointsTowardNextPromotion += CONSISTENCY_CONFIG.maxPointsPerCalendarDay;

      while (
        pointsTowardNextPromotion >= interval &&
        activeTierIndex < lastTierIndex
      ) {
        pointsTowardNextPromotion -= interval;
        activeTierIndex += 1;
        highestTierIndex = Math.max(highestTierIndex, activeTierIndex);
      }

      if (activeTierIndex === lastTierIndex) {
        pointsTowardNextPromotion = 0;
      }
    } else {
      highestTierIndex = lastTierIndex;
      pointsTowardNextPromotion = 0;
    }

    previousLearningDate = learningDate;
  }

  const activeTier = tiers[activeTierIndex];
  const highestTier = tiers[highestTierIndex];
  const nextTier = activeTierIndex < lastTierIndex ? tiers[activeTierIndex + 1] : null;
  const pointsToNextPromotion = nextTier
    ? Math.max(0, interval - pointsTowardNextPromotion)
    : 0;

  return {
    activeTier,
    highestTier,
    nextTier,
    pointsTowardNextPromotion: Number(pointsTowardNextPromotion.toFixed(2)),
    pointsToNextPromotion: Number(pointsToNextPromotion.toFixed(2)),
    promotionProgressPercent: nextTier
      ? Math.min(100, (pointsTowardNextPromotion / interval) * 100)
      : 100,
    totalLearningDays: learningDates.length,
    resetCount,
    lastLearningDate: learningDates.at(-1) || null,
    learningDates
  };
}
