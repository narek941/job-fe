import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FoxMark } from '../components/FoxMark'
import { FitScorePlayground } from '../components/FitScorePlayground'
import { FoxRobotShowcase } from '../components/FoxRobotShowcase'
import { getStats } from '../lib/api'
import type { FunnelStats } from '../lib/api'

const TELEGRAM_BOT_URL = import.meta.env.VITE_TELEGRAM_BOT_URL ?? 'https://t.me/'

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

const STEPS = [
  {
    n: '01',
    title: 'Send your CV',
    body: 'Drop a PDF in the Telegram chat. JobFox parses your skills, experience and projects into a profile — once.',
  },
  {
    n: '02',
    title: 'Jobs come to you',
    body: 'Every day JobFox scans staff.am, job.am, myjob.am, top Telegram channels and LinkedIn, deduplicates and filters the noise.',
  },
  {
    n: '03',
    title: 'AI scores every match',
    body: 'Each listing is scored 1–10 against your actual CV with a one-line reason. Only matches above your threshold reach you.',
  },
  {
    n: '04',
    title: 'Apply in one tap',
    body: 'A grounded cover letter is written and sent from your own Gmail with your CV attached, or prepared as a two-tap Telegram message when the recruiter asks for one.',
  },
]

// Tiers mirror PRODUCT.md → Monetization. Keep in sync.
const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    popular: false,
    cta: 'Start free',
    features: [
      '5 applies per week',
      '3 saved search queries',
      'Daily Armenia-first discovery',
      'AI fit scoring',
      'Manual outcome tracking',
    ],
  },
  {
    name: 'Pro',
    price: '$19',
    period: 'per month',
    popular: true,
    cta: 'Go Pro',
    features: [
      '50 applies per week',
      'Unlimited search queries',
      'All sources incl. LinkedIn',
      'Send from your Gmail, CV attached',
      'Interview prep per match',
      'Salary insights',
    ],
  },
  {
    name: 'Power',
    price: '$49',
    period: 'per month',
    popular: false,
    cta: 'Go Power',
    features: [
      '200 applies per week',
      'Everything in Pro',
      'Multiple CV variants',
      'ATS keyword optimizer',
      'Priority support',
    ],
  },
]

const FAQS = [
  {
    q: 'Does JobFox send emails without my approval?',
    a: 'Only when you tap Apply on a job, or if you turn on auto-apply for your best matches. Auto-apply tells you about every application it sends and is capped per day.',
  },
  {
    q: 'Will employers see that I used automation?',
    a: 'Applications come from your personal Gmail address with a cover letter grounded in your real CV — exactly as if you wrote and sent it yourself.',
  },
  {
    q: 'Which job sources are covered?',
    a: 'staff.am, iJob.am, job.am, myjob.am, curated Telegram job channels (@staffam, @iJobAm, @bestjobinarmenia and more) and LinkedIn for worldwide roles. Every profession, not just tech.',
  },
  {
    q: 'Is my Gmail account safe?',
    a: 'JobFox asks Google only for permission to send email (gmail.send). It cannot read, search or delete your mail, and you can revoke access at any time.',
  },
  {
    q: 'Does it apply to jobs indiscriminately?',
    a: 'No. Every listing is scored against your CV and only matches above your threshold are shown. You approve each application with a tap.',
  },
  {
    q: 'How do I track results?',
    a: 'Mark interviews, offers and rejections right in the chat. /stats shows your funnel — applications, interview rate, offer rate — over any period.',
  },
]

// ---------------------------------------------------------------------------
// Small pieces
// ---------------------------------------------------------------------------

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0 fill-fox-accent">
      <path d="M7.6 13.2 4.4 10l-1.4 1.4 4.6 4.6 9.4-9.4L15.6 5z" />
    </svg>
  )
}

function Metric({ value, label }: { value: number; label: string }) {
  return (
    <div className="text-center">
      <div className="font-display text-4xl font-bold tabular-nums">{value}</div>
      <div className="mt-1 text-sm text-neutral-500">{label}</div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function Landing() {
  const [stats, setStats] = useState<FunnelStats | null>(null)
  useEffect(() => {
    getStats(30).then((s) => setStats(s.data))
  }, [])

  return (
    <main className="overflow-hidden">
      {/* Hero */}
      <section className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-br from-sky-200/60 via-cyan-100/40 to-orange-100/30 opacity-90 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 pt-16 pb-16 lg:grid-cols-2 lg:gap-12">
          <div className="text-center lg:text-left">
            <span className="inline-block rounded-full border border-fox-accent/30 bg-sky-50 px-4 py-1 text-sm font-medium text-sky-700">
              In Telegram · On the web · Mobile soon
            </span>
            <h1 className="font-display mt-6 max-w-2xl text-5xl font-bold leading-tight tracking-tight text-neutral-900 sm:text-6xl">
              We'll fill your calendar with{' '}
              <span className="bg-gradient-to-r from-fox-accent to-fox bg-clip-text text-transparent">
                interviews
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-neutral-600">
              Send your CV once. JobFox finds the jobs, scores the fit, writes the
              cover letter, and sends it from your Gmail when you tap Apply — every day.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
              <a
                href={TELEGRAM_BOT_URL}
                className="rounded-xl bg-gradient-to-r from-fox-accent to-fox px-7 py-3.5 font-semibold text-white shadow-lg shadow-sky-200/70 transition hover:brightness-110"
              >
                Try free in Telegram
              </a>
              <a
                href="#pricing"
                className="glass rounded-xl px-7 py-3.5 font-semibold text-neutral-700 transition hover:border-fox-accent/40 hover:text-fox-accent"
              >
                See pricing
              </a>
            </div>
          </div>
          <FoxRobotShowcase className="lg:max-w-none" />
        </div>
      </section>

      {/* Hi, I'm JobFox */}
      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="glass-strong flex flex-col items-center gap-6 rounded-3xl p-10 sm:flex-row sm:gap-10">
          <FoxRobotShowcase className="max-w-[200px] shrink-0 sm:max-w-[220px]" cycle={false} />
          <div>
            <h2 className="font-display text-2xl font-bold text-neutral-900">Hi, I'm JobFox 🦊</h2>
            <p className="mt-3 leading-relaxed text-neutral-600">
              I live in your Telegram and on the web — soon in your pocket too.
              While you sleep I read every new vacancy in
              Armenia and beyond, compare it with your CV, and write applications
              that sound like you — because they're grounded in your real
              experience. You stay in control: nothing is sent without your tap.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="font-display text-center text-3xl font-bold text-neutral-900">How it works</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {STEPS.map((s) => (
            <div
              key={s.n}
              className="glass group rounded-2xl p-7 transition hover:border-fox-accent/30 hover:shadow-md hover:shadow-sky-100/50"
            >
              <div className="font-display text-sm font-bold text-fox-accent">{s.n}</div>
              <h3 className="mt-2 text-lg font-semibold text-neutral-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive fit scorer */}
      <section className="mx-auto max-w-5xl px-6 py-8">
        <FitScorePlayground />
      </section>

      {/* Metrics */}
      {stats && (
        <section className="relative py-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-full max-w-3xl rounded-full bg-gradient-to-r from-sky-100 via-cyan-50 to-orange-50 opacity-70 blur-3xl"
          />
          <div className="glass-strong relative mx-auto max-w-4xl rounded-3xl px-6 py-12">
            <h2 className="font-display text-center text-3xl font-bold text-neutral-900">Last 30 days on JobFox</h2>
            <div className="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-4">
              <Metric value={stats.found} label="jobs discovered" />
              <Metric value={stats.applied} label="applications" />
              <Metric value={stats.interviews} label="interviews" />
              <Metric value={stats.offers} label="offers" />
            </div>
          </div>
        </section>
      )}

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-5xl scroll-mt-20 px-6 py-16">
        <h2 className="font-display text-center text-3xl font-bold text-neutral-900">Pricing</h2>
        <p className="mt-3 text-center text-neutral-600">
          Start free, upgrade when the interviews start coming.
        </p>
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-3">
          {PLANS.map((p) => (
            <div
              key={p.name}
              className={
                p.popular
                  ? 'glass-strong relative rounded-3xl border-2 border-fox-accent/40 p-8'
                  : 'glass rounded-3xl p-8'
              }
            >
              {p.popular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-fox-accent to-fox px-4 py-1 text-xs font-semibold text-white shadow-md shadow-sky-200/50">
                  Most popular
                </span>
              )}
              <h3 className="font-display text-lg font-bold text-neutral-900">{p.name}</h3>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold">{p.price}</span>
                <span className="text-sm text-neutral-500">{p.period}</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <CheckIcon />
                    <span className="text-neutral-700">{f}</span>
                  </li>
                ))}
              </ul>
              <a
                href={TELEGRAM_BOT_URL}
                className={
                  p.popular
                    ? 'mt-8 block rounded-xl bg-gradient-to-r from-fox-accent to-fox py-3 text-center font-semibold text-white shadow-md shadow-sky-200/50 transition hover:brightness-110'
                    : 'mt-8 block rounded-xl border border-edge py-3 text-center font-semibold text-neutral-700 transition hover:border-fox-accent/40 hover:text-fox-accent'
                }
              >
                {p.cta}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-6 py-16">
        <h2 className="font-display text-center text-3xl font-bold text-neutral-900">Questions, answered</h2>
        <div className="mt-10 space-y-3">
          {FAQS.map((f) => (
            <details
              key={f.q}
              className="glass group rounded-2xl px-6 py-4 open:border-fox-accent/30 open:shadow-md open:shadow-sky-100/40"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-neutral-900 [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="ml-4 text-fox-accent transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="mx-auto max-w-4xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-500 via-fox-accent to-fox p-12 text-center text-white shadow-xl shadow-sky-200/60">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:32px_32px]"
          />
          <h2 className="font-display relative text-3xl font-bold">Your next job is already posted.</h2>
          <p className="relative mx-auto mt-3 max-w-md text-sky-50">
            JobFox will find it tomorrow morning. Be there first.
          </p>
          <a
            href={TELEGRAM_BOT_URL}
            className="relative mt-8 inline-block rounded-xl bg-white px-7 py-3.5 font-semibold text-sky-700 shadow-lg transition hover:bg-sky-50"
          >
            Try free in Telegram
          </a>
        </div>
        <p className="mt-10 flex items-center justify-center gap-2 text-sm text-neutral-500">
          <FoxMark size={16} color="#0ea5e9" /> JobFox ·{' '}
          <Link to="/dashboard" className="text-fox-accent hover:underline">Dashboard</Link> ·{' '}
          <Link to="/terms" className="hover:underline">Terms</Link> ·{' '}
          <Link to="/privacy" className="hover:underline">Privacy</Link>
        </p>
      </section>
    </main>
  )
}
