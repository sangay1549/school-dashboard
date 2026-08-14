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
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { fetchFolderFiles, type DriveFolderFile } from '../services/api'
import { fileTypeFromName, type DriveFile, type DriveFileType, type DriveFolderConfig } from '../drive'
import { Badge, EmptyCard, PageHeader, Pagination, SearchInput, Skeleton, secondaryBtnClass } from './ui'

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

  return (
    <div>
      <PageHeader
        title={folder.title}
        subtitle={folder.subtitle}
        action={
          <a href={currentFolderUrl} target="_blank" rel="noopener noreferrer" className={secondaryBtnClass}>
            <FolderOpen className="h-4 w-4" />
            Open in Google Drive
          </a>
        }
      />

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

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput
          value={query}
          onChange={(v) => {
            setQuery(v)
            setPage(1)
          }}
          placeholder={`Search ${files.length || sourceFiles.length} files by name or type…`}
          className="w-full max-w-sm"
        />
        <Badge tone="blue">
          {files.length} file{files.length === 1 ? '' : 's'}
        </Badge>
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
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <ul className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-2 md:gap-px md:divide-y-0 md:bg-slate-100">
            {pageItems.map((file) => {
              const meta = typeMeta[file.type]
              return (
                <li key={file.id} className="bg-white">
                  <div className="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50">
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.tone}`}>
                      <meta.icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900" title={file.name}>
                        {file.name}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                        <span className="font-medium text-slate-500">{meta.label}</span>
                        {file.size && <span>{file.size}</span>}
                        {file.modified && <span>{file.modified}</span>}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {file.type === 'folder' ? (
                        <button
                          onClick={() => openFolder(file)}
                          title={`Open ${file.name}`}
                          aria-label={`Open folder ${file.name}`}
                          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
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
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Preview</span>
                      </a>
                      {file.type !== 'folder' ? (
                        <a
                          href={downloadUrlFor(file)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Download ${file.name}`}
                          aria-label={`Download ${file.name}`}
                          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Download</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="border-t border-slate-100">
            <Pagination page={page} pageSize={PAGE_SIZE} total={files.length} onChange={(p) => setPage(Math.min(p, lastPage))} />
          </div>
        </div>
      )}
    </div>
  )
}