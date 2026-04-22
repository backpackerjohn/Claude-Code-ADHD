"use client";

import type { PlaceholderThought } from "@/types/brain-dump";

export default function PlaceholderCard({
  placeholder,
}: {
  placeholder: PlaceholderThought;
}) {
  const isError = placeholder.status === "error";
  return (
    <div
      className={`rounded-xl border p-3 shadow-card animate-slide-up ${
        isError
          ? "border-red-200 bg-red-50"
          : "border-ink-200 bg-white animate-pulse-soft"
      }`}
    >
      <div className="text-sm text-ink-500">
        {isError ? "Couldn't categorize" : "thinking…"}
      </div>
      <div className="mt-1 whitespace-pre-wrap text-ink-900">
        {placeholder.rawText}
      </div>
      {isError && placeholder.errorMessage && (
        <div className="mt-2 text-xs text-red-700">
          {placeholder.errorMessage}
        </div>
      )}
    </div>
  );
}
