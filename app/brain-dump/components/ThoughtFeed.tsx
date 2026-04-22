"use client";

import { useMemo, useState } from "react";
import { useBrainDumpStore } from "@/stores/brainDumpStore";
import type { Thought } from "@/types/brain-dump";
import ThoughtCard from "./ThoughtCard";
import PlaceholderCard from "./PlaceholderCard";
import EditModal from "./EditModal";

export default function ThoughtFeed() {
  const thoughts = useBrainDumpStore((s) => s.thoughts);
  const placeholders = useBrainDumpStore((s) => s.placeholders);
  const search = useBrainDumpStore((s) => s.searchQuery);
  const filter = useBrainDumpStore((s) => s.activeFilter);
  const hydrated = useBrainDumpStore((s) => s.hydrated);

  const [editingId, setEditingId] = useState<string | null>(null);

  const visible = useMemo(() => {
    let list = thoughts;
    if (filter) {
      list = list.filter((t) => matchesFilter(t, filter));
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((t) => matchesSearch(t, q));
    }
    return list.sort((a, b) => b.createdAt - a.createdAt);
  }, [thoughts, search, filter]);

  if (!hydrated) {
    return (
      <div className="mt-6 text-center text-sm text-ink-500">Loading…</div>
    );
  }

  const nothing = visible.length === 0 && placeholders.length === 0;

  return (
    <div className="mt-3 flex flex-col gap-2 pb-4">
      {placeholders.map((p) => (
        <PlaceholderCard key={p.id} placeholder={p} />
      ))}
      {visible.map((t) => (
        <ThoughtCard
          key={t.id}
          thought={t}
          onEdit={() => setEditingId(t.id)}
        />
      ))}
      {nothing && (
        <div className="mt-8 rounded-xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
          No thoughts match your filter. Try clearing it, or drop a new thought above.
        </div>
      )}
      <EditModal
        open={editingId !== null}
        thoughtId={editingId}
        onClose={() => setEditingId(null)}
      />
    </div>
  );
}

function matchesFilter(t: Thought, filter: NonNullable<ReturnType<typeof useBrainDumpStore.getState>["activeFilter"]>) {
  const value = filter.value.toLowerCase();
  switch (filter.category) {
    case "topic":
      return (t.topic ?? "").toLowerCase() === value;
    case "type":
      return t.types.some((x) => x.toLowerCase() === value);
    case "moment":
      return (t.moment ?? "").toLowerCase() === value;
    case "tone":
      return (t.tone ?? "").toLowerCase() === value;
  }
}

function matchesSearch(t: Thought, q: string) {
  if (t.title.toLowerCase().includes(q)) return true;
  if ((t.topic ?? "").toLowerCase().includes(q)) return true;
  if (t.types.some((x) => x.toLowerCase().includes(q))) return true;
  if ((t.moment ?? "").toLowerCase().includes(q)) return true;
  if ((t.tone ?? "").toLowerCase().includes(q)) return true;
  return false;
}
