import { ExternalLink, Pencil } from 'lucide-react'
import { PageHeader, primaryBtnClass, secondaryBtnClass } from './ui'
import GoogleEmbed from './GoogleEmbed'

interface DriveEmbedViewProps {
  title: string
  subtitle?: string
  embedUrl: string
  folderUrl: string
  openLabel?: string
  editUrl?: string
  editLabel?: string
}

export default function DriveEmbedView({
  title,
  subtitle,
  embedUrl,
  folderUrl,
  openLabel,
  editUrl,
  editLabel = 'Edit',
}: DriveEmbedViewProps) {
  const openBtn = (
    <a href={folderUrl} target="_blank" rel="noopener noreferrer" className={editUrl ? secondaryBtnClass : primaryBtnClass}>
      <ExternalLink className="h-4 w-4" />
      {openLabel ?? 'Open in Google Drive'}
    </a>
  )
  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={
          editUrl ? (
            <div className="flex flex-wrap items-center gap-2">
              <a href={editUrl} target="_blank" rel="noopener noreferrer" className={primaryBtnClass}>
                <Pencil className="h-4 w-4" />
                {editLabel}
              </a>
              {openBtn}
            </div>
          ) : (
            openBtn
          )
        }
      />

      <GoogleEmbed
        title={title}
        embedUrl={embedUrl}
        openUrl={folderUrl}
        openLabel={openLabel ?? 'Open in Google Drive'}
        loadingText="Loading folder from Google Drive…"
        failureMessage="Could not load the folder preview. You can still open it directly in Google Drive below."
        showToolbar={false}
      />
    </div>
  )
}