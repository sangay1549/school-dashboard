import { useMemo } from 'react'
import { CalendarDays, Megaphone, Pin } from 'lucide-react'
import { notices, schoolEvents } from '../data'
import { Badge, Card, PageHeader } from '../components/ui'

const noticeTone: Record<string, 'blue' | 'amber' | 'rose' | 'violet' | 'emerald'> = {
  General: 'blue',
  Exams: 'rose',
  Sports: 'amber',
  Holiday: 'emerald',
  Staff: 'violet',
}

const eventTone: Record<string, 'blue' | 'amber' | 'rose' | 'violet' | 'emerald'> = {
  Academic: 'blue',
  Sports: 'amber',
  Exam: 'rose',
  Meeting: 'violet',
  Holiday: 'emerald',
}

function buildJuneCalendar() {
  const year = 2026
  const month = 5 // June (0-indexed)
  const firstDay = new Date(year, month, 1).getDay() // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export default function AnnouncementsView() {
  const calendar = useMemo(buildJuneCalendar, [])
  const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const eventsByDay = schoolEvents.reduce<Record<number, typeof schoolEvents>>((acc, e) => {
    const day = Number(e.date.split(' ')[1])
    if (!day) return acc
    acc[day] = acc[day] || []
    acc[day].push(e)
    return acc
  }, {})

  return (
    <div>
      <PageHeader
        title="Announcements & Events"
        subtitle="School calendar and notice board for June 2026"
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Card className="p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">June 2026</h2>
              <p className="text-xs text-slate-500">{schoolEvents.length} scheduled events</p>
            </div>
            <CalendarDays className="h-5 w-5 text-blue-600" />
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {dayHeaders.map((d) => (
              <div key={d} className="py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {d[0]}
              </div>
            ))}
            {calendar.map((day, i) =>
              day === null ? (
                <div key={i} className="h-10 rounded-lg" />
              ) : (
                <div
                  key={i}
                  className={`relative flex h-10 flex-col items-center justify-center rounded-lg text-sm transition ${
                    eventsByDay[day]
                      ? 'bg-blue-50 font-semibold text-blue-700 ring-1 ring-inset ring-blue-200'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {day}
                  {eventsByDay[day] && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-blue-600" />}
                </div>
              ),
            )}
          </div>

          <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
            {schoolEvents.map((e) => (
              <div key={e.id} className="flex items-center gap-3 text-sm">
                <span className="w-12 shrink-0 text-xs font-bold text-slate-400">{e.date}</span>
                <span className="flex-1 truncate font-medium text-slate-700">{e.title}</span>
                <Badge tone={eventTone[e.type]}>{e.type}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 xl:col-span-3">
          <div className="mb-4 flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">Notice Board</h2>
          </div>
          <ul className="space-y-4">
            {notices.map((n) => (
              <li
                key={n.id}
                className={`rounded-xl border p-4 transition ${
                  n.pinned ? 'border-blue-200 bg-blue-50/50' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {n.pinned && (
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                        <Pin className="h-4 w-4" />
                      </span>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {n.title}
                        {n.pinned && <span className="ml-2 text-xs font-bold text-blue-600">PINNED</span>}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{n.body}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <Badge tone={noticeTone[n.category]}>{n.category}</Badge>
                    <span className="text-xs font-medium text-slate-400">{n.date}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
