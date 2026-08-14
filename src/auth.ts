import { loginUser } from './services/api'

const STORAGE_KEY = 'llss.auth.user'
const REMEMBER_KEY = 'llss.auth.remember'

export interface AuthUser {
  email: string
  name: string
  role: string
  photo?: string
}

interface RememberedCredentials {
  email: string
  password: string
}

export function getRememberedCredentials(): RememberedCredentials | null {
  try {
    const raw = localStorage.getItem(REMEMBER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as RememberedCredentials
    return parsed && typeof parsed.email === 'string' && typeof parsed.password === 'string'
      ? parsed
      : null
  } catch {
    return null
  }
}

export function storeRememberedCredentials(email: string, password: string) {
  localStorage.setItem(REMEMBER_KEY, JSON.stringify({ email, password }))
}

export function clearRememberedCredentials() {
  localStorage.removeItem(REMEMBER_KEY)
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthUser
    return parsed && typeof parsed.email === 'string' ? parsed : null
  } catch {
    return null
  }
}

export function storeUser(user: AuthUser) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export function clearUser() {
  localStorage.removeItem(STORAGE_KEY)
}

export async function login(email: string, password: string): Promise<AuthUser> {
  return loginUser(email, password)
}
