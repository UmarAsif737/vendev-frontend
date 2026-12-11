// Thin client for the shared Vendraw API. VenDev uses the same accounts,
// tokens and records as Vendraw: there is no separate VenDev backend.
const BASE = import.meta.env.VITE_API_BASE || '/api'
const KEY = 'vendev.session'

export interface SessionUser {
  first_name: string
  last_name: string
  email: string
  roles: string[]
  companyName: string
  subscriptionTier?: string
  isSubscriptionValid?: boolean
}
export interface Session {
  accessToken: string
  refreshToken: string
  user: SessionUser
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export function loadSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}
export function saveSession(s: Session | null) {
  if (s) localStorage.setItem(KEY, JSON.stringify(s))
  else localStorage.removeItem(KEY)
}

let onExpired: () => void = () => {}
export function setOnExpired(fn: () => void) {
  onExpired = fn
}

async function raw(path: string, init: RequestInit = {}, token?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${BASE}${path}`, { ...init, headers: { ...headers, ...(init.headers as any) } })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = Array.isArray(body.message) ? body.message.join(', ') : body.message
    throw new ApiError(msg || `Request failed (${res.status})`, res.status)
  }
  return body
}

async function refresh(s: Session): Promise<Session | null> {
  try {
    const body = await raw('/auth/refresh', {}, s.refreshToken)
    const t = body.data ?? body
    if (!t?.accessToken) return null
    const next = { ...s, accessToken: t.accessToken, refreshToken: t.refreshToken ?? s.refreshToken }
    saveSession(next)
    return next
  } catch {
    return null
  }
}

export async function api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const s = loadSession()
  try {
    return await raw(path, init, s?.accessToken)
  } catch (e) {
    if (e instanceof ApiError && e.status === 401 && s) {
      const next = await refresh(s)
      if (next) return raw(path, init, next.accessToken)
      saveSession(null)
      onExpired()
    }
    throw e
  }
}

export async function login(email: string, password: string): Promise<Session> {
  const body = await raw('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, rememberMe: true }) })
  const d = body.data
  if (!d?.accessToken) throw new ApiError(body.message || 'Please verify your email in Vendraw first.', 403)
  const s: Session = { accessToken: d.accessToken, refreshToken: d.refreshToken, user: d.user }
  saveSession(s)
  return s
}

export async function logout() {
  try {
    await api('/auth/logout')
  } finally {
    saveSession(null)
  }
}
