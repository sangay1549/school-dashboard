import { toDRoster } from './data'

export interface ToDEntry {
  tab?: string
  Date: string
  Day: string
  'Name of ToD': string
  'Announcement made': string
  'Days activities': string
  'Staff on Leave': string
  'General Observation': string
  'Remarks by Principal/VP': string
}

// The ToD sheet stores dates as day/month/year (e.g. 10/08/2026). Parse that format first
// before falling back to the native Date parser, which would misread it as month/day/year.
export function parseToDDate(value: string): Date | null {
  if (!value) return null
  const m = value.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (m) {
    const [, d, mo, y] = m
    const day = Number(d)
    const month = Number(mo)
    const year = Number(y)
    const date = new Date(year, month - 1, day)
    const valid =
      date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    return valid ? date : null
  }
  const parsed = new Date(value)
  return isNaN(parsed.getTime()) ? null : parsed
}

export function formatDateLabel(date: Date): string {
  return date.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDayLabel(date: Date): string {
  return date.toLocaleDateString(undefined, { weekday: 'long' })
}

// ---- Roster rotation helpers ----
// Duty rotates through toDRoster one teacher per school day (Mon–Fri), skipping
// weekends. The rotation anchor is the most recent recorded sheet entry whose
// teacher appears in the roster; that teacher is on duty on its own date, so we
// count school days from there to any target date.

export function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function isSchoolDay(date: Date): boolean {
  const day = date.getDay()
  return day >= 1 && day <= 5
}

export function rosterEntryFor(name: string): ToDEntry {
  return {
    Date: '',
    Day: '',
    'Name of ToD': name,
    'Announcement made': '',
    'Days activities': '',
    'Staff on Leave': '',
    'General Observation': '',
    'Remarks by Principal/VP': '',
  }
}

function addDays(date: Date, n: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

function nextSchoolDayAfter(date: Date): Date {
  let d = addDays(date, 1)
  while (!isSchoolDay(d)) d = addDays(d, 1)
  return d
}

// Number of school days strictly after `from` up to and including `to`.
function schoolDaySpan(from: Date, to: Date): number {
  let count = 0
  let d = addDays(from, 1)
  while (d.getTime() <= to.getTime()) {
    if (isSchoolDay(d)) count++
    d = addDays(d, 1)
  }
  return count
}

function rosterIndexForDate(anchorIndex: number, anchorDate: Date, target: Date): number {
  const span = schoolDaySpan(anchorDate, target)
  return (((anchorIndex + span) % toDRoster.length) + toDRoster.length) % toDRoster.length
}

export interface DutyTeacher {
  name: string
  date: Date
  fallback: boolean
}

export interface DutyInfo {
  today: DutyTeacher | null
  next: DutyTeacher | null
}

// Compute today's and the next duty teacher from the recorded ToD entries. Any day
// without a logged record falls back to the rolling roster rotation.
export function computeDutyInfo(entries: ToDEntry[], now = new Date()): DutyInfo {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)

  const rosterNameToIndex = new Map<string, number>()
  toDRoster.forEach((n, i) => rosterNameToIndex.set(normalizeName(n), i))

  const scheduled = entries
    .map((e) => ({ entry: e, date: parseToDDate(e.Date) }))
    .filter((x): x is { entry: ToDEntry; date: Date } => x.date !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime())

  // Anchor the roster rotation to the most recent past duty whose teacher is
  // in the roster. That teacher was on duty on its recorded date.
  let anchorDate: Date | null = null
  let anchorIndex: number | null = null
  for (const x of scheduled) {
    if (x.date.getTime() >= startOfToday.getTime()) break
    const i = rosterNameToIndex.get(normalizeName(x.entry['Name of ToD']))
    if (i !== undefined) {
      anchorDate = x.date
      anchorIndex = i
    }
  }

  const todayEntry = scheduled.find((x) => x.date >= startOfToday && x.date < endOfToday) ?? null

  let today: DutyTeacher | null = null
  let todayIndex: number | null = null

  if (todayEntry) {
    today = { name: todayEntry.entry['Name of ToD'], date: todayEntry.date, fallback: false }
    todayIndex = rosterNameToIndex.get(normalizeName(todayEntry.entry['Name of ToD'])) ?? null
  } else if (isSchoolDay(now)) {
    todayIndex =
      anchorIndex !== null && anchorDate
        ? rosterIndexForDate(anchorIndex, anchorDate, startOfToday)
        : 0
    today = { name: toDRoster[todayIndex], date: new Date(startOfToday.getTime()), fallback: true }
  }

  const nextDate = nextSchoolDayAfter(startOfToday)
  const nextEnd = addDays(nextDate, 1)
  // Only a record logged exactly on the next school day should override the
  // rotation. Far-future records (e.g. a holiday calendar row) must not spill
  // into the "Next on duty" card.
  const nextRecord =
    scheduled.find((x) => x.date.getTime() >= nextDate.getTime() && x.date.getTime() < nextEnd.getTime()) ??
    null

  let next: DutyTeacher | null = null

  if (nextRecord) {
    next = { name: nextRecord.entry['Name of ToD'], date: nextRecord.date, fallback: false }
  } else if (anchorIndex !== null && anchorDate) {
    next = {
      name: toDRoster[rosterIndexForDate(anchorIndex, anchorDate, nextDate)],
      date: new Date(nextDate.getTime()),
      fallback: true,
    }
  } else if (todayIndex !== null) {
    next = {
      name: toDRoster[(todayIndex + 1) % toDRoster.length],
      date: new Date(nextDate.getTime()),
      fallback: true,
    }
  } else {
    next = { name: toDRoster[0], date: new Date(nextDate.getTime()), fallback: true }
  }

  return { today, next }
}