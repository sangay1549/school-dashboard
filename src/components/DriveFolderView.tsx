import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  File,
  FileImage,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  FolderSearch,
  Loader2,
  Presentation,
  RefreshCw,
  Upload,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { fetchFolderFiles, type DriveFolderFile } from '../services/api'
import { fileTypeFromName, type DriveFile, type DriveFileType, type DriveFolderConfig } from '../drive'
import { Badge, Card, EmptyCard, Pagination, SearchInput, Skeleton, secondaryBtnClass } from './ui'

const PAGE_SIZE = 6

const typeMeta: Record<DriveFileType, { icon: LucideIcon; label: string; tone: string }> = {
  pdf: { icon: FileText, label: 'PDF', tone: 'text-rose-600 bg-rose-50' },
  doc: { icon: FileText, label: 'Doc', tone: 'text-blue-600 bg-blue-50' },
  sheet: { icon: FileSpreadsheet, label: 'Sheet', tone: 'text-emerald-600 bg-emerald-50' },
  ppt: { icon: Presentation, label: 'Slides', tone: 'text-amber-600 bg-amber-50' },
  image: { icon: FileImage, label: 'Image', tone: 'text-violet-600 bg-violet-50' },
  video: { icon: File, label: 'Video', tone: 'text-cyan-600 bg-cyan-50' },
  folder: { icon: FolderOpen, label: 'Folder', tone: 'text-amber-600 bg-amber-50' },
  other: { icon: File, label: 'File', tone: 'text-slate-500 bg-slate-100' },
}

function fileTypeFromMimeType(mimeType?: string): DriveFileType {
  if (!mimeType) return 'other'
  const mime = mimeType.toLowerCase()
  if (mime === 'application/pdf') return 'pdf'
  if (mime.includes('document') || mime.includes('word') || mime.includes('text/')) return 'doc'
  if (mime.includes('spreadsheet') || mime.includes('excel') || mime.includes('csv')) return 'sheet'
  if (mime.includes('presentation') || mime.includes('powerpoint')) return 'ppt'
  if (mime.startsWith('image/')) return 'image'
  if (mime.startsWith('video/')) return 'video'
  if (mime.includes('folder')) return 'folder'
  return 'other'
}

function toDriveFile(item: DriveFolderFile): DriveFile {
  return {
    id: item.id,
    name: item.name,
    type: fileTypeFromMimeType(item.mimeType),
    size: item.size,
    modified: item.lastUpdated,
    url: item.url,
  }
}

function previewUrlFor(file: DriveFile): string {
  return file.url ?? `https://drive.google.com/file/d/${file.id}/view`
}

function downloadUrlFor(file: DriveFile): string {
  return `https://drive.google.com/uc?export=download&id=${file.id}`
}

function FileRowSkeleton() {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <Skeleton className="h-11 w-11 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
      <Skeleton className="h-8 w-24 rounded-lg" />
    </div>
  )
}

export default function DriveFolderView({
  folder,
  folderId,
  loading = false,
}: {
  folder: DriveFolderConfig
  folderId?: string
  loading?: boolean
}) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [liveFiles, setLiveFiles] = useState<DriveFile[] | null>(null)
  const [fetching, setFetching] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [path, setPath] = useState<{ id: string; name: string }[]>([])
  const currentFolderId = path.length > 0 ? path[path.length - 1].id : folderId

  useEffect(() => {
    if (!currentFolderId) return
    let cancelled = false
    setFetching(true)
    setLoadError(null)
    setPage(1)
    setQuery('')
    fetchFolderFiles(currentFolderId)
      .then((items) => {
        if (cancelled) return
        const mapped = items
          .map(toDriveFile)
          .filter((f) => f.id && f.name)
        setLiveFiles(mapped.length > 0 ? mapped : null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setLiveFiles(null)
        setLoadError(err instanceof Error ? err.message : 'Could not load this folder from Google Drive.')
      })
      .finally(() => {
        if (!cancelled) setFetching(false)
      })
    return () => {
      cancelled = true
    }
  }, [currentFolderId])

  function openFolder(file: DriveFile) {
    if (file.type !== 'folder') return
    setPath((p) => [...p, { id: file.id, name: file.name }])
  }

  function goTo(level: number) {
    setPath((p) => p.slice(0, level))
  }

  const currentFolderUrl = currentFolderId
    ? `https://drive.google.com/drive/folders/${currentFolderId}`
    : folder.folderUrl

  const sourceFiles = liveFiles ?? folder.files
  const isLoading = loading || (fetching && !liveFiles)

  const files = useMemo(() => {
    const q = query.trim().toLowerCase()
    return sourceFiles
      .map((f) => (f.type === 'other' ? { ...f, type: fileTypeFromName(f.name) } : f))
      .filter((f) => !q || f.name.toLowerCase().includes(q) || typeMeta[f.type].label.toLowerCase().includes(q))
      .sort((a, b) => {
        if (a.type === 'folder' && b.type !== 'folder') return -1
        if (b.type === 'folder' && a.type !== 'folder') return 1
        return a.name.localeCompare(b.name)
      })
  }, [sourceFiles, query])

  const pageItems = files.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const lastPage = Math.max(1, Math.ceil(files.length / PAGE_SIZE))
  const folderCount = files.filter((file) => file.type === 'folder').length
  const documentCount = files.length - folderCount

  return (
    <div>
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-slate-950 px-6 py-7 text-white shadow-xl shadow-slate-900/10 sm:px-8">
        <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-blue-500/20 blur-2xl" />
        <div className="absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">
              <FolderOpen className="h-4 w-4" /> Workspace library
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{folder.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{folder.subtitle}</p>
          </div>
          <div className="relative flex flex-wrap gap-2">
            <a href={currentFolderUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-lg transition hover:bg-blue-50">
              <ExternalLink className="h-4 w-4" /> Manage in Drive
            </a>
            <a href={currentFolderUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20">
              <Upload className="h-4 w-4" /> Add files
            </a>
          </div>
        </div>
      </div>

      {path.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-sm">
          <button
            onClick={() => goTo(0)}
            className="inline-flex items-center gap-1 font-semibold text-blue-600 transition hover:text-blue-700 hover:underline"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            {folder.title}
          </button>
          {path.map((segment, i) => (
            <span key={segment.id} className="inline-flex items-center gap-1">
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              {i === path.length - 1 ? (
                <span className="font-semibold text-slate-700">{segment.name}</span>
              ) : (
                <button
                  onClick={() => goTo(i + 1)}
                  className="font-semibold text-blue-600 transition hover:text-blue-700 hover:underline"
                >
                  {segment.name}
                </button>
              )}
            </span>
          ))}
        </nav>
      )}

      {loadError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-700"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <span className="font-semibold">Could not sync this folder.</span> Showing cached contents instead.{' '}
            {loadError}
          </span>
        </div>
      )}

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card className="border-0 bg-blue-50/80 p-4 shadow-none">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Visible items</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{files.length}</p>
          <p className="mt-1 text-xs text-slate-500">Matching this view</p>
        </Card>
        <Card className="border-0 bg-amber-50/80 p-4 shadow-none">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Folders</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{folderCount}</p>
          <p className="mt-1 text-xs text-slate-500">Click to browse inside</p>
        </Card>
        <Card className="col-span-2 border-0 bg-emerald-50/80 p-4 shadow-none sm:col-span-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Documents</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{documentCount}</p>
          <p className="mt-1 text-xs text-slate-500">Files and resources</p>
        </Card>
      </div>

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
        <SearchInput
          value={query}
          onChange={(v) => {
            setQuery(v)
            setPage(1)
          }}
          placeholder={`Search ${files.length || sourceFiles.length} files by name or type…`}
          className="w-full sm:max-w-md"
        />
        <div className="flex items-center gap-2 sm:ml-auto">
          <Badge tone="blue">{files.length} item{files.length === 1 ? '' : 's'}</Badge>
          {fetching && <RefreshCw className="h-4 w-4 animate-spin text-blue-500" aria-label="Refreshing" />}
        </div>
      </div>

      {isLoading ? (
        <div role="status" aria-live="polite">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 4 }).map((_, i) => (
                <FileRowSkeleton key={i} />
              ))}
            </div>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Fetching folder contents from Google Drive…
          </p>
        </div>
      ) : files.length === 0 ? (
        <EmptyCard
          icon={FolderSearch}
          title={query ? 'No files match your search' : `${folder.title} is empty`}
          message={
            query
              ? 'Try a different name, or clear the search to see every file in this folder.'
              : 'This Drive folder does not contain any files yet.'
          }
          action={
            <a href={currentFolderUrl} target="_blank" rel="noopener noreferrer" className={secondaryBtnClass}>
              <ExternalLink className="h-4 w-4" />
              Open folder in Google Drive
            </a>
          }
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-slate-100/60 p-3 shadow-sm sm:p-4">
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {pageItems.map((file) => {
              const meta = typeMeta[file.type]
              return (
                <li key={file.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                  <div className="flex items-start gap-3">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${meta.tone}`}>
                      <meta.icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900" title={file.name}>
                        {file.name}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                        <span className="font-semibold text-slate-500">{meta.label}</span>
                        {file.size && <span>{file.size}</span>}
                        {file.modified && <span>{file.modified}</span>}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                      {file.type === 'folder' ? (
                        <button
                          onClick={() => openFolder(file)}
                          title={`Open ${file.name}`}
                          aria-label={`Open folder ${file.name}`}
                          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                        >
                          <FolderOpen className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Open</span>
                        </button>
                      ) : null}
                      <a
                        href={previewUrlFor(file)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Preview ${file.name}`}
                        aria-label={`Preview ${file.name}`}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Open / edit</span>
                      </a>
                      {file.type !== 'folder' ? (
                        <a
                          href={downloadUrlFor(file)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Download ${file.name}`}
                          aria-label={`Download ${file.name}`}
                          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Download</span>
                        </a>
                      ) : null}
                    </div>
                </li>
              )
            })}
          </ul>
          <div className="mt-3 rounded-xl bg-white">
            <Pagination page={page} pageSize={PAGE_SIZE} total={files.length} onChange={(p) => setPage(Math.min(p, lastPage))} />
          </div>
        </div>
      )}
    </div>
  )
}
