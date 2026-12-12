"use client";

import Link from "next/link";
import { usePersistentState } from "@/lib/storage";
import { STORAGE_KEYS } from "@/lib/storage";
import { estimateFromProfile } from "@/lib/calculations";
import { mealLabel } from "@/lib/utils";
import { todayISO } from "@/lib/date";
import type { FoodEntry, Profile } from "@/lib/types";
import { StatCard, ProgressBar, LoadingState, EmptyState } from "@/components/ui";
import { WaterCard } from "@/components/WaterCard";

export default function HomePage() {
  const { value: profile, hydrated: profileHydrated } = usePersistentState<Profile | null>(
    STORAGE_KEYS.profile,
    null
  );
  const { value: foods, hydrated: foodsHydrated } = usePersistentState<FoodEntry[]>(
    STORAGE_KEYS.foods,
    []
  );

  const today = todayISO();
  const todayFoods = (foods ?? []).filter((food) => food.date === today);
  const logged = todayFoods.reduce((sum, food) => sum + food.calories, 0);
  const estimate = profile ? estimateFromProfile(profile) : null;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Početna</h1>
      <p className="mt-1 text-gray-600">Trenutni pregled kalorija, hrane i vode.</p>

      {!profileHydrated || !foodsHydrated ? (
        <LoadingState message="Učitavanje podataka…" />
      ) : !profile ? (
        <EmptyState
          title="Nema profila"
          message="Prvo postavite svoj profil."
        >
          <Link href="/profil" className="text-sm font-medium text-teal-700 underline">
            Otvori profil
          </Link>
        </EmptyState>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Dnevni kalorijski napredak</h2>
            {estimate ? (
              <div className="mt-4">
                <StatCard
                  title="Trenutačna potreba (TDEE)"
                  value={`${estimate.tdee} kcal`}
                  hint="Prema trenutnom profilu"
                />
                <StatCard
                  title="Dnevni cilj (okvir)"
                  value={`${estimate.minDailyTarget} – ${estimate.maxDailyTarget} kcal`}
                  hint="Raspon od sigurnih promjena"
                />
                <StatCard
                  title="Uneseno danas"
                  value={`${logged} kcal`}
                  hint="Ukupno kalorije dnevnog pregleda"
                />
                <StatCard
                  title="Preostale kalorije"
                  value={
                    logged > estimate.maxDailyTarget
                      ? `Prepotrebno (+${logged - estimate.maxDailyTarget} kcal)`
                      : `${Math.max(0, estimate.maxDailyTarget - logged)} kcal`
                  }
                  hint="Preostalo do maksinalnog dnevnog cilja"
                />
                <div className="mt-4">
                  <ProgressBar
                    value={Math.min(logged, estimate.maxDailyTarget)}
                    max={estimate.maxDailyTarget}
                    label={`Uneseno: ${logged} / cilj do ${estimate.maxDailyTarget}`}
                  />
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Pregled dana</h2>
            {todayFoods.length === 0 ? (
              <EmptyState
                title="Nema unosa za dan"
                message="Unesite prvu hranu ili piće."
              />
            ) : (
              <ul className="mt-4 divide-y divide-gray-100">
                {todayFoods.map((food) => (
                  <li key={food.id} className="flex justify-between gap-2 py-2">
                    <span>{food.name}</span>
                    <span className="text-gray-500">
                      {mealLabel(food.meal)} – {food.calories} kcal
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Link
              href="/hrane"
              className="mt-4 inline-block text-sm font-medium text-teal-700 underline"
            >
              Pregled svih dana i obroka
            </Link>
          </section>

          <WaterCard />
        </div>
      )}
    </main>
  );
}
