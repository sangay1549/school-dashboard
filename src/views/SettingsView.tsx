import { useRef, useState } from 'react'
import { Camera, Check, Loader2, UserCircle2, X } from 'lucide-react'
import { Avatar, Card, PageHeader, inputClass, primaryBtnClass, secondaryBtnClass } from '../components/ui'
import type { AuthUser } from '../auth'
import { updateUserProfile } from '../services/api'

interface SettingsViewProps {
  user: AuthUser
  onUpdateUser: (user: AuthUser) => void
}

function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const max = 256
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas not supported'))
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.onerror = () => reject(new Error('Could not load image'))
      img.src = String(reader.result)
    }
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

export default function SettingsView({ user, onUpdateUser }: SettingsViewProps) {
  const [name, setName] = useState(user.name)
  const [photo, setPhoto] = useState<string | undefined>(user.photo)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handlePhotoPicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await readImageFile(file)
      setPhoto(dataUrl)
      setError(null)
    } catch {
      setError('Could not read the selected image. Please try another file.')
    }
    e.target.value = ''
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      await updateUserProfile({ email: user.email, name, photo: photo ?? '' })
      onUpdateUser({ ...user, name, photo })
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.')
    } finally {
      setSaving(false)
    }
  }

  function handleDiscard() {
    setName(user.name)
    setPhoto(user.photo)
    setError(null)
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your profile and application preferences" />

      <div className="mx-auto max-w-2xl">
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-2">
            <UserCircle2 className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">Profile</h2>
          </div>

          <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Avatar name={name} color="blue" size="lg" photo={photo} />
            <div>
              <p className="text-sm font-bold text-slate-900">{name}</p>
              <p className="text-xs text-slate-500">School Administrator · Joined 2019</p>
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Change photo
                </button>
                {photo && (
                  <button
                    onClick={() => setPhoto(undefined)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoPicked} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Full name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Role</label>
              <input value={user.role} disabled className={inputClass + ' bg-slate-50 text-slate-400'} />
            </div>
          </div>

          <div className="mt-6 flex flex-col items-end gap-3">
            {error && (
              <div className="w-full rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}
            <div className="flex items-center gap-3">
              <button onClick={handleDiscard} disabled={saving} className={secondaryBtnClass}>
                Discard
              </button>
              <button onClick={handleSave} disabled={saving} className={primaryBtnClass}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : null}
                {saving ? 'Saving…' : saved ? 'Saved' : 'Save changes'}
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
