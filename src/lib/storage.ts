import { useEffect, useState } from "react";

export const STORAGE_KEYS = {
  profile: "clorie.profile.v1",
  foods: "clorie.foods.v1",
  water: "clorie.water.v1",
  waterGoal: "clorie.waterGoal.v1",
  settings: "clorie.settings.v1",
} as const;

export function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Privremeni nizak za pamet – podaci se ne sprema.
  }
}

/**
 * Hook koji čuva stanje u localStorage.
 * Polje `hydrated` signalira da su podaci na početku učitana.
 */
export function usePersistentState<T>(
  key: string,
  initialValue: T
) {
  const [value, setValueState] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = loadJSON<T>(key, initialValue);
      setValueState(stored);
    } catch {
      // ostalo
    }
    setHydrated(true);
  }, [key, initialValue]);

  const setValue = (updater: T | ((prev: T) => T)) => {
    const next =
      typeof updater === "function"
        ? (updater as (prev: T) => T)(value)
        : updater;
    setValueState(next);
    saveJSON(key, next);
  };

  return { value, setValue, hydrated };
}
