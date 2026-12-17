"use client";
import * as React from "react";
import { track } from "@/lib/track";

/** Records what was searched for (`search` with the term, lower-cased, and how many
 *  results it found; since 2026-12-17). Visits to /search were always counted, the
 *  words never were. Draws nothing. */
export function SearchSeen({ q, results }: { q: string; results: number }) {
  React.useEffect(() => {
    const term = q.trim().toLowerCase();
    if (term) track("search", { q: term.slice(0, 80), results });
  }, [q, results]);
  return null;
}
