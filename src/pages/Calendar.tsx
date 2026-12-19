import { useEffect, useMemo, useState } from 'react'
import { createInterview, deleteInterview, getInterviews, getJobs, getMe, isDemo, patchMe } from '../lib/api'
import type { Interview, Job, UserProfile } from '../lib/api'

const DEVICE_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone

function dayKey(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function dayLabel(iso: string): string {
  const d = new Date(iso)
  const today = new Date()
  const tomorrow = new Date(Date.now() + 86400e3)
  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
  return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
}

function InterviewCard({ iv, onDelete }: { iv: Interview; onDelete: (id: number) => void }) {
  const [confirming, setConfirming] = useState(false)
  const title = iv.job_title ?? iv.title ?? 'Interview'
  return (
    <li className="glass flex items-start gap-4 rounded-xl p-4">
      <div className="w-20 shrink-0 text-center">
        <div className="text-lg font-bold tabular-nums text-neutral-900">
          {new Date(iv.scheduled_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-medium text-neutral-900">
          {iv.url ? (
            <a href={iv.url} target="_blank" rel="noreferrer" className="hover:underline">
              {title}
            </a>
          ) : (
            title
          )}
          {iv.source === 'auto' && (
            <span className="ml-2 rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-600">
              from email
            </span>
          )}
        </div>
        {iv.company && <div className="text-sm text-neutral-500">{iv.company}</div>}
        {iv.notes && <p className="mt-1 text-sm text-neutral-600">{iv.notes}</p>}
      </div>
      <button
        onClick={() => (confirming ? onDelete(iv.id) : setConfirming(true))}
        onBlur={() => setConfirming(false)}
        className="shrink-0 text-sm text-neutral-400 hover:text-red-600"
      >
        {confirming ? 'Remove?' : '✕'}
      </button>
    </li>
  )
}

function AddForm({ jobs, onAdded }: { jobs: Job[]; onAdded: (iv: Interview) => void }) {
  const [jobId, setJobId] = useState<string>('')
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('15:00')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Jobs you've applied to first; they are the ones that get interviews.
  const options = useMemo(() => {
    const rank = (j: Job) => (['interview', 'replied', 'applied'].includes(j.status) ? 0 : 1)
    return [...jobs].sort((a, b) => rank(a) - rank(b))
  }, [jobs])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!date || !time) return setError('Pick a date and time.')
    const when = new Date(`${date}T${time}`)
    if (Number.isNaN(when.getTime())) return setError('That date does not look right.')
    if (when.getTime() < Date.now()) return setError('That time is in the past.')
    if (!jobId && !title.trim()) return setError('Choose a job or type a title.')
    setSaving(true)
    try {
      const iv = await createInterview({
        scheduled_at: when.toISOString(),
        job_id: jobId ? Number(jobId) : null,
        title: title.trim() || null,
        notes: notes.trim() || null,
      })
      onAdded(iv)
      setJobId('')
      setTitle('')
      setNotes('')
      setDate('')
    } catch {
      setError("Couldn't save. Try again.")
    } finally {
      setSaving(false)
    }
  }

  const input = 'w-full rounded-lg border border-edge bg-white px-3 py-2 text-sm'
  return (
    <form onSubmit={submit} className="glass space-y-4 rounded-2xl p-6">
      <h2 className="font-display text-lg font-bold text-neutral-900">Add an interview</h2>
      <label className="block">
        <span className="text-sm font-medium text-neutral-700">Job</span>
        <select value={jobId} onChange={(e) => setJobId(e.target.value)} className={`${input} mt-1.5`}>
          <option value="">Not in my list (type a title below)</option>
          {options.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
              {j.company ? ` — ${j.company}` : ''}
            </option>
          ))}
        </select>
      </label>
      {!jobId && (
        <label className="block">
          <span className="text-sm font-medium text-neutral-700">Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Frontend interview at Acme"
            className={`${input} mt-1.5`}
            maxLength={200}
          />
        </label>
      )}
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm font-medium text-neutral-700">Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${input} mt-1.5`} />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-neutral-700">Time</span>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`${input} mt-1.5`} />
        </label>
      </div>
      <label className="block">
        <span className="text-sm font-medium text-neutral-700">Notes</span>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Zoom link, who you meet, what to prepare"
          className={`${input} mt-1.5`}
          maxLength={1000}
        />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-lg bg-gradient-to-r from-fox-accent to-fox px-4 py-2.5 text-sm font-medium text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
      >
        {saving ? 'Saving…' : 'Save'}
      </button>
    </form>
  )
}

export function Calendar() {
  const [interviews, setInterviews] = useState<Interview[] | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [me, setMe] = useState<UserProfile | null>(null)
  const [showPast, setShowPast] = useState(false)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    getJobs().then((r) => setJobs(r.data))
    getMe().then(setMe).catch(() => undefined)
  }, [])

  useEffect(() => {
    getInterviews(!showPast)
      .then((list) => {
        setInterviews(list)
        setLoadError(false)
      })
      .catch(() => {
        setInterviews([])
        setLoadError(true)
      })
  }, [showPast])

  const groups = useMemo(() => {
    const out: { key: string; label: string; items: Interview[] }[] = []
    for (const iv of interviews ?? []) {
      const key = dayKey(iv.scheduled_at)
      const last = out[out.length - 1]
      if (last && last.key === key) last.items.push(iv)
      else out.push({ key, label: dayLabel(iv.scheduled_at), items: [iv] })
    }
    return out
  }, [interviews])

  const remove = async (id: number) => {
    await deleteInterview(id)
    setInterviews((list) => (list ?? []).filter((i) => i.id !== id))
  }

  const added = (iv: Interview) =>
    setInterviews((list) => [...(list ?? []), iv].sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at)))

  const tz = me?.timezone
  const tzMismatch = tz && tz !== DEVICE_TZ && !isDemo()

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-neutral-900">Interviews</h1>
        <label className="flex items-center gap-2 text-sm text-neutral-600">
          <input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} />
          Show past
        </label>
      </div>
      <p className="mt-2 text-sm text-neutral-500">
        JobFox reminds you in Telegram the day before and an hour before each interview.
      </p>
      {tzMismatch && (
        <p className="mt-3 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-800">
          Telegram reminders use {tz}, this device is on {DEVICE_TZ}.{' '}
          <button
            className="font-medium underline"
            onClick={() => patchMe({ timezone: DEVICE_TZ }).then(setMe)}
          >
            Use {DEVICE_TZ}
          </button>
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <section>
          {interviews === null ? (
            <p className="text-sm text-neutral-400">Loading…</p>
          ) : loadError ? (
            <p className="text-sm text-red-600">Couldn't load interviews. Is the API online?</p>
          ) : groups.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center">
              <div className="text-4xl">📅</div>
              <p className="mt-3 font-medium text-neutral-800">No interviews yet</p>
              <p className="mt-1 text-sm text-neutral-500">
                Add one here, or in Telegram with <code>/when 42 24.12 15:00</code>. When a recruiter's
                email names a time, it lands here by itself.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {groups.map((g) => (
                <div key={g.key}>
                  <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-500">{g.label}</h2>
                  <ul className="space-y-2">
                    {g.items.map((iv) => (
                      <InterviewCard key={iv.id} iv={iv} onDelete={remove} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
        <aside>
          <AddForm jobs={jobs} onAdded={added} />
        </aside>
      </div>
    </main>
  )
}
