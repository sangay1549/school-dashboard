import GoogleEmbed from '../components/GoogleEmbed'
import { PageHeader } from '../components/ui'

interface StudentsViewProps {
  sheetEmbedUrl: string
  sheetOpenUrl: string
}

export default function StudentsView({ sheetEmbedUrl, sheetOpenUrl }: StudentsViewProps) {
  return (
    <div>
      <PageHeader title="Students" subtitle="Live student register from Google Sheets" />

      <GoogleEmbed
        title="Student Details"
        embedUrl={sheetEmbedUrl}
        openUrl={sheetOpenUrl}
        openLabel="Open Student Details in Google Sheets"
        loadingText="Loading the student register from Google Sheets…"
        failureMessage="Could not load the preview. You can still open it directly in Google Sheets below."
      />
    </div>
  )
}