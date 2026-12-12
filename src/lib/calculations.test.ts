import { describe, expect, it } from "vitest";
import { bmr, estimateFromProfile, tdee } from "./calculations";
import type { Profile } from "./types";

const baseProfile: Profile = {
  sex: "male",
  age: 30,
  heightCm: 180,
  currentWeightKg: 80,
  goal: "maintain",
  activityLevel: "moderate",
};

describe("bmr", () => {
  it("koristi Mifflin-St Jeor formulu", () => {
    // 10*80 + 6.25*180 - 5*30 + 5 = 1780
    expect(bmr(baseProfile)).toBe(1780);
  });
});

describe("tdee", () => {
  it("pomaražava BMR zadrugom za aktivnost", () => {
    expect(tdee(baseProfile)).toBe(2759); // 1780 * 1.55
  });
});

describe("estimateFromProfile", () => {
  it(" za održavanje dnevji cilj je jedan broj", () => {
    const est = estimateFromProfile(baseProfile);
    expect(est.tdee).toBe(2759);
    expect(est.minDailyTarget).toBe(est.maxDailyTarget);
    expect(est.timeRangeWeeks).toBeNull();
  });

  it(" za mršavljenje dnevji cilj je raspon bez ekstremnog ograničavanja", () => {
    const profile: Profile = { ...baseProfile, goal: "lose" };
    const est = estimateFromProfile(profile);
    expect(est.minDailyTarget).toBeGreaterThanOrEqual(1200);
    expect(est.maxDailyTarget).toBeLessThanOrEqual(est.minDailyTarget + 550);
  });

  it(" za dobivanje dnevji cilj je raspon (min &lt; max)", () => {
    const profile: Profile = { ...baseProfile, goal: "gain" };
    const est = estimateFromProfile(profile);
    expect(est.minDailyTarget).toBeLessThan(est.maxDailyTarget);
    expect(est.minDailyTarget).toBeGreaterThanOrEqual(1200);
  });

  it(" vremenski opseg do cilne težine", () => {
    const profile: Profile = {
      ...baseProfile,
      goal: "lose",
      targetWeightKg: 70,
    };
    const est = estimateFromProfile(profile);
    expect(est.timeRangeWeeks).not.toBeNull();
    // preostalo = 10 kg, raspon 0.25–0.75 kg/tj.
    if (est.timeRangeWeeks) {
      expect(est.timeRangeWeeks.minWeeks).toBeCloseTo(10 / 0.75, 5);
      expect(est.timeRangeWeeks.maxWeeks).toBeCloseTo(10 / 0.25, 5);
    }
  });
});
