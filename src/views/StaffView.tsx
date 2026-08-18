import { FolderOpen } from 'lucide-react'
import { PageHeader, primaryBtnClass } from '../components/ui'
import GoogleEmbed from '../components/GoogleEmbed'

interface StaffViewProps {
  teachingCount: number
  sheetEmbedUrl: string
  sheetOpenUrl: string
}

export default function StaffView({ teachingCount, sheetEmbedUrl, sheetOpenUrl }: StaffViewProps) {
  return (
    <div>
      <PageHeader
        title="Staff Directory"
        subtitle={`${teachingCount} teaching staff members · Live from the staff register`}
        action={
          <a href={sheetOpenUrl} target="_blank" rel="noopener noreferrer" className={primaryBtnClass}>
            <FolderOpen className="h-4 w-4" />
            Open Staff Register in Google Sheets
          </a>
        }
      />

      <GoogleEmbed
        title="Teacher Details"
        embedUrl={sheetEmbedUrl}
        openUrl={sheetOpenUrl}
        openLabel="Open in Google Sheets"
        loadingText="Loading from Google…"
        failureMessage="Could not load the preview. You can still open it directly in Google below."
      />
    </div>
  )
}