import DriveFolderView from '../components/DriveFolderView'
import { PLANS_FOLDER_ID } from '../driveEmbeds'
import type { DriveFolderConfig } from '../drive'

const plansFolderUrl = `https://drive.google.com/drive/folders/${PLANS_FOLDER_ID}`

const plansFolder: DriveFolderConfig = {
  id: 'academic-plans',
  title: 'Plans',
  subtitle: 'Academic lesson and subject plans from the shared Drive folder',
  folderUrl: plansFolderUrl,
  files: [],
}

export default function PlansView() {
  return <DriveFolderView folder={plansFolder} folderId={PLANS_FOLDER_ID} />
}
