"use client";

import { useEffect, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* ProgressBar – pametni indikator popunjenosti                     */
/* ------------------------------------------------------------------ */

interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
}

export function ProgressBar({ value, max, label }: ProgressBarProps) {
  const clampedValue = Math.max(0, Math.min(max, value));
  const percentage =
    max > 0 ? Math.round((clampedValue / max) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label ?? "progress"}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clampedValue}
    >
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-2 rounded-full bg-teal-500 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
      {label ? <p className="mt-1 text-sm text-gray-600">{label}</p> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* StatCard – jednostavna kartica s brojem                           */
/* ------------------------------------------------------------------ */

interface StatCardProps {
  title: string;
  value: ReactNode;
  hint?: string;
}

export function StatCard({ title, value, hint }: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-gray-500">{hint}</p> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modal – dijalog s zatvaranjem na Escape                            */
/* ------------------------------------------------------------------ */

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="modal-title" className="text-lg font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zatvori"
            className="rounded px-2 py-1 text-gray-500 hover:bg-gray-100"
          >
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* LoadingState – stanje učitavanja                                 */
/* ------------------------------------------------------------------ */

export function LoadingState({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4"
    >
      <span
        aria-hidden="true"
        className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-teal-500 border-t-transparent"
      />
      <p className="text-sm text-gray-600">{message}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* EmptyState – prazno stanje s pozivom na akciju                    */
/* ------------------------------------------------------------------ */

interface EmptyStateProps {
  title: string;
  message: string;
  children?: ReactNode;
}

export function EmptyState({ title, message, children }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
      <p className="text-base font-medium text-slate-700">{title}</p>
      <p className="mt-1 text-sm text-gray-500">{message}</p>
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ErrorState – stanje greške                                        */
/* ------------------------------------------------------------------ */

interface ErrorStateProps {
  message: string;
}

export function ErrorState({ message }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
    >
      <p className="font-medium">Pogreška</p>
      <p className="mt-1">{message}</p>
    </div>
  );
}
