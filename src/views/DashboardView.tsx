import { useMemo } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  CloudUpload,
  File,
  FileImage,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  Megaphone,
  Palette,
  Presentation,
  Settings,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { colorFor } from '../data'
import { computeDutyInfo, formatDateLabel, formatDayLabel } from '../tod'
import { useToDEntries } from '../useToDEntries'
import type { DriveFileType } from '../drive'
import { Avatar, Badge, Card, TableShell } from '../components/ui'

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
  onNavigate: (id: string) => void
}

type FileBadgeTone = 'green' | 'gray' | 'blue' | 'red' | 'amber' | 'violet' | 'cyan' | 'emerald' | 'rose'

const ACTIVE_CLUBS = 14

const fileMeta: Record<DriveFileType, { icon: LucideIcon; label: string; badge: FileBadgeTone; tile: string }> = {
  pdf: { icon: FileText, label: 'PDF', badge: 'rose', tile: 'text-rose-600 bg-rose-50' },
  doc: { icon: FileText, label: 'Doc', badge: 'blue', tile: 'text-blue-600 bg-blue-50' },
  sheet: { icon: FileSpreadsheet, label: 'Sheet', badge: 'emerald', tile: 'text-emerald-600 bg-emerald-50' },
  ppt: { icon: Presentation, label: 'Slides', badge: 'amber', tile: 'text-amber-600 bg-amber-50' },
  image: { icon: FileImage, label: 'Image', badge: 'violet', tile: 'text-violet-600 bg-violet-50' },
  video: { icon: File, label: 'Video', badge: 'cyan', tile: 'text-cyan-600 bg-cyan-50' },
  folder: { icon: FolderOpen, label: 'Folder', badge: 'amber', tile: 'text-amber-600 bg-amber-50' },
  other: { icon: File, label: 'File', badge: 'gray', tile: 'text-slate-500 bg-slate-100' },
}

const recentFiles: { id: string; name: string; type: DriveFileType; folder: string; added: string }[] = [
  { id: 'RF001', name: 'Annual Sports Meet Fixtures.pdf', type: 'pdf', folder: 'Timetable', added: '12 min ago' },
  { id: 'RF002', name: 'HOD Meeting Minutes – June.docx', type: 'doc', folder: 'HOD Meetings', added: '1 hr ago' },
  { id: 'RF003', name: 'DIBELS Benchmark Summary.xlsx', type: 'sheet', folder: 'Reading', added: '3 hrs ago' },
  { id: 'RF004', name: 'Staff Attendance Register.xlsx', type: 'sheet', folder: 'Staff Meeting Minutes', added: '5 hrs ago' },
  { id: 'RF005', name: 'Well-Being Week Activity Guide.pdf', type: 'pdf', folder: 'Well-Being', added: 'Yesterday' },
  { id: 'RF006', name: 'End-of-Term Exams Timetable.pdf', type: 'pdf', folder: 'Timetable', added: 'Yesterday' },
]

interface QuickLink {
  key: string
  label: string
  description: string
  icon: LucideIcon
  tile: string
  navigateId?: string
  href?: string
}

const quickLinks: QuickLink[] = [
  {
    key: 'overview',
    label: 'Overview',
    description: 'School dashboard overview',
    icon: LayoutDashboard,
    navigateId: 'overview',
    tile: 'bg-blue-600 text-white shadow-blue-600/30',
  },
  {
    key: 'academic',
    label: 'Academic',
    description: 'Reading, PD, plans & timetables',
    icon: BookOpen,
    navigateId: 'academic',
    tile: 'bg-violet-500 text-white shadow-violet-500/30',
  },
  {
    key: 'wellbeing',
    label: 'Well-Being',
    description: 'Pastoral resources & referrals',
    icon: HeartHandshake,
    navigateId: 'drive-wellbeing',
    tile: 'bg-emerald-500 text-white shadow-emerald-500/30',
  },
  {
    key: 'staff',
    label: 'Staff',
    description: 'Staff directory & meetings',
    icon: Users,
    navigateId: 'staff-teaching',
    tile: 'bg-amber-500 text-white shadow-amber-500/30',
  },
  {
    key: 'students',
    label: 'Students',
    description: 'Student records & enrollment',
    icon: GraduationCap,
    navigateId: 'students',
    tile: 'bg-cyan-500 text-white shadow-cyan-500/30',
  },
  {
    key: 'settings',
    label: 'Settings',
    description: 'Profile & preferences',
    icon: Settings,
    navigateId: 'settings',
    tile: 'bg-slate-600 text-white shadow-slate-600/30',
  },
]

export default function DashboardView({ stats, userName, onNavigate }: DashboardViewProps) {
  const todayLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
  const { entries } = useToDEntries()
  const duty = useMemo(() => computeDutyInfo(entries), [entries])

  const trend = (value: string, positive = true) => (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
        positive ? 'text-emerald-600' : 'text-rose-600'
      }`}
    >
      {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
      {value}
    </span>
  )

  const cards = [
    {
      label: 'Total Students',
      value: stats.totalStudents,
      sub: 'Enrolled this term',
      meta: trend('4.2%'),
      icon: Users,
      iconClass: 'bg-blue-600 text-white shadow-blue-600/30',
    },
    {
      label: 'Total Staff',
      value: stats.teachingStaff + stats.nonTeachingStaff,
      sub: `${stats.teachingStaff} Teaching · ${stats.nonTeachingStaff} Non-Teaching`,
      meta: trend('2.0%'),
      icon: UserCheck,
      iconClass: 'bg-emerald-500 text-white shadow-emerald-500/30',
    },
    {
      label: 'Active Clubs',
      value: ACTIVE_CLUBS,
      sub: 'Across 4 year groups',
      meta: trend('1 club'),
      icon: Palette,
      iconClass: 'bg-violet-500 text-white shadow-violet-500/30',
    },
    {
      label: 'Drive Sync Status',
      value: 'Synced',
      sub: 'Last sync 2 min ago · 6 files today',
      meta: <Badge tone="green">Live</Badge>,
      icon: CloudUpload,
      iconClass: 'bg-cyan-500 text-white shadow-cyan-500/30',
    },
  ]

  const quickLinkClass =
    'group flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/50 hover:shadow-sm'

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Overview</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Welcome, {userName.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-slate-500">Langthel Lower Secondary School · {todayLabel}</p>
      </div>

      <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-5 text-white shadow-lg shadow-blue-600/20">
        <div className="pointer-events-none absolute -right-8 -top-20 h-52 w-52 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-44 w-44 rounded-full bg-white/5" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
              <Megaphone className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">Teacher on Duty Today</p>
                {duty.today?.fallback && <Badge tone="amber">Roster rotation · not logged</Badge>}
              </div>
              {duty.today ? (
                <>
                  <div className="mt-1.5 flex items-center gap-2.5">
                    <Avatar name={duty.today.name} color={colorFor(duty.today.name)} />
                    <p className="truncate text-lg font-bold">{duty.today.name}</p>
                  </div>
                  <p className="mt-0.5 text-sm text-blue-100">
                    {formatDateLabel(duty.today.date)} · {formatDayLabel(duty.today.date)}
                  </p>
                </>
              ) : (
                <p className="mt-1.5 text-sm text-blue-100">No duty scheduled today.</p>
              )}
            </div>
          </div>
          <button
            onClick={() => onNavigate('/academic/teacher-on-duty')}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
          >
            View roster
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-5">
            <div className="flex items-start justify-between">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-md ${c.iconClass}`}>
                <c.icon className="h-5 w-5" />
              </span>
              {c.meta}
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">{c.value}</p>
            <p className="mt-0.5 text-sm font-medium text-slate-500">{c.label}</p>
            <p className="mt-2 text-xs text-slate-400">{c.sub}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="h-fit p-5">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">Quick Links</h2>
            <p className="text-xs text-slate-500">Frequent tasks and shortcuts</p>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {quickLinks.map((q) => {
              const inner = (
                <>
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-md transition group-hover:scale-105 ${q.tile}`}
                  >
                    <q.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">{q.label}</p>
                    <p className="truncate text-xs text-slate-500">{q.description}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-blue-500" />
                </>
              )
              return q.href ? (
                <a key={q.key} href={q.href} target="_blank" rel="noopener noreferrer" className={quickLinkClass}>
                  {inner}
                </a>
              ) : (
                <button key={q.key} onClick={() => q.navigateId && onNavigate(q.navigateId)} className={quickLinkClass}>
                  {inner}
                </button>
              )
            })}
          </div>
        </Card>

        <div className="min-w-0 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Files & Updates</h2>
              <p className="text-xs text-slate-500">Latest additions to Google Drive</p>
            </div>
            <button
              onClick={() => onNavigate('drive-pd')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View Drive
            </button>
          </div>
          <TableShell headers={['File', 'Folder', 'Type', 'Added']}>
            {recentFiles.map((f) => {
              const meta = fileMeta[f.type]
              return (
                <tr key={f.id} className="transition hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${meta.tile}`}>
                        <meta.icon className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{f.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{f.folder}</td>
                  <td className="px-6 py-4">
                    <Badge tone={meta.badge}>{meta.label}</Badge>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">{f.added}</td>
                </tr>
              )
            })}
          </TableShell>
        </div>
      </div>
    </div>
  )
}