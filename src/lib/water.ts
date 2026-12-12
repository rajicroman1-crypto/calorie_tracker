import type { WaterEntry } from "./types";
import { todayISO } from "./date";
import { uid } from "./utils";

export const DEFAULT_WATER_GOAL_ML = 2000;

export const WATER_TIPS = [
  { id: "tip-8-sklovi", label: "Pij 8 sklovi alat po danu." },
  { id: "tip-naku-diju", label: "Nakuđi praznih stolica." },
  { id: "tip-malo-svaki-sat", label: "Pij malo svakog sat vremena." },
  { id: "tip-izbjegaj", label: "Izbjegaj slušanja na mobilni (bez obavijesti)." },
];

export function todayWaterTotal(entries: WaterEntry[]): number {
  const today = todayISO();
  return entries
    .filter((entry) => entry.date === today)
    .reduce((sum, entry) => sum + entry.amountMl, 0);
}

export function addWaterEntry(
  entries: WaterEntry[],
  amountMl: number,
  note?: string
): WaterEntry[] {
  const entry: WaterEntry = {
    id: uid(),
    date: todayISO(),
    amountMl,
    note,
    at: Date.now(),
  };
  return [...entries, entry];
}
