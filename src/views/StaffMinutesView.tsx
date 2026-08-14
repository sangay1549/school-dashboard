import DriveEmbedView from '../components/DriveEmbedView'
import { MEETING_MINUTES_EMBED_URL, MEETING_MINUTES_FOLDER_URL } from '../driveEmbeds'

export default function StaffMinutesView() {
  return (
    <DriveEmbedView
      title="Meeting Minutes"
      subtitle="Weekly staff briefing minutes, agendas and resolutions from the shared Drive folder"
      embedUrl={MEETING_MINUTES_EMBED_URL}
      folderUrl={MEETING_MINUTES_FOLDER_URL}
      openLabel="Open Meeting Minutes in Google Drive"
    />
  )
}