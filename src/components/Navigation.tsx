"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Početna" },
  { href: "/profil", label: "Profil" },
  { href: "/hrane", label: "Hrane" },
  { href: "/voda", label: "Voda" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="text-lg font-bold text-slate-900">
          Clorie Tracker
        </Link>
        <nav aria-label="Glavna navigacija">
          <ul className="flex flex-wrap items-center gap-4 text-sm font-medium">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={
                      isActive
                        ? "text-teal-700 underline decoration-2 underline-offset-4"
                        : "text-gray-600 hover:text-slate-900"
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
