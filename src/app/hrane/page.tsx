"use client";

import { useState, type FormEvent } from "react";
import { usePersistentState } from "@/lib/storage";
import { STORAGE_KEYS } from "@/lib/storage";
import { foodInputSchema } from "@/lib/validation";
import { groupFoodsByDate, mealLabel, uid } from "@/lib/utils";
import { isValidISODate, todayISO } from "@/lib/date";
import type { FoodEntry } from "@/lib/types";
import { FoodForm, type FoodFieldErrors, type FoodFormValues } from "@/components/FoodForm";
import { Modal, LoadingState, EmptyState } from "@/components/ui";
import { PhotoRecognitionModal } from "@/components/PhotoRecognitionModal";
import type { ZodError } from "zod";

function toFieldErrors(result: { error: ZodError }): FoodFieldErrors {
  const errors: FoodFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof FoodFieldErrors | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

export default function HranePage() {
  const { value: foods, setValue: setFoods, hydrated } =
    usePersistentState<FoodEntry[]>(STORAGE_KEYS.foods, []);
  const [formValues, setFormValues] = useState<FoodFormValues>({
    date: todayISO(),
    meal: "lunch",
    name: "",
    calories: "",
  });
  const [formErrors, setFormErrors] = useState<FoodFieldErrors>({});
  const [photoOpen, setPhotoOpen] = useState(false);
  const [editing, setEditing] = useState<FoodEntry | null>(null);
  const [editValues, setEditValues] = useState<FoodFormValues | null>(null);
  const [editErrors, setEditErrors] = useState<FoodFieldErrors>({});

  const days = groupFoodsByDate(foods);

  const handleAddSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = foodInputSchema.safeParse({
      date: formValues.date,
      meal: formValues.meal,
      name: formValues.name,
      calories: formValues.calories,
    });
    if (!result.success) {
      const errors = toFieldErrors(result);
      if (!errors.date && !isValidISODate(formValues.date)) {
        errors.date = "Datum nije ispravan.";
      }
      setFormErrors(errors);
      return;
    }
    const entry: FoodEntry = { id: uid(), createdAt: Date.now(), ...result.data };
    setFoods((prev) => [...prev, entry]);
    setFormValues({ date: todayISO(), meal: "lunch", name: "", calories: "" });
    setFormErrors({});
  };

  const openEdit = (food: FoodEntry) => {
    setEditing(food);
    setEditValues({
      date: food.date,
      meal: food.meal,
      name: food.name,
      calories: String(food.calories),
    });
    setEditErrors({});
  };

  const closeEdit = () => {
    setEditing(null);
    setEditValues(null);
  };

  const handleEditSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing || !editValues) return;
    const result = foodInputSchema.safeParse({
      date: editValues.date,
      meal: editValues.meal,
      name: editValues.name,
      calories: editValues.calories,
    });
    if (!result.success) {
      const errors = toFieldErrors(result);
      if (!errors.date && !isValidISODate(editValues.date)) {
        errors.date = "Datum nije ispravan.";
      }
      setEditErrors(errors);
      return;
    }
    setFoods((prev) =>
      prev.map((food) => (food.id === editing.id ? { ...food, ...result.data } : food))
    );
    closeEdit();
  };

  const handleDelete = (id: string) => {
    setFoods((prev) => prev.filter((food) => food.id !== id));
  };

  const handlePhotoConfirm = (name: string, calories: number) => {
    const entry: FoodEntry = {
      id: uid(),
      createdAt: Date.now(),
      date: formValues.date,
      meal: formValues.meal,
      name,
      calories,
    };
    setFoods((prev) => [...prev, entry]);
    setPhotoOpen(false);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Hrane i pića</h1>
      <p className="mt-1 text-gray-600">
        Dodaj, izmjeni ili briši unesene hrane i pića po danima i obrocima.
      </p>

      {!hydrated ? (
        <LoadingState message="Učitavanje hrana…" />
      ) : (
        <section className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Dodaj hranu ili piće</h2>
          <div className="mt-4">
            <FoodForm
              values={formValues}
              errors={formErrors}
              onChange={(patch) => setFormValues((prev) => ({ ...prev, ...patch }))}
              onSubmit={handleAddSubmit}
            />
          </div>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setPhotoOpen(true)}
              className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
            >
              Skeniraj ili upload slike
            </button>
          </div>
        </section>
      )}

      <section className="mt-6">
        {!hydrated ? (
          <LoadingState message="Učitavanje pregleda…" />
        ) : days.length === 0 ? (
          <EmptyState
            title="Nema unosa"
            message="Unesite prvu hranu ili piće."
          />
        ) : (
          days.map((day) => {
            const total = day.entries.reduce((sum, f) => sum + f.calories, 0);
            return (
              <div key={day.date} className="mt-6">
                <h2 className="text-lg font-semibold">
                  {day.date} – {total} kcal ukupno
                </h2>
                <ul className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
                  {day.entries.map((food) => (
                    <li
                      key={food.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-3"
                    >
                      <div>
                        <p className="font-medium">{food.name}</p>
                        <p className="text-sm text-gray-500">
                          {mealLabel(food.meal)} – {food.calories} kcal
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(food)}
                          className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
                        >
                          Uredi
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(food.id)}
                          className="rounded border border-red-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
                        >
                          Briši
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        )}
      </section>

      <PhotoRecognitionModal
        open={photoOpen}
        onClose={() => setPhotoOpen(false)}
        onConfirm={handlePhotoConfirm}
      />

      <Modal
        open={editing !== null}
        onClose={closeEdit}
        title="Uredi hranu"
      >
        {editValues ? (
          <FoodForm
            values={editValues}
            errors={editErrors}
            onChange={(patch) => setEditValues((prev) => (prev ? { ...prev, ...patch } : prev))}
            onSubmit={handleEditSubmit}
          />
        ) : null}
      </Modal>
    </main>
  );
}
