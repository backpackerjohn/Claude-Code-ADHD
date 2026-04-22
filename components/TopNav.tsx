"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const items = [
  { href: "/brain-dump", label: "Brain Dump" },
  { href: "/task-breakdown", label: "Task Breakdown" },
  { href: "/smart-reminders", label: "Smart Reminders" },
];

export default function TopNav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-ink-200 bg-ink-50/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div className="text-sm font-semibold text-ink-700">ADHD App · Demo</div>
        <nav className="hidden gap-1 md:flex">
          {items.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "rounded-lg px-3 py-1.5 text-sm transition",
                  active
                    ? "bg-accent-soft text-accent"
                    : "text-ink-700 hover:bg-ink-100"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
