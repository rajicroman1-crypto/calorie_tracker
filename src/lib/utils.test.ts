import { describe, expect, it } from "vitest";
import { groupFoodsByDate, mealLabel, uid } from "./utils";
import type { FoodEntry } from "./types";

function makeFood(id: string, date: string, meal: FoodEntry["meal"], name: string): FoodEntry {
  return { id, date, meal, name, calories: 100, createdAt: 0 };
}

describe("groupFoodsByDate", () => {
  it("grupira po danima i unesima po obrocima", () => {
    const foods = [
      makeFood("1", "2024-01-02", "dinner", "Večera"),
      makeFood("2", "2024-01-01", "breakfast", "Druh"),
      makeFood("3", "2024-01-01", "lunch", "Ribar"),
      makeFood("4", "2024-01-01", "breakfast", "Ajn"),
    ];
    const groups = groupFoodsByDate(foods);
    expect(groups.map((g) => g.date)).toEqual(["2024-01-02", "2024-01-01"]);
    expect(groups[1].entries.map((f) => f.name)).toEqual(["Druh", "Ajn", "Ribar"]);
  });
});

describe("mealLabel", () => {
  it("vraca hrvatske nazive obroka", () => {
    expect(mealLabel("breakfast")).toBe("Jutarnji");
    expect(mealLabel("lunch")).toBe("Midijeni");
    expect(mealLabel("dinner")).toBe("Večernji");
    expect(mealLabel("snack")).toBe("Šala");
  });
});

describe("uid", () => {
  it("generira unike", () => {
    expect(uid()).not.toBe(uid());
  });
});
