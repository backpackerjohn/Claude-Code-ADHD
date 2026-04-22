"use client";

import type { Thought, TagCategory } from "@/types/brain-dump";
import TagChip from "@/components/TagChip";
import { useBrainDumpStore } from "@/stores/brainDumpStore";
import { relativeTime } from "@/lib/time";

interface Props {
  thought: Thought;
  onEdit: () => void;
}

export default function ThoughtCard({ thought, onEdit }: Props) {
  const setFilter = useBrainDumpStore((s) => s.setFilter);

  const handleFilter = (category: TagCategory, value: string) => (
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    setFilter({ category, value });
  };

  return (
    <div
      className="cursor-pointer rounded-xl border border-ink-200 bg-white p-3 shadow-card transition hover:border-ink-300 animate-slide-up"
      onClick={onEdit}
      role="button"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-medium text-ink-900">{thought.title}</h3>
        <span className="shrink-0 text-xs text-ink-500">
          {relativeTime(thought.createdAt)}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {thought.topic && (
          <TagChip
            category="topic"
            value={thought.topic}
            onClick={handleFilter("topic", thought.topic)}
          />
        )}
        {thought.types.map((type) => (
          <TagChip
            key={type}
            category="type"
            value={type}
            onClick={handleFilter("type", type)}
          />
        ))}
        {thought.moment && (
          <TagChip
            category="moment"
            value={thought.moment}
            onClick={handleFilter("moment", thought.moment)}
          />
        )}
        {thought.tone && (
          <TagChip
            category="tone"
            value={thought.tone}
            onClick={handleFilter("tone", thought.tone)}
          />
        )}
      </div>
    </div>
  );
}
