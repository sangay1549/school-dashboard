import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  GraduationCap,
  MapPin,
  Plus,
  School,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react'
import { colorFor, type Student, type TeachingStaff } from '../data'
import { computeDutyInfo, formatDateLabel, formatDayLabel } from '../tod'
import { useToDEntries } from '../useToDEntries'
import { fetchSchoolCalendar, type SchoolCalendarEntry } from '../services/api'
import { SCHOOL_CALENDAR_SHEET_URL } from '../driveEmbeds'
import { Avatar, Card } from '../components/ui'

export interface OverviewStats {
  totalStudents: number
  teachingStaff: number
  nonTeachingStaff: number
  activeClasses: number
  avgAttendance: number
}

interface DashboardViewProps {
  stats: OverviewStats
  userName: string
  students?: Student[]
  teaching?: TeachingStaff[]
  onNavigate: (id: string) => void
}

interface ProgramCard {
  title: string
  time: string
  location: string
}

interface UpcomingItem {
  key: string
  dayNum: number
  weekday: string
  title: string
  monthYear: string
  time: string
}

const FALLBACK_TODAY_PROGRAMS: ProgramCard[] = [
  { title: 'Reading Programme', time: '14:00 – 15:00', location: 'Library' },
]

const FALLBACK_PLACEHOLDER_PROGRAMS: ProgramCard[] = [
  { title: 'Mathematics Revision', time: '15:00 – 16:00', location: 'Room 3B' },
  { title: 'Football Training', time: '16:00 – 17:00', location: 'Grounds' },
]

const FALLBACK_UPCOMING: UpcomingItem[] = [
  { key: 'math-olympiad', dayNum: 19, weekday: 'Wed', title: 'Math Olympiad', monthYear: 'Aug 2026', time: '15:00 PM' },
  { key: 'science-fair', dayNum: 20, weekday: 'Thu', title: 'Science Fair', monthYear: 'Aug 2026', time: '10:00 AM' },
  { key: 'sports-day', dayNum: 21, weekday: 'Fri', title: 'Sports Day', monthYear: 'Aug 2026', time: '08:30 AM' },
]

// Pull a "14:00 – 15:00" style time range out of a free-form details string.
function extractTime(details?: string): string | null {
  if (!details) return null
  const m = details.match(/\d{1,2}[:.]\d{2}\s*(?:-|–|to)\s*\d{1,2}[:.]\d{2}/i)
  return m ? m[0].replace('.', ':') : null
}

function extractLocation(details?: string): string | null {
  if (!details) return null
  const m = details.match(/(?:at|in|venue|location|hall|room)\s+([A-Za-z][A-Za-z0-9 .'-]{2,})/i)
  return m ? m[1].trim() : null
}

export default function DashboardView({ stats, userName, students = [], teaching = [], onNavigate }: DashboardViewProps) {
  const todayLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const { entries } = useToDEntries()
  const duty = useMemo(() => computeDutyInfo(entries), [entries])
  const dutyTodayName = duty.today?.name ?? 'Rinchen Yangzom'
  const dutyNextName = duty.next?.name ?? 'Choney Zangmo'

  const [calendarLoading, setCalendarLoading] = useState(true)
  const [calendarEntries, setCalendarEntries] = useState<SchoolCalendarEntry[]>([])

  useEffect(() => {
    let cancelled = false
    fetchSchoolCalendar()
      .then((rows) => {
        if (cancelled) return
        setCalendarEntries(rows)
      })
      .catch(() => {
        // Keep the empty state; the program cards link to the live sheet.
      })
      .finally(() => {
        if (!cancelled) setCalendarLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Calendar tabs may store the date as a full date, a day/month/year value or
  // just the day of the month (e.g. "5", "12"). Parse all three, defaulting a
  // bare day to the current month/year.
  function parseCalendarDate(value: string | undefined, now = new Date()): number | null {
    if (!value) return null
    const text = String(value).trim()
    if (!text) return null

    const dmy = text.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?/)
    if (dmy) {
      const day = Number(dmy[1])
      const month = Number(dmy[2])
      const year = dmy[3] ? Number(dmy[3]) : now.getFullYear()
      const ts = new Date(year, month - 1, day).getTime()
      if (Number.isFinite(ts)) return ts
    }

    const parsed = Date.parse(text)
    if (Number.isFinite(parsed)) return parsed

    const dayOnly = text.match(/^(\d{1,2})$/)
    if (dayOnly) {
      const day = Number(dayOnly[1])
      if (day >= 1 && day <= 31) {
        return new Date(now.getFullYear(), now.getMonth(), day).getTime()
      }
    }
    return null
  }

  const { todayPrograms, upcomingPrograms } = useMemo(() => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const endOfToday = startOfToday + 24 * 60 * 60 * 1000

    const parsed = calendarEntries
      .map((entry) => ({ entry, ts: parseCalendarDate(entry.date) }))
      .filter((p) => p.entry.activity)

    const todayPrograms = parsed
      .filter((p) => p.ts !== null && p.ts >= startOfToday && p.ts < endOfToday)
      .sort((a, b) => (a.ts ?? 0) - (b.ts ?? 0))
      .map((p) => p.entry)

    const dated = parsed.filter((p) => p.ts !== null && p.ts >= startOfToday)
    const sorted = [...(dated.length > 0 ? dated : parsed)].sort(
      (a, b) => (a.ts ?? Number.MAX_SAFE_INTEGER) - (b.ts ?? Number.MAX_SAFE_INTEGER),
    )
    return { todayPrograms, upcomingPrograms: sorted.slice(0, 5).map((p) => p.entry) }
  }, [calendarEntries])

  const todayCards = useMemo<ProgramCard[]>(() => {
    if (todayPrograms.length > 0) {
      return todayPrograms.map((p) => ({
        title: p.activity ?? '',
        time: extractTime(p.details) ?? '14:00 – 15:00',
        location: extractLocation(p.details) ?? 'Library',
      }))
    }
    return FALLBACK_TODAY_PROGRAMS
  }, [todayPrograms])

  const placeholderPrograms = useMemo<ProgramCard[]>(() => {
    const fromCal = upcomingPrograms
      .filter((p) => !todayPrograms.some((t) => t === p))
      .slice(0, 3)
      .map((p) => ({
        title: p.activity ?? '',
        time: extractTime(p.details) ?? '15:00 – 16:00',
        location: extractLocation(p.details) ?? 'TBC',
      }))
    return fromCal.length > 0 ? fromCal : FALLBACK_PLACEHOLDER_PROGRAMS
  }, [todayPrograms, upcomingPrograms])

  const upcomingItems = useMemo<UpcomingItem[]>(() => {
    if (upcomingPrograms.length > 0) {
      return upcomingPrograms.slice(0, 4).map((p) => {
        const ts = parseCalendarDate(p.date)
        return {
          key: `${p.activity}-${p.date}`,
          dayNum: ts ? new Date(ts).getDate() : 19,
          weekday: ts ? new Date(ts).toLocaleDateString(undefined, { weekday: 'short' }) : 'Wed',
          title: p.activity ?? '',
          monthYear: ts ? new Date(ts).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : 'Aug 2026',
          time: extractTime(p.details) ?? '15:00 PM',
        }
      })
    }
    return FALLBACK_UPCOMING
  }, [upcomingPrograms])

  const totalStudents = stats.totalStudents || students.length
  const totalStaff = stats.teachingStaff + stats.nonTeachingStaff || teaching.length

  return (
    <div>
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl bg-[#1e3a40] px-6 pb-32 pt-6 shadow-lg shadow-teal-950/20 sm:px-8 sm:pb-36 sm:pt-8">
        {/* Faint circular watermark / emblem overlay */}
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -right-10 top-2 flex h-56 w-56 items-center justify-center rounded-full border border-white/10">
          <GraduationCap className="h-24 w-24 text-white/10" />
        </div>
        <div className="pointer-events-none absolute -bottom-10 left-1/4 h-40 w-40 rounded-full bg-white/5" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-200/70">Overview</p>
            <h1 className="mt-1.5 text-xl font-bold tracking-tight text-white sm:text-2xl">
              {greeting}, {userName.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-slate-300">{todayLabel} · Langthel Lower Secondary School</p>
          </div>

          {/* Teacher on Duty badge */}
          <div className="w-full max-w-sm shrink-0 rounded-xl bg-white/5 p-3.5 ring-1 ring-white/15 backdrop-blur-sm sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-100/80">
                Teacher on Duty Today
              </p>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-300/25">
                  Current Shift
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-300/25">
                  Next Shift
                </span>
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <Avatar name={dutyTodayName} color={colorFor(dutyTodayName)} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{dutyTodayName}</p>
                <p className="truncate text-xs text-teal-100/60">
                  {duty.today ? `${formatDateLabel(duty.today.date)} · ${formatDayLabel(duty.today.date)}` : 'Rotating roster'}
                </p>
              </div>
              <button
                onClick={() => onNavigate('/academic/teacher-on-duty')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/25 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                View
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
            {duty.next && (
              <p className="mt-2.5 border-t border-white/10 pt-2 text-[11px] text-teal-100/60">
                Next: <span className="font-semibold text-teal-50">{dutyNextName}</span> · {formatDayLabel(duty.next.date)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Today's Programs — floating card overlapping the hero */}
      <div className="relative z-10 -mt-24 px-4 sm:-mt-28 sm:px-6">
        <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/95 p-4 shadow-lg shadow-teal-950/10 backdrop-blur sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-sm shadow-emerald-500/40">
                <CalendarDays className="h-4 w-4" />
              </span>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-900">Today's Programs</p>
            </div>
            <a
              href={SCHOOL_CALENDAR_SHEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/70 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-100"
            >
              <Plus className="h-3.5 w-3.5" />
              Create New
            </a>
          </div>

          <div className="mt-4 flex gap-3 overflow-x-auto pb-1 scrollbar-thin">
            {todayCards.map((c, i) => (
              <div key={`today-${i}`} className="w-60 shrink-0 rounded-xl border border-emerald-100 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    <span className="h-1 w-1 rounded-full bg-emerald-500" />
                    Today
                  </span>
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">{c.title}</p>
                <p className="mt-1 text-xs text-slate-500">{c.time}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                  <MapPin className="h-3 w-3" />
                  {c.location}
                </p>
              </div>
            ))}

            {placeholderPrograms.map((c, i) => (
              <div
                key={`placeholder-${i}`}
                className="flex w-60 shrink-0 flex-col justify-center rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-100/40 p-4"
              >
                <p className="text-xs font-semibold text-emerald-700/70">{c.title}</p>
                <p className="mt-0.5 text-[11px] text-emerald-700/50">
                  {c.time} · Up next
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Key metrics */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Total Students</p>
              <p className="mt-0.5 text-xs text-slate-400">Enrolled this term</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600 ring-1 ring-inset ring-emerald-200">
              +2%
            </span>
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Users className="h-5 w-5" />
              </span>
              <p className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">{totalStudents}</p>
            </div>
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600">
              <TrendingUp className="h-3.5 w-3.5" />
              +2%
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Teaching Staff</p>
              <p className="mt-0.5 text-xs text-slate-400">Active on the register</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              live
            </span>
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <UserCheck className="h-5 w-5" />
              </span>
              <p className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">{totalStaff}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Active Classes</p>
              <p className="mt-0.5 text-xs text-slate-400">Sections with enrollments</p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <School className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tabular-nums tracking-tight text-slate-900">{stats.activeClasses}</p>
        </div>
      </section>

      {/* Lower content */}
      <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="p-6 xl:col-span-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Upcoming Programs</h2>
              <p className="mt-0.5 text-xs text-slate-500">Next evening events</p>
            </div>
            <a
              href={SCHOOL_CALENDAR_SHEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 text-xs font-semibold text-teal-700 transition hover:text-teal-900 hover:underline"
            >
              View full calendar
            </a>
          </div>

          {calendarLoading && upcomingItems.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">Loading calendar…</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {upcomingItems.map((item) => (
                <li key={item.key} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex w-12 shrink-0 flex-col items-center rounded-lg bg-slate-100 py-1.5 text-center">
                    <span className="text-sm font-bold leading-none text-slate-800">{item.dayNum}</span>
                    <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {item.weekday}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                      <span className="relative flex h-2 w-2 shrink-0">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-500" />
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {item.monthYear} · {item.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  )
}