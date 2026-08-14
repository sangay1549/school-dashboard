import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import DriveFolderView from './components/DriveFolderView'
import DriveEmbedView from './components/DriveEmbedView'
import { driveFolders } from './drive'
import { driveEmbeds } from './driveEmbeds'
import {
  STUDENTS_DETAIL_SHEET_EMBED_URL,
  STUDENTS_DETAIL_SHEET_URL,
  TEACHERS_DETAIL_SHEET_EMBED_URL,
  TEACHERS_DETAIL_SHEET_URL,
} from './driveEmbeds'
import { fetchStudentsDetail, fetchTeachersDetail, summarizeEnrollment, totalStudentsFromDetail, type ClassEnrollment, type StudentDetail, type TeacherDetail } from './services/api'
import DashboardView, { type OverviewStats } from './views/DashboardView'
import StudentsView from './views/StudentsView'
import StaffView from './views/StaffView'
import AcademicView from './views/AcademicView'
import AnnouncementsView from './views/AnnouncementsView'
import ToDView from './views/ToDView'
import StaffMinutesView from './views/StaffMinutesView'
import WellbeingView from './views/WellbeingView'
import PlansView from './views/PlansView'
import SettingsView from './views/SettingsView'
import PlaceholderView from './views/PlaceholderView'
import LoginView from './views/LoginView'
import { clearUser, getStoredUser, storeUser, type AuthUser } from './auth'
import { colorFor, type Student, type TeachingStaff } from './data'

function driveFolderIdFromUrl(url: string): string | undefined {
  const match = /\/folders\/([^/?#]+)/.exec(url)
  return match?.[1]
}

const PLACEHOLDER_TITLES: Record<string, string> = {
  '/non-academic/club': 'Club',
  '/non-academic/literary': 'Literary',
  '/non-academic/games': 'Games',
  '/non-academic/mass-cleaning': 'Mass Cleaning',
}

const CLASS_OPTIONS = ['7A', '7B', '8A', '8B', '9A', '9B', '10A', '10B']

const TEACHERS_CACHE_KEY = 'langthel_teachers_detail_v2'
const STUDENTS_CACHE_KEY = 'langthel_students_detail_v2'
const CACHE_TTL_MS = 6 * 60 * 60 * 1000

function readCacheRows<T>(key: string, ttlMs: number): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw) as { at: number; data: T[] }
    if (!parsed || !Array.isArray(parsed.data) || !Number.isFinite(parsed.at)) return []
    if (Date.now() - parsed.at > ttlMs) return []
    return parsed.data
  } catch {
    return []
  }
}

function writeCacheRows<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify({ at: Date.now(), data }))
  } catch {
    // Ignore storage quota / privacy-mode failures.
  }
}

function parseAttendance(value: string | undefined, fallback: number): number {
  const n = Number(String(value ?? '').replace(/[^0-9.]/g, ''))
  if (!Number.isFinite(n)) return fallback
  return Math.min(100, Math.max(0, n))
}

function studentFromDetail(detail: StudentDetail, index: number): Student | null {
  const name = detail.name && detail.name.trim() ? detail.name.trim() : ''
  if (!name) return null
  const attendance = parseAttendance(detail.attendance, 70 + ((index * 7) % 25))
  const grade = (detail.grade || 'B').trim().slice(0, 1).toUpperCase() || 'B'
  return {
    id: Number(detail.studentId) || index + 1,
    name,
    className: detail.className || CLASS_OPTIONS[index % CLASS_OPTIONS.length],
    attendance,
    status: detail.status === 'Present' || attendance >= 90 ? 'Present' : 'Absent',
    grade,
    color: colorFor(name),
  }
}

function teacherFromDetail(detail: TeacherDetail, index: number): TeachingStaff | null {
  const name = detail.name && detail.name.trim() ? detail.name.trim() : ''
  if (!name) return null
  const role = detail.role === 'Subject Lead' || detail.role === 'Head of Department' ? detail.role : 'Teacher'
  return {
    id: Number(detail.employeeId) || index + 1,
    name,
    subject: detail.subject || 'General',
    role,
    assignedClasses: [],
    email: detail.email || '',
    status: detail.status === 'On Leave' ? 'On Leave' : 'Active',
    color: colorFor(name),
  }
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser())
  const [activeId, setActiveId] = useState('overview')
  const [searchQuery, setSearchQuery] = useState('')
  const [students, setStudents] = useState<Student[]>(() =>
    readCacheRows<StudentDetail>(STUDENTS_CACHE_KEY, CACHE_TTL_MS)
      .map((row, i) => studentFromDetail(row, i))
      .filter((s): s is Student => s !== null),
  )
  const [enrollment, setEnrollment] = useState<ClassEnrollment[]>(() =>
    summarizeEnrollment(readCacheRows<StudentDetail>(STUDENTS_CACHE_KEY, CACHE_TTL_MS)),
  )
  const [totalStudents, setTotalStudents] = useState<number>(() =>
    totalStudentsFromDetail(readCacheRows<StudentDetail>(STUDENTS_CACHE_KEY, CACHE_TTL_MS)),
  )
  const [teaching, setTeaching] = useState<TeachingStaff[]>(() =>
    readCacheRows<TeacherDetail>(TEACHERS_CACHE_KEY, CACHE_TTL_MS)
      .map((row, i) => teacherFromDetail(row, i))
      .filter((t): t is TeachingStaff => t !== null),
  )
  const [studentsLoading, setStudentsLoading] = useState(true)
  const [studentsError, setStudentsError] = useState<string | null>(null)
  const [teachersLoading, setTeachersLoading] = useState(true)
  const [teachersError, setTeachersError] = useState<string | null>(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const overviewStats: OverviewStats = {
    totalStudents: totalStudents || students.length,
    teachingStaff: teaching.length,
    nonTeachingStaff: 0,
    activeClasses: 0,
    avgAttendance: 0,
  }

  useEffect(() => {
    document.body.style.overflow = mobileNavOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileNavOpen])

  async function loadStudents() {
    setStudentsLoading(true)
    setStudentsError(null)
    try {
      const rows = await fetchStudentsDetail()
      writeCacheRows(STUDENTS_CACHE_KEY, rows)
      setEnrollment(summarizeEnrollment(rows))
      setTotalStudents(totalStudentsFromDetail(rows))
      setStudents(
        rows.map((row, i) => studentFromDetail(row, i)).filter((s): s is Student => s !== null),
      )
    } catch (err) {
      setStudentsError(err instanceof Error ? err.message : 'Could not sync student details from Google Sheets.')
    } finally {
      setStudentsLoading(false)
    }
  }

  async function loadTeachers() {
    setTeachersLoading(true)
    setTeachersError(null)
    try {
      const rows = await fetchTeachersDetail()
      writeCacheRows(TEACHERS_CACHE_KEY, rows)
      setTeaching(
        rows.map((row, i) => teacherFromDetail(row, i)).filter((t): t is TeachingStaff => t !== null),
      )
    } catch (err) {
      setTeachersError(err instanceof Error ? err.message : 'Could not sync teacher details from Google Sheets.')
    } finally {
      setTeachersLoading(false)
    }
  }

  useEffect(() => {
    void loadStudents()
  }, [])

  useEffect(() => {
    void loadTeachers()
  }, [])

  function handleLogin(u: AuthUser) {
    storeUser(u)
    setUser(u)
  }

  function handleLogout() {
    clearUser()
    setUser(null)
    setActiveId('overview')
    setMobileNavOpen(false)
  }

  function handleUpdateUser(u: AuthUser) {
    storeUser(u)
    setUser(u)
  }

  if (!user) {
    return <LoginView onLogin={handleLogin} />
  }

  const currentUser = user

  function handleNavigate(id: string) {
    setActiveId(id)
    setMobileNavOpen(false)
  }

  function handleRefresh() {
    void loadStudents()
    void loadTeachers()
  }

  const searchPlaceholder =
    activeId === 'drive-minutes'
      ? 'Search minutes by title, decision or action item…'
      : activeId === 'drive-wellbeing'
        ? 'Search wellbeing documents…'
        : activeId.startsWith('drive-')
        ? 'Search files by name or type…'
      : activeId === 'students'
        ? 'Search students by name, class or grade…'
        : activeId === 'staff-teaching'
          ? 'Search staff by name, department or role…'
          : 'Search the dashboard…'

  function renderView() {
    const placeholderTitle = PLACEHOLDER_TITLES[activeId]
    if (placeholderTitle) return <PlaceholderView title={placeholderTitle} />

    if (activeId === 'drive-minutes') return <StaffMinutesView key="drive-minutes" />

    if (activeId === 'drive-wellbeing') return <WellbeingView key="drive-wellbeing" />

    if (activeId === '/academic/plans') return <PlansView key="plans" />

    const embed = driveEmbeds[activeId]
    if (embed) return <DriveEmbedView key={activeId} {...embed} />

    if (driveFolders[activeId]) {
      const cfg = driveFolders[activeId]
      return <DriveFolderView key={activeId} folder={cfg} folderId={driveFolderIdFromUrl(cfg.folderUrl)} />
    }

    switch (activeId) {
      case 'staff-teaching':
        return (
          <StaffView
            teaching={teaching}
            searchQuery={searchQuery}
            loading={teachersLoading}
            error={teachersError}
            sheetEmbedUrl={TEACHERS_DETAIL_SHEET_EMBED_URL}
            sheetOpenUrl={TEACHERS_DETAIL_SHEET_URL}
          />
        )
      case 'academic':
        return <AcademicView />
      case 'students':
        return (
          <StudentsView
            students={students}
            enrollment={enrollment}
            searchQuery={searchQuery}
            loading={studentsLoading}
            error={studentsError}
            sheetEmbedUrl={STUDENTS_DETAIL_SHEET_EMBED_URL}
            sheetOpenUrl={STUDENTS_DETAIL_SHEET_URL}
          />
        )
      case 'announcements':
        return <AnnouncementsView />
      case '/academic/teacher-on-duty':
        return <ToDView />
      case 'settings':
        return <SettingsView user={currentUser} onUpdateUser={handleUpdateUser} />
      case 'overview':
      default:
        return <DashboardView stats={overviewStats} userName={currentUser.name} onNavigate={handleNavigate} />
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar activeId={activeId} user={user} onNavigate={handleNavigate} onLogout={handleLogout} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          user={user}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={searchPlaceholder}
          onRefresh={handleRefresh}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          onMenuToggle={() => setMobileNavOpen(true)}
        />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{renderView()}</div>
        </main>
      </div>

      <div className={`fixed inset-0 z-40 md:hidden ${mobileNavOpen ? '' : 'pointer-events-none'}`} aria-hidden={!mobileNavOpen}>
        <div
          className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${
            mobileNavOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMobileNavOpen(false)}
        />
        <div
          className={`absolute inset-y-0 left-0 shadow-2xl transition-transform duration-300 ease-out ${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <Sidebar mobile activeId={activeId} user={user} onNavigate={handleNavigate} onLogout={handleLogout} />
        </div>
      </div>
    </div>
  )
}
