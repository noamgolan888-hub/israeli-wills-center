'use client';

import { useEffect, useState } from 'react';
import { SearchBox } from '@/components/SearchBox';

/**
 * Reads ?q= in the browser so search links keep working on a statically
 * generated page, where searchParams are not available at build time.
 */
export function SearchWithQuery() {
  const [initial, setInitial] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) setInitial(q);
  }, []);

  return <SearchBox autoFocus initialQuery={initial} limit={20} />;
}
