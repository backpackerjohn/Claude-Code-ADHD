"use client";

import { useEffect } from "react";
import Link from "next/link";
import clsx from "clsx";
import { useSmartRemindersStore } from "@/stores/smartRemindersStore";
import { formatTime } from "@/lib/time";

export default function FeedPage() {
  const hydrate = useSmartRemindersStore((s) => s.hydrate);
  const hydrated = useSmartRemindersStore((s) => s.hydrated);
  const fired = useSmartRemindersStore((s) => s.fired);
  const setStatus = useSmartRemindersStore((s) => s.setFiredStatus);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrate, hydrated]);

  const pending = fired.filter((f) => f.status === "pending");
  const history = fired.filter((f) => f.status !== "pending");

  return (
    <div className="mx-auto max-w-[720px] px-4 pt-4">
      <div className="mb-3 flex items-center gap-3">
        <Link href="/smart-reminders" className="btn-ghost">
          ‹ Back
        </Link>
        <h1 className="text-xl font-semibold">Notification feed</h1>
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-ink-700">Pending</h2>
        {pending.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink-200 p-4 text-sm text-ink-500">
            Nothing pending.
          </div>
        ) : (
          <ul className="space-y-2">
            {pending.map((f) => (
              <li
                key={f.id}
                className="rounded-xl border border-accent-ring bg-accent-soft/40 p-3 shadow-card"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium">{f.message}</div>
                    <div className="text-xs text-ink-500">
                      {formatTime(
                        new Date(f.fireAtMs).getHours() * 60 +
                          new Date(f.fireAtMs).getMinutes()
                      )}
                      {f.blockName ? ` · ${f.blockName}` : ""}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setStatus(f.id, "done")}
                      className="btn-soft"
                    >
                      Done
                    </button>
                    <button
                      onClick={() => setStatus(f.id, "skipped")}
                      className="btn-ghost"
                    >
                      Skip today
                    </button>
                    <button
                      onClick={() =>
                        setStatus(f.id, "snoozed", Date.now() + 10 * 60_000)
                      }
                      className="btn-ghost"
                    >
                      Snooze 10m
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6">
        <h2 className="mb-2 text-sm font-semibold text-ink-700">History</h2>
        {history.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink-200 p-4 text-sm text-ink-500">
            No history yet.
          </div>
        ) : (
          <ul className="space-y-1">
            {history.slice(0, 50).map((f) => (
              <li
                key={f.id}
                className={clsx(
                  "rounded-md border px-3 py-2 text-sm",
                  f.status === "done" && "border-emerald-200 bg-emerald-50",
                  f.status === "skipped" && "border-ink-200 bg-white",
                  f.status === "snoozed" && "border-amber-200 bg-amber-50",
                  f.status === "missed" && "border-rose-200 bg-rose-50"
                )}
              >
                <span className="font-medium">{f.message}</span>
                <span className="ml-2 text-xs text-ink-500 capitalize">
                  {f.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
