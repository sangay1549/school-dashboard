export type DriveFileType = 'pdf' | 'doc' | 'sheet' | 'ppt' | 'image' | 'video' | 'folder' | 'other'

export interface DriveFile {
  id: string
  name: string
  type: DriveFileType
  size?: string
  modified?: string
  url?: string
}

export interface DriveFolderConfig {
  id: string
  title: string
  subtitle: string
  folderUrl: string
  files: DriveFile[]
}

const PD_URL = 'https://drive.google.com/drive/u/0/folders/1AotCRCRP5hWCEp1vK6gNJ4J-EJO3GHqJ'
const HOD_URL = 'https://drive.google.com/drive/u/0/folders/1jrkBaPfZSISS6cMo53YFAUpF8th9S-G'
const TIMETABLE_URL = 'https://drive.google.com/drive/u/0/folders/1W6huO5gUhRZIB8dMK_ohI9Z7IvdWDYYz'
export const TESTS_URL = 'https://drive.google.com/drive/u/0/folders/17PhEuhkn53gzc2hwYZDhSFh6RJTpNCn3'
const DIBELS_URL = 'https://drive.google.com/drive/u/0/folders/1XItx9eEoHt9IO1bAyu3-AINYrIjqpda3'
const GENERAL_READING_URL = 'https://drive.google.com/drive/u/0/folders/1znGg0mT1rzansJGLU09bHd-DAmHuU-lq'
const WELLBEING_URL = 'https://drive.google.com/drive/u/0/folders/1TbbuDKc4ZahbkkVma7hVcJfOWWM-_MbM'
const ACTION_PLAN_URL = 'https://drive.google.com/drive/u/0/folders/1AHf7MulTfZcXfJbENT02N1Rn3ZrmZ0Ne'
const STAFF_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1PEXqwqnUiD-MONIYup5nRQAQ75Zq1Pdi/edit?gid=1772900098#gid=1772900098'

// Spreadsheet backing the "Staff Meeting Minutes" view. Paste the same ID here
// and into MINUTES_SHEET_ID in apps-script/Code.gs once the minutes sheet is
// connected. Leave empty to hide the "Open in Google Drive" link.
export const MINUTES_SHEET_ID = ''

export const MINUTES_SHEET_URL = `https://docs.google.com/spreadsheets/d/${MINUTES_SHEET_ID}/edit`
export const MINUTES_SHEET_EMBED_URL = `https://docs.google.com/spreadsheets/d/${MINUTES_SHEET_ID}/htmlembed?widget=true&headers=false`

// Sample Drive contents. The Apps Script API does not yet expose a "list folder"
// endpoint; these entries mirror a typical folder layout so the in-app file list
// can be filtered, previewed and downloaded like the live Sheet tables.
export const driveFolders: Record<string, DriveFolderConfig> = {
  'drive-pd': {
    id: 'drive-pd',
    title: 'Professional Development',
    subtitle: 'PD plans, session materials and training records',
    folderUrl: PD_URL,
    files: [
      { id: 'PD001', name: 'Term 3 PD Plan 2026.pdf', type: 'pdf', size: '1.2 MB', modified: '2 Jun 2026' },
      { id: 'PD002', name: 'Digital Pedagogy Workshop – Slides.pptx', type: 'ppt', size: '8.4 MB', modified: '28 May 2026' },
      { id: 'PD003', name: 'Inclusive Teaching Strategies.docx', type: 'doc', size: '320 KB', modified: '21 May 2026' },
      { id: 'PD004', name: 'Staff PD Attendance Sheet.xlsx', type: 'sheet', size: '96 KB', modified: '18 May 2026' },
      { id: 'PD005', name: 'PD Feedback Summary.pdf', type: 'pdf', size: '780 KB', modified: '12 May 2026' },
    ],
  },
  'drive-hod': {
    id: 'drive-hod',
    title: 'HOD Meetings',
    subtitle: 'Department-head meeting agenda, minutes and actions',
    folderUrl: HOD_URL,
    files: [
      { id: 'HOD001', name: 'HOD Meeting Agenda – June.pdf', type: 'pdf', size: '410 KB', modified: '4 Jun 2026' },
      { id: 'HOD002', name: 'Department Review Minutes.docx', type: 'doc', size: '260 KB', modified: '30 May 2026' },
      { id: 'HOD003', name: 'HOD Action Tracker.xlsx', type: 'sheet', size: '118 KB', modified: '27 May 2026' },
    ],
  },
  'drive-timetable': {
    id: 'drive-timetable',
    title: 'Timetable',
    subtitle: 'Class, teacher and exam timetables for the term',
    folderUrl: TIMETABLE_URL,
    files: [
      { id: 'TB001', name: 'Weekly Master Timetable 2026.xlsx', type: 'sheet', size: '210 KB', modified: '2 Jun 2026' },
      { id: 'TB002', name: 'Y9–Y12 Exam Timetable.pdf', type: 'pdf', size: '540 KB', modified: '29 May 2026' },
      { id: 'TB003', name: 'Teacher Cover Rota.docx', type: 'doc', size: '150 KB', modified: '24 May 2026' },
      { id: 'TB004', name: 'Hall Booking Schedule.pdf', type: 'pdf', size: '330 KB', modified: '19 May 2026' },
    ],
  },
  'drive-tests': {
    id: 'drive-tests',
    title: 'Test / Exam Related',
    subtitle: 'Test papers, mark schemes and moderation records',
    folderUrl: TESTS_URL,
    files: [
      { id: 'TST001', name: 'Maths Unit Test 3 – Paper.pdf', type: 'pdf', size: '1.1 MB', modified: '3 Jun 2026' },
      { id: 'TST002', name: 'English Mark Scheme June.xlsx', type: 'sheet', size: '88 KB', modified: '31 May 2026' },
      { id: 'TST003', name: 'Science Moderation Report.docx', type: 'doc', size: '290 KB', modified: '27 May 2026' },
      { id: 'TST004', name: 'Exam Seating Plan.pdf', type: 'pdf', size: '620 KB', modified: '22 May 2026' },
    ],
  },
  'academic-reading-dibels': {
    id: 'academic-reading-dibels',
    title: 'DIBELS Reading Record',
    subtitle: 'DIBELS reading assessments and records stored in the shared Drive folder',
    folderUrl: DIBELS_URL,
    files: [],
  },
  'academic-reading-general': {
    id: 'academic-reading-general',
    title: 'General Reading 2026',
    subtitle: 'General reading records stored in the shared Drive folder',
    folderUrl: GENERAL_READING_URL,
    files: [],
  },
  'drive-wellbeing': {
    id: 'drive-wellbeing',
    title: 'Well-Being',
    subtitle: 'Pastoral care resources, counselling notes and wellbeing plans',
    folderUrl: WELLBEING_URL,
    files: [
      { id: 'WB001', name: 'Student Wellbeing Policy.pdf', type: 'pdf', size: '900 KB', modified: '2 Jun 2026' },
      { id: 'WB002', name: 'Pastoral Referral Form.docx', type: 'doc', size: '120 KB', modified: '28 May 2026' },
      { id: 'WB003', name: 'Wellbeing Survey Results.xlsx', type: 'sheet', size: '75 KB', modified: '21 May 2026' },
      { id: 'WB004', name: 'Anti-Bullying Poster.png', type: 'image', size: '2.3 MB', modified: '16 May 2026' },
    ],
  },
  '/non-academic/action-plan': {
    id: '/non-academic/action-plan',
    title: 'Action Plan',
    subtitle: 'Non-Academic Action Plan 2026 – teacher action plan folders and issued textbook records',
    folderUrl: ACTION_PLAN_URL,
    files: [],
  },
  'staff-sheet': {
    id: 'staff-sheet',
    title: 'Staff Details',
    subtitle: 'Live staff register synced from the staff Google Sheet',
    folderUrl: STAFF_SHEET_URL,
    files: [
      { id: 'STF001', name: 'Staff Register 2026.xlsx', type: 'sheet', size: '240 KB', modified: '5 Jun 2026' },
      { id: 'STF002', name: 'Staff Contact Directory.pdf', type: 'pdf', size: '380 KB', modified: '30 May 2026' },
    ],
  },
}

// Resolve a file type from its extension when the raw type is unknown.
export function fileTypeFromName(name: string): DriveFileType {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (ext === 'pdf') return 'pdf'
  if (['doc', 'docx', 'txt', 'rtf'].includes(ext)) return 'doc'
  if (['xls', 'xlsx', 'csv', 'gsheet'].includes(ext)) return 'sheet'
  if (['ppt', 'pptx', 'key'].includes(ext)) return 'ppt'
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'].includes(ext)) return 'image'
  if (['mp4', 'mov', 'avi', 'webm', 'mkv'].includes(ext)) return 'video'
  return 'other'
}