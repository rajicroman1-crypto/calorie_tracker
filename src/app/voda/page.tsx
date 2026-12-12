"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePersistentState } from "@/lib/storage";
import { STORAGE_KEYS } from "@/lib/storage";
import {
  DEFAULT_WATER_GOAL_ML,
  WATER_TIPS,
  addWaterEntry,
  todayWaterTotal,
} from "@/lib/water";
import type { WaterEntry, WaterSettings } from "@/lib/types";
import { ProgressBar } from "@/components/ui";
import { todayISO } from "@/lib/date";

type PermissionState = NotificationPermission | "unsupported";

function getNotificationPermission(): PermissionState {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.permission;
}

export default function VodaPage() {
  const { value: goalMl, setValue: setGoalMl } = usePersistentState<number>(
    STORAGE_KEYS.waterGoal,
    DEFAULT_WATER_GOAL_ML
  );
  const { value: waterEntries, setValue: setWaterEntries } = usePersistentState<WaterEntry[]>(
    STORAGE_KEYS.water,
    []
  );
  const { value: settings, setValue: setSettings } = usePersistentState<WaterSettings>(
    STORAGE_KEYS.settings,
    { tips: {}, notificationsEnabled: false }
  );
  const [customMl, setCustomMl] = useState("");
  const [goalInput, setGoalInput] = useState(String(DEFAULT_WATER_GOAL_ML));
  const [permission, setPermission] = useState<PermissionState>(
    getNotificationPermission()
  );
  const notifiedRef = useRef(false);

  const total = todayWaterTotal(waterEntries);

  // Sinhroniziramo input cilja s spremljenom vrijednošću.
  useEffect(() => {
    setGoalInput(String(goalMl));
  }, [goalMl]);

  // Obavijest kada se cilj postiže i korisnik je dao dozvolu.
  useEffect(() => {
    if (
      settings.notificationsEnabled &&
      permission === "granted" &&
      total >= goalMl &&
      !notifiedRef.current
    ) {
      notifiedRef.current = true;
      try {
        new Notification("Cilj vode postižeš", {
          body: `Daneski cilj je ${goalMl} ml.`,
        });
      } catch {
        // Nepodrzava Notification (npr. neka navigacija).
      }
    }
  }, [total, goalMl, settings.notificationsEnabled, permission]);

  const handleQuickAdd = (amountMl: number) => {
    setWaterEntries((prev) => addWaterEntry(prev, amountMl, "Brzi bilježak"));
  };

  const handleCustomAdd = (event: FormEvent) => {
    event.preventDefault();
    const n = Number(customMl);
    if (!Number.isFinite(n) || n <= 0 || !Number.isInteger(n)) return;
    setWaterEntries((prev) => addWaterEntry(prev, n, "Ručni bilježak"));
    setCustomMl("");
  };

  const handleGoalSave = (event: FormEvent) => {
    event.preventDefault();
    const n = Number(goalInput);
    if (Number.isFinite(n) && n > 0 && Number.isInteger(n) && n !== goalMl) {
      setGoalMl(n);
    }
  };

  const toggleTip = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      tips: { ...prev.tips, [id]: !prev.tips[id] },
    }));
  };

  const handleNotificationToggle = (checked: boolean) => {
    if (!checked) {
      setSettings((prev) => ({ ...prev, notificationsEnabled: false }));
      return;
    }
    if (typeof Notification !== "undefined") {
      Notification.requestPermission().then((p) => {
        setPermission(p);
        if (p === "granted") {
          setSettings((prev) => ({ ...prev, notificationsEnabled: true }));
        }
      });
    } else {
      setSettings((prev) => ({ ...prev, notificationsEnabled: true }));
    }
  };

  const today = todayISO();
  const todayEntries = waterEntries.filter((entry) => entry.date === today);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Voda</h1>
      <p className="mt-1 text-gray-600">
        Pratite se dnevni količina vode i pripazite na savjete.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Dnevni cilj i napredak</h2>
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

          <h3 className="mt-6 text-base font-semibold">Brzo bilježanje</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleQuickAdd(250)}
              className="rounded border border-teal-300 bg-teal-50 px-3 py-2 text-sm text-teal-800 hover:bg-teal-100"
            >
              Čaš (250 ml)
            </button>
            <button
              type="button"
              onClick={() => handleQuickAdd(500)}
              className="rounded border border-teal-300 bg-teal-50 px-3 py-2 text-sm text-teal-800 hover:bg-teal-100"
            >
              0,5 l (500 ml)
            </button>
            <button
              type="button"
              onClick={() => handleQuickAdd(1000)}
              className="rounded border border-teal-300 bg-teal-50 px-3 py-2 text-sm text-teal-800 hover:bg-teal-100"
            >
                1 l (1000 ml)
            </button>
          </div>
          <form onSubmit={handleCustomAdd} className="mt-4 flex items-end gap-2">
            <div>
              <label
                htmlFor="water-custom"
                className="block text-sm font-medium text-gray-700"
              >
                Količina (ml)
              </label>
              <input
                id="water-custom"
                type="number"
                min={1}
                step={1}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                value={customMl}
                onChange={(e) => setCustomMl(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Dodaj
            </button>
          </form>

          <h3 className="mt-6 text-base font-semibold">Dnevni cilj</h3>
          <form onSubmit={handleGoalSave} className="mt-2 flex items-end gap-2">
            <div>
              <label
                htmlFor="water-goal"
                className="block text-sm font-medium text-gray-700"
              >
                Cilj (ml)
              </label>
              <input
                id="water-goal"
                type="number"
                min={1}
                step={1}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2 sm:max-w-40"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
            >
              Spremi
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Zaljede za vodu</h2>
          <ul className="mt-3 divide-y divide-gray-100">
            {WATER_TIPS.map((tip) => (
              <li key={tip.id} className="flex items-center justify-between py-2">
                <span>{tip.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings.tips[tip.id])}
                  onChange={() => toggleTip(tip.id)}
                  aria-label={`Zaljeda: ${tip.label}`}
                />
              </li>
            ))}
          </ul>

          <h2 className="mt-8 text-lg font-semibold">Obavijesti</h2>
          <p className="mt-2 text-sm text-gray-600">
            Poštujemo dozvole preglednika: obavijesti se šalju samo ako
            dozvolite.
          </p>
          <label className="mt-3 flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              onChange={(e) => handleNotificationToggle(e.target.checked)}
            />
            <span>Pošalji obavijest kada se cilj vode postiže</span>
          </label>
          {permission !== "granted" && settings.notificationsEnabled ? (
            <p className="mt-2 text-sm text-gray-500">
              Dozvola za obavijesti još nije dana.
            </p>
          ) : null}
        </section>
      </div>

      <section className="mt-6">
        <h2 className="text-lg font-semibold">Dnevski pregled vode</h2>
        {todayEntries.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">Još nema bilježaka za dan.</p>
        ) : (
          <ul className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
            {todayEntries.map((entry) => (
              <li key={entry.id} className="flex justify-between p-3">
                <span>
                  {entry.amountMl} ml
                  {entry.note ? ` – ${entry.note}` : ""}
                </span>
                <span className="text-sm text-gray-500">
                  {new Date(entry.at).toLocaleTimeString("hr-HR")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
