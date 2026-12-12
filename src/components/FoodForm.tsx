"use client";

import type { FormEvent } from "react";
import { MEALS, mealLabel } from "@/lib/utils";
import type { MealType } from "@/lib/types";

export interface FoodFormValues {
  date: string;
  meal: MealType;
  name: string;
  calories: string;
}

export type FoodFieldErrors = Partial<
  Record<"date" | "name" | "calories", string>
>;

interface FoodFormProps {
  values: FoodFormValues;
  errors: FoodFieldErrors;
  onChange: (patch: Partial<FoodFormValues>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function FoodForm({ values, errors, onChange, onSubmit }: FoodFormProps) {
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid gap-4">
        <div>
          <label
            htmlFor="food-date"
            className="block text-sm font-medium text-gray-700"
          >
            Datum
          </label>
          <input
            id="food-date"
            type="date"
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
            value={values.date}
            onChange={(e) => onChange({ date: e.target.value })}
            aria-invalid={Boolean(errors.date)}
          />
          {errors.date ? (
            <p className="mt-1 text-sm text-red-600">{errors.date}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="food-meal"
            className="block text-sm font-medium text-gray-700"
          >
            Obrok
          </label>
          <select
            id="food-meal"
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
            value={values.meal}
            onChange={(e) => onChange({ meal: e.target.value as MealType })}
          >
            {MEALS.map((meal) => (
              <option key={meal} value={meal}>
                {mealLabel(meal)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="food-name"
            className="block text-sm font-medium text-gray-700"
          >
            Naziv hrane
          </label>
          <input
            id="food-name"
            type="text"
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
            value={values.name}
            onChange={(e) => onChange({ name: e.target.value })}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name ? (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="food-calories"
            className="block text-sm font-medium text-gray-700"
          >
            Kalorije
          </label>
          <input
            id="food-calories"
            type="number"
            min={0}
            step={1}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
            value={values.calories}
            onChange={(e) => onChange({ calories: e.target.value })}
            aria-invalid={Boolean(errors.calories)}
          />
          {errors.calories ? (
            <p className="mt-1 text-sm text-red-600">{errors.calories}</p>
          ) : null}
        </div>
      </div>
      <button
        type="submit"
        className="mt-6 rounded bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800"
      >
        Spremi
      </button>
    </form>
  );
}
