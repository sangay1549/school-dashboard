import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck, ChevronDown, LogOut, Menu, RefreshCw, Search, Settings, UserCircle2 } from 'lucide-react'
import { notifications } from '../data'
import { Avatar } from './ui'
import type { AuthUser } from '../auth'

interface TopbarProps {
  user: AuthUser
  searchQuery: string
  onSearchChange: (value: string) => void
  searchPlaceholder: string
  onRefresh: () => void
  onNavigate: (id: string) => void
  onLogout: () => void
  onMenuToggle: () => void
}

function useClickOutside(onOutside: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onOutside])
  return ref
}

export default function Topbar({ user, searchQuery, onSearchChange, searchPlaceholder, onRefresh, onNavigate, onLogout, onMenuToggle }: TopbarProps) {
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const unread = notifications.filter((n) => !n.read).length

  const notifRef = useClickOutside(() => setNotifOpen(false))
  const profileRef = useClickOutside(() => setProfileOpen(false))

  function handleRefresh() {
    setSpinning(true)
    setToast(null)
    onRefresh()
    window.setTimeout(() => setSpinning(false), 700)
    window.setTimeout(() => setToast('Dashboard data refreshed'), 700)
    window.setTimeout(() => setToast(null), 3200)
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:gap-4 sm:px-6">
      <button
        onClick={onMenuToggle}
        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:bg-slate-50 lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="relative max-w-md flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            Clear
          </button>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={handleRefresh}
          className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50"
          title="Refresh data"
        >
          <RefreshCw className={`h-4 w-4 ${spinning ? 'animate-spin text-blue-600' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>

        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setNotifOpen((o) => !o)
              setProfileOpen(false)
            }}
            className="relative rounded-full border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:bg-slate-50"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {unread}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">Notifications</p>
                <button
                  onClick={() => setNotifOpen(false)}
                  className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                </button>
              </div>
              <ul className="max-h-80 overflow-y-auto scrollbar-thin divide-y divide-slate-100">
                {notifications.map((n) => (
                  <li key={n.id} className={`px-4 py-3 ${n.read ? 'opacity-60' : 'bg-blue-50/40'}`}>
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-slate-300' : 'bg-blue-600'}`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900">{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{n.body}</p>
                        <p className="mt-1 text-[11px] font-medium text-slate-400">{n.time}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setProfileOpen((o) => !o)
              setNotifOpen(false)
            }}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2 shadow-sm transition hover:bg-slate-50"
          >
            <Avatar name={user.name} color="blue" size="sm" photo={user.photo} />
            <span className="hidden text-sm font-semibold text-slate-800 sm:inline">{user.name.split(' ')[0]}</span>
            <ChevronDown className={`h-4 w-4 text-slate-400 transition ${profileOpen ? 'rotate-180' : ''}`} />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500">{user.role}</p>
              </div>
              <ul className="p-1.5">
                {[
                  { id: 'settings', label: 'Profile & preferences', icon: UserCircle2 },
                  { id: 'settings', label: 'Settings', icon: Settings },
                  { id: 'logout', label: 'Sign out', icon: LogOut },
                ].map((item) => (
                  <li key={item.label}>
                    <button
                      onClick={() => {
                        setProfileOpen(false)
                        if (item.id === 'logout') onLogout()
                        else onNavigate(item.id)
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition ${
                        item.id === 'logout'
                          ? 'font-medium text-rose-600 hover:bg-rose-50'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl">
          {toast}
        </div>
      )}
    </header>
  )
}
