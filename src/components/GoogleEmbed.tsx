import { useEffect, useState, type ReactNode } from 'react'
import { AlertTriangle, ExternalLink, Loader2, RefreshCw } from 'lucide-react'
import { secondaryBtnClass } from './ui'

const SOFT_TIMEOUT_MS = 8000
const HARD_TIMEOUT_MS = 45000

type EmbedState = 'loading' | 'slow' | 'ready' | 'failed'

interface GoogleEmbedProps {
  title: string
  embedUrl: string
  openUrl: string
  openLabel: string
  loadingText?: string
  height?: string
  failureMessage?: string
  showToolbar?: boolean
  toolbar?: ReactNode
}

export default function GoogleEmbed({
  title,
  embedUrl,
  openUrl,
  openLabel,
  loadingText = 'Loading from Google…',
  height = 'h-[700px]',
  failureMessage = 'Could not load the preview. You can still open it directly in Google below.',
  showToolbar = true,
  toolbar,
}: GoogleEmbedProps) {
  const [mountKey, setMountKey] = useState(0)
  const [state, setState] = useState<EmbedState>('loading')

  useEffect(() => {
    setState('loading')
    const soft = window.setTimeout(() => {
      setState((s) => (s === 'loading' ? 'slow' : s))
    }, SOFT_TIMEOUT_MS)
    const hard = window.setTimeout(() => {
      setState((s) => (s === 'loading' || s === 'slow' ? 'failed' : s))
    }, HARD_TIMEOUT_MS)
    return () => {
      window.clearTimeout(soft)
      window.clearTimeout(hard)
    }
  }, [mountKey, embedUrl])

  function retry() {
    setMountKey((k) => k + 1)
  }

  const failed = state === 'failed'
  const busy = state === 'loading' || state === 'slow'

  return (
    <div>
      {showToolbar && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {toolbar ?? (
            <>
              <h2 className="text-base font-bold text-slate-900">{title}</h2>
              <div className="flex items-center gap-2">
                <button onClick={retry} className={secondaryBtnClass}>
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </button>
                <a href={openUrl} target="_blank" rel="noopener noreferrer" className={secondaryBtnClass}>
                  <ExternalLink className="h-4 w-4" />
                  {openLabel}
                </a>
              </div>
            </>
          )}
        </div>
      )}

      {failed && (
        <div
          role="alert"
          className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-700"
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span className="flex-1">{failureMessage}</span>
          <button
            onClick={retry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-700 transition hover:bg-amber-100"
          >
            <RefreshCw className="h-3 w-3" /> Try again
          </button>
        </div>
      )}

      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {busy && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-50"
          >
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <p className="text-sm font-medium text-slate-500">
              {state === 'slow' ? `${loadingText} This is taking longer than usual.` : loadingText}
            </p>
          </div>
        )}
        <iframe
          key={mountKey}
          src={embedUrl}
          title={title}
          className={`w-full ${height} border-0 rounded-xl`}
          frameBorder={0}
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setState('ready')}
          onError={() => setState('failed')}
        />
      </div>
    </div>
  )
}