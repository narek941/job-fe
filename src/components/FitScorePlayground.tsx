import { useEffect, useState } from 'react'

type DemoJob = {
  id: string
  title: string
  company: string
  location: string
  source: string
  score: number
  reason: string
}

const DEMO_JOBS: DemoJob[] = [
  {
    id: '1',
    title: 'Senior Frontend Engineer',
    company: 'Picsart',
    location: 'Yerevan',
    source: 'staff.am',
    score: 9,
    reason: 'React, TypeScript, and 4 years of product work match your CV closely.',
  },
  {
    id: '2',
    title: 'Full-Stack Developer',
    company: 'SoftConstruct',
    location: 'Yerevan',
    source: 'job.am',
    score: 8,
    reason: 'Node + React stack aligns; posting lightly underplays your leadership.',
  },
  {
    id: '3',
    title: 'Python Backend Lead',
    company: 'ServiceTitan',
    location: 'Remote',
    source: 'LinkedIn',
    score: 5,
    reason: 'Python overlap, but the role wants 8+ years of JVM architecture.',
  },
  {
    id: '4',
    title: 'Junior QA Engineer',
    company: 'Yerevan startup',
    location: 'Yerevan',
    source: 'Telegram',
    score: 3,
    reason: 'Senior profile vs junior posting — likely a step down.',
  },
]

const RING_R = 54
const RING_C = 2 * Math.PI * RING_R

function scoreColor(score: number): string {
  if (score >= 8) return '#0ea5e9'
  if (score >= 6) return '#f97316'
  return '#94a3b8'
}

function ScoreRing({ score, animateKey }: { score: number; animateKey: number }) {
  const [offset, setOffset] = useState(RING_C)

  useEffect(() => {
    setOffset(RING_C)
    const id = window.requestAnimationFrame(() => {
      setOffset(RING_C - (score / 10) * RING_C)
    })
    return () => window.cancelAnimationFrame(id)
  }, [score, animateKey])

  return (
    <div className="fit-score-ring">
      <svg viewBox="0 0 120 120" className="h-36 w-36" aria-hidden>
        <defs>
          <linearGradient id="fit-score-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={RING_R} fill="none" stroke="#e2e8f0" strokeWidth="8" />
        <circle
          cx="60"
          cy="60"
          r={RING_R}
          fill="none"
          stroke="url(#fit-score-gradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={RING_C}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
          className="fit-score-ring__arc"
        />
      </svg>
      <div className="fit-score-ring__value" style={{ color: scoreColor(score) }}>
        <span className="fit-score-ring__number">{score}</span>
        <span className="fit-score-ring__of">/10</span>
      </div>
    </div>
  )
}

export function FitScorePlayground() {
  const [selectedId, setSelectedId] = useState(DEMO_JOBS[0].id)
  const [threshold, setThreshold] = useState(7)
  const [displayScore, setDisplayScore] = useState(DEMO_JOBS[0].score)
  const [animateKey, setAnimateKey] = useState(0)
  const [applied, setApplied] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const selected = DEMO_JOBS.find((j) => j.id === selectedId) ?? DEMO_JOBS[0]
  const passes = selected.score >= threshold
  const visibleCount = DEMO_JOBS.filter((j) => j.score >= threshold).length

  useEffect(() => {
    setDisplayScore(0)
    const start = performance.now()
    const target = selected.score
    let frame: number

    const tick = (now: number) => {
      const t = Math.min((now - start) / 600, 1)
      const eased = 1 - (1 - t) ** 3
      setDisplayScore(Math.round(target * eased))
      if (t < 1) frame = window.requestAnimationFrame(tick)
    }

    frame = window.requestAnimationFrame(tick)
    setAnimateKey((k) => k + 1)
    setApplied(false)

    return () => window.cancelAnimationFrame(frame)
  }, [selectedId, selected.score])

  const selectJob = (id: string) => {
    setSelectedId(id)
    setToast(null)
  }

  const simulateApply = () => {
    if (!passes) return
    setApplied(true)
    setToast('Gmail draft created — CV attached, ready to review.')
    window.setTimeout(() => setToast(null), 3200)
  }

  return (
    <div className="fit-playground glass-strong rounded-3xl p-6 sm:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-neutral-900">Try the fit scorer</h3>
          <p className="mt-1 text-sm text-neutral-600">
            Click a job, drag the threshold — see what JobFox would send you.
          </p>
        </div>
        <div className="text-sm font-medium text-sky-700">
          {visibleCount} of {DEMO_JOBS.length} jobs pass
        </div>
      </div>

      <label className="mt-6 block">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-neutral-700">Notify when score ≥</span>
          <span className="font-display text-lg font-bold text-fox-accent">{threshold}</span>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="mt-2 w-full accent-fox-accent"
          aria-label="Minimum fit score threshold"
        />
      </label>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto]">
        <ul className="space-y-2" role="listbox" aria-label="Sample job listings">
          {DEMO_JOBS.map((job) => {
            const active = job.id === selectedId
            const passesJob = job.score >= threshold
            return (
              <li key={job.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => selectJob(job.id)}
                  className={[
                    'fit-playground__job w-full rounded-xl border px-4 py-3 text-left transition',
                    active
                      ? 'border-fox-accent/50 bg-sky-50/80 shadow-sm shadow-sky-100/60'
                      : 'border-edge bg-white/60 hover:border-fox-accent/30 hover:bg-white/90',
                    !passesJob && !active && 'opacity-45',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-neutral-900">{job.title}</div>
                      <div className="text-sm text-neutral-500">
                        {job.company} · {job.location}
                      </div>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums"
                      style={{
                        backgroundColor: `${scoreColor(job.score)}18`,
                        color: scoreColor(job.score),
                      }}
                    >
                      {job.score}/10
                    </span>
                  </div>
                  {!passesJob && (
                    <span className="mt-1.5 block text-xs text-neutral-400">Below your threshold</span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="fit-playground__panel flex flex-col items-center rounded-2xl border border-edge bg-white/50 p-6 lg:min-w-[240px]">
          <ScoreRing score={displayScore} animateKey={animateKey} />
          <p className="mt-4 text-center text-sm leading-relaxed text-neutral-600">{selected.reason}</p>
          <div className="mt-2 text-xs text-neutral-400">
            {selected.source} · demo data
          </div>
          <button
            type="button"
            onClick={simulateApply}
            disabled={!passes || applied}
            className={[
              'mt-5 w-full rounded-xl py-2.5 text-sm font-semibold transition',
              passes && !applied
                ? 'bg-gradient-to-r from-fox-accent to-fox text-white shadow-md shadow-sky-200/50 hover:brightness-110'
                : 'cursor-not-allowed border border-edge bg-neutral-100 text-neutral-400',
            ].join(' ')}
          >
            {applied ? 'Draft ready ✓' : passes ? 'Simulate apply' : 'Below threshold'}
          </button>
        </div>
      </div>

      {toast && (
        <div className="fit-playground__toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}
