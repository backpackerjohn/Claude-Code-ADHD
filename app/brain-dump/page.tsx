"use client";

import { useEffect } from "react";
import CaptureArea from "./components/CaptureArea";
import FilterBar from "./components/FilterBar";
import ThoughtFeed from "./components/ThoughtFeed";
import { useBrainDumpStore } from "@/stores/brainDumpStore";

export default function BrainDumpPage() {
  const hydrate = useBrainDumpStore((s) => s.hydrate);
  const hydrated = useBrainDumpStore((s) => s.hydrated);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrate, hydrated]);

  return (
    <div className="mx-auto max-w-[720px] px-4 pt-4">
      <div className="sticky top-[56px] z-20 -mx-4 bg-ink-50/95 px-4 pb-3 pt-1 backdrop-blur">
        <CaptureArea />
        <FilterBar />
      </div>
      <ThoughtFeed />
    </div>
  );
}
