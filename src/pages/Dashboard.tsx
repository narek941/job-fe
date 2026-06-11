import { Fragment, useEffect, useState } from 'react'
import { getHealth, getJobEvents, getJobs, getStats } from '../lib/api'
import type { FunnelStats, Job, JobEvent, JobStatus } from '../lib/api'

const STATUS_BADGE: Record<JobStatus, string> = {
  new: 'bg-neutral-100 text-neutral-600',
  scored: 'bg-neutral-100 text-neutral-600',
  notified: 'bg-blue-50 text-blue-700',
  applied: 'bg-amber-50 text-amber-700',
  replied: 'bg-sky-50 text-sky-700',
  skipped: 'bg-neutral-100 text-neutral-500',
  muted: 'bg-neutral-100 text-neutral-500',
  failed: 'bg-red-50 text-red-700',
  interview: 'bg-violet-50 text-violet-700',
  offer: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
}

const EVENT_LABELS: Record<string, string> = {
  applied: '📤 Applied',
  reply_received: '📬 Recruiter replied',
  interview: '🎤 Interview',
  offer: '🎉 Offer',
  rejected: '❌ Rejected',
  skipped: '⏭ Skipped',
  muted: '🔕 Muted',
}

function Timeline({ jobId }: { jobId: number }) {
  const [events, setEvents] = useState<JobEvent[] | null>(null)
  useEffect(() => {
    getJobEvents(jobId).then(setEvents).catch(() => setEvents([]))
  }, [jobId])

  if (events === null) return <p className="px-4 py-3 text-xs text-neutral-400">Loading timeline…</p>
  if (events.length === 0)
    return <p className="px-4 py-3 text-xs text-neutral-400">No activity yet — apply to start the timeline.</p>
  return (
    <ol className="space-y-1.5 px-4 py-3">
      {events.map((e) => {
        const summary = (e.payload?.summary as string) || ''
        const when = (e.payload?.interview_datetime as string) || ''
        return (
          <li key={e.id} className="flex items-baseline gap-3 text-xs">
            <span className="shrink-0 tabular-nums text-neutral-400">
              {new Date(e.created_at).toLocaleDateString()}
            </span>
            <span className="font-medium text-neutral-700">
              {EVENT_LABELS[e.event_type] ?? e.event_type}
              {e.payload?.auto === true && (
                <span className="ml-1.5 rounded bg-sky-50 px-1 py-0.5 text-[10px] text-sky-600">auto</span>
              )}
            </span>
            {when && <span className="text-neutral-500">📅 {when}</span>}
            {summary && <span className="truncate text-neutral-400">{summary}</span>}
          </li>
        )
      })}
    </ol>
  )
}

function pct(num: number, den: number): string {
  return den > 0 ? `${((num / den) * 100).toFixed(1)}%` : '—'
}

function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="glass rounded-xl p-5">
      <div className="text-sm text-neutral-500">{label}</div>
      <div className="mt-1 text-3xl font-bold tabular-nums text-neutral-900">{value}</div>
      {hint && <div className="mt-1 text-xs text-neutral-400">{hint}</div>}
    </div>
  )
}

export function Dashboard() {
  const [stats, setStats] = useState<FunnelStats | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [demo, setDemo] = useState(false)
  const [apiUp, setApiUp] = useState<boolean | null>(null)
  const [days, setDays] = useState(30)
  const [expanded, setExpanded] = useState<number | null>(null)

  useEffect(() => {
    getHealth().then(setApiUp)
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.all([getStats(days), getJobs()]).then(([s, j]) => {
      if (cancelled) return
      setStats(s.data)
      setJobs(j.data)
      setDemo(s.demo || j.demo)
    })
    return () => {
      cancelled = true
    }
  }, [days])

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-neutral-900">Your funnel</h1>
        <div className="flex items-center gap-3 text-sm">
          {apiUp !== null && (
            <span className={apiUp ? 'text-green-600' : 'text-red-600'}>
              ● API {apiUp ? 'online' : 'offline'}
            </span>
          )}
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="glass rounded-lg px-3 py-1.5 text-neutral-700"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </div>

      {demo && (
        <p className="mt-4 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-800">
          Showing demo data — sign in with Telegram (with the backend running) to
          see your real funnel.
        </p>
      )}

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard label="Jobs found" value={stats.found} />
          <StatCard label="Applications" value={stats.applied} />
          <StatCard
            label="Replies"
            value={stats.replies}
            hint={`${pct(stats.replies, stats.applied)} reply rate`}
          />
          <StatCard
            label="Interviews"
            value={stats.interviews}
            hint={`${pct(stats.interviews, stats.applied)} of applied`}
          />
          <StatCard
            label="Offers"
            value={stats.offers}
            hint={`${pct(stats.offers, stats.applied)} of applied`}
          />
          <StatCard label="Rejections" value={stats.rejections} />
        </div>
      )}

      <h2 className="font-display mt-12 text-xl font-bold text-neutral-900">Recent matches</h2>
      <div className="glass mt-4 overflow-x-auto rounded-xl">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-edge bg-sky-50/50 text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-medium">Job</th>
              <th className="px-4 py-3 font-medium">Location</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Fit</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <Fragment key={job.id}>
                <tr
                  onClick={() => setExpanded(expanded === job.id ? null : job.id)}
                  className="cursor-pointer border-b border-neutral-100 transition last:border-0 hover:bg-sky-50/40"
                  title="Click for timeline"
                >
                  <td className="px-4 py-3">
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="font-medium hover:underline"
                    >
                      {job.title}
                    </a>
                    <div className="text-neutral-500">{job.company ?? '—'}</div>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{job.location ?? '—'}</td>
                  <td className="px-4 py-3 text-neutral-600">{job.source.replace('_', '.')}</td>
                  <td className="px-4 py-3 tabular-nums">{job.score != null ? `${job.score}/10` : '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[job.status]}`}>
                      {job.status}
                    </span>
                  </td>
                </tr>
                {expanded === job.id && (
                  <tr className="border-b border-neutral-100 bg-neutral-50/60 last:border-0">
                    <td colSpan={5}>
                      <Timeline jobId={job.id} />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
