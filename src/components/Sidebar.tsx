import { useEffect, useState } from 'react'
import { ChevronDown, LogOut } from 'lucide-react'
import { navItems, type NavChild, type NavItem } from '../navigation'
import { Avatar } from './ui'
import type { AuthUser } from '../auth'

interface SidebarProps {
  activeId: string
  user: AuthUser
  onNavigate: (id: string) => void
  onLogout: () => void
  mobile?: boolean
}

function childContainsActive(child: NavChild, activeId: string): boolean {
  if (child.id === activeId) return true
  return !!child.children?.some((c) => childContainsActive(c, activeId))
}

function groupContainsActive(item: NavItem, activeId: string): boolean {
  return !!item.children?.some((child) => childContainsActive(child, activeId))
}

export default function Sidebar({ activeId, user, onNavigate, onLogout, mobile = false }: SidebarProps) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    navItems.forEach((item) => {
      if (groupContainsActive(item, activeId)) initial[item.id] = true
    })
    return initial
  })

  useEffect(() => {
    setOpenGroups((prev) => {
      let changed = false
      const next = { ...prev }
      navItems.forEach((item) => {
        if (groupContainsActive(item, activeId) && !next[item.id]) {
          next[item.id] = true
          changed = true
        }
      })
      return changed ? next : prev
    })
  }, [activeId])

  function toggleGroup(id: string) {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  function renderChildren(children: NavChild[]) {
    return (
      <ul className="ml-4 space-y-0.5 border-l border-slate-200 pl-3">
        {children.map((child) => {
          if (child.children && child.children.length > 0) {
            const childOpen = !!openGroups[child.id]
            return (
              <li key={child.id}>
                <button
                  onClick={() => toggleGroup(child.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                    childOpen
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {child.label}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${childOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-200 ${
                    childOpen ? 'mt-1 max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  {renderChildren(child.children)}
                </div>
              </li>
            )
          }

          if (child.href) {
            return (
              <li key={child.id}>
                <a
                  href={child.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  {child.label}
                </a>
              </li>
            )
          }

          const childActive = activeId === child.id
          return (
            <li key={child.id}>
              <button
                onClick={() => onNavigate(child.id)}
                className={`relative w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                  childActive
                    ? 'bg-blue-50 pl-4 font-semibold text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {childActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-blue-600" />
                )}
                {child.label}
              </button>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <aside
      className={`${
        mobile ? 'flex w-64' : 'hidden w-64 md:flex'
      } h-full shrink-0 flex-col border-r border-slate-200 bg-white`}
    >
      <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
        <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-slate-200">
          <img src="/logo.png" alt="Langthel Lower Secondary School logo" className="h-9 w-9 rounded-lg object-contain" />
        </span>
        <div>
          <p className="text-sm font-bold leading-tight text-slate-900">Langthel Lower Secondary School</p>
          <p className="text-xs font-medium text-slate-400">Admin Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Menu</p>
        <ul className="space-y-1">
          {navItems.map((item) => {
            if (item.children && item.children.length > 0) {
              const isGroupActive = groupContainsActive(item, activeId)
              const groupOpen = !!openGroups[item.id]

              return (
                <li key={item.id}>
                  <div>
                    <button
                      onClick={() => toggleGroup(item.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        isGroupActive || groupOpen
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <item.icon className="h-[18px] w-[18px]" />
                        {item.label}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${groupOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    <div
                      className={`overflow-hidden transition-all duration-200 ${
                        groupOpen ? 'mt-1 max-h-96 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      {renderChildren(item.children)}
                    </div>
                  </div>
                </li>
              )
            }

            const isActive = activeId === item.id

            if (item.href) {
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                  >
                    <item.icon className="h-[18px] w-[18px]" />
                    {item.label}
                  </a>
                </li>
              )
            }

            return (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id)}
                  className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                    isActive
                      ? 'bg-blue-50 font-semibold text-blue-700'
                      : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-blue-600" />
                  )}
                  <item.icon className="h-[18px] w-[18px]" />
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-slate-100 p-3">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <Avatar name={user.name} color="blue" photo={user.photo} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.role}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Sign out
        </button>
      </div>
    </aside>
  )
}