import { useEffect, useMemo, useState } from 'react'
import { BookOpen, CalendarRange, ClipboardList, Clock, Library, MapPin, CalendarClock } from 'lucide-react'
import { examSchedule, subjects, type SubjectEntry, timetable } from '../data'
import { Badge, Card, EmptyCard, PageHeader, Pagination, SearchInput, TableShell, inputClass } from '../components/ui'

type AcademicTab = 'curriculum' | 'timetables' | 'exams' | 'subjects'

const SUBJECT_PAGE_SIZE = 6

function subjectMatches(s: SubjectEntry, q: string): boolean {
  return (
    !q ||
    s.name.toLowerCase().includes(q) ||
    s.code.toLowerCase().includes(q) ||
    s.teacher.toLowerCase().includes(q) ||
    s.yearGroup.toLowerCase().includes(q)
  )
}

export default function AcademicView() {
  const [tab, setTab] = useState<AcademicTab>('curriculum')
  const [yearGroup, setYearGroup] = useState('Y11')
  const [subjectQuery, setSubjectQuery] = useState('')
  const [subjectPage, setSubjectPage] = useState(1)

  const filteredSubjects = useMemo(
    () => subjects.filter((s) => subjectMatches(s, subjectQuery.trim().toLowerCase())),
    [subjectQuery],
  )

  const subjectLastPage = Math.max(1, Math.ceil(filteredSubjects.length / SUBJECT_PAGE_SIZE))
  useEffect(() => {
    if (subjectPage > subjectLastPage) setSubjectPage(subjectLastPage)
  }, [subjectPage, subjectLastPage])

  const subjectPageItems = filteredSubjects.slice(
    (subjectPage - 1) * SUBJECT_PAGE_SIZE,
    subjectPage * SUBJECT_PAGE_SIZE,
  )

  const tabs: { id: AcademicTab; label: string; icon: typeof BookOpen }[] = [
    { id: 'curriculum', label: 'Curriculum', icon: Library },
    { id: 'timetables', label: 'Class Timetables', icon: CalendarClock },
    { id: 'exams', label: 'Exam Schedules', icon: ClipboardList },
    { id: 'subjects', label: 'Subject Lists', icon: BookOpen },
  ]

  const activeBadge = tab === 'timetables' ? yearGroup : tab === 'exams' ? 'Summer Term' : undefined

  return (
    <div>
      <PageHeader
        title="Academic"
        subtitle="Curriculum, timetables, exams and subject lists for the summer term"
        action={
          <div className="flex items-center gap-3">
            {tab === 'timetables' && (
              <select value={yearGroup} onChange={(e) => setYearGroup(e.target.value)} className={inputClass + ' w-auto'}>
                {['Y9', 'Y10', 'Y11', 'Y12'].map((y) => (
                  <option key={y} value={y}>
                    {y} timetable
                  </option>
                ))}
              </select>
            )}
            {activeBadge && <Badge tone="blue">{activeBadge}</Badge>}
          </div>
        }
      />

      <div className="mb-5 inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === t.id ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'curriculum' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <h2 className="text-base font-semibold text-slate-900">National Curriculum — Key Stages</h2>
            <p className="mt-1 text-sm text-slate-500">
              Langthel Lower Secondary School follows the national curriculum across Key Stages 3–5, with additional enrichment in STEM
              and the arts.
            </p>
            <div className="mt-5 space-y-4">
              {[
                { stage: 'Key Stage 3 (Years 7–9)', focus: 'Core subjects: English, Maths, Science, Humanities and Modern Languages.', detail: '12 core subjects · 30 lessons/week' },
                { stage: 'Key Stage 4 (Years 10–11)', focus: 'GCSE track with 9 GCSE subjects including one humanities and one language option.', detail: '9 GCSE subjects · 31 lessons/week' },
                { stage: 'Key Stage 5 (Years 12–13)', focus: 'A-Level options across Sciences, Humanities, Languages and Computing pathways.', detail: '3 A-Levels · 24 lessons/week' },
              ].map((k) => (
                <div key={k.stage} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-900">{k.stage}</p>
                  <p className="mt-1 text-sm text-slate-600">{k.focus}</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                    <BookOpen className="h-3.5 w-3.5" /> {k.detail}
                  </p>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="text-base font-semibold text-slate-900">Curriculum Notes</h2>
            <ul className="mt-4 space-y-4">
              {[
                { icon: BookOpen, text: 'Extended Maths optional module added for Y11 top set.' },
                { icon: CalendarRange, text: 'Curriculum review day scheduled for the first week of September.' },
                { icon: Clock, text: 'Each lesson runs 50 minutes with a 5-minute transition.' },
              ].map((n, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <n.icon className="h-4 w-4" />
                  </span>
                  <p className="text-sm text-slate-600">{n.text}</p>
                </li>
              ))}
            </ul>
            <button className="mt-5 w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50">
              Download full curriculum (PDF)
            </button>
          </Card>
        </div>
      )}

      {tab === 'timetables' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">{yearGroup} · Weekly Timetable</h2>
            <p className="text-xs text-slate-500">Effective from the summer term · updated 2 June</p>
          </div>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Period</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Time</th>
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((d) => (
                    <th key={d} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {timetable.map((row) => {
                  const isBreak = row.period === 'Break' || row.period === 'Lunch'
                  return (
                    <tr key={row.period} className={isBreak ? 'bg-amber-50/50' : 'hover:bg-slate-50'}>
                      <td className="px-5 py-3 text-sm font-semibold text-slate-800">{row.period}</td>
                      <td className="px-5 py-3 text-xs font-medium text-slate-400">{row.time}</td>
                      {(['monday', 'tuesday', 'wednesday', 'thursday', 'friday'] as const).map((d) => (
                        <td key={d} className="px-5 py-3 text-sm text-slate-600">
                          {row[d] === '—' ? (
                            <span className="text-slate-300">—</span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                              {row[d]}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'exams' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {examSchedule.map((e) => (
            <Card key={e.subject} className="flex items-center gap-4 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <ClipboardList className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">{e.subject}</p>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <CalendarRange className="h-3.5 w-3.5 text-slate-400" /> {e.date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" /> {e.time}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> {e.venue}
                  </span>
                </div>
              </div>
              <Badge tone="rose">Exam</Badge>
            </Card>
          ))}
        </div>
      )}

      {tab === 'subjects' && (
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <SearchInput
              value={subjectQuery}
              onChange={(v) => {
                setSubjectQuery(v)
                setSubjectPage(1)
              }}
              placeholder="Search subjects by name, code, teacher or year group…"
              className="w-full max-w-sm"
            />
            <Badge tone="blue">
              {filteredSubjects.length} subject{filteredSubjects.length === 1 ? '' : 's'}
            </Badge>
          </div>

          {filteredSubjects.length === 0 ? (
            <EmptyCard
              icon={BookOpen}
              title="No subjects found"
              message="No subjects match your search. Try a different name, code or teacher."
            />
          ) : (
            <TableShell
              headers={['Subject', 'Code', 'Lead Teacher', 'Year Group', 'Sessions / Week']}
              sticky
              footer={
                <Pagination
                  page={subjectPage}
                  pageSize={SUBJECT_PAGE_SIZE}
                  total={filteredSubjects.length}
                  onChange={setSubjectPage}
                />
              }
            >
              {subjectPageItems.map((s) => (
                <tr key={s.code} className="transition hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-900">{s.name}</td>
                  <td className="px-6 py-4">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold tracking-wider text-slate-600">
                      {s.code}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{s.teacher}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{s.yearGroup}</td>
                  <td className="px-6 py-4">
                    <Badge tone="blue">{s.sessions}</Badge>
                  </td>
                </tr>
              ))}
            </TableShell>
          )}
        </div>
      )}
    </div>
  )
}
