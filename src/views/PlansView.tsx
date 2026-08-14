import { useState } from 'react'
import { ArrowLeft, ExternalLink, FolderOpen } from 'lucide-react'
import DriveEmbedView from '../components/DriveEmbedView'
import { PLAN_CLASS_FOLDERS } from '../driveEmbeds'
import { Card, PageHeader } from '../components/ui'

const embedUrlFor = (folderId: string) =>
  `https://drive.google.com/embeddedfolderview?id=${folderId}#list`
const folderUrlFor = (folderId: string) => `https://drive.google.com/drive/folders/${folderId}`

export default function PlansView() {
  const [activeId, setActiveId] = useState<string | null>(null)

  const active = PLAN_CLASS_FOLDERS.find((c) => c.id === activeId) ?? null

  if (active) {
    return (
      <div>
        <button
          onClick={() => setActiveId(null)}
          className="mb-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All classes
        </button>
        <DriveEmbedView
          key={active.id}
          title={`${active.label} Lesson Plans`}
          subtitle={`Lesson and subject plans stored in the ${active.label} subfolder of the shared Drive folder`}
          embedUrl={embedUrlFor(active.folderId)}
          folderUrl={folderUrlFor(active.folderId)}
          openLabel={`Open ${active.label} folder in Google Drive`}
        />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Plans"
        subtitle="Lesson and subject plans stored in the shared Drive folder. Choose a class to view its plans."
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {PLAN_CLASS_FOLDERS.map((c) => (
          <button key={c.id} onClick={() => setActiveId(c.id)} className="text-left">
            <Card className="flex h-full flex-col items-center gap-3 p-6 transition hover:border-blue-300 hover:shadow-md">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <FolderOpen className="h-7 w-7" />
              </span>
              <span className="text-center text-sm font-semibold text-slate-900">{c.label}</span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600">
                <ExternalLink className="h-3 w-3" /> View plans
              </span>
            </Card>
          </button>
        ))}
      </div>
    </div>
  )
}