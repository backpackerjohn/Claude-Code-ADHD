"use client";

import { useBrainDumpStore } from "@/stores/brainDumpStore";
import TagChip from "@/components/TagChip";

export default function FilterBar() {
  const search = useBrainDumpStore((s) => s.searchQuery);
  const setSearch = useBrainDumpStore((s) => s.setSearch);
  const filter = useBrainDumpStore((s) => s.activeFilter);
  const clearFilter = useBrainDumpStore((s) => s.clearFilter);

  return (
    <div className="mt-3 flex flex-col gap-2">
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="🔍 Search titles and tags…"
        className="input-field"
      />
      {filter && (
        <div className="flex items-center gap-2 text-xs text-ink-500">
          <span>Filtering by</span>
          <TagChip category={filter.category} value={filter.value} active />
          <button onClick={clearFilter} className="btn-ghost text-xs">
            Clear ×
          </button>
        </div>
      )}
    </div>
  );
}
