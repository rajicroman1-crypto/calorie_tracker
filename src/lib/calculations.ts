import type { ActivityLevel, CalleeEstimate, Profile } from "./types";

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  vigorous: 1.9,
};

/** Najniža dnevna cilj. Ispoređuju se kako bi se izbjegala ekstremno ograničavanje kalorija. */
export const MIN_DAILY_KCAL = 1200;

/** Sigurni raspon brzina (kg/tj.): 0.25 do 0.75. */
const MIN_WEEKLY_RATE_KG = 0.25;
const MAX_WEEKLY_RATE_KG = 0.75;

/** Mifflin-St Jeor formula. */
export function bmr(profile: Profile): number {
  const base =
    10 * profile.currentWeightKg + 6.25 * profile.heightCm - 5 * profile.age;
  return Math.round(profile.sex === "male" ? base + 5 : base - 161);
}

/** Potrebak za aktivnost (TDEE). */
export function tdee(profile: Profile): number {
  return Math.round(bmr(profile) * ACTIVITY_FACTORS[profile.activityLevel]);
}

/**
 * Opći procjena na osnovu profila:
 * - BMR, TDEE i rasop dnevne kalorijske potrebe (okvir).
 * - Vremenski opseg do cilne težine (ako je ciljna težina postavljena).
 */
export function estimateFromProfile(profile: Profile): CalleeEstimate {
  const base = bmr(profile);
  const maintenance = tdee(profile);

  let minDailyTarget = maintenance;
  let maxDailyTarget = maintenance;

  if (profile.goal === "lose") {
    const minTarget = Math.max(
      MIN_DAILY_KCAL,
      Math.round(maintenance - MAX_WEEKLY_RATE_KG * (7700 / 7))
    );
    const maxTarget = Math.max(
      MIN_DAILY_KCAL,
      Math.round(maintenance - MIN_WEEKLY_RATE_KG * (7700 / 7))
    );
    minDailyTarget = minTarget;
    maxDailyTarget = maxTarget;
  } else if (profile.goal === "gain") {
    const minTarget = Math.max(
      MIN_DAILY_KCAL,
      Math.round(maintenance + MIN_WEEKLY_RATE_KG * (7700 / 7))
    );
    const maxTarget = Math.max(
      MIN_DAILY_KCAL,
      Math.round(maintenance + MAX_WEEKLY_RATE_KG * (7700 / 7))
    );
    minDailyTarget = minTarget;
    maxDailyTarget = maxTarget;
  }

  let timeRangeWeeks: { minWeeks: number; maxWeeks: number } | null = null;
  if (profile.targetWeightKg !== undefined) {
    const remainingKg = Math.abs(
      profile.targetWeightKg - profile.currentWeightKg
    );
    if (remainingKg > 0) {
      timeRangeWeeks = {
        minWeeks: remainingKg / MAX_WEEKLY_RATE_KG,
        maxWeeks: remainingKg / MIN_WEEKLY_RATE_KG,
      };
    }
  }

  return {
    bmr: base,
    tdee: maintenance,
    minDailyTarget,
    maxDailyTarget,
    timeRangeWeeks,
  };
}
