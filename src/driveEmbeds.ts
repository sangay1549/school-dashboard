export interface DriveEmbedConfig {
  title: string
  subtitle: string
  embedUrl: string
  folderUrl: string
  openLabel?: string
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

// Folder IDs
export const MEETING_MINUTES_FOLDER_ID = '1TbbuDKc4ZahbkkVma7hVcjfOWWM-_MbM'
export const PD_FOLDER_ID = '1AotCRCRP5hWCEp1vK6gNJ4J-EJO3GHqJ'
export const PLANS_FOLDER_ID = '1G1m3sd_xsDNS1n07BOuVydO01FPK_6JY'
export const TIMETABLE_FOLDER_ID = '1W6huO5gUhRZlB8dMK_ohI9Z7IvdWDYYz'
export const DIBELS_FOLDER_ID = '1znGg0mT1rzansJGLU09bHd-DAmHuU-lq'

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
  'academic-reading-dibels': {
    title: 'DIBELS Reading',
    subtitle: 'DIBELS reading assessments and records stored in the shared Drive folder',
    embedUrl: DIBELS_EMBED_URL,
    folderUrl: DIBELS_FOLDER_URL,
    openLabel: 'Open DIBELS Folder in Google Drive',
  },
  'academic-reading-general': {
    title: 'General Reading 2026',
    subtitle: 'General reading records stored in the shared Drive folder',
    embedUrl: DIBELS_EMBED_URL,
    folderUrl: DIBELS_FOLDER_URL,
    openLabel: 'Open Reading Folder in Google Drive',
  },
}