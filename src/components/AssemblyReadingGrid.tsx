import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from '@tanstack/react-table/legacy'
import { flexRender, type SortingState } from '@tanstack/react-table'
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ExternalLink,
  Loader2,
  RefreshCw,
  Save,
  X,
} from 'lucide-react'
import { Badge, EmptyCard, PageHeader, Pagination, SearchInput, TableSkeleton, primaryBtnClass, secondaryBtnClass } from './ui'
import {
  ASSEMBLY_READING_SHEET_EDIT_URL,
  ASSEMBLY_READING_SHEET_URL,
} from '../driveEmbeds'
import {
  fetchAssemblyReading,
  updateAssemblyReadingCells,
  type AssemblyReadingCellFailure,
  type AssemblyReadingCellUpdate,
  type AssemblyReadingGrid,
} from '../services/api'

// ---- Canonical columns ----
// The register columns requested for the grid. Each column is matched to the real
// spreadsheet header using the token "hints" below; every hint must appear inside
// the normalised header before the column is shown / made editable.

interface ColumnDefInfo {
  key: string
  label: string
  hints: string[]
}

const CANONICAL_COLUMNS: ColumnDefInfo[] = [
  { key: 'date', label: 'Date', hints: ['date'] },
  { key: 'studentName', label: 'Student Name', hints: ['student'] },
  { key: 'classSection', label: 'Class / Section', hints: ['class', 'section'] },
  { key: 'topic', label: 'Reading Topic / Book', hints: ['topic', 'book'] },
  { key: 'author', label: 'Author', hints: ['author'] },
  { key: 'language', label: 'Language', hints: ['language'] },
  { key: 'teacherName', label: 'Teacher Name', hints: ['teacher'] },
  { key: 'teacherRole', label: 'Teacher Role', hints: ['role'] },
  { key: 'pronunciation', label: 'Pronunciation & Clarity', hints: ['pronunciation'] },
  { key: 'pace', label: 'Pace', hints: ['pace'] },
  { key: 'volumeTone', label: 'Volume & Tone', hints: ['volume', 'tone'] },
  { key: 'confidence', label: 'Confidence Level', hints: ['confidence'] },
  { key: 'readingDate', label: 'Students Reading Date', hints: ['reading', 'date'] },
  { key: 'remarks', label: 'Remarks / Feedback', hints: ['remark', 'feedback'] },
  { key: 'readiness', label: 'Readiness Status', hints: ['readiness', 'status'] },
]

// Resolution order matters: specific columns run first so a header like
// "Students Reading Date" is not captured by the generic "Date" column.
const RESOLUTION_ORDER = [
  'readingDate',
  'teacherRole',
  'teacherName',
  'studentName',
  'date',
  'classSection',
  'topic',
  'author',
  'language',
  'pronunciation',
  'pace',
  'volumeTone',
  'confidence',
  'remarks',
  'readiness',
]

interface ResolvedColumn {
  key: string
  label: string
  header: string
}

function normalizeHeader(label: string): string {
  return String(label || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
}

// Picks the real spreadsheet headers that correspond to the canonical columns,
// assigning each header to at most one column.
function resolveColumns(headers: string[]): ResolvedColumn[] {
  const defs = new Map(CANONICAL_COLUMNS.map((c) => [c.key, c]))
  const normalized = headers.map(normalizeHeader)
  const used = new Set<number>()
  const resolved: ResolvedColumn[] = []

  for (const key of RESOLUTION_ORDER) {
    const def = defs.get(key)
    if (!def) continue
    let match = -1
    for (let i = 0; i < normalized.length; i++) {
      if (used.has(i)) continue
      const nh = normalized[i]
      if (!nh) continue
      if (def.hints.every((token) => nh.includes(token))) {
        match = i
        break
      }
    }
    if (match >= 0) {
      used.add(match)
      resolved.push({ key: def.key, label: def.label, header: headers[match] })
    }
  }

  return resolved
}

interface EditableRow {
  no: number
  rowNumber: number
  values: Record<string, string>
  originals: Record<string, string>
}

const PAGE_SIZE = 20

const DEFAULT_SKELETON_HEADERS = CANONICAL_COLUMNS.map((c) => c.label)

function EditableCell({
  value,
  onChange,
  dirty,
}: {
  value: string
  onChange: (value: string) => void
  dirty: boolean
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      autoComplete="off"
      spellCheck={false}
      className={`w-full min-w-36 rounded-md border border-transparent bg-transparent px-2 py-1.5 text-sm text-slate-700 transition hover:border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
        dirty ? 'bg-amber-50 ring-1 ring-inset ring-amber-300' : ''
      }`}
    />
  )
}

export default function AssemblyReadingGrid() {
  const [grid, setGrid] = useState<AssemblyReadingGrid | null>(null)
  const [rows, setRows] = useState<EditableRow[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [lastFailures, setLastFailures] = useState<AssemblyReadingCellFailure[]>([])
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const resolvedColumns = useMemo(() => (grid ? resolveColumns(grid.headers) : []), [grid])

  const load = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true)
    try {
      const data = await fetchAssemblyReading()
      setGrid(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assembly reading records.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (!grid) {
      setRows([])
      return
    }
    setRows(
      grid.rows.map((r, i) => {
        const values: Record<string, string> = {}
        for (const col of resolvedColumns) {
          const raw = r[col.header]
          values[col.key] = typeof raw === 'string' ? raw : raw == null ? '' : String(raw)
        }
        return { no: i + 1, rowNumber: r._rowNumber, values, originals: { ...values } }
      }),
    )
  }, [grid, resolvedColumns])

  const onEdit = useCallback((rowNumber: number, key: string, value: string) => {
    setRows((prev) =>
      prev.map((r) => (r.rowNumber === rowNumber ? { ...r, values: { ...r.values, [key]: value } } : r)),
    )
  }, [])

  const columns = useMemo<LegacyColumnDef<EditableRow>[]>(() => {
    const noColumn: LegacyColumnDef<EditableRow> = {
      id: 'no',
      header: 'No.',
      enableSorting: false,
      accessorFn: (row) => String(row.no),
      cell: (info) => (
        <span className="block min-w-10 px-2 text-sm font-medium text-slate-400">
          {String(info.getValue() ?? '')}
        </span>
      ),
      minSize: 52,
    }
    const dataColumns: LegacyColumnDef<EditableRow>[] = resolvedColumns.map((col) => ({
      id: col.key,
      header: col.label,
      accessorFn: (row) => row.values[col.key],
      minSize: col.key === 'remarks' || col.key === 'topic' ? 240 : 140,
      cell: (info) => {
        const row = info.row.original
        const value = String(info.getValue() ?? '')
        const dirty = row.values[col.key] !== row.originals[col.key]
        return (
          <EditableCell
            value={value}
            dirty={dirty}
            onChange={(v) => onEdit(row.rowNumber, col.key, v)}
          />
        )
      },
    }))
    return [noColumn, ...dataColumns]
  }, [resolvedColumns, onEdit])

  const table = useLegacyTable({
    data: rows,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: 'includesString',
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const dirtyCells = useMemo<AssemblyReadingCellUpdate[]>(() => {
    const updates: AssemblyReadingCellUpdate[] = []
    for (const row of rows) {
      for (const col of resolvedColumns) {
        if (row.values[col.key] !== row.originals[col.key]) {
          updates.push({ row: row.rowNumber, column: col.header, value: row.values[col.key] })
        }
      }
    }
    return updates
  }, [rows, resolvedColumns])

  const headerToKey = useMemo(() => {
    const map: Record<string, string> = {}
    for (const col of resolvedColumns) map[col.header] = col.key
    return map
  }, [resolvedColumns])

  async function handleSave() {
    if (dirtyCells.length === 0 || saving) return
    setSaving(true)
    setSaveError(null)
    setLastFailures([])
    setSavedNotice(null)
    try {
      const result = await updateAssemblyReadingCells(dirtyCells)
      const failedSet = new Set(result.failed.map((f) => `${f.row}:${f.column}`))
      setRows((prev) =>
        prev.map((r) => {
          let changed = false
          const originals = { ...r.originals }
          for (const update of dirtyCells) {
            if (update.row !== r.rowNumber) continue
            const key = headerToKey[update.column]
            if (!key || failedSet.has(`${update.row}:${update.column}`)) continue
            originals[key] = update.value
            changed = true
          }
          return changed ? { ...r, originals } : r
        }),
      )
      setLastFailures(result.failed)
      if (result.failed.length > 0) {
        setSavedNotice(`${result.saved} change${result.saved === 1 ? '' : 's'} saved.`)
      } else {
        setSavedNotice(`${result.saved} change${result.saved === 1 ? '' : 's'} saved to the sheet.`)
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save changes to the sheet.')
    } finally {
      setSaving(false)
    }
  }

  function handleDiscard() {
    if (saving) return
    setRows((prev) => prev.map((r) => ({ ...r, values: { ...r.originals } })))
    setSaveError(null)
    setLastFailures([])
    setSavedNotice(null)
  }

  const dirtyCount = dirtyCells.length

  return (
    <div>
      <PageHeader
        title="Assembly Reading"
        subtitle="Live assembly reading records from the shared Google Sheet — edit any cell inline, then Save to write it back to the sheet"
        action={
          <div className="flex flex-wrap items-center gap-2">
            {dirtyCount > 0 && (
              <>
                <button onClick={() => void handleSave()} disabled={saving} className={primaryBtnClass}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Syncing…
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" /> Save ({dirtyCount})
                    </>
                  )}
                </button>
                <button onClick={handleDiscard} disabled={saving} className={secondaryBtnClass}>
                  <X className="h-4 w-4" /> Discard
                </button>
              </>
            )}
            <button
              onClick={() => {
                if (dirtyCount > 0 && !window.confirm('Discard your unsaved changes and reload from the sheet?')) return
                void load(true)
              }}
              disabled={refreshing}
              className={secondaryBtnClass}
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
            <a href={ASSEMBLY_READING_SHEET_EDIT_URL} target="_blank" rel="noopener noreferrer" className={secondaryBtnClass}>
              <ExternalLink className="h-4 w-4" /> Edit in Google Sheets
            </a>
          </div>
        }
      />

      {loading && !grid && <TableSkeleton headers={DEFAULT_SKELETON_HEADERS} rows={8} />}

      {error && !grid && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-24 shadow-sm">
          <AlertCircle className="h-10 w-10 text-rose-500" />
          <p className="mt-3 text-sm font-medium text-slate-700">Could not load the Assembly Reading records</p>
          <p className="mt-1 max-w-md text-center text-xs text-slate-500">{error}</p>
          <button onClick={() => void load()} className={`${secondaryBtnClass} mt-4`}>
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      )}

      {grid && (
        <>
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span className="flex-1">Couldn't reach the sheet – showing the last successfully loaded data.</span>
              <button
                onClick={() => void load(true)}
                className="shrink-0 text-xs font-semibold underline underline-offset-2 hover:text-amber-900"
              >
                Retry
              </button>
            </div>
          )}

          {saveError && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="flex-1">{saveError}</span>
            </div>
          )}

          {lastFailures.length > 0 && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-700">
              <p className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span className="font-semibold">Some cells could not be saved (they may be protected in the sheet):</span>
              </p>
              <ul className="mt-1.5 list-inside list-disc space-y-0.5 pl-1 text-xs">
                {lastFailures.slice(0, 5).map((f, i) => (
                  <li key={`${f.row}-${f.column}-${i}`}>
                    Row {f.row} · {f.column}: {f.message}
                  </li>
                ))}
                {lastFailures.length > 5 && <li>…and {lastFailures.length - 5} more.</li>}
              </ul>
            </div>
          )}

          <div className="mb-4 flex flex-wrap items-center gap-2">
            {saving ? (
              <Badge tone="amber">
                <Loader2 className="h-3 w-3 animate-spin" /> Syncing changes to Google Sheets…
              </Badge>
            ) : dirtyCount > 0 ? (
              <Badge tone="blue">
                {dirtyCount} unsaved change{dirtyCount === 1 ? '' : 's'} — click Save to write to the sheet
              </Badge>
            ) : savedNotice ? (
              <Badge tone="green">
                <Check className="h-3 w-3" /> {savedNotice}
              </Badge>
            ) : (
              <Badge tone="gray">
                <Check className="h-3 w-3" /> Synced with Google Sheets
              </Badge>
            )}
            {refreshing && (
              <Badge tone="gray">
                <Loader2 className="h-3 w-3 animate-spin" /> Refreshing…
              </Badge>
            )}
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <SearchInput
              value={globalFilter}
              onChange={setGlobalFilter}
              placeholder="Search by student, class, teacher, topic or remarks…"
              className="w-full max-w-sm"
            />
            <Badge tone="blue">
              {table.getPreFilteredRowModel().rows.length} record{table.getPreFilteredRowModel().rows.length === 1 ? '' : 's'}
            </Badge>
            <a
              href={ASSEMBLY_READING_SHEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-blue-600 underline underline-offset-2 hover:text-blue-700"
            >
              Open full sheet
            </a>
          </div>

          {rows.length === 0 ? (
            <EmptyCard
              title="No assembly reading records yet"
              message="Once the register has rows, they will appear here and can be edited inline."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="scrollbar-thin max-h-[32rem] overflow-auto">
                <table className="min-w-max divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => {
                          const isFirst = header.column.getIndex() === 0
                          return (
                            <th
                              key={header.id}
                              className={`whitespace-nowrap px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 ${
                                isFirst ? 'sticky left-0 z-20 bg-slate-50' : ''
                              }`}
                            >
                              <button
                                onClick={header.column.getToggleSortingHandler()}
                                disabled={!header.column.getCanSort()}
                                className={`inline-flex items-center gap-1 transition ${
                                  header.column.getCanSort() ? 'hover:text-slate-800' : 'cursor-default'
                                }`}
                              >
                                {flexRender(header.column.columnDef.header, header.getContext())}
                                {header.column.getIsSorted() === 'asc' ? (
                                  <ArrowUp className="h-3 w-3" />
                                ) : header.column.getIsSorted() === 'desc' ? (
                                  <ArrowDown className="h-3 w-3" />
                                ) : header.column.getCanSort() ? (
                                  <ArrowUpDown className="h-3 w-3 opacity-40" />
                                ) : null}
                              </button>
                            </th>
                          )
                        })}
                      </tr>
                    ))}
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {table.getRowModel().rows.length === 0 ? (
                      <tr>
                        <td colSpan={columns.length} className="px-6 py-16 text-center text-sm text-slate-500">
                          No records match your search.
                        </td>
                      </tr>
                    ) : (
                      table.getRowModel().rows.map((row) => (
                        <tr key={row.original.rowNumber} className="transition hover:bg-slate-50/60">
                          {row.getVisibleCells().map((cell) => {
                            const isFirst = cell.column.getIndex() === 0
                            return (
                              <td
                                key={cell.id}
                                className={`px-3 py-1.5 align-middle ${isFirst ? 'sticky left-0 z-10 bg-white' : ''}`}
                              >
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </td>
                            )
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-slate-100">
                <Pagination
                  page={table.getState().pagination.pageIndex + 1}
                  pageSize={PAGE_SIZE}
                  total={table.getPrePaginatedRowModel().rows.length}
                  onChange={(p) => table.setPageIndex(p - 1)}
                />
              </div>
            </div>
          )}
        </>
      )}

      <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
        <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" />
        Highlighted cells are unsaved edits. Changes are only written to Google Sheets when you click Save.
      </div>
    </div>
  )
}