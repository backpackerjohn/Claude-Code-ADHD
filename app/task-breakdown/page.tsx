"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useTaskBreakdownStore } from "@/stores/taskBreakdownStore";
import { relativeTime } from "@/lib/time";
import clsx from "clsx";

export default function TaskBreakdownListPage() {
  const hydrate = useTaskBreakdownStore((s) => s.hydrate);
  const hydrated = useTaskBreakdownStore((s) => s.hydrated);
  const breakdowns = useTaskBreakdownStore((s) => s.breakdowns);

  const [showCompleted, setShowCompleted] = useState(true);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrate, hydrated]);

  const visible = useMemo(() => {
    return [...breakdowns]
      .filter((b) => (showCompleted ? true : !b.completedAt))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [breakdowns, showCompleted]);

  return (
    <div className="mx-auto max-w-[720px] px-4 pt-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Breakdowns</h1>
        <Link href="/task-breakdown/new" className="btn-primary">
          + New breakdown
        </Link>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm text-ink-500">
        <input
          type="checkbox"
          checked={showCompleted}
          onChange={(e) => setShowCompleted(e.target.checked)}
        />
        Show completed
      </label>

      {!hydrated ? (
        <div className="mt-6 text-sm text-ink-500">Loading…</div>
      ) : visible.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
          No breakdowns yet. Hit <strong>New breakdown</strong> to start.
        </div>
      ) : (
        <ul className="mt-4 grid gap-2">
          {visible.map((b) => {
            const total = b.chunks.length;
            const done = b.chunks.filter((c) => c.done).length;
            const progress = total === 0 ? 0 : Math.round((done / total) * 100);
            const isComplete = !!b.completedAt;
            return (
              <li key={b.id}>
                <Link
                  href={`/task-breakdown/${b.id}`}
                  className={clsx(
                    "block rounded-xl border p-3 shadow-card transition hover:border-ink-300",
                    isComplete
                      ? "border-emerald-200 bg-emerald-50/60"
                      : b.isTemplate
                      ? "border-accent-ring bg-accent-soft/40"
                      : "border-ink-200 bg-white"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-ink-900">
                        {b.title}
                      </div>
                      <div className="mt-1 text-xs text-ink-500">
                        {b.isTemplate ? (
                          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-accent">
                            Template
                          </span>
                        ) : isComplete ? (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800">
                            Completed
                          </span>
                        ) : (
                          <span>{done}/{total} chunks · {progress}%</span>
                        )}
                        <span className="ml-2">{relativeTime(b.createdAt)}</span>
                      </div>
                    </div>
                    <span className="text-ink-300">›</span>
                  </div>
                  {!b.isTemplate && !isComplete && total > 0 && (
                    <div className="mt-2 h-1 rounded-full bg-ink-100">
                      <div
                        className="h-1 rounded-full bg-accent"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
