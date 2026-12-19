// Thin typed client for the job-be (JobFox) API.
//
// Auth: a bearer token from POST /api/auth/telegram, kept in localStorage.
// The special token "demo" switches every call to local demo data so the
// whole UI can be explored without a backend or a Telegram account.

export type FunnelStats = {
  found: number
  applied: number
  replies: number
  interviews: number
  offers: number
  rejections: number
}

export type JobEvent = {
  id: number
  event_type: string
  payload: Record<string, unknown> | null
  created_at: string
}

export type JobStatus =
  | 'new'
  | 'scored'
  | 'notified'
  | 'applied'
  | 'replied'
  | 'skipped'
  | 'muted'
  | 'failed'
  | 'interview'
  | 'offer'
  | 'rejected'

export type Job = {
  id: number
  title: string
  company: string | null
  location: string | null
  source: string
  score: number | null
  reason?: string | null
  status: JobStatus
  url: string
  discovered_at: string
}

export type EmploymentType = 'any' | 'full_time' | 'part_time' | 'contract'

export type UserProfile = {
  id: number
  name: string | null
  email: string | null
  queries: string[]
  locations: string[]
  telegram_channels: string[]
  default_channels: string[]
  muted_companies: string[]
  auto_apply: boolean
  min_score_notify: number
  min_score_auto_apply: number
  worldwide_ratio: number
  paused: boolean
  desired_role: string | null
  salary_min: number | null
  salary_currency: string
  employment_type: EmploymentType
  portfolio_links: string[]
  tier: 'free' | 'pro' | 'power'
  applies_this_week: number
  apply_quota: number
  cv_uploaded: boolean
  cv_filename: string | null
  gmail_connected: boolean
  gmail_address: string | null
  timezone?: string
  email_digest?: boolean
}

export type Interview = {
  id: number
  job_id: number | null
  scheduled_at: string
  title: string | null
  notes: string | null
  source: 'manual' | 'auto' | string
  created_at: string
  job_title: string | null
  company: string | null
  url: string | null
}

export type NewInterview = {
  scheduled_at: string
  job_id?: number | null
  title?: string | null
  notes?: string | null
}

export type TelegramAuthPayload = {
  id: number
  first_name?: string
  last_name?: string
  username?: string
  photo_url?: string
  auth_date: number
  hash: string
}

// ---------------------------------------------------------------------------
// Token storage
// ---------------------------------------------------------------------------

const TOKEN_KEY = 'jobfox_token'
const DEMO_USER_KEY = 'jobfox_demo_user'

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY)
export const setToken = (t: string): void => localStorage.setItem(TOKEN_KEY, t)
export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(DEMO_USER_KEY)
}
export const isDemo = (): boolean => getToken() === 'demo'

class UnauthorizedError extends Error {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken()
  const res = await fetch(path, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token && token !== 'demo' ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  })
  if (res.status === 401) throw new UnauthorizedError()
  if (!res.ok) throw new Error(`${path} → HTTP ${res.status}`)
  return res.json() as Promise<T>
}

// ---------------------------------------------------------------------------
// Demo data
// ---------------------------------------------------------------------------

const DEMO_STATS: FunnelStats = { found: 124, applied: 31, replies: 7, interviews: 2, offers: 1, rejections: 7 }

const DEMO_EVENTS: Record<number, JobEvent[]> = {
  1: [
    { id: 1, event_type: 'applied', payload: { outcome: 'gmail_draft' }, created_at: new Date(Date.now() - 86400e3 * 2).toISOString() },
    { id: 2, event_type: 'reply_received', payload: { from: 'hr@acme.com' }, created_at: new Date(Date.now() - 86400e3).toISOString() },
    { id: 3, event_type: 'interview', payload: { auto: true, summary: 'Technical interview proposed for Friday.' }, created_at: new Date(Date.now() - 86400e3).toISOString() },
  ],
  3: [
    { id: 4, event_type: 'applied', payload: { outcome: 'sent' }, created_at: new Date(Date.now() - 86400e3 * 5).toISOString() },
    { id: 5, event_type: 'offer', payload: null, created_at: new Date(Date.now() - 86400e3 * 2).toISOString() },
  ],
}

const DEMO_JOBS: Job[] = [
  { id: 1, title: 'Senior React Developer', company: 'Acme Inc', location: 'Yerevan', source: 'staff_am', score: 9, reason: 'Strong React + TS overlap', status: 'interview', url: 'https://staff.am', discovered_at: new Date(Date.now() - 86400e3 * 2).toISOString() },
  { id: 2, title: 'Backend Engineer (Python)', company: 'Globex', location: 'Remote', source: 'linkedin', score: 8, reason: 'FastAPI experience matches', status: 'applied', url: 'https://linkedin.com', discovered_at: new Date(Date.now() - 86400e3 * 3).toISOString() },
  { id: 3, title: 'Full-Stack Developer', company: 'Initech', location: 'Yerevan', source: 'job_am', score: 7, reason: 'Node + React fit', status: 'offer', url: 'https://job.am', discovered_at: new Date(Date.now() - 86400e3 * 5).toISOString() },
  { id: 4, title: 'DevOps Engineer', company: 'Umbrella', location: 'Gyumri', source: 'myjob_am', score: 7, reason: 'CI/CD overlap, weaker on k8s', status: 'rejected', url: 'https://myjob.am', discovered_at: new Date(Date.now() - 86400e3 * 6).toISOString() },
  { id: 5, title: 'Frontend Developer', company: 'Hooli', location: 'Remote', source: 'telegram', score: 6, reason: 'Decent fit, junior-leaning', status: 'notified', url: 'https://t.me/staffam', discovered_at: new Date(Date.now() - 86400e3 * 7).toISOString() },
]

const DEMO_USER: UserProfile = {
  id: 0,
  name: 'Demo User',
  email: 'demo@example.com',
  queries: ['react', 'frontend', 'typescript'],
  locations: ['Yerevan', 'Remote'],
  telegram_channels: ['senior_frontender'],
  default_channels: ['staffam', 'Gortsiam', 'bestjobinarmenia', 'vgrecruitingit', 'djinni_jobs_bot'],
  muted_companies: ['Pied Piper'],
  auto_apply: false,
  min_score_notify: 6,
  min_score_auto_apply: 8,
  worldwide_ratio: 0.1,
  paused: false,
  desired_role: 'Senior Frontend Engineer',
  salary_min: 3000,
  salary_currency: 'USD',
  employment_type: 'any',
  portfolio_links: ['https://github.com/demo'],
  tier: 'free',
  applies_this_week: 3,
  apply_quota: 5,
  cv_uploaded: true,
  cv_filename: 'demo_cv.pdf',
  gmail_connected: false,
  gmail_address: null,
  email_digest: false,
}

function demoUser(): UserProfile {
  const stored = localStorage.getItem(DEMO_USER_KEY)
  return stored ? { ...DEMO_USER, ...JSON.parse(stored) } : DEMO_USER
}

// ---------------------------------------------------------------------------
// Calls
// ---------------------------------------------------------------------------

export async function getHealth(): Promise<boolean> {
  try {
    const r = await request<{ status: string }>('/health')
    return r.status === 'ok'
  } catch {
    return false
  }
}

export async function telegramLogin(
  payload: TelegramAuthPayload,
): Promise<{ token: string; user: UserProfile }> {
  return request('/api/auth/telegram', { method: 'POST', body: JSON.stringify(payload) })
}

export async function getMe(): Promise<UserProfile> {
  if (isDemo()) return demoUser()
  return request<UserProfile>('/api/me')
}

export async function patchMe(changes: Partial<UserProfile>): Promise<UserProfile> {
  if (isDemo()) {
    const next = { ...demoUser(), ...changes }
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(next))
    return next
  }
  return request<UserProfile>('/api/me', { method: 'PATCH', body: JSON.stringify(changes) })
}

export async function uploadCv(file: File): Promise<{ profile_parsed: boolean }> {
  if (isDemo()) {
    const next = { ...demoUser(), cv_uploaded: true, cv_filename: file.name }
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(next))
    return { profile_parsed: true }
  }
  const token = getToken()
  const form = new FormData()
  form.append('file', file)
  const res = await fetch('/api/me/cv', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  })
  if (!res.ok) {
    const detail = await res.json().then((j) => j.detail).catch(() => null)
    throw new Error(detail || `upload → HTTP ${res.status}`)
  }
  return res.json()
}

export async function startCheckout(plan: 'pro' | 'power'): Promise<string> {
  if (isDemo()) throw new Error('Billing is unavailable in demo mode.')
  const r = await request<{ url: string }>('/api/billing/checkout', {
    method: 'POST',
    body: JSON.stringify({ plan }),
  })
  return r.url
}

export async function openBillingPortal(): Promise<string> {
  const r = await request<{ url: string }>('/api/billing/portal', { method: 'POST' })
  return r.url
}

export async function exportMyData(): Promise<Blob> {
  if (isDemo()) {
    return new Blob([JSON.stringify({ demo: true, user: demoUser() }, null, 2)], {
      type: 'application/json',
    })
  }
  const token = getToken()
  const res = await fetch('/api/me/export', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) throw new Error(`export → HTTP ${res.status}`)
  return res.blob()
}

export async function deleteMyAccount(): Promise<void> {
  if (isDemo()) {
    clearToken()
    return
  }
  await request('/api/me', { method: 'DELETE' })
  clearToken()
}

export async function getStats(days = 30): Promise<{ data: FunnelStats; demo: boolean }> {
  if (isDemo()) return { data: DEMO_STATS, demo: true }
  try {
    return { data: await request<FunnelStats>(`/api/stats?days=${days}`), demo: false }
  } catch (e) {
    if (e instanceof UnauthorizedError) throw e
    return { data: DEMO_STATS, demo: true }
  }
}

export async function getJobs(): Promise<{ data: Job[]; demo: boolean }> {
  if (isDemo()) return { data: DEMO_JOBS, demo: true }
  try {
    return { data: await request<Job[]>('/api/jobs'), demo: false }
  } catch (e) {
    if (e instanceof UnauthorizedError) throw e
    return { data: DEMO_JOBS, demo: true }
  }
}

export async function getJobEvents(jobId: number): Promise<JobEvent[]> {
  if (isDemo()) return DEMO_EVENTS[jobId] ?? []
  return request<JobEvent[]>(`/api/jobs/${jobId}/events`)
}

// ---------------------------------------------------------------------------
// Interview calendar
// ---------------------------------------------------------------------------

const DEMO_INTERVIEWS_KEY = 'jobfox_demo_interviews'

function demoInterviews(): Interview[] {
  const stored = localStorage.getItem(DEMO_INTERVIEWS_KEY)
  if (stored) return JSON.parse(stored)
  const at = new Date(Date.now() + 86400e3 * 2)
  at.setHours(15, 0, 0, 0)
  return [
    {
      id: 1, job_id: 1, scheduled_at: at.toISOString(), title: null,
      notes: 'Technical interview with the frontend lead (Zoom).', source: 'auto',
      created_at: new Date().toISOString(), job_title: 'Senior React Developer',
      company: 'Acme Inc', url: 'https://staff.am',
    },
  ]
}

function saveDemoInterviews(list: Interview[]): void {
  localStorage.setItem(DEMO_INTERVIEWS_KEY, JSON.stringify(list))
}

export async function getInterviews(upcoming = true): Promise<Interview[]> {
  if (isDemo()) {
    const cutoff = Date.now() - 2 * 3600e3
    return demoInterviews()
      .filter((i) => !upcoming || new Date(i.scheduled_at).getTime() >= cutoff)
      .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at))
  }
  return request<Interview[]>(`/api/interviews?upcoming=${upcoming}`)
}

export async function createInterview(input: NewInterview): Promise<Interview> {
  if (isDemo()) {
    const list = demoInterviews()
    const job = DEMO_JOBS.find((j) => j.id === input.job_id)
    const iv: Interview = {
      id: Math.max(0, ...list.map((i) => i.id)) + 1,
      job_id: job?.id ?? null,
      scheduled_at: input.scheduled_at,
      title: input.title ?? null,
      notes: input.notes ?? null,
      source: 'manual',
      created_at: new Date().toISOString(),
      job_title: job?.title ?? null,
      company: job?.company ?? null,
      url: job?.url ?? null,
    }
    saveDemoInterviews([...list, iv])
    return iv
  }
  return request<Interview>('/api/interviews', { method: 'POST', body: JSON.stringify(input) })
}

export async function deleteInterview(id: number): Promise<void> {
  if (isDemo()) {
    saveDemoInterviews(demoInterviews().filter((i) => i.id !== id))
    return
  }
  await request(`/api/interviews/${id}`, { method: 'DELETE' })
}

export { UnauthorizedError }
