import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Loader2, Mail, Users } from 'lucide-react'
import { type TeachingStaff } from '../data'
import {
  Avatar,
  Badge,
  EmptyCard,
  PageHeader,
  Pagination,
  TableShell,
} from '../components/ui'
import SheetFallbackView from '../components/SheetFallbackView'

interface StaffViewProps {
  teaching: TeachingStaff[]
  searchQuery: string
  loading?: boolean
  error?: string | null
  sheetEmbedUrl: string
  sheetOpenUrl: string
}

const PAGE_SIZE = 10

type StaffRole = NonNullable<TeachingStaff['role']>

const roleTone: Record<StaffRole, 'blue' | 'violet' | 'amber'> = {
  Teacher: 'blue',
  'Subject Lead': 'violet',
  'Head of Department': 'amber',
}

function roleToneFor(role: TeachingStaff['role'] | undefined): 'blue' | 'violet' | 'amber' | 'rose' {
  return role ? (roleTone[role as StaffRole] ?? 'rose') : 'rose'
}

export default function StaffView({
  teaching,
  searchQuery,
  loading = false,
  error = null,
  sheetEmbedUrl,
  sheetOpenUrl,
}: StaffViewProps) {
  const [page, setPage] = useState(1)

  const hasRealNames = teaching.some((t) => !/^Teacher \d+$/.test(t.name))
  const showSheetFallback = !loading && (!!error || teaching.length === 0 || !hasRealNames)

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return teaching.filter(
      (t) =>
        !q ||
        t.name.toLowerCase().includes(q) ||
        (t.subject ?? '').toLowerCase().includes(q) ||
        (t.role ?? '').toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.assignedClasses.join(', ').toLowerCase().includes(q),
    )
  }, [teaching, searchQuery])

  const lastPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  useEffect(() => {
    if (page > lastPage) setPage(lastPage)
  }, [page, lastPage])

  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  if (showSheetFallback) {
    return (
      <div>
        <PageHeader title="Staff Directory" subtitle={`${teaching.length} teaching staff members`} />
        <SheetFallbackView
          title="Staff Register"
          subtitle="View the live staff register below, or open it in Google Sheets."
          embedUrl={sheetEmbedUrl}
          openUrl={sheetOpenUrl}
          openLabel="Open Staff in Google Sheets"
          note={
            error
              ? error
              : teaching.length === 0
                ? 'The staff register could not be displayed as a list. Open the sheet below to see it in Google Sheets.'
                : 'Staff names could not be matched from the sheet, so the live spreadsheet is shown instead.'
          }
        />
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Staff Directory" subtitle={`${teaching.length} teaching staff members`} />

      {loading && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          Syncing teacher details from Google Sheets…
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-700"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="flex-1">Could not sync teacher details from Google Sheets.</span>
          <span className="shrink-0 text-xs font-semibold">{error}</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyCard
          icon={Users}
          title="No staff members found"
          message={
            searchQuery
              ? 'No staff match the current search. Try a different name, role or subject.'
              : 'The teacher register sheet is empty or not connected yet.'
          }
        />
      ) : (
        <TableShell
          headers={['Staff', 'Role', 'Subject / Classes', 'Contact', 'Status']}
          sticky
          footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}
        >
          {pageItems.map((t) => (
            <tr key={t.id} className="transition hover:bg-slate-50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <Avatar name={t.name} color={t.color} />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-400">Teacher · ST-{String(t.id).padStart(3, '0')}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                {t.role ? (
                  <Badge tone={roleToneFor(t.role)}>{t.role}</Badge>
                ) : (
                  <span className="text-sm text-slate-400">—</span>
                )}
              </td>
              <td className="px-6 py-4">
                {t.subject ? (
                  <>
                    <p className="text-sm font-medium text-slate-700">{t.subject}</p>
                    {t.assignedClasses.length > 0 && (
                      <p className="mt-0.5 text-xs font-medium text-slate-400">{t.assignedClasses.join(', ')}</p>
                    )}
                  </>
                ) : (
                  <span className="text-sm text-slate-400">—</span>
                )}
              </td>
              <td className="px-6 py-4">
                <span className="flex items-center gap-1.5 text-sm text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-slate-400" /> {t.email || '—'}
                </span>
              </td>
              <td className="px-6 py-4">
                <Badge tone={t.status === 'Active' ? 'green' : 'amber'}>{t.status}</Badge>
              </td>
            </tr>
          ))}
        </TableShell>
      )}
    </div>
  )
}