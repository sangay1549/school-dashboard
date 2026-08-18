export type StudentStatus = 'Present' | 'Absent'
export type StaffStatus = 'Active' | 'On Leave'
export type AvatarColor = 'blue' | 'emerald' | 'violet' | 'amber' | 'rose' | 'cyan'

export interface Student {
  id: number
  name: string
  className: string
  attendance: number
  status: StudentStatus
  grade: string
  color: AvatarColor
  attendanceSource?: 'sheet' | 'fallback'
}

export interface TeachingStaff {
  id: number
  name: string
  subject?: string
  role?: 'Teacher' | 'Subject Lead' | 'Head of Department'
  assignedClasses: string[]
  email: string
  status: StaffStatus
  color: AvatarColor
}

export interface TimetableRow {
  period: string
  time: string
  monday: string
  tuesday: string
  wednesday: string
  thursday: string
  friday: string
}

export interface ExamEntry {
  subject: string
  date: string
  time: string
  venue: string
}

export interface SubjectEntry {
  name: string
  code: string
  teacher: string
  yearGroup: string
  sessions: number
}

export interface Notice {
  id: number
  title: string
  body: string
  date: string
  category: 'General' | 'Exams' | 'Sports' | 'Holiday' | 'Staff'
  pinned?: boolean
}

export interface SchoolEvent {
  id: number
  title: string
  date: string
  type: 'Academic' | 'Sports' | 'Holiday' | 'Meeting' | 'Exam'
}

export interface Notification {
  id: number
  title: string
  body: string
  time: string
  read: boolean
}

// Master Teacher on Duty roster. Teachers rotate one school day each (Mon–Fri),
// skipping weekends. Used to compute the current and next duty teacher when the
// Google Sheet has no record for a given day.
export const toDRoster: string[] = [
  'Jampel',
  'Sangay Tenzin',
  'DB tamang',
  'Jigme Namgyel',
  'Somraj Rai',
  'yangchen dema',
  'Tandin wangdi',
  'Karma wangchuk',
  'sangay zam',
  'Rinchen Yangzom',
  'Choney zangmo',
  'Bikash Ghimirey',
  'Santosh Rai',
  'Tashi lham',
  'Kelzang Lhaden',
  'Karma gyeltshen',
  'Karma Dorji',
  'dorji wangchuk',
  'Sangay choden',
  'Srijana',
  'Kinley pem',
  'kinzang',
  'Karma Deki',
]

export const timetable: TimetableRow[] = [
  { period: 'Period 1', time: '08:30 – 09:20', monday: 'Mathematics', tuesday: 'English', wednesday: 'Physics', thursday: 'Biology', friday: 'History' },
  { period: 'Period 2', time: '09:25 – 10:15', monday: 'English', tuesday: 'Mathematics', wednesday: 'Chemistry', thursday: 'Computer Science', friday: 'Geography' },
  { period: 'Break', time: '10:15 – 10:35', monday: '—', tuesday: '—', wednesday: '—', thursday: '—', friday: '—' },
  { period: 'Period 3', time: '10:40 – 11:30', monday: 'Biology', tuesday: 'Physics', wednesday: 'Mathematics', thursday: 'English', friday: 'French' },
  { period: 'Period 4', time: '11:35 – 12:25', monday: 'Computer Science', tuesday: 'Chemistry', wednesday: 'English', thursday: 'Mathematics', friday: 'Physical Education' },
  { period: 'Lunch', time: '12:25 – 13:15', monday: '—', tuesday: '—', wednesday: '—', thursday: '—', friday: '—' },
  { period: 'Period 5', time: '13:20 – 14:10', monday: 'French', tuesday: 'Geography', wednesday: 'History', thursday: 'Physics', friday: 'Biology' },
  { period: 'Period 6', time: '14:15 – 15:05', monday: 'Physical Education', tuesday: 'Biology', wednesday: 'French', thursday: 'Chemistry', friday: 'Mathematics' },
]

export const examSchedule: ExamEntry[] = [
  { subject: 'Mathematics', date: 'Mon 15 Jun', time: '09:00 – 11:30', venue: 'Main Hall A' },
  { subject: 'English Literature', date: 'Tue 16 Jun', time: '09:00 – 11:30', venue: 'Main Hall A' },
  { subject: 'Physics', date: 'Wed 17 Jun', time: '09:00 – 11:00', venue: 'Lab Block 2' },
  { subject: 'Chemistry', date: 'Thu 18 Jun', time: '09:00 – 11:00', venue: 'Lab Block 1' },
  { subject: 'Biology', date: 'Fri 19 Jun', time: '09:00 – 11:00', venue: 'Lab Block 2' },
  { subject: 'Computer Science', date: 'Mon 22 Jun', time: '10:00 – 12:30', venue: 'ICT Suite' },
]

export const subjects: SubjectEntry[] = [
  { name: 'Mathematics', code: 'MAT', teacher: 'Amara Okafor', yearGroup: 'Y9 – Y12', sessions: 6 },
  { name: 'English Literature', code: 'ENG', teacher: 'Priya Raman', yearGroup: 'Y9 – Y12', sessions: 5 },
  { name: 'Physics', code: 'PHY', teacher: 'James Whitfield', yearGroup: 'Y10 – Y12', sessions: 4 },
  { name: 'Chemistry', code: 'CHM', teacher: 'Daniel Cho', yearGroup: 'Y10 – Y12', sessions: 4 },
  { name: 'Biology', code: 'BIO', teacher: 'Grace Mensah', yearGroup: 'Y10 – Y12', sessions: 4 },
  { name: 'Computer Science', code: 'CSC', teacher: 'Lily Nakamura', yearGroup: 'Y11 – Y12', sessions: 3 },
  { name: 'History', code: 'HIS', teacher: 'Hassan El-Sayed', yearGroup: 'Y9 – Y11', sessions: 3 },
  { name: 'Geography', code: 'GEO', teacher: 'Samuel Adeyemi', yearGroup: 'Y9 – Y11', sessions: 3 },
]

export const notices: Notice[] = [
  { id: 1, title: 'End-of-Term Examinations Begin Monday', body: 'Final written exams for Y9–Y12 begin Monday 15 June. Students must arrive 30 minutes early and bring their exam permits.', date: '12 Jun', category: 'Exams', pinned: true },
  { id: 2, title: 'Inter-School Athletics Championship', body: 'Registration is now open for the regional athletics championship on 28 June. Trials take place every Thursday after school.', date: '11 Jun', category: 'Sports' },
  { id: 3, title: 'Staff Professional Development Day', body: 'All teaching staff are required to attend the PD session in the conference hall this Friday. Lunch will be provided.', date: '10 Jun', category: 'Staff' },
  { id: 4, title: 'Public Holiday — School Closed', body: 'School will be closed on Monday for the national holiday. Classes resume as normal on Tuesday.', date: '09 Jun', category: 'Holiday' },
  { id: 5, title: 'Parent–Teacher Conference Evening', body: 'Year-group parent evenings run from 16:30 to 19:00. Book your slot through the school portal.', date: '08 Jun', category: 'General' },
]

export const schoolEvents: SchoolEvent[] = [
  { id: 1, title: 'Maths Olympiad Mock Test', date: '13 Jun', type: 'Academic' },
  { id: 2, title: 'Athletics Trials', date: '14 Jun', type: 'Sports' },
  { id: 3, title: 'End-of-Term Exams Begin', date: '15 Jun', type: 'Exam' },
  { id: 4, title: 'PD Day (Staff Only)', date: '17 Jun', type: 'Meeting' },
  { id: 5, title: 'Science Fair Showcase', date: '20 Jun', type: 'Academic' },
  { id: 6, title: 'Regional Championships', date: '28 Jun', type: 'Sports' },
  { id: 7, title: 'Public Holiday — School Closed', date: '29 Jun', type: 'Holiday' },
]

export const notifications: Notification[] = [
  { id: 1, title: 'New timetable published', body: 'The updated timetable for Term 3 is now live in the Academic section.', time: '5 min ago', read: false },
  { id: 2, title: 'Absence report submitted', body: 'Y9B attendance report was submitted by Hassan El-Sayed.', time: '1 hr ago', read: false },
  { id: 3, title: 'Exam venue confirmed', body: 'Main Hall A confirmed for the Mathematics paper on 15 June.', time: '3 hrs ago', read: true },
  { id: 4, title: 'Staff meeting reminder', body: 'Weekly staff briefing is tomorrow at 08:00 in the conference hall.', time: 'Yesterday', read: true },
]

export const avatarColorClasses: Record<AvatarColor, string> = {
  blue: 'bg-blue-100 text-blue-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  violet: 'bg-violet-100 text-violet-700',
  amber: 'bg-amber-100 text-amber-700',
  rose: 'bg-rose-100 text-rose-700',
  cyan: 'bg-cyan-100 text-cyan-700',
}

const avatarColorPool: AvatarColor[] = ['blue', 'emerald', 'violet', 'amber', 'rose', 'cyan']

export function colorFor(name: string): AvatarColor {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0
  return avatarColorPool[Math.abs(h) % avatarColorPool.length]
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
