"use client";

import { useRef, useState } from "react";
import { useBrainDumpStore } from "@/stores/brainDumpStore";

export default function CaptureArea() {
  const [text, setText] = useState("");
  const taRef = useRef<HTMLTextAreaElement | null>(null);
  const dump = useBrainDumpStore((s) => s.dump);

  const handleSave = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    // Fire the dump (non-blocking — placeholder appears immediately inside the store).
    void dump(trimmed);
    // Clear and keep focus so the user can keep typing.
    setText("");
    taRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div className="rounded-xl border border-ink-200 bg-white p-3 shadow-card">
      <textarea
        ref={taRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Drop a thought…"
        rows={3}
        className="w-full resize-none bg-transparent p-1 text-base text-ink-900 placeholder:text-ink-300 focus:outline-none"
        autoFocus
      />
      <div className="mt-1 flex items-center justify-between">
        <button
          type="button"
          className="btn-ghost text-ink-500"
          title="Voice input (stub)"
          onClick={() => {
            // BEST-GUESS: stub mic until Web Speech API is wired.
            alert("Voice input not wired in this demo. Type for now.");
          }}
        >
          🎤
        </button>
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-ink-500 md:inline">
            ⌘/Ctrl + Enter
          </span>
          <button
            className="btn-primary"
            onClick={handleSave}
            disabled={!text.trim()}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
