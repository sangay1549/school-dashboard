import { useEffect, useState } from 'react'
import { AlertTriangle, ExternalLink, Loader2, RefreshCw } from 'lucide-react'
import { primaryBtnClass } from './ui'

const LOAD_TIMEOUT_MS = 15000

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
  const [mountKey, setMountKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (linkOnly) return
    setLoading(true)
    setFailed(false)
    const timer = window.setTimeout(() => {
      setLoading(false)
      setFailed(true)
    }, LOAD_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [mountKey, embedUrl, linkOnly])

  function retry() {
    setMountKey((k) => k + 1)
  }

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

      {failed && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-700"
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span className="flex-1">
            <span className="font-semibold">Could not load the sheet preview.</span> You can still open it directly in
            Google Sheets below.
          </span>
          <button
            onClick={retry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-700 transition hover:bg-amber-100"
          >
            <RefreshCw className="h-3 w-3" /> Try again
          </button>
        </div>
      )}

      {!linkOnly && (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-50"
            >
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <p className="text-sm font-medium text-slate-500">Loading the register from Google Sheets…</p>
            </div>
          )}
          <iframe
            key={mountKey}
            src={embedUrl}
            title={title}
            className="h-[700px] w-full rounded-xl border-0"
            frameBorder={0}
            allowFullScreen
            onLoad={() => {
              setLoading(false)
              setFailed(false)
            }}
            onError={() => {
              setLoading(false)
              setFailed(true)
            }}
          />
        </div>
      )}
    </div>
  )
}