import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Eye, EyeOff, Loader2, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react'
import {
  login,
  getRememberedCredentials,
  storeRememberedCredentials,
  clearRememberedCredentials,
  type AuthUser,
} from '../auth'

interface LoginViewProps {
  onLogin: (user: AuthUser) => void
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const saved = getRememberedCredentials()
    if (saved) {
      setEmail(saved.email)
      setPassword(saved.password)
      setRememberMe(true)
    }
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter both email and password.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const user = await login(email, password)
      if (rememberMe) {
        storeRememberedCredentials(email.trim(), password)
      } else {
        clearRememberedCredentials()
      }
      onLogin(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center bg-cover bg-center px-4 py-10"
      style={{ backgroundImage: "url('/login.png')" }}
    >
      <div className="absolute inset-0 bg-black/15" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-white/90 shadow-lg shadow-black/20 ring-1 ring-white/40">
            <img src="/logo.png" alt="Langthel Lower Secondary School logo" className="h-14 w-14 rounded-full object-contain" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-white drop-shadow-lg">Langthel Lower Secondary School</h1>
          <p className="mt-1 text-sm font-medium text-gray-200 drop-shadow">Staff Dashboard · Sign in to continue</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/20 bg-white/20 p-8 shadow-2xl backdrop-blur-md"
        >
          <div className="mb-5 flex items-center gap-2 text-white">
            <ShieldCheck className="h-5 w-5 text-blue-300" />
            <h2 className="text-base font-semibold">Account login</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-white">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/80" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. name@education.gov.bt"
                  autoComplete="username"
                  autoFocus
                  className="w-full rounded-lg border border-white/40 bg-black/20 py-2 pl-9 pr-3 text-sm text-white placeholder:text-gray-100 backdrop-blur-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-white">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/80" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-white/40 bg-black/20 py-2 pl-9 pr-10 text-sm text-white placeholder:text-gray-100 backdrop-blur-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 transition hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <label htmlFor="rememberMe" className="flex cursor-pointer items-center gap-2 select-none">
              <input
                id="rememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-white/40 bg-black/20 accent-blue-600 focus:ring-blue-400"
              />
              <span className="text-sm text-white">Remember me</span>
            </label>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-300/40 bg-rose-500/20 px-3 py-2.5 text-sm font-medium text-rose-100 backdrop-blur-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/40 transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400/60 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-200">
          Credentials are validated against the school's shared Google Sheet.
        </p>
      </div>
    </div>
  )
}
