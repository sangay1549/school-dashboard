import { BookOpen, CalendarDays, GraduationCap, HeartHandshake, LayoutDashboard, Palette, Settings, Users, type LucideIcon } from 'lucide-react'

export interface NavChild {
  id: string
  label: string
  href?: string
  children?: NavChild[]
}

export interface NavItem {
  id: string
  label: string
  icon: LucideIcon
  href?: string
  children?: NavChild[]
}

export const DIBELS_URL =
  'https://script.google.com/a/macros/education.gov.bt/s/AKfycby5xb7zQH99VAP3jYD8CAe-5Hc1ETO5CO8enOBZwh3-WHIxDvdCvIfguvqiAGJiW37isA/exec'

export const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  {
    id: 'academic',
    label: 'Academic',
    icon: BookOpen,
    children: [
      {
        id: 'academic-reading',
        label: 'Reading',
        children: [
          { id: 'academic-reading-dibels', label: 'DIBELS Reading Record' },
          { id: 'academic-reading-general', label: 'General Reading 2026' },
          { id: 'academic-reading-assembly', label: 'Assembly Reading' },
        ],
      },
      { id: 'drive-pd', label: 'PD' },
      { id: '/academic/plans', label: 'Plans' },
      { id: 'drive-hod', label: 'HOD Meetings' },
      { id: '/academic/teacher-on-duty', label: 'Teacher on Duty' },
      { id: 'drive-timetable', label: 'Timetable' },
      { id: 'drive-tests', label: 'Test / Exam Related' },
    ],
  },
  {
    id: 'nonacademic',
    label: 'Non-Academic',
    icon: Palette,
    children: [
      { id: '/non-academic/action-plan', label: 'Action Plan' },
      { id: '/non-academic/club', label: 'Club' },
      { id: '/non-academic/literary', label: 'Literary' },
      { id: '/non-academic/games', label: 'Games' },
      { id: '/non-academic/mass-cleaning', label: 'Mass Cleaning' },
    ],
  },
  { id: 'drive-wellbeing', label: 'Well-Being', icon: HeartHandshake },
  { id: 'school-calendar', label: 'School Calendar', icon: CalendarDays },
  {
    id: 'staff',
    label: 'Staff',
    icon: Users,
    children: [
      { id: 'staff-teaching', label: 'Directory' },
      { id: 'drive-minutes', label: 'Meeting Minutes' },
    ],
  },
  { id: 'students', label: 'Students', icon: GraduationCap },
  { id: 'settings', label: 'Settings', icon: Settings },
]