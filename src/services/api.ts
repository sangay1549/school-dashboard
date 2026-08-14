import { API_URL } from '../config'
import type { AuthUser } from '../auth'

export interface ToDRecord {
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

export interface ToDUpdatePayload extends ToDRecord {
  originalTab: string
  originalDate: string
}

interface ApiEnvelope<T = Record<string, never>> {
  status: string
  message?: string
  data?: T
  user?: AuthUser
}

async function request<T>(body?: Record<string, unknown>): Promise<T> {
  const res = await fetch(API_URL, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
  return (await res.json()) as T
}

function ensureSuccess(json: ApiEnvelope, fallback: string): void {
  if (json?.status !== 'success') {
    throw new Error(json?.message || fallback)
  }
}

export async function fetchTodRecords(): Promise<ToDRecord[]> {
  const json = await request<ApiEnvelope<ToDRecord[]>>()
  if (json?.status !== 'success') throw new Error(json?.message || 'Failed to load ToD records.')
  return (Array.isArray(json.data) ? json.data : []) as ToDRecord[]
}

export async function loginUser(email: string, password: string): Promise<AuthUser> {
  const json = await request<ApiEnvelope<{ user?: AuthUser }>>({ action: 'login', email, password })
  if (json?.status !== 'success' || !json.user) {
    throw new Error(json?.message || 'Invalid email or password.')
  }
  return json.user
}

export interface UpdateUserProfilePayload {
  email: string
  name: string
  photo: string
}

export async function updateUserProfile(payload: UpdateUserProfilePayload): Promise<void> {
  const json = await request<ApiEnvelope>({ action: 'updateProfile', ...payload })
  ensureSuccess(json, 'Failed to update profile.')
}

export async function saveTodRecord(payload: ToDRecord): Promise<void> {
  const json = await request<ApiEnvelope>({ action: 'save', ...payload })
  ensureSuccess(json, 'Failed to save record.')
}

export async function updateTodRecord(payload: ToDUpdatePayload): Promise<void> {
  const json = await request<ApiEnvelope>({ action: 'update', ...payload })
  ensureSuccess(json, 'Failed to update record.')
}

export async function deleteTodRecord(tab: string, date: string): Promise<void> {
  const json = await request<ApiEnvelope>({ action: 'delete', tab, Date: date })
  ensureSuccess(json, 'Failed to delete record.')
}

export interface MeetingMinutesRecord {
  tab?: string
  Date: string
  BriefingTitle: string
  KeyDecisions: string
  ActionItems: string
  AssignedTo: string
  Status: string
}

// Match the first header key that satisfies any of the given patterns and return
// its trimmed cell value. Used to normalise raw sheet rows whose header names vary.
function pickFromRow(row: Record<string, unknown>, patterns: RegExp[]): string {
  const keys = Object.keys(row)
  for (const key of keys) {
    if (!patterns.some((p) => p.test(key.toLowerCase()))) continue
    const value = row[key]
    return typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim()
  }
  return ''
}

// Normalise a raw sheet row (keyed by whatever the spreadsheet headers are) into
// the canonical minutes shape. Header names can vary (e.g. "Key Decisions /
// Resolutions", "Action Items & Assigned To"), so we match each field against a
// small set of forgiving patterns.
function normalizeMinutesRecord(row: Record<string, unknown>): MeetingMinutesRecord {
  return {
    tab: typeof row.tab === 'string' ? row.tab : undefined,
    Date: pickFromRow(row, [/date/]),
    BriefingTitle: pickFromRow(row, [/briefing|title/]),
    KeyDecisions: pickFromRow(row, [/decision|resolution/]),
    ActionItems: pickFromRow(row, [/action/]),
    AssignedTo: pickFromRow(row, [/assigned/]),
    Status: pickFromRow(row, [/status/]),
  }
}

export async function fetchMeetingMinutes(): Promise<MeetingMinutesRecord[]> {
  const json = await request<ApiEnvelope<Record<string, unknown>[]>>({ action: 'fetchMinutes' })
  if (json?.status !== 'success') throw new Error(json?.message || 'Failed to load meeting minutes from the sheet.')
  const rows = Array.isArray(json.data) ? json.data : []
  return rows.map((row) => normalizeMinutesRecord(row))
}

export interface DriveFolderFile {
  id: string
  name: string
  url: string
  mimeType?: string
  lastUpdated?: string
  size?: string
}

export async function fetchFolderFiles(folderId: string): Promise<DriveFolderFile[]> {
  const json = await request<ApiEnvelope<DriveFolderFile[]>>({ action: 'fetchFolder', folderId })
  if (json?.status !== 'success') throw new Error(json?.message || 'Failed to load folder contents.')
  return (Array.isArray(json.data) ? json.data : []) as DriveFolderFile[]
}

// ---- Live Sheets (Teachers / Students Detail) ----
// Query the sheet constants configured in Code.gs via the getTeachersDetail /
// getStudentsDetail actions. Rows arrive keyed by whatever the spreadsheet
// headers are; each record is normalised using forgiving header patterns.

export interface TeacherDetail {
  tab?: string
  employeeId?: string
  name?: string
  subject?: string
  role?: string
  email?: string
  phone?: string
  status?: string
}

function normalizeTeacherDetail(row: Record<string, unknown>): TeacherDetail {
  return {
    tab: typeof row.tab === 'string' ? row.tab : undefined,
    employeeId: pickFromRow(row, [/employee|^id$/]),
    name: pickFromRow(row, [/name/]),
    subject: pickFromRow(row, [/subject/]),
    role: pickFromRow(row, [/role/]),
    email: pickFromRow(row, [/email/]),
    phone: pickFromRow(row, [/phone|contact/]),
    status: pickFromRow(row, [/status/]),
  }
}

export async function fetchTeachersDetail(): Promise<TeacherDetail[]> {
  const json = await request<ApiEnvelope<Record<string, unknown>[]>>({ action: 'getTeachersDetail' })
  if (json?.status !== 'success') throw new Error(json?.message || 'Failed to load teacher details from the sheet.')
  const rows = Array.isArray(json.data) ? json.data : []
  return rows.map((row) => normalizeTeacherDetail(row))
}

export interface StudentDetail {
  tab?: string
  studentId?: string
  name?: string
  className?: string
  grade?: string
  attendance?: string
  status?: string
  Class?: string
  Boys?: string
  Girls?: string
  Total?: string
}

function normalizeStudentDetail(row: Record<string, unknown>): StudentDetail {
  return {
    tab: typeof row.tab === 'string' ? row.tab : undefined,
    studentId: pickFromRow(row, [/student|^id$/]),
    name: pickFromRow(row, [/name/]),
    className: pickFromRow(row, [/class|form|section|house/]),
    grade: pickFromRow(row, [/grade|average|overall/]),
    attendance: pickFromRow(row, [/attend/]),
    status: pickFromRow(row, [/status/]),
    Class: pickFromRow(row, [/^class$/]),
    Boys: pickFromRow(row, [/^boys?$/]),
    Girls: pickFromRow(row, [/^girls?$/]),
    Total: pickFromRow(row, [/^total$/]),
  }
}

export async function fetchStudentsDetail(): Promise<StudentDetail[]> {
  const json = await request<ApiEnvelope<Record<string, unknown>[]>>({ action: 'getStudentsDetail' })
  if (json?.status !== 'success') throw new Error(json?.message || 'Failed to load student details from the sheet.')
  const rows = Array.isArray(json.data) ? json.data : []
  return rows.map((row) => normalizeStudentDetail(row))
}

export interface ClassEnrollment {
  className: string
  boys: number
  girls: number
  total: number
}

function toNum(value: string | undefined): number {
  const n = Number(String(value ?? '').replace(/[^0-9.]/g, ''))
  return Number.isFinite(n) ? n : 0
}

// Turns the raw "Class | Boys | Girls | Total" rows into a clean per-class list.
// The grand-total row (Class = "Total") is excluded here and surfaced separately.
export function summarizeEnrollment(rows: StudentDetail[]): ClassEnrollment[] {
  const result: ClassEnrollment[] = []
  for (const row of rows) {
    const className = String(row.Class || row.className || '').trim()
    if (!className) continue
    if (className.toLowerCase() === 'total') continue
    const boys = toNum(row.Boys)
    const girls = toNum(row.Girls)
    const total = toNum(row.Total) || boys + girls
    result.push({ className, boys, girls, total })
  }
  return result
}

// Total number of students. Prefers the "Total" row in the sheet when present,
// otherwise sums the per-class totals.
export function totalStudentsFromDetail(rows: StudentDetail[]): number {
  for (const row of rows) {
    const className = String(row.Class || '').trim().toLowerCase()
    if (className === 'total') {
      const total = toNum(row.Total)
      if (total > 0) return total
    }
  }
  return summarizeEnrollment(rows).reduce((sum, e) => sum + e.total, 0)
}