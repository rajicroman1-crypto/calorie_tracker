import { z } from "zod";
import type { Profile, ProfileFormValues } from "./types";

const sexSchema = z.enum(["male", "female"]);
const goalSchema = z.enum(["lose", "maintain", "gain"]);
const activitySchema = z.enum([
  "sedentary",
  "light",
  "moderate",
  "active",
  "vigorous",
]);
const mealSchema = z.enum(["breakfast", "lunch", "dinner", "snack"]);

const intField = (min: number, max: number) =>
  z
    .coerce
    .number({ invalid_type_error: "Ovo polje mora biti broj." })
    .int("Broj mora biti cijelina.")
    .min(min, `Najmanja vrijednost je ${min}.`)
    .max(max, `Najveća vrijednost je ${max}.`);

export const profileInputSchema = z.object({
  sex: sexSchema,
  goal: goalSchema,
  activityLevel: activitySchema,
  age: intField(10, 120),
  heightCm: intField(100, 250),
  currentWeightKg: intField(30, 300),
});

export type ProfileInput = z.infer<typeof profileInputSchema>;

export type ProfileParseResult =
  | { ok: true; profile: Profile }
  | { ok: false; errors: Partial<Record<keyof ProfileFormValues, string>> };

export function parseProfileForm(
  values: ProfileFormValues
): ProfileParseResult {
  const parsed = profileInputSchema.safeParse({
    sex: values.sex,
    goal: values.goal,
    activityLevel: values.activityLevel,
    age: values.age,
    heightCm: values.heightCm,
    currentWeightKg: values.currentWeightKg,
  });

  if (!parsed.success) {
    const errors: Partial<Record<keyof ProfileFormValues, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as keyof ProfileFormValues | undefined;
      if (field && !errors[field]) {
        errors[field] = issue.message;
      }
    }
    return { ok: false, errors };
  }

  let targetWeightKg: number | undefined;
  if (values.targetWeight.trim() !== "") {
    const n = Number(values.targetWeight);
    if (!Number.isFinite(n) || n < 30 || n > 300) {
      return {
        ok: false,
        errors: {
          targetWeight: "Ciljna težina mora biti broj između 30 i 300.",
        },
      };
    }
    targetWeightKg = Math.round(n);
  }

  if (targetWeightKg !== undefined) {
    if (
      (parsed.data.goal === "lose" &&
        targetWeightKg >= parsed.data.currentWeightKg) ||
      (parsed.data.goal === "gain" &&
        targetWeightKg <= parsed.data.currentWeightKg)
    ) {
      return {
        ok: false,
        errors: {
          targetWeight:
            "Ciljna težina mora biti isporena sa trenutnom težinom za taj cilj.",
        },
      };
    }
  }

  return {
    ok: true,
    profile: {
      sex: parsed.data.sex,
      age: parsed.data.age,
      heightCm: parsed.data.heightCm,
      currentWeightKg: parsed.data.currentWeightKg,
      goal: parsed.data.goal,
      activityLevel: parsed.data.activityLevel,
      targetWeightKg,
    },
  };
}

// Sirovi zod sloj za unos hrane (koristi se u narednim fazama).
export const foodInputSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Datum mora biti u formatu YYYY-MM-DD"),
  meal: mealSchema,
  name: z
    .string()
    .trim()
    .min(1, "Naziv je obavezno.")
    .max(120, "Naziv ne može biti duži od 120 znakova."),
  calories: z.coerce
    .number({ invalid_type_error: "Kalorije mora biti broj." })
    .int("Kalorije mora biti cijelina.")
    .min(0, "Kalorije ne mogu biti negativne."),
});

export type FoodInput = z.infer<typeof foodInputSchema>;
