import type { FoodEntry, MealType } from "./types";

export const MEALS: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export function uid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function mealLabel(meal: MealType): string {
  switch (meal) {
    case "breakfast":
      return "Jutarnji";
    case "lunch":
      return "Midijeni";
    case "dinner":
      return "Večernji";
    case "snack":
      return "Šala";
  }
}

export interface DayGroup {
  date: string;
  entries: FoodEntry[];
}

/**
 * Grupauje hranu po danima (desc) i unesima po obrocima (jeftina prva).
 */
export function groupFoodsByDate(foods: FoodEntry[]): DayGroup[] {
  const map = new Map<string, FoodEntry[]>();
  for (const food of foods) {
    const list = map.get(food.date);
    if (list) {
      list.push(food);
    } else {
      map.set(food.date, [food]);
    }
  }
  return Array.from(map.entries())
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, entries]) => ({
      date,
      entries: [...entries].sort(
        (a, b) => MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal)
      ),
    }));
}
