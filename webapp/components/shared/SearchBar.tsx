"use client";

import { useCallback, useRef, useState } from "react";
import { useSession } from "@/context/SessionContext";
import { clientFetch, isApiError } from "@/lib/api";
import type { SearchResult, SearchResponse } from "@/lib/types";
import { useRouter } from "next/navigation";

export function SearchBar() {
  const { userId } = useSession();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();

  const search = useCallback(
    async (q: string) => {
      if (!q.trim() || !userId) {
        setResults([]);
        setOpen(false);
        return;
      }
      const data = await clientFetch<SearchResponse>(
        `/search?q=${encodeURIComponent(q)}&limit=5`,
        userId
      );
      if (!isApiError(data)) {
        setResults(data.sections);
        setOpen(data.sections.length > 0);
      }
    },
    [userId]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => search(val), 300);
  };

  const handleSelect = (chapterId: string) => {
    setQuery("");
    setResults([]);
    setOpen(false);
    router.push(`/chapters/${chapterId}`);
  };

  return (
    <div className="relative w-full max-w-md">
      <input
        type="search"
        className="w-full rounded-md border border-input bg-background px-4 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
        placeholder="Search chapters..."
        value={query}
        onChange={handleChange}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onFocus={() => results.length > 0 && setOpen(true)}
      />
      {open && results.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-border bg-popover shadow-lg">
          {results.map((r) => (
            <li key={r.id}>
              <button
                className="w-full cursor-pointer px-4 py-2 text-left text-sm transition-colors hover:bg-accent"
                onMouseDown={() => handleSelect(r.chapter_id)}
              >
                <p className="font-medium text-foreground">{r.chapter_id}</p>
                <p className="text-xs text-muted-foreground line-clamp-1">{r.text}</p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
