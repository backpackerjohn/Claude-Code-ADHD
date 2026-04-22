"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

// BEST-GUESS: simple bottom tab bar on mobile. Three icons, labels.
const items = [
  { href: "/brain-dump", label: "Dump", icon: "✎" },
  { href: "/task-breakdown", label: "Tasks", icon: "☰" },
  { href: "/smart-reminders", label: "Reminders", icon: "◷" },
];

export default function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 backdrop-blur md:hidden">
      <ul className="mx-auto flex max-w-5xl items-stretch">
        {items.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={clsx(
                  "flex flex-col items-center justify-center gap-0.5 py-2.5 text-xs transition",
                  active ? "text-accent" : "text-ink-500 hover:text-ink-700"
                )}
              >
                <span className="text-lg leading-none">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
