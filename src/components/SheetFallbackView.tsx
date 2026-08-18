import { AlertTriangle, ExternalLink } from 'lucide-react'
import { primaryBtnClass } from './ui'
import GoogleEmbed from './GoogleEmbed'

interface SheetFallbackViewProps {
  title: string
  subtitle?: string
  embedUrl: string
  openUrl: string
  openLabel?: string
  note?: string
  linkOnly?: boolean
}

export default function SheetFallbackView({
  title,
  subtitle,
  embedUrl,
  openUrl,
  openLabel,
  note,
  linkOnly = false,
}: SheetFallbackViewProps) {
  return (
    <div>
      {note && (
        <div
          role="note"
          className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-700"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{note}</span>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        <a href={openUrl} target="_blank" rel="noopener noreferrer" className={primaryBtnClass}>
          <ExternalLink className="h-4 w-4" />
          {openLabel ?? 'Open in Google Sheets'}
        </a>
      </div>

      {!linkOnly && (
        <GoogleEmbed
          title={title}
          embedUrl={embedUrl}
          openUrl={openUrl}
          openLabel={openLabel ?? 'Open in Google Sheets'}
          loadingText="Loading the register from Google Sheets…"
          failureMessage="Could not load the sheet preview. You can still open it directly in Google Sheets below."
          showToolbar={false}
        />
      )}
    </div>
  )
}