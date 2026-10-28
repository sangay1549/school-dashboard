export interface DriveEmbedConfig {
  title: string
  subtitle: string
  embedUrl: string
  folderUrl: string
  openLabel?: string
  editUrl?: string
  editLabel?: string
}

const embedUrlFor = (folderId: string) => `https://drive.google.com/embeddedfolderview?id=${folderId}#list`
const folderUrlFor = (folderId: string) => `https://drive.google.com/drive/folders/${folderId}`

// Live students / teachers detail spreadsheets. These match DETAIL_OF_TEACHERS_SHEET_ID
// and STUDENTS_DETAIL_SHEET_ID in apps-script/Code.gs and are used as a fallback so the
// actual register can still be opened when the synced table can't be shown.
export const TEACHERS_DETAIL_SHEET_ID = '1fVUGi7BaGuNQ4n5GkKlzbLnV0ofZjZ591Hm9aPlkS3U'
export const STUDENTS_DETAIL_SHEET_ID = '1EXs5Fk4e1dQkLqgklNoPDGSRcSCR5kVg'
export const TEACHERS_DETAIL_SHEET_URL = `https://docs.google.com/spreadsheets/d/${TEACHERS_DETAIL_SHEET_ID}/edit`
export const STUDENTS_DETAIL_SHEET_URL = `https://docs.google.com/spreadsheets/d/${STUDENTS_DETAIL_SHEET_ID}/edit`
export const TEACHERS_DETAIL_SHEET_EMBED_URL = `https://docs.google.com/spreadsheets/d/${TEACHERS_DETAIL_SHEET_ID}/htmlembed?widget=true&headers=false`
export const STUDENTS_DETAIL_SHEET_EMBED_URL = `https://docs.google.com/spreadsheets/d/${STUDENTS_DETAIL_SHEET_ID}/htmlembed?widget=true&headers=false`

// Live test / exam spreadsheet and presentation backing the
// "Test / Exam Related" section.
export const TESTS_SHEET_ID = '1JV_3VKekE4kLRBzKlEdWl1b7OoIMLwdt'
export const TESTS_SHEET_GID = '1161584773'
export const TESTS_SHEET_URL = `https://docs.google.com/spreadsheets/d/${TESTS_SHEET_ID}/edit`
export const TESTS_SHEET_EMBED_URL = `https://docs.google.com/spreadsheets/d/${TESTS_SHEET_ID}/htmlembed?gid=${TESTS_SHEET_GID}&widget=true&headers=false`

// Live assembly reading spreadsheet backing the "Assembly Reading" section.
export const ASSEMBLY_READING_SHEET_ID = '18EW9DRoYt6XHSoV7nDIwqtRCqMIdOBId'
export const ASSEMBLY_READING_SHEET_GID = '1793807963'
export const ASSEMBLY_READING_SHEET_URL = `https://docs.google.com/spreadsheets/d/${ASSEMBLY_READING_SHEET_ID}/edit`
export const ASSEMBLY_READING_SHEET_EDIT_URL = `https://docs.google.com/spreadsheets/d/${ASSEMBLY_READING_SHEET_ID}/edit#gid=${ASSEMBLY_READING_SHEET_GID}`
export const ASSEMBLY_READING_SHEET_EMBED_URL = `https://docs.google.com/spreadsheets/d/${ASSEMBLY_READING_SHEET_ID}/htmlembed?gid=${ASSEMBLY_READING_SHEET_GID}&widget=true&headers=false`

export const TESTS_PRESENTATION_ID = '1WRlK1KIbhhel-enn835z0nYnQpIvUMrj'
export const TESTS_PRESENTATION_URL = `https://docs.google.com/presentation/d/${TESTS_PRESENTATION_ID}/edit`
export const TESTS_PRESENTATION_EMBED_URL = `https://docs.google.com/presentation/d/${TESTS_PRESENTATION_ID}/embed?start=false&loop=false&delayms=3000`

// Live school calendar spreadsheet backing the "School Calendar" section and the
// overview "Upcoming Programs" card.
export const SCHOOL_CALENDAR_SHEET_ID = '1PIIcGTbL_BNo1yJkNKJxpFs6NmkDz67CByG_V1Az__Q'
export const SCHOOL_CALENDAR_GID = '380249235'
export const SCHOOL_CALENDAR_SHEET_URL = `https://docs.google.com/spreadsheets/d/${SCHOOL_CALENDAR_SHEET_ID}/edit#gid=${SCHOOL_CALENDAR_GID}`
export const SCHOOL_CALENDAR_SHEET_EMBED_URL = `https://docs.google.com/spreadsheets/d/${SCHOOL_CALENDAR_SHEET_ID}/htmlembed?gid=${SCHOOL_CALENDAR_GID}&widget=true&headers=false`

// Folder IDs
export const MEETING_MINUTES_FOLDER_ID = '1TbbuDKc4ZahbkkVma7hVcjfOWWM-_MbM'
export const PD_FOLDER_ID = '1AotCRCRP5hWCEp1vK6gNJ4J-EJO3GHqJ'
export const PLANS_FOLDER_ID = '1nmm0mNqCSISsJv7jwpyf51PosHfzFYCC'
export const TIMETABLE_FOLDER_ID = '1W6huO5gUhRZlB8dMK_ohI9Z7IvdWDYYz'
export const DIBELS_FOLDER_ID = '1XItx9eEoHt9IO1bAyu3-AINYrIjqpda3'

// Pre-built embed / direct URLs
export const MEETING_MINUTES_EMBED_URL = embedUrlFor(MEETING_MINUTES_FOLDER_ID)
export const MEETING_MINUTES_FOLDER_URL = folderUrlFor(MEETING_MINUTES_FOLDER_ID)
export const PD_EMBED_URL = embedUrlFor(PD_FOLDER_ID)
export const PD_FOLDER_URL = folderUrlFor(PD_FOLDER_ID)
export const PLANS_EMBED_URL = embedUrlFor(PLANS_FOLDER_ID)
export const PLANS_FOLDER_URL = folderUrlFor(PLANS_FOLDER_ID)
export const TIMETABLE_EMBED_URL = embedUrlFor(TIMETABLE_FOLDER_ID)
export const TIMETABLE_FOLDER_URL = folderUrlFor(TIMETABLE_FOLDER_ID)
export const DIBELS_EMBED_URL = embedUrlFor(DIBELS_FOLDER_ID)
export const DIBELS_FOLDER_URL = folderUrlFor(DIBELS_FOLDER_ID)

// Class subfolder IDs under Plans. These mirror the CLASS_*_FOLDER_ID constants
// in apps-script/Code.gs so the same Drive folders are surfaced in the frontend.
export interface PlanClassFolder {
  id: string
  label: string
  folderId: string
}

export const PLAN_CLASS_FOLDERS: PlanClassFolder[] = [
  { id: 'pp', label: 'PP', folderId: '1H_EJWk4w2TZ58pZXcbECAF25-ISz_2o-' },
  { id: 'class-1', label: 'Class 1', folderId: '1lD6qsKzamAXvtRhik5ss9CErAP8XY_-A' },
  { id: 'class-2', label: 'Class 2', folderId: '1gcMltvA2vScWqGyRHEj8TFTwaQEMZ9mw' },
  { id: 'class-3', label: 'Class 3', folderId: '1wqsOHfrjmo2I3d5B7XqZjhuWQPLGAALm' },
  { id: 'class-4', label: 'Class 4', folderId: '1Z7-eOhmUPJCUjZD2ro4fDakjtxKMJgqx' },
  { id: 'class-5', label: 'Class 5', folderId: '1xsh0ft5GnWc0JXJ7gfr5LTnzh5jwVQtw' },
  { id: 'class-6', label: 'Class 6', folderId: '1xNVbr7uWZAJhCso4JJuKt1_Xe6U1e4f9' },
  { id: 'class-7', label: 'Class 7', folderId: '1uszIVfOR0tWtAvPWEhuZkLhZa_4ILCwr' },
  { id: 'class-8', label: 'Class 8', folderId: '1wmgI3acyM5pmzk6ER4yEMZEI4G5k8ls_' },
]

// Section id (nav id) -> embedded Drive folder config
export const driveEmbeds: Record<string, DriveEmbedConfig> = {
  'drive-pd': {
    title: 'Professional Development',
    subtitle: 'PD plans, session materials and training records from the shared Drive folder',
    embedUrl: PD_EMBED_URL,
    folderUrl: PD_FOLDER_URL,
    openLabel: 'Open PD Folder in Google Drive',
  },
  'drive-timetable': {
    title: 'Timetable',
    subtitle: 'Class, teacher and exam timetables stored in the shared Drive folder',
    embedUrl: TIMETABLE_EMBED_URL,
    folderUrl: TIMETABLE_FOLDER_URL,
    openLabel: 'Open Timetable in Google Drive',
  },
  'academic-reading-assembly': {
    title: 'Assembly Reading',
    subtitle: 'Live assembly reading records synced from the Google Sheet',
    embedUrl: ASSEMBLY_READING_SHEET_EMBED_URL,
    folderUrl: ASSEMBLY_READING_SHEET_URL,
    openLabel: 'Open in Google Sheets',
    editUrl: ASSEMBLY_READING_SHEET_EDIT_URL,
    editLabel: 'Edit in Google Sheets',
  },
  'school-calendar': {
    title: 'School Calendar',
    subtitle: 'Live school calendar of programs and events from the shared Google Sheet',
    embedUrl: SCHOOL_CALENDAR_SHEET_EMBED_URL,
    folderUrl: SCHOOL_CALENDAR_SHEET_URL,
    openLabel: 'Open in Google Sheets',
  },
}
