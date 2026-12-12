export type Sex = "male" | "female";
export type Goal = "lose" | "maintain" | "gain";
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "vigorous";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface Profile {
  sex: Sex;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  goal: Goal;
  activityLevel: ActivityLevel;
  /** Ciljna težina (kg). Opcionalna, koristi se za procenu vremena. */
  targetWeightKg?: number;
}

export interface ProfileFormValues {
  sex: Sex;
  age: string;
  heightCm: string;
  currentWeightKg: string;
  goal: Goal;
  activityLevel: ActivityLevel;
  targetWeight: string;
}

export interface CalleeEstimate {
  bmr: number;
  tdee: number;
  minDailyTarget: number;
  maxDailyTarget: number;
  /** Okvir vremena (u tjednima) do cilne težine, ili null ako nije postavljena. */
  timeRangeWeeks: { minWeeks: number; maxWeeks: number } | null;
}

export interface FoodEntry {
  id: string;
  /** Datum u formatu YYYY-MM-DD. */
  date: string;
  meal: MealType;
  name: string;
  calories: number;
  createdAt: number;
}

export interface WaterEntry {
  id: string;
  /** Datum u formatu YYYY-MM-DD. */
  date: string;
  amountMl: number;
  note?: string;
  at: number;
}

export interface WaterSettings {
  /** Ovdje je true za poštivanje omjene savjete. */
  tips: Record<string, boolean>;
  /** Omogućava slanje browser obavijesti (samo ako korisnik daje dozvolu). */
  notificationsEnabled: boolean;
}
