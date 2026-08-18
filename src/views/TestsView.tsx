import { FolderOpen } from 'lucide-react'
import { PageHeader, primaryBtnClass } from '../components/ui'
import GoogleEmbed from '../components/GoogleEmbed'
import { TESTS_URL } from '../drive'
import {
  TESTS_PRESENTATION_EMBED_URL,
  TESTS_PRESENTATION_URL,
  TESTS_SHEET_EMBED_URL,
  TESTS_SHEET_URL,
} from '../driveEmbeds'

export default function TestsView() {
  return (
    <div>
      <PageHeader
        title="Test / Exam Related"
        subtitle="Live test and exam records from the shared Google Sheet, plus the latest exam presentation"
        action={
          <a href={TESTS_URL} target="_blank" rel="noopener noreferrer" className={primaryBtnClass}>
            <FolderOpen className="h-4 w-4" />
            Open Test / Exam Folder in Google Drive
          </a>
        }
      />

      <div className="space-y-10">
        <GoogleEmbed
          title="Test / Exam Data"
          embedUrl={TESTS_SHEET_EMBED_URL}
          openUrl={TESTS_SHEET_URL}
          openLabel="Open in Google Sheets"
          loadingText="Loading from Google…"
          failureMessage="Could not load the preview. You can still open it directly in Google below."
        />
        <GoogleEmbed
          title="Exam Presentation"
          embedUrl={TESTS_PRESENTATION_EMBED_URL}
          openUrl={TESTS_PRESENTATION_URL}
          openLabel="Open in Google Slides"
          loadingText="Loading from Google…"
          failureMessage="Could not load the preview. You can still open it directly in Google below."
          height="h-[480px]"
        />
      </div>
    </div>
  )
}