"use client";

import Link from "next/link";
import { usePersistentState } from "@/lib/storage";
import { STORAGE_KEYS } from "@/lib/storage";
import { ProgressBar } from "@/components/ui";
import { DEFAULT_WATER_GOAL_ML, todayWaterTotal } from "@/lib/water";
import type { WaterEntry } from "@/lib/types";

export function WaterCard() {
  const { value: entries } = usePersistentState<WaterEntry[]>(
    STORAGE_KEYS.water,
    []
  );
  const { value: goalMl } = usePersistentState<number>(
    STORAGE_KEYS.waterGoal,
    DEFAULT_WATER_GOAL_ML
  );
  const total = todayWaterTotal(entries);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">Unos vode</h2>
      <div className="mt-4">
        <ProgressBar
          value={Math.min(total, goalMl)}
          max={goalMl}
          label={`Uneseno: ${total} / cilj ${goalMl} ml`}
        />
      </div>
      <p className="mt-2 text-sm text-gray-600">
        Preostalo do cilja: {Math.max(0, goalMl - total)} ml
      </p>
      <Link
        href="/voda"
        className="mt-4 inline-block text-sm font-medium text-teal-700 underline"
      >
        Uredi unos vode
      </Link>
    </section>
  );
}
