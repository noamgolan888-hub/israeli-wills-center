'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import styles from './SearchBox.module.css';

interface Entry {
  /** title */ t: string;
  /** path */ p: string;
  /** keywords */ k: string[];
  /** category */ c: string;
  /** summary */ s: string;
}

/** Strips Hebrew niqqud and punctuation so queries match loosely. */
const normalise = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[֑-ׇ]/g, '')
    .replace(/["'`׳״.,?!:;()[\]־–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function score(entry: Entry, terms: string[]): number {
  const title = normalise(entry.t);
  const keywords = normalise(entry.k.join(' '));
  const category = normalise(entry.c);
  const summary = normalise(entry.s);

  let total = 0;
  for (const term of terms) {
    let hit = 0;
    if (title.includes(term)) hit += title.startsWith(term) ? 12 : 8;
    if (keywords.includes(term)) hit += 6;
    if (category.includes(term)) hit += 3;
    if (summary.includes(term)) hit += 2;
    if (hit === 0) return 0; // every term must appear somewhere
    total += hit;
  }
  return total;
}

interface SearchBoxProps {
  autoFocus?: boolean;
  /** Seeds the field, e.g. from ?q= on the search page. */
  initialQuery?: string;
  limit?: number;
}

export function SearchBox({ autoFocus = false, initialQuery = '', limit = 12 }: SearchBoxProps) {
  const [query, setQuery] = useState(initialQuery);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const inputId = useId();
  const loaded = useRef(false);

  const load = () => {
    if (loaded.current) return;
    loaded.current = true;
    setLoading(true);
    fetch('/search-index.json')
      .then((r) => r.json() as Promise<Entry[]>)
      .then(setEntries)
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  };

  // The search page can arrive with a query already in the URL.
  useEffect(() => {
    if (initialQuery) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const results = useMemo(() => {
    const terms = normalise(query).split(' ').filter((t) => t.length > 1);
    if (!entries || terms.length === 0) return [];
    return entries
      .map((e) => ({ e, s: score(e, terms) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, limit)
      .map((r) => r.e);
  }, [entries, query, limit]);

  const showEmpty = query.trim().length > 1 && !loading && entries !== null && results.length === 0;

  return (
    <div className={styles.wrap}>
      <label className="visually-hidden" htmlFor={inputId}>
        חיפוש מאמרים באתר
      </label>
      <div className={styles.field}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" aria-hidden="true" className={styles.icon}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id={inputId}
          type="search"
          className={styles.input}
          placeholder="לדוגמה: צוואה הדדית, התנגדות, כשירות"
          value={query}
          autoFocus={autoFocus}
          autoComplete="off"
          onFocus={load}
          onChange={(e) => {
            load();
            setQuery(e.target.value);
            if (e.target.value.length > 2) track('search_query', { query: e.target.value });
          }}
        />
      </div>

      <div aria-live="polite" className={styles.status}>
        {loading && 'טוען את מאגר המאמרים…'}
        {results.length > 0 && `${results.length} תוצאות`}
        {showEmpty && 'לא נמצאו תוצאות. נסו ניסוח אחר או מילה בודדת.'}
      </div>

      {results.length > 0 && (
        <ul className={styles.results}>
          {results.map((r) => (
            <li key={r.p}>
              <Link href={r.p} className={styles.result}>
                <span className={styles.resultCategory}>{r.c}</span>
                <span className={styles.resultTitle}>{r.t}</span>
                <span className={styles.resultText}>{r.s}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
