import { useEffect, useState } from 'react'
import { PagedResult } from './api'

export const PAGE_SIZE = 20

// Paged table with a pending (input) and applied copy of the filters.
// `fetchPage` must be stable (defined at module level).
export function usePagedFilters<F extends Record<string, string>, T>(
  empty: F,
  fetchPage: (page: number, filters: F) => Promise<PagedResult<T>>,
) {
  const [input, setInput] = useState<F>(empty)
  const [applied, setApplied] = useState<F>(empty)
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<T[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError('')
    fetchPage(page, applied)
      .then(r => { if (!ignore) { setItems(r.items); setTotal(r.total) } })
      .catch(() => { if (!ignore) setError('請稍後再試') })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [page, applied, fetchPage])

  return {
    items, total, page, setPage, loading, error,
    totalPages: Math.ceil(total / PAGE_SIZE),
    input,
    setField: (k: keyof F) => (v: string) => setInput(f => ({ ...f, [k]: v })),
    apply: () => { setApplied(input); setPage(1) },
    reset: () => { setInput(empty); setApplied(empty); setPage(1) },
    hasFilter: Object.values(applied).some(Boolean),
  }
}
