import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronsUpDown, Search } from 'lucide-react'
import { colorFor } from '../data'
import { Avatar, inputClass } from './ui'

interface TeacherPickerProps {
  value: string
  onChange: (value: string) => void
  teachers: string[]
  frequency: Record<string, number>
  placeholder?: string
}

const NEW_TEACHER = '__new__'

export function TeacherPicker({
  value,
  onChange,
  teachers,
  frequency,
  placeholder = 'Select a teacher…',
}: TeacherPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const ordered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return teachers
      .filter((t) => !q || t.toLowerCase().includes(q))
      .sort((a, b) => (frequency[b] ?? 0) - (frequency[a] ?? 0) || a.localeCompare(b))
  }, [teachers, frequency, query])

  const selectedName = value === NEW_TEACHER ? '' : value

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      searchRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [active])

  function pick(name: string) {
    onChange(name)
    setOpen(false)
  }

  function onListKeyDown(e: React.KeyboardEvent) {
    if (!open) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, ordered.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      pick(ordered.length === 0 ? NEW_TEACHER : [...ordered, NEW_TEACHER][active])
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onListKeyDown}
        className={`${inputClass} flex items-center justify-between gap-2 text-left`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {selectedName ? (
            <>
              <Avatar name={selectedName} color={colorFor(selectedName)} size="sm" />
              <span className="truncate font-medium text-slate-800">{selectedName}</span>
            </>
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(0)
              }}
              onKeyDown={onListKeyDown}
              placeholder="Search teachers…"
              className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <ul ref={listRef} role="listbox" className="max-h-56 overflow-y-auto scrollbar-thin py-1">
            {ordered.length === 0 && (
              <li className="px-3 py-2.5 text-sm text-slate-400">No teachers found.</li>
            )}
            {ordered.map((t, i) => (
              <li key={t} role="option" aria-selected={t === selectedName}>
                <button
                  type="button"
                  data-index={i}
                  onClick={() => pick(t)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition ${
                    active === i ? 'bg-blue-50 text-blue-700' : 'text-slate-700'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={t} color={colorFor(t)} size="sm" />
                    <span className="truncate">{t}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    {(frequency[t] ?? 0) > 0 && (
                      <span className="text-xs text-slate-400">{frequency[t]}×</span>
                    )}
                    {t === selectedName && <Check className="h-4 w-4 text-blue-600" />}
                  </span>
                </button>
              </li>
            ))}
            <li role="option" aria-selected={value === NEW_TEACHER}>
              <button
                type="button"
                data-index={ordered.length}
                onClick={() => pick(NEW_TEACHER)}
                onMouseEnter={() => setActive(ordered.length)}
                className={`flex w-full items-center gap-2 border-t border-slate-100 px-3 py-2 text-left text-sm font-medium transition ${
                  active === ordered.length ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-500">
                  +
                </span>
                Type a new teacher…
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}
