import { useCallback, useEffect, useState } from 'react'
import { fetchTodRecords } from './services/api'
import type { ToDEntry } from './tod'

// ---- Client-side cache (stale-while-revalidate) ----
// Fetches hit Google Sheets directly, which is slow. Keep the last good payload in
// localStorage with a timestamp, render it instantly, then silently revalidate in the
// background when it goes stale (TTL) or when the user forces a refresh.
const TOD_CACHE_KEY = 'llss.tod.entries'
const TOD_CACHE_TTL = 5 * 60 * 1000

interface TodCache {
  entries: ToDEntry[]
  fetchedAt: number
}

function hasContent(value: string): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

function readCache(): ToDEntry[] {
  try {
    const raw = localStorage.getItem(TOD_CACHE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as TodCache
    return Array.isArray(parsed?.entries) ? parsed.entries : []
  } catch {
    return []
  }
}

function cacheFetchedAt(): number | null {
  try {
    const raw = localStorage.getItem(TOD_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as TodCache
    return typeof parsed?.fetchedAt === 'number' ? parsed.fetchedAt : null
  } catch {
    return null
  }
}

function writeCache(entries: ToDEntry[]) {
  try {
    const payload: TodCache = { entries, fetchedAt: Date.now() }
    localStorage.setItem(TOD_CACHE_KEY, JSON.stringify(payload))
  } catch {
    // storage unavailable (private mode / quota) – caching is skipped silently
  }
}

async function fetchEntries(): Promise<ToDEntry[]> {
  const data = await fetchTodRecords()
  return (Array.isArray(data) ? data : []).filter((e) => e && hasContent(e['Name of ToD']))
}

export interface UseToDEntriesResult {
  entries: ToDEntry[]
  initialLoading: boolean
  refreshing: boolean
  error: string | null
  refresh: () => Promise<void>
}

// Shared loader for the ToD sheet records. Renders cached data instantly and
// revalidates in the background so the Overview and ToD pages stay consistent.
export function useToDEntries(): UseToDEntriesResult {
  const [initialCached] = useState(() => readCache())
  const [entries, setEntries] = useState<ToDEntry[]>(initialCached)
  const [initialLoading, setInitialLoading] = useState(initialCached.length === 0)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setRefreshing(true)
    try {
      const fresh = await fetchEntries()
      setEntries(fresh)
      writeCache(fresh)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setRefreshing(false)
      setInitialLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const cached = readCache()
    const fetchedAt = cacheFetchedAt()
    const isFresh =
      cached.length > 0 && fetchedAt !== null && Date.now() - fetchedAt < TOD_CACHE_TTL

    // Serve cached data instantly, then silently revalidate in the background.
    if (cached.length > 0 && !isFresh) setRefreshing(true)

    async function revalidate() {
      try {
        const fresh = await fetchEntries()
        if (cancelled) return
        setEntries(fresh)
        writeCache(fresh)
        setError(null)
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load data')
      } finally {
        if (!cancelled) {
          setInitialLoading(false)
          setRefreshing(false)
        }
      }
    }

    if (!isFresh) void revalidate()
    else setInitialLoading(false)

    return () => {
      cancelled = true
    }
  }, [])

  return { entries, initialLoading, refreshing, error, refresh }
}