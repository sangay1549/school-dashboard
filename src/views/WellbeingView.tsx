import DriveEmbedView from '../components/DriveEmbedView'

const WELLBEING_FOLDER_EMBED_URL =
  'https://drive.google.com/embeddedfolderview?id=1U0IgQpWhtoHuH0VxZ5MirQrwS3tJjgeV#list'

const WELLBEING_FOLDER_URL = 'https://drive.google.com/drive/folders/1U0IgQpWhtoHuH0VxZ5MirQrwS3tJjgeV'

export default function WellbeingView() {
  return (
    <DriveEmbedView
      title="Well-Being Documents"
      subtitle="Pastoral resources, policies and wellbeing plans, read straight from the shared Drive folder"
      embedUrl={WELLBEING_FOLDER_EMBED_URL}
      folderUrl={WELLBEING_FOLDER_URL}
      openLabel="Open Wellbeing Folder in Google Drive"
    />
  )
}