import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Loader2, Users } from 'lucide-react'
import { type Student } from '../data'
import { type ClassEnrollment } from '../services/api'
import {
  Avatar,
  Badge,
  EmptyCard,
  PageHeader,
  Pagination,
  TableShell,
  inputClass,
} from '../components/ui'
import SheetFallbackView from '../components/SheetFallbackView'

interface StudentsViewProps {
  students: Student[]
  enrollment: ClassEnrollment[]
  searchQuery: string
  loading?: boolean
  error?: string | null
  sheetEmbedUrl: string
  sheetOpenUrl: string
}

const classOptions = ['7A', '7B', '8A', '8B', '9A', '9B', '10A', '10B']
const PAGE_SIZE = 8

export default function StudentsView({
  students,
  enrollment,
  searchQuery,
  loading = false,
  error = null,
  sheetEmbedUrl,
  sheetOpenUrl,
}: StudentsViewProps) {
  const [classFilter, setClassFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Present' | 'Absent'>('All')
  const [page, setPage] = useState(1)

  const hasRealNames = students.some((s) => !/^Student \d+$/.test(s.name))
  const showSheetFallback = !loading && (!!error || students.length === 0 || !hasRealNames)

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return students.filter((s) => {
      const matchesSearch =
        !q || s.name.toLowerCase().includes(q) || s.className.toLowerCase().includes(q) || s.grade.toLowerCase() === q
      const matchesClass = classFilter === 'All' || s.className === classFilter
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter
      return matchesSearch && matchesClass && matchesStatus
    })
  }, [students, searchQuery, classFilter, statusFilter])

  const lastPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  useEffect(() => {
    if (page > lastPage) setPage(lastPage)
  }, [page, lastPage])

  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  if (enrollment.length > 0) {
    const q = searchQuery.trim().toLowerCase()
    const classRows = q ? enrollment.filter((e) => e.className.toLowerCase().includes(q)) : enrollment
    const grandBoys = enrollment.reduce((sum, e) => sum + e.boys, 0)
    const grandGirls = enrollment.reduce((sum, e) => sum + e.girls, 0)
    const grandTotal = enrollment.reduce((sum, e) => sum + e.total, 0)

    return (
      <div>
        <PageHeader
          title="Students"
          subtitle={`${grandTotal} students enrolled · Class-wise summary from the Students Detail sheet`}
        />

        {loading && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            Syncing student details from Google Sheets…
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-700"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span className="flex-1">Could not sync student details from Google Sheets.</span>
            <span className="shrink-0 text-xs font-semibold">{error}</span>
          </div>
        )}

        <TableShell headers={['Class', 'Boys', 'Girls', 'Total']}>
          {classRows.map((e) => (
            <tr key={e.className} className="transition hover:bg-slate-50">
              <td className="px-6 py-4 text-sm font-semibold text-slate-900">{e.className}</td>
              <td className="px-6 py-4 text-sm text-slate-600">{e.boys}</td>
              <td className="px-6 py-4 text-sm text-slate-600">{e.girls}</td>
              <td className="px-6 py-4">
                <Badge tone="blue">{e.total}</Badge>
              </td>
            </tr>
          ))}
          {classRows.length === enrollment.length && (
            <tr className="border-t-2 border-slate-200 bg-slate-50">
              <td className="px-6 py-4 text-sm font-bold text-slate-900">Total</td>
              <td className="px-6 py-4 text-sm font-semibold text-slate-700">{grandBoys}</td>
              <td className="px-6 py-4 text-sm font-semibold text-slate-700">{grandGirls}</td>
              <td className="px-6 py-4 text-sm font-bold text-slate-900">{grandTotal}</td>
            </tr>
          )}
        </TableShell>

        <div className="mt-4">
          <SheetFallbackView
            title="Students Register"
            subtitle="Open the full register in Google Sheets."
            embedUrl={sheetEmbedUrl}
            openUrl={sheetOpenUrl}
            openLabel="Open in Google Sheets"
            linkOnly
          />
        </div>
      </div>
    )
  }

  if (showSheetFallback) {
    return (
      <div>
        <PageHeader title="Students" subtitle={`${students.length} student records`} />
        <SheetFallbackView
          title="Students Register"
          subtitle="View the live student register below, or open it in Google Sheets."
          embedUrl={sheetEmbedUrl}
          openUrl={sheetOpenUrl}
          openLabel="Open Students in Google Sheets"
          linkOnly
          note={
            error
              ? error
              : students.length === 0
                ? 'The student register could not be displayed as a list. Open the sheet below to see it in Google Sheets.'
                : 'Student names could not be matched from the sheet, so the live spreadsheet is shown instead.'
          }
        />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle={`${students.length} student records · ${students.filter((s) => s.status === 'Present').length} present today`}
      />

      {loading && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          Syncing student details from Google Sheets…
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-700"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="flex-1">Could not sync student details from Google Sheets.</span>
          <span className="shrink-0 text-xs font-semibold">{error}</span>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className={inputClass + ' w-auto'}
        >
          <option value="All">All classes</option>
          {classOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className={inputClass + ' w-auto'}
        >
          <option value="All">All status</option>
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
        </select>
        {searchQuery && (
          <Badge tone="blue">
            {filtered.length} result{filtered.length === 1 ? '' : 's'} for “{searchQuery}”
          </Badge>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyCard
          icon={Users}
          title={searchQuery || classFilter !== 'All' || statusFilter !== 'All' ? 'No students found' : 'No student records yet'}
          message={
            searchQuery || classFilter !== 'All' || statusFilter !== 'All'
              ? 'Try changing the search text or clearing a filter to see more records.'
              : 'The student register sheet is empty or not connected yet.'
          }
        />
      ) : (
        <TableShell
          headers={['Student', 'Class', 'Attendance', 'Status', 'Overall Grade']}
          sticky
          footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}
        >
          {pageItems.map((s) => (
            <tr key={s.id} className="transition hover:bg-slate-50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <Avatar name={s.name} color={s.color} />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                    <p className="text-xs text-slate-400">Student ID · CS-{String(s.id).padStart(4, '0')}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm font-medium text-slate-700">{s.className}</td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800">{s.attendance}%</span>
                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        s.attendance >= 90 ? 'bg-emerald-500' : s.attendance >= 75 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${s.attendance}%` }}
                    />
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <Badge tone={s.status === 'Present' ? 'green' : 'red'}>{s.status}</Badge>
              </td>
              <td className="px-6 py-4">
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${
                    s.grade === 'A'
                      ? 'bg-emerald-100 text-emerald-700'
                      : s.grade === 'B'
                        ? 'bg-blue-100 text-blue-700'
                        : s.grade === 'C'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {s.grade}
                </span>
              </td>
            </tr>
          ))}
        </TableShell>
      )}
    </div>
  )
}