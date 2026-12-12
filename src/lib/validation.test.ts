import { describe, expect, it } from "vitest";
import { parseProfileForm } from "./validation";
import type { ProfileFormValues } from "./types";

const validForm: ProfileFormValues = {
  sex: "male",
  age: "30",
  heightCm: "180",
  currentWeightKg: "80",
  goal: "maintain",
  activityLevel: "moderate",
  targetWeight: "",
};

describe("parseProfileForm", () => {
  it("prihvata ispravne podatke", () => {
    const result = parseProfileForm(validForm);
    expect(result.ok).toBe(true);
  });

  it("zabranjuje izpad kad je težina veća od cilne (lose)", () => {
    const form = { ...validForm, goal: "lose" as const, targetWeight: "90" };
    const result = parseProfileForm(form);
    expect(result.ok).toBe(false);
  });

  it("baca greške za netočan broj u polju", () => {
    const form = { ...validForm, age: "abc" };
    const result = parseProfileForm(form);
    expect(result.ok).toBe(false);
  });
});
