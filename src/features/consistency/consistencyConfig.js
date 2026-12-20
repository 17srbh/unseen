/**
 * Central rules for UNSEEN's learning-consistency progression.
 *
 * Change this file to tune promotion spacing, grace days, reset retention,
 * qualifying activity or tier labels/colours. The dashboard component reads
 * these settings rather than keeping its own copy of the rules.
 */
export const CONSISTENCY_CONFIG = Object.freeze({
  version: 1,
  timeZone: "Asia/Kolkata",
  promotionIntervalPoints: 21,
  allowedConsecutiveMissedDays: 2,
  resetAfterConsecutiveMissedDays: 3,
  resetProgressRetention: 0.5,
  maxPointsPerCalendarDay: 1,
  qualifyingActivity:
    "A completed learning session with an initial learning entry and at least one reply to the AI mentor.",

  tiers: Object.freeze([
    Object.freeze({ id: "beginner", label: "Beginner", color: "yellow" }),
    Object.freeze({ id: "beginner-plus", label: "Beginner+", color: "yellow" }),
    Object.freeze({ id: "consistent", label: "Consistent", color: "yellow" }),
    Object.freeze({ id: "consistent-plus", label: "Consistent+", color: "yellow" }),
    Object.freeze({ id: "consistent-double-plus", label: "Consistent++", color: "yellow" }),
    Object.freeze({ id: "consistent-triple-plus", label: "Consistent+++", color: "yellow" }),
    Object.freeze({ id: "scholar", label: "Scholar", color: "yellow" }),
    Object.freeze({ id: "scholar-plus", label: "Scholar+", color: "yellow" }),
    Object.freeze({ id: "scholar-double-plus", label: "Scholar++", color: "yellow" }),
    Object.freeze({ id: "scholar-triple-plus", label: "Scholar+++", color: "yellow" }),
    Object.freeze({ id: "primo", label: "Primo", color: "green" })
  ])
});
