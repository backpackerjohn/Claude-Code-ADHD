"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSmartRemindersStore } from "@/stores/smartRemindersStore";
import WeekView from "./components/WeekView";
import DayView from "./components/DayView";
import BlockEditor from "./components/BlockEditor";
import ReminderAuthor from "./components/ReminderAuthor";
import type { Block } from "@/types/smart-reminders";

export default function SmartRemindersPage() {
  const hydrate = useSmartRemindersStore((s) => s.hydrate);
  const hydrated = useSmartRemindersStore((s) => s.hydrated);

  const [blockEditorOpen, setBlockEditorOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<Block | null>(null);
  const [reminderAuthorOpen, setReminderAuthorOpen] = useState(false);

  const [view, setView] = useState<"week" | "day">(
    typeof window !== "undefined" && window.innerWidth < 768 ? "day" : "week"
  );

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrate, hydrated]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Smart Reminders</h1>
        <div className="flex items-center gap-2">
          <div className="hidden rounded-lg border border-ink-200 bg-white p-0.5 text-xs md:flex">
            <button
              onClick={() => setView("week")}
              className={`rounded-md px-3 py-1 ${
                view === "week" ? "bg-accent-soft text-accent" : "text-ink-500"
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setView("day")}
              className={`rounded-md px-3 py-1 ${
                view === "day" ? "bg-accent-soft text-accent" : "text-ink-500"
              }`}
            >
              Day
            </button>
          </div>
          <Link href="/smart-reminders/routines" className="btn-soft">
            Routines
          </Link>
          <Link href="/smart-reminders/feed" className="btn-soft">
            Feed
          </Link>
          <button
            onClick={() => setReminderAuthorOpen(true)}
            className="btn-soft"
          >
            + Reminder
          </button>
          <button
            onClick={() => {
              setEditingBlock(null);
              setBlockEditorOpen(true);
            }}
            className="btn-primary"
          >
            + Block
          </button>
        </div>
      </div>

      {!hydrated ? (
        <div className="mt-6 text-sm text-ink-500">Loading…</div>
      ) : (
        <div className="mt-4">
          {view === "week" && (
            <WeekView
              onEditBlock={(b) => {
                setEditingBlock(b);
                setBlockEditorOpen(true);
              }}
            />
          )}
          {view === "day" && (
            <DayView
              onEditBlock={(b) => {
                setEditingBlock(b);
                setBlockEditorOpen(true);
              }}
            />
          )}
        </div>
      )}

      <BlockEditor
        open={blockEditorOpen}
        onClose={() => setBlockEditorOpen(false)}
        block={editingBlock}
      />
      <ReminderAuthor
        open={reminderAuthorOpen}
        onClose={() => setReminderAuthorOpen(false)}
      />
    </div>
  );
}
