import { useState, type ReactNode } from 'react'
import {
  Bell,
  BookOpen,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  FilePen,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Heart,
  LayoutDashboard,
  Palette,
  RefreshCw,
  Search,
  Settings,
  TrendingUp,
  User,
  UserCircle2,
  Users,
  type LucideIcon,
} from 'lucide-react'

interface NavItem {
  id: string
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'academic', label: 'Academic', icon: BookOpen },
  { id: 'non-academic', label: 'Non-Academic', icon: Palette },
  { id: 'well-being', label: 'Well-Being', icon: HandHeart },
  { id: 'staff', label: 'Staff', icon: Users },
  { id: 'students', label: 'Students', icon: GraduationCap },
  { id: 'settings', label: 'Settings', icon: Settings },
]

const METRICS = [
  { label: 'Total Students', value: '428', trend: '+4.2%', detail: 'Enrolled this term', tone: 'text-blue-600' },
  { label: 'Total Staff', value: '52', trend: '+2.0%', detail: 'Teaching & non-teaching', tone: 'text-emerald-600' },
  { label: 'Active Clubs', value: '>1', trend: '+1 club', detail: 'Gaining momentum', tone: 'text-violet-600' },
  { label: 'Drive Sync Status', value: 'Live', trend: '+2.0%', detail: 'All files in sync', tone: 'text-cyan-600' },
]

const SPARKLINES: Record<string, (number | null)[]> = {
  students: [12, 18, 14, 22, 20, 28, 26, 34],
  staff: [20, 22, 21, 25, 24, 27, 26, 30],
  clubs: [8, 14, 12, 18, 16, 22, 28, 32],
  drive: [10, 10, 12, 11, 14, 13, 16, 18],
}

interface QuickLink {
  key: string
  label: string
  description: string
  icon: LucideIcon
  tile: string
  badge?: ReactNode
}

const QUICK_LINKS: QuickLink[] = [
  {
    key: 'wellbeing-checkin',
    label: 'Well-Being',
    description: 'Pastoral check-ins & support',
    icon: User,
    tile: 'from-teal-500 to-teal-600 text-white',
    badge: <Heart className="h-3.5 w-3.5" />,
  },
  {
    key: 'wellbeing-programme',
    label: 'Well-Being',
    description: 'Programmes & wellness drives',
    icon: Heart,
    tile: 'from-rose-500 to-rose-600 text-white',
  },
  {
    key: 'wellbeing-dashboard',
    label: 'Well-Being',
    description: 'Health & wellbeing monitoring',
    icon: HeartPulse,
    tile: 'from-sky-500 to-sky-600 text-white',
  },
  {
    key: 'hod-minutes',
    label: 'HOD Minutes',
    description: 'Agendas, minutes & action items',
    icon: FilePen,
    tile: 'from-indigo-500 to-indigo-600 text-white',
  },
]

interface RecentFile {
  id: string
  name: string
  date: string
  development: string
  modified: string
}

const RECENT_FILES: RecentFile[] = [
  { id: 'F01', name: 'File tiroments.pdf', date: '10 Aug 2021', development: 'Draft', modified: '12 hrs ago' },
  { id: 'F02', name: 'Complementasts.pdf', date: '03 Sep 2021', development: 'In Review', modified: '2 days ago' },
  { id: 'F03', name: 'Annual Exam Schedule.pdf', date: '18 Sep 2021', development: 'Finalised', modified: '1 week ago' },
  { id: 'F04', name: 'Staff Handbook 2026.pdf', date: '27 Sep 2021', development: 'In Review', modified: '1 week ago' },
]

function Sparkline({ points }: { points: (number | null)[] }) {
  const max = 34
  const w = 48
  const h = 18
  const step = w / (points.length - 1)
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${(h - ((p ?? 0) / max) * h).toFixed(1)}`)
    .join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <path
        d={`${path} L${w},${h} L0,${h} Z`}
        fill="currentColor"
        className="opacity-10"
      />
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function AdminDashboard() {
  const [collapsed, setCollapsed] = useState(false)
  const [activeId, setActiveId] = useState('overview')
  const [query, setQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const reminder = 'Sangay'

  function handleRefresh() {
    setSpinning(true)
    setToast('Dashboard data refreshed')
    window.setTimeout(() => setSpinning(false), 700)
    window.setTimeout(() => setToast(null), 3200)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-800">
      {/* Sidebar */}
      <aside
        className={`flex shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center border-b border-slate-100 px-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-slate-200">
            <img src="/logo.png" alt="Langthel Lower Secondary School logo" className="h-8 w-8 rounded-lg object-contain" />
          </span>
          {!collapsed && (
            <div className="ml-3 min-w-0">
              <p className="truncate text-sm font-bold leading-tight text-slate-900">Langthel Lower Secondary School</p>
              <p className="text-xs font-medium text-slate-400">Admin Dashboard</p>
            </div>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="ml-auto rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4">
          {!collapsed && (
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Menu</p>
          )}
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id
              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveId(item.id)}
                    title={item.label}
                    className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                      isActive
                        ? 'bg-indigo-50 font-semibold text-indigo-700'
                        : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    } ${collapsed ? 'justify-center px-0' : ''}`}
                  >
                    {isActive && <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-indigo-600" />}
                    <item.icon className="h-[18px] w-[18px] shrink-0" />
                    {!collapsed && item.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {!collapsed && (
          <div className="border-t border-slate-100 p-3">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                S
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">{reminder}</p>
                <p className="truncate text-xs text-slate-500">School Admin</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:gap-4 sm:px-6">
          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search files, students, staff…"
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                Clear
              </button>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50"
              title="Refresh data"
            >
              <RefreshCw className={`h-4 w-4 ${spinning ? 'animate-spin text-indigo-600' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((o) => !o)
                  setProfileOpen(false)
                }}
                className="relative rounded-full border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  3
                </span>
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-semibold text-slate-900">Notifications</p>
                  </div>
                  <ul className="divide-y divide-slate-100">
                    {['3 new files synced to Drive', 'Staff meeting scheduled for Fri', 'Well-Being check-in due'].map((n) => (
                      <li key={n} className="px-4 py-3 text-sm text-slate-600">
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((o) => !o)
                  setNotifOpen(false)
                }}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2 shadow-sm transition hover:bg-slate-50"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                  S
                </span>
                <span className="hidden text-sm font-semibold text-slate-800 sm:inline">{reminder}</span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition ${profileOpen ? 'rotate-180' : ''}`} />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-semibold text-slate-900">{reminder}</p>
                    <p className="text-xs text-slate-500">School Admin</p>
                  </div>
                  <ul className="p-1.5">
                    {[
                      { id: 'profile', label: 'Profile & preferences', icon: UserCircle2 },
                      { id: 'settings', label: 'Settings', icon: Settings },
                    ].map((item) => (
                      <li key={item.label}>
                        <button
                          onClick={() => {
                            setProfileOpen(false)
                            setActiveId(item.id)
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100"
                        >
                          <item.icon className="h-4 w-4" />
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {toast && (
            <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl">
              {toast}
            </div>
          )}
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {/* Hero banner */}
            <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-teal-500 via-teal-600 to-sky-600 p-5 text-white shadow-lg shadow-teal-600/20 sm:p-6">
              <div className="pointer-events-none absolute -right-8 -top-20 h-52 w-52 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -bottom-24 right-32 h-44 w-44 rounded-full bg-white/5" />
              <div className="pointer-events-none absolute -left-10 -bottom-16 h-40 w-40 rounded-full bg-white/10" />
              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
                    <Heart className="h-6 w-6" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-100">Teacher on Duty Today</p>
                    <div className="mt-1.5 flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-xs font-bold text-teal-700">
                        J
                      </span>
                      <p className="truncate text-lg font-bold">Jampel</p>
                    </div>
                    <p className="mt-0.5 text-sm text-teal-50">
                      Morning assembly &amp; daily supervision · 7:30 AM – 4:00 PM
                    </p>
                  </div>
                </div>
                <button className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-teal-700 shadow-sm transition hover:bg-teal-50">
                  View roster
                </button>
              </div>
            </div>

            {/* Unified metrics panel */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4 xl:divide-x">
                {METRICS.map((m) => (
                  <div key={m.label} className="px-6 py-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-500">{m.label}</p>
                      <span className={`flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 ${m.tone}`}>
                        <TrendingUp className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="mt-2 flex items-end justify-between gap-3">
                      <div>
                        <p className="text-3xl font-bold text-slate-900">{m.value}</p>
                        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                          {m.trend}
                          <span className="font-normal text-slate-400">· {m.detail}</span>
                        </p>
                      </div>
                      <span className="mb-1 text-indigo-500">
                        <Sparkline points={SPARKLINES[m.label.toLowerCase().replace(/[^a-z]/g, '')] ?? []} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Quick links grid */}
            <section className="mt-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">Quick Links</h2>
                <p className="text-xs text-slate-500">Frequent tasks and shortcuts</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {QUICK_LINKS.map((q) => (
                  <button
                    key={q.key}
                    className="group relative overflow-hidden rounded-2xl bg-gradient-to-br p-[1px] text-left shadow-sm transition hover:shadow-md"
                  >
                    <span className="flex h-full flex-col rounded-2xl bg-white p-5">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-md transition group-hover:scale-105 ${q.tile}`}
                      >
                        <q.icon className="h-5 w-5" />
                      </span>
                      <span className="mt-4 text-sm font-semibold text-slate-900">{q.label}</span>
                      <span className="mt-1 text-xs text-slate-500">{q.description}</span>
                      <span className="mt-3 text-xs font-semibold text-indigo-600 opacity-0 transition group-hover:opacity-100">
                        Open →
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Recent files table */}
            <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Recent Files &amp; Updates</h2>
                  <p className="text-xs text-slate-500">Latest additions to Google Drive</p>
                </div>
                <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">View Drive</button>
              </div>
              <div className="overflow-x-auto scrollbar-thin">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      {['File Name', 'Date', 'Development', 'Modified'].map((h) => (
                        <th
                          key={h}
                          className="whitespace-nowrap px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {RECENT_FILES.map((f) => (
                      <tr key={f.id} className="transition hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                              <FilePen className="h-5 w-5" />
                            </span>
                            <span className="text-sm font-semibold text-slate-900">{f.name}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">{f.date}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/20">
                            {f.development}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{f.modified}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}