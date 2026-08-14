import { useEffect, useState } from 'react'
import { AlertTriangle, ExternalLink, Loader2, RefreshCw } from 'lucide-react'
import { PageHeader, primaryBtnClass } from './ui'

const LOAD_TIMEOUT_MS = 15000

interface DriveEmbedViewProps {
  title: string
  subtitle?: string
  embedUrl: string
  folderUrl: string
  openLabel?: string
}

export default function DriveEmbedView({ title, subtitle, embedUrl, folderUrl, openLabel }: DriveEmbedViewProps) {
  const [mountKey, setMountKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setLoading(true)
    setFailed(false)
    const timer = window.setTimeout(() => {
      setLoading(false)
      setFailed(true)
    }, LOAD_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [mountKey, embedUrl])

  function retry() {
    setMountKey((k) => k + 1)
  }

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={
          <a href={folderUrl} target="_blank" rel="noopener noreferrer" className={primaryBtnClass}>
            <ExternalLink className="h-4 w-4" />
            {openLabel ?? 'Open in Google Drive'}
          </a>
        }
      />

      {failed && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-700"
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span className="flex-1">
            <span className="font-semibold">Could not load the folder preview.</span> You can still open it directly in Google
            Drive below.
          </span>
          <button
            onClick={retry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-700 transition hover:bg-amber-100"
          >
            <RefreshCw className="h-3 w-3" /> Try again
          </button>
        </div>
      )}

      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-50"
          >
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <p className="text-sm font-medium text-slate-500">Loading folder from Google Drive…</p>
          </div>
        )}
        <iframe
          key={mountKey}
          src={embedUrl}
          title={title}
          className="w-full h-[700px] border-0 rounded-xl"
          frameBorder={0}
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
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
    </div>
  )
}