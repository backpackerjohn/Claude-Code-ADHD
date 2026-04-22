"use client";

import clsx from "clsx";
import type { TagCategory } from "@/types/brain-dump";

interface TagChipProps {
  category: TagCategory;
  value: string;
  onClick?: (e: React.MouseEvent) => void;
  onRemove?: () => void;
  active?: boolean;
  size?: "sm" | "md";
}

const styles: Record<TagCategory, { bg: string; fg: string; label: string }> = {
  topic: { bg: "bg-tag-topicSoft", fg: "text-tag-topic", label: "Topic" },
  type: { bg: "bg-tag-typeSoft", fg: "text-tag-type", label: "Type" },
  moment: { bg: "bg-tag-momentSoft", fg: "text-tag-moment", label: "Moment" },
  tone: { bg: "bg-tag-toneSoft", fg: "text-tag-tone", label: "Tone" },
};

export default function TagChip({
  category,
  value,
  onClick,
  onRemove,
  active,
  size = "sm",
}: TagChipProps) {
  const s = styles[category];
  const clickable = Boolean(onClick);
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full border transition",
        s.bg,
        s.fg,
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm",
        active
          ? "border-current ring-2 ring-accent-ring"
          : "border-transparent",
        clickable && "cursor-pointer hover:brightness-95"
      )}
      role={clickable ? "button" : undefined}
      onClick={onClick}
      title={`${s.label}: ${value}`}
    >
      <span className="font-medium">{value}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="-mr-1 rounded-full px-1 text-current opacity-60 hover:opacity-100"
          aria-label={`Remove ${s.label} ${value}`}
        >
          ×
        </button>
      )}
    </span>
  );
}
