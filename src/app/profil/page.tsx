"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { parseProfileForm, type ProfileParseResult } from "@/lib/validation";
import { usePersistentState } from "@/lib/storage";
import { estimateFromProfile } from "@/lib/calculations";
import type { Profile, ProfileFormValues } from "@/lib/types";
import { STORAGE_KEYS } from "@/lib/storage";
import { StatCard } from "@/components/ui";

const emptyForm: ProfileFormValues = {
  sex: "male",
  age: "",
  heightCm: "",
  currentWeightKg: "",
  goal: "maintain",
  activityLevel: "moderate",
  targetWeight: "",
};

function toFormValues(profile: Profile): ProfileFormValues {
  return {
    sex: profile.sex,
    age: String(profile.age),
    heightCm: String(profile.heightCm),
    currentWeightKg: String(profile.currentWeightKg),
    goal: profile.goal,
    activityLevel: profile.activityLevel,
    targetWeight: profile.targetWeightKg?.toString() ?? "",
  };
}

export default function ProfilPage() {
  const { value: storedProfile, setValue: setStoredProfile, hydrated } =
    usePersistentState<Profile | null>(STORAGE_KEYS.profile, null);
  const [form, setForm] = useState<ProfileFormValues>(emptyForm);
  const [errors, setErrors] = useState<
    Partial<Record<keyof ProfileFormValues, string>>
  >({});

  useEffect(() => {
    if (storedProfile) {
      setForm(toFormValues(storedProfile));
    }
  }, [storedProfile]);

  const estimate = useMemo(() => {
    if (!storedProfile) return null;
    return estimateFromProfile(storedProfile);
  }, [storedProfile]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result: ProfileParseResult = parseProfileForm(form);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setStoredProfile(result.profile);
    setErrors({});
  };

  const setField = <K extends keyof ProfileFormValues>(
    field: K,
    value: ProfileFormValues[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Profil</h1>
      <p className="mt-1 text-gray-600">
        Unosite podatke o sebi i postavljate cilj za kalorije.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Podaci</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="mt-4 grid gap-4">
              <div>
                <label
                  htmlFor="sex"
                  className="block text-sm font-medium text-gray-700"
                >
                  Spol
                </label>
                <select
                  id="sex"
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={form.sex}
                  onChange={(e) => setField("sex", e.target.value as ProfileFormValues["sex"])}
                >
                  <option value="male">Muškarac</option>
                  <option value="female">Žena</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="age"
                  className="block text-sm font-medium text-gray-700"
                >
                  Datum rođenja
                </label>
                <input
                  id="age"
                  type="number"
                  inputMode="numeric"
                  min={10}
                  max={120}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={form.age}
                  onChange={(e) => setField("age", e.target.value)}
                  aria-invalid={Boolean(errors.age)}
                />
                {errors.age ? (
                  <p className="mt-1 text-sm text-red-600">{errors.age}</p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="heightCm"
                  className="block text-sm font-medium text-gray-700"
                >
                  Visina (cm)
                </label>
                <input
                  id="heightCm"
                  type="number"
                  inputMode="numeric"
                  min={100}
                  max={250}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={form.heightCm}
                  onChange={(e) => setField("heightCm", e.target.value)}
                  aria-invalid={Boolean(errors.heightCm)}
                />
                {errors.heightCm ? (
                  <p className="mt-1 text-sm text-red-600">{errors.heightCm}</p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="currentWeightKg"
                  className="block text-sm font-medium text-gray-700"
                >
                  Trenutačna težina (kg)
                </label>
                <input
                  id="currentWeightKg"
                  type="number"
                  inputMode="numeric"
                  min={30}
                  max={300}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={form.currentWeightKg}
                  onChange={(e) => setField("currentWeightKg", e.target.value)}
                  aria-invalid={Boolean(errors.currentWeightKg)}
                />
                {errors.currentWeightKg ? (
                  <p className="mt-1 text-sm text-red-600">{errors.currentWeightKg}</p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="goal"
                  className="block text-sm font-medium text-gray-700"
                >
                  Željena težina
                </label>
                <select
                  id="goal"
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={form.goal}
                  onChange={(e) => setField("goal", e.target.value as ProfileFormValues["goal"])}
                >
                  <option value="lose">Mršavljenje</option>
                  <option value="maintain">Održavanje</option>
                  <option value="gain">Dobivanje na težini</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="activityLevel"
                  className="block text-sm font-medium text-gray-700"
                >
                  Razina tjelesne aktivnosti
                </label>
                <select
                  id="activityLevel"
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={form.activityLevel}
                  onChange={(e) => setField("activityLevel", e.target.value as ProfileFormValues["activityLevel"])}
                >
                  <option value="sedentary">U sitnom mirovanju</option>
                  <option value="light">Lagano aktivno</option>
                  <option value="moderate">Uredno aktivno</option>
                  <option value="active">Aktivno</option>
                  <option value="vigorous">Vrlo aktivno</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="targetWeight"
                  className="block text-sm font-medium text-gray-700"
                >
                  Ciljna težina (kg, opcionalno)
                </label>
                <input
                  id="targetWeight"
                  type="number"
                  inputMode="numeric"
                  min={30}
                  max={300}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                  value={form.targetWeight}
                  onChange={(e) => setField("targetWeight", e.target.value)}
                  aria-invalid={Boolean(errors.targetWeight)}
                />
                {errors.targetWeight ? (
                  <p className="mt-1 text-sm text-red-600">{errors.targetWeight}</p>
                ) : null}
              </div>
            </div>
            <button
              type="submit"
              className="mt-6 rounded bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800"
            >
              Spremi profil
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Procjene</h2>
          {!hydrated ? (
            <p className="mt-4 text-sm text-gray-500">Učitavanje podataka…</p>
          ) : !storedProfile ? (
            <p className="mt-4 text-sm text-gray-500">
              Nema spremljenog profila. Popunite formu ili sačuvajte profil.
            </p>
          ) : (
            <div className="mt-4">
              <StatCard
                title="Trenutačni BMR (metabolizam bazalan)"
                value={`${estimate!.bmr} kcal`}
                hint="Mifflin-St Jeor formula"
              />
              <StatCard
                title="Dnevni potreba (TDEE)"
                value={`${estimate!.tdee} kcal`}
                hint="Sadržaj sadržaja prema razini aktivnosti"
              />
              <StatCard
                title="Dnevji cilj (okvir)"
                value={`${estimate!.minDailyTarget} – ${estimate!.maxDailyTarget} kcal`}
                hint="Raspon od sigurnih promjena"
              />
              {estimate!.timeRangeWeeks ? (
                <StatCard
                  title="Vremenski opseg do cilne težine"
                  value={`${estimate!.timeRangeWeeks.minWeeks.toFixed(1)} – ${estimate!.timeRangeWeeks.maxWeeks.toFixed(1)} tjedana`}
                  hint="Na osnovu prilaska 0.25–0.75 kg/tj."
                />
              ) : null}
              <p className="mt-4 text-xs text-gray-500">
                Ova je općenita procjena na osnovu Mifflin-St Jeor formule i
                faktora aktivnosti. Nije medicinski savjet. Preporučujemo
                sigurno i razumijevajuće promjene.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
