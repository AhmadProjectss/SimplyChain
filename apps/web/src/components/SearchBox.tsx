"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CoinLogo } from "./CoinLogo";
import { slugForCoingeckoId } from "@/lib/projects";
import type { SearchResult } from "@/lib/market/types";

type Status = "idle" | "loading" | "done" | "error";

/** Project search. `compact` is the small version in the site header. */
export function SearchBox({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const trimmed = query.trim();

  // Debounced search through our own API route (cached server-side).
  useEffect(() => {
    if (trimmed.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("loading");
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        const data: { results: SearchResult[] } = await res.json();
        setResults(data.results);
        setActive(data.results.length ? 0 : -1);
        setStatus("done");
      } catch (err) {
        if ((err as Error).name !== "AbortError") setStatus("error");
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  // Close the list when clicking outside.
  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const showList = open && trimmed.length >= 2 && status !== "idle";
  const hrefFor = (r: SearchResult) => `/projects/${slugForCoingeckoId(r.id)}`;

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      const pick = results[active] ?? results[0];
      if (pick && status === "done") {
        e.preventDefault();
        router.push(hrefFor(pick));
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className={compact ? "search search-compact" : "search"} ref={wrapRef}>
      <div className="search-box">
        <svg width={compact ? 16 : 20} height={compact ? 16 : 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          role="combobox"
          aria-label="Search a crypto project"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
          placeholder={compact ? "Search a project" : "Search a project, e.g. ICP or Hedera"}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            if (e.target.value.trim().length < 2) {
              setResults([]);
              setStatus("idle");
            }
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
      </div>

      {showList && (
        <ul className="search-results" id={listId} role="listbox">
          {status === "loading" && results.length === 0 && <li className="search-note">Searching…</li>}
          {status === "error" && <li className="search-note">Search is unavailable right now. Try again soon.</li>}
          {status === "done" && results.length === 0 && (
            <li className="search-note">No project found for “{trimmed}”.</li>
          )}
          {results.map((r, i) => (
            <li key={r.id} role="presentation">
              <Link
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                href={hrefFor(r)}
                onMouseEnter={() => setActive(i)}
                onClick={() => setOpen(false)}
              >
                <CoinLogo src={r.thumb} ticker={r.symbol} size={24} />
                <b>{r.name}</b> {r.symbol}
                {r.marketCapRank != null && <span className="meta">#{r.marketCapRank}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
