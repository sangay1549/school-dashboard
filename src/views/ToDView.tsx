import { useEffect, useMemo, useState } from 'react'
import { CalendarClock, Sun, RefreshCw, AlertCircle, Loader2, Plus, Pencil, Trash2, Lock, LogIn, LogOut, Eye, EyeOff, Mail, ShieldCheck } from 'lucide-react'
import {
  Avatar,
  Badge,
  Card,
  EmptyCard,
  Modal,
  PageHeader,
  Pagination,
  Skeleton,
  TableShell,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from '../components/ui'
import { colorFor, toDRoster } from '../data'
import { TeacherPicker } from '../components/TeacherPicker'
import { deleteTodRecord, loginUser, saveTodRecord, updateTodRecord, type ToDRecord } from '../services/api'
import { useToDEntries } from '../useToDEntries'
import { computeDutyInfo, formatDateLabel, formatDayLabel, parseToDDate, type ToDEntry } from '../tod'
import type { AuthUser } from '../auth'

function monthKeyOf(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}`
}

function monthLabelFromKey(key: string): string {
  const [y, m] = key.split('-').map(Number)
  if (isNaN(y) || isNaN(m)) return key
  return new Date(y, m, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

function hasContent(value: string): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

// ---- ToD editing session ----
// Add/Edit/Delete actions are protected behind a staff login. The authenticated
// user is kept in localStorage so the session survives a page reload.
const TOD_SESSION_KEY = 'llss.tod.session'

interface TodSession {
  user: AuthUser
  loggedInAt: number
}

function readTodSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(TOD_SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as TodSession
    return parsed?.user && typeof parsed.user.email === 'string' ? parsed.user : null
  } catch {
    return null
  }
}

function writeTodSession(user: AuthUser) {
  try {
    const payload: TodSession = { user, loggedInAt: Date.now() }
    localStorage.setItem(TOD_SESSION_KEY, JSON.stringify(payload))
  } catch {
    // storage unavailable – session is skipped silently
  }
}

function clearTodSession() {
  try {
    localStorage.removeItem(TOD_SESSION_KEY)
  } catch {
    // storage unavailable – nothing to clear
  }
}

const TABLE_HEADERS = [
  'Date',
  'Day',
  'Teacher on Duty',
  'Announcement made',
  "Day's activities",
  'Staff on Leave',
  'General Observation',
  'Remarks',
  'Actions',
]

const PAGE_SIZE = 12

function ToDSkeleton() {
  return (
    <div aria-hidden="true">
      <PageHeader
        title="Teacher on Duty"
        subtitle="Daily ToD log synced from the shared Google Sheet"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-9 w-36 items-center rounded-lg bg-slate-100" />
            <span className="inline-flex h-9 w-28 items-center rounded-lg bg-slate-100" />
          </div>
        }
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <Skeleton className="h-12 w-12 rounded-xl" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-36" />
            </div>
          </div>
        ))}
      </div>
      <div className="mb-4 mt-6 flex flex-wrap items-center gap-3">
        <Skeleton className="h-10 w-full max-w-sm rounded-lg" />
        <Skeleton className="h-10 w-40 rounded-lg" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <TableShell headers={TABLE_HEADERS}>
        {Array.from({ length: 6 }).map((_, i) => (
          <tr key={i}>
            <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
            <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
            <td className="px-6 py-4"><Skeleton className="h-4 w-40" /></td>
            <td className="px-6 py-4"><Skeleton className="h-4 w-56" /></td>
            <td className="px-6 py-4"><Skeleton className="h-4 w-56" /></td>
            <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
            <td className="px-6 py-4"><Skeleton className="h-4 w-56" /></td>
            <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
            <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
          </tr>
        ))}
      </TableShell>
    </div>
  )
}

// Convert an ISO date input value (yyyy-mm-dd) to the sheet's dd/mm/yyyy format.
function toSheetDate(iso: string): string {
  const m = iso.match(/(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return iso
  const [, y, mo, d] = m
  return `${d}/${mo}/${y}`
}

// Convert the sheet's dd/mm/yyyy format back to an ISO value for the date input.
function fromSheetDate(ddmmyyyy: string): string {
  const m = ddmmyyyy.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (!m) return ''
  const [, d, mo, y] = m
  return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`
}

function dayFromIso(iso: string): string {
  const m = iso.match(/(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return ''
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return date.toLocaleDateString(undefined, { weekday: 'long' })
}

function todayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const mo = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${mo}-${d}`
}

interface FormState {
  tab: string
  newTab: string
  date: string
  day: string
  name: string
  newName: string
  announcement: string
  activities: string
  leave: string
  observation: string
  remarks: string
}

const emptyForm: FormState = {
  tab: '',
  newTab: '',
  date: '',
  day: '',
  name: '',
  newName: '',
  announcement: '',
  activities: '',
  leave: '',
  observation: '',
  remarks: '',
}

export default function ToDView() {
  const { entries, initialLoading, refreshing, error, refresh } = useToDEntries()
  const [monthFilter, setMonthFilter] = useState(() => monthKeyOf(new Date()))
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ToDEntry | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const [todUser, setTodUser] = useState<AuthUser | null>(() => readTodSession())
  const [loginOpen, setLoginOpen] = useState(false)
  const [loginFields, setLoginFields] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)

  const months = useMemo(() => {
    const map = new Map<string, string>()
    entries.forEach((e) => {
      const d = parseToDDate(e.Date)
      if (d) map.set(monthKeyOf(d), monthLabelFromKey(monthKeyOf(d)))
    })
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]))
  }, [entries])

  const tabs = useMemo(() => {
    const set = new Set<string>()
    entries.forEach((e) => {
      if (e.tab) set.add(e.tab)
    })
    return Array.from(set).sort()
  }, [entries])

  const teacherNames = useMemo(() => {
    const set = new Set<string>()
    entries.forEach((e) => {
      const n = e['Name of ToD'].trim()
      if (n) set.add(n)
    })
    toDRoster.forEach((n) => set.add(n))
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [entries])

  const teacherFrequency = useMemo(() => {
    const map: Record<string, number> = {}
    entries.forEach((e) => {
      const n = e['Name of ToD'].trim()
      if (n) map[n] = (map[n] ?? 0) + 1
    })
    return map
  }, [entries])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return entries
      .filter((e) => {
        const d = parseToDDate(e.Date)
        const matchesMonth = monthFilter === 'All' || (d && monthKeyOf(d) === monthFilter)
        const matchesSearch =
          !q ||
          e['Name of ToD'].toLowerCase().includes(q) ||
          e.Day.toLowerCase().includes(q) ||
          e['Announcement made'].toLowerCase().includes(q) ||
          e['Days activities'].toLowerCase().includes(q)
        return matchesMonth && matchesSearch
      })
      .sort((a, b) => (parseToDDate(a.Date)?.getTime() ?? 0) - (parseToDDate(b.Date)?.getTime() ?? 0))
  }, [entries, monthFilter, searchQuery])

  const lastPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  useEffect(() => {
    if (page > lastPage) setPage(lastPage)
  }, [page, lastPage])

  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const duty = useMemo(() => computeDutyInfo(entries), [entries])

  function openAdd() {
    setEditing(null)
    setSubmitError(null)
    const date = todayIso()
    setForm({
      ...emptyForm,
      tab: tabs.length ? tabs[0] : '__new__',
      newTab: new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
      date,
      day: dayFromIso(date),
    })
    setFormOpen(true)
  }

  function openEdit(entry: ToDEntry) {
    setEditing(entry)
    setSubmitError(null)
    const date = fromSheetDate(entry.Date) || todayIso()
    const existingName = entry['Name of ToD'] || ''
    setForm({
      ...emptyForm,
      tab: entry.tab && tabs.includes(entry.tab) ? entry.tab : '__new__',
      newTab: entry.tab || '',
      date,
      day: entry.Day || dayFromIso(date),
      name: teacherNames.includes(existingName) ? existingName : '__new__',
      newName: teacherNames.includes(existingName) ? '' : existingName,
      announcement: entry['Announcement made'] || '',
      activities: entry['Days activities'] || '',
      leave: entry['Staff on Leave'] || '',
      observation: entry['General Observation'] || '',
      remarks: entry['Remarks by Principal/VP'] || '',
    })
    setFormOpen(true)
  }

  function closeForm() {
    if (submitting) return
    setFormOpen(false)
    setEditing(null)
    setSubmitError(null)
  }

  function openLogin() {
    setLoginFields({ email: '', password: '' })
    setShowPassword(false)
    setLoginError(null)
    setLoginOpen(true)
  }

  function closeLogin() {
    if (loginLoading) return
    setLoginOpen(false)
    setLoginError(null)
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault()
    const email = loginFields.email.trim()
    const password = loginFields.password
    if (!email || !password) {
      setLoginError('Please enter both email and password.')
      return
    }
    setLoginLoading(true)
    setLoginError(null)
    try {
      const user = await loginUser(email, password)
      writeTodSession(user)
      setTodUser(user)
      setLoginOpen(false)
      setLoginFields({ email: '', password: '' })
      setShowPassword(false)
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Failed to sign in.')
    } finally {
      setLoginLoading(false)
    }
  }

  function handleSessionSignOut() {
    clearTodSession()
    setTodUser(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const tab = form.tab === '__new__' ? form.newTab.trim() : form.tab
    const name = form.name === '__new__' ? form.newName.trim() : form.name
    if (!tab || !form.date || !name) return
    setSubmitting(true)
    setSubmitError(null)
    const payload: ToDRecord = {
      tab,
      Date: toSheetDate(form.date),
      Day: form.day.trim() || dayFromIso(form.date),
      'Name of ToD': name,
      'Announcement made': form.announcement.trim(),
      'Days activities': form.activities.trim(),
      'Staff on Leave': form.leave.trim(),
      'General Observation': form.observation.trim(),
      'Remarks by Principal/VP': form.remarks.trim(),
    }
    try {
      if (editing) {
        await updateTodRecord({
          ...payload,
          originalTab: editing.tab || tab,
          originalDate: editing.Date,
        })
      } else {
        await saveTodRecord(payload)
      }
      setFormOpen(false)
      setEditing(null)
      await refresh()
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save record.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(entry: ToDEntry) {
    if (!window.confirm(`Delete the ToD record for ${entry.Date}?`)) return
    try {
      await deleteTodRecord(entry.tab || '', entry.Date)
      await refresh()
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to delete record.')
    }
  }

  if (initialLoading && entries.length === 0) {
    return <ToDSkeleton />
  }

  if (error && entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <AlertCircle className="h-10 w-10 text-rose-500" />
        <p className="mt-3 text-sm font-medium text-slate-700">Could not load ToD data</p>
        <p className="mt-1 text-xs text-slate-500">{error}</p>
        <button onClick={() => void refresh()} className={`${secondaryBtnClass} mt-4`}>
          <RefreshCw className="h-4 w-4" /> Retry
        </button>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Teacher on Duty"
        subtitle="Daily ToD log synced from the shared Google Sheet"
        action={
          <div className="flex flex-wrap items-center gap-2">
            {todUser ? (
              <>
                <span className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                  <Avatar name={todUser.name} color="blue" size="sm" />
                  <span className="hidden sm:inline">
                    {todUser.name} · {todUser.role}
                  </span>
                  <span className="sm:hidden">{todUser.name}</span>
                </span>
                <button onClick={openAdd} className={primaryBtnClass}>
                  <Plus className="h-4 w-4" /> Add ToD Record
                </button>
                <button onClick={handleSessionSignOut} className={secondaryBtnClass} title="Sign out of editing">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </>
            ) : (
              <button onClick={openLogin} className={secondaryBtnClass}>
                <Lock className="h-4 w-4" /> Sign in to edit
              </button>
            )}
            <button onClick={() => void refresh()} disabled={refreshing} className={secondaryBtnClass}>
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Syncing…' : 'Refresh'}
            </button>
          </div>
        }
      />

      {error && entries.length > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="flex-1">Couldn't reach the sheet – showing cached data from your last sync.</span>
          <button
            onClick={() => void refresh()}
            className="shrink-0 text-xs font-semibold underline underline-offset-2 hover:text-amber-900"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="flex items-start gap-4 border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/30">
            <Sun className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                On Duty Today
              </p>
              {duty.today?.fallback && <Badge tone="amber">Roster rotation · not logged</Badge>}
            </div>
            {duty.today ? (
              <>
                <div className="mt-2 flex items-center gap-2.5">
                  <Avatar name={duty.today.name} color={colorFor(duty.today.name)} size="sm" />
                  <p className="truncate text-lg font-bold text-slate-900">{duty.today.name}</p>
                </div>
                <p className="mt-1.5 text-sm text-slate-500">
                  {formatDateLabel(duty.today.date)} · {formatDayLabel(duty.today.date)}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No duty scheduled today.</p>
            )}
          </div>
        </Card>

        <Card className="flex items-start gap-4 border-blue-200 bg-gradient-to-br from-blue-50 to-white p-6">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/30">
            <CalendarClock className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Next Teacher on Duty
            </p>
            {duty.next ? (
              <>
                <div className="mt-2 flex items-center gap-2.5">
                  <Avatar name={duty.next.name} color={colorFor(duty.next.name)} size="sm" />
                  <p className="truncate text-lg font-bold text-slate-900">{duty.next.name}</p>
                </div>
                <p className="mt-1.5 text-sm text-slate-500">
                  {formatDateLabel(duty.next.date)} · {formatDayLabel(duty.next.date)}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No upcoming duty scheduled.</p>
            )}
          </div>
        </Card>
      </div>

      <div className="mb-4 mt-6 flex flex-wrap items-center gap-3">
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by ToD, day, announcement or activity…"
          className="w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
        />
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className="w-auto rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
        >
          <option value="All">All months</option>
          {months.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <Badge tone="blue">
          {filtered.length} record{filtered.length === 1 ? '' : 's'}
        </Badge>
      </div>

      {filtered.length === 0 ? (
        <EmptyCard
          icon={CalendarClock}
          title="No ToD records found"
          message="No records match the current month or search. Try widening the filters."
        />
      ) : (
        <TableShell
          headers={TABLE_HEADERS}
          sticky
          footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}
        >
          {pageItems.map((e, i) => {
            const name = e['Name of ToD']
            const date = parseToDDate(e.Date)
            return (
              <tr key={`${e.Date}-${i}`} className="transition hover:bg-slate-50">
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-700">
                  {date ? formatDateLabel(date) : e.Date || '—'}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">{e.Day || '—'}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={name} color={colorFor(name)} />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{name}</p>
                      <p className="text-xs text-slate-400">ToD of the day</p>
                    </div>
                  </div>
                </td>
                <td className="max-w-xs px-6 py-4 text-sm text-slate-600">
                  {hasContent(e['Announcement made']) ? e['Announcement made'] : '—'}
                </td>
                <td className="max-w-xs px-6 py-4 text-sm text-slate-600">
                  {hasContent(e['Days activities']) ? e['Days activities'] : '—'}
                </td>
                <td className="max-w-[180px] px-6 py-4 text-sm text-slate-600">
                  {hasContent(e['Staff on Leave']) ? e['Staff on Leave'] : '—'}
                </td>
                <td className="max-w-xs px-6 py-4 text-sm text-slate-600">
                  {hasContent(e['General Observation']) ? e['General Observation'] : '—'}
                </td>
                <td className="max-w-[180px] px-6 py-4">
                  {hasContent(e['Remarks by Principal/VP']) ? (
                    <Badge tone="amber">{e['Remarks by Principal/VP']}</Badge>
                  ) : (
                    <span className="text-sm text-slate-300">—</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  {todUser ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEdit(e)}
                        title="Edit"
                        aria-label={`Edit record for ${e.Date}`}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(e)}
                        title="Delete"
                        aria-label={`Delete record for ${e.Date}`}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-slate-300" title="Sign in to edit records">
                      <Lock className="h-4 w-4" />
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </TableShell>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editing ? 'Edit ToD Record' : 'Add ToD Record'}
        subtitle={editing ? 'Update the details for this duty day' : 'Log a new teacher on duty day'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Month / Tab</label>
            <select
              value={form.tab}
              onChange={(e) => setForm((f) => ({ ...f, tab: e.target.value }))}
              className={inputClass}
            >
              {tabs.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="__new__">Type a new month…</option>
            </select>
            {form.tab === '__new__' && (
              <input
                value={form.newTab}
                onChange={(e) => setForm((f) => ({ ...f, newTab: e.target.value }))}
                placeholder="e.g. September"
                className={`${inputClass} mt-2`}
                required
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => {
                  const date = e.target.value
                  setForm((f) => ({ ...f, date, day: date ? dayFromIso(date) : f.day }))
                }}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Day</label>
              <input
                value={form.day}
                onChange={(e) => setForm((f) => ({ ...f, day: e.target.value }))}
                placeholder="e.g. Monday"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Teacher on Duty</label>
            <TeacherPicker
              value={form.name}
              onChange={(name) => setForm((f) => ({ ...f, name }))}
              teachers={teacherNames}
              frequency={teacherFrequency}
            />
            {form.name === '__new__' && (
              <input
                value={form.newName}
                onChange={(e) => setForm((f) => ({ ...f, newName: e.target.value }))}
                placeholder="e.g. Marcus Reid"
                className={`${inputClass} mt-2`}
                required
              />
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Announcement Made</label>
            <textarea
              value={form.announcement}
              onChange={(e) => setForm((f) => ({ ...f, announcement: e.target.value }))}
              rows={3}
              placeholder="Assemblies, notices or reminders read out…"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Day's Activities</label>
            <textarea
              value={form.activities}
              onChange={(e) => setForm((f) => ({ ...f, activities: e.target.value }))}
              rows={3}
              placeholder="Morning assembly, club sessions, sports…"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Staff on Leave</label>
            <textarea
              value={form.leave}
              onChange={(e) => setForm((f) => ({ ...f, leave: e.target.value }))}
              rows={2}
              placeholder="Names of staff absent on this day…"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">General Observation</label>
            <textarea
              value={form.observation}
              onChange={(e) => setForm((f) => ({ ...f, observation: e.target.value }))}
              rows={3}
              placeholder="Notes on conduct, punctuality or discipline…"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Remarks</label>
            <textarea
              value={form.remarks}
              onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))}
              rows={2}
              placeholder="Remarks by Principal/VP…"
              className={inputClass}
            />
          </div>

          {submitError && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {submitError}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button type="button" onClick={closeForm} disabled={submitting} className={secondaryBtnClass}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                submitting ||
                !form.date ||
                (form.name === '__new__' ? !form.newName.trim() : !form.name)
              }
              className={primaryBtnClass}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> {editing ? 'Save Changes' : 'Add Record'}
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={loginOpen}
        onClose={closeLogin}
        title="Sign in to edit ToD records"
        subtitle="Authenticate with your staff account to manage duty logs"
      >
        <form onSubmit={handleLoginSubmit} className="space-y-5">
          <div className="flex items-center gap-2 text-slate-700">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-semibold">Staff verification</span>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={loginFields.email}
                onChange={(e) => setLoginFields((f) => ({ ...f, email: e.target.value }))}
                placeholder="e.g. name@education.gov.bt"
                autoComplete="username"
                autoFocus
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={loginFields.password}
                onChange={(e) => setLoginFields((f) => ({ ...f, password: e.target.value }))}
                placeholder="Enter your password"
                autoComplete="current-password"
                className={`${inputClass} pl-9 pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {loginError && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {loginError}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button type="button" onClick={closeLogin} disabled={loginLoading} className={secondaryBtnClass}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={loginLoading || !loginFields.email.trim() || !loginFields.password}
              className={primaryBtnClass}
            >
              {loginLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" /> Sign in
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
