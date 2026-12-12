import Link from "next/link";
import { EmptyState } from "@/components/ui";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Početna</h1>
      <p className="mt-1 text-gray-600">
        Trenutni pregled kalorija, hrane i vode.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold">Dnevni kalorijski napredak</h2>
          <EmptyState
            title="Nema podataka"
            message="Prvo postavite svoj profil."
          >
            <Link href="/profil" className="text-sm font-medium text-teal-700 underline">
              Otvori profil
            </Link>
          </EmptyState>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold">Unos vode</h2>
          <EmptyState
            title="Nema podataka"
            message="Prijevodite dnevnu količinu vode."
          >
            <Link href="/voda" className="text-sm font-medium text-teal-700 underline">
              Otvori vodu
            </Link>
          </EmptyState>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold">Pregled dana</h2>
          <EmptyState
            title="Nema podataka"
            message="Unesite prve hrane ili pića."
          >
            <Link href="/hrane" className="text-sm font-medium text-teal-700 underline">
              Otvori hrane
            </Link>
          </EmptyState>
        </section>
      </div>
    </main>
  );
}
