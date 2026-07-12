'use client';
import { useState, useMemo } from 'react';
import { searchTools } from '@/lib/tools/registry';

export function useSearch() {
  const [query, setQuery] = useState('');
  const results = useMemo(() => (query.trim() ? searchTools(query) : []), [query]);
  return { query, setQuery, results };
}
