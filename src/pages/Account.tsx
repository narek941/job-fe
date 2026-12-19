import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  deleteMyAccount,
  exportMyData,
  openBillingPortal,
  patchMe,
  startCheckout,
  uploadCv,
} from '../lib/api'
import type { EmploymentType, UserProfile } from '../lib/api'
import { useAuth } from '../lib/auth'

// ---------------------------------------------------------------------------
// Small pieces
// ---------------------------------------------------------------------------

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="glass rounded-3xl p-8">
      <h2 className="font-display text-lg font-bold text-neutral-900">{title}</h2>
      {hint && <p className="mt-1 text-sm text-neutral-500">{hint}</p>}
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-neutral-700">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}

const inputCls =
  'w-full rounded-xl border border-edge bg-white/80 px-4 py-2.5 text-sm focus:border-fox-accent/50 focus:outline-none focus:ring-2 focus:ring-fox-accent/20'

function Toggle({ checked, onChange, label, sub }: { checked: boolean; onChange: (v: boolean) => void; label: string; sub?: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 text-left"
    >
      <span>
        <span className="block text-sm font-medium text-neutral-700">{label}</span>
        {sub && <span className="block text-xs text-neutral-500">{sub}</span>}
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-fox' : 'bg-neutral-300'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-5.5' : 'left-0.5'}`}
        />
      </span>
    </button>
  )
}

function StatusBadge({ ok, okText, noText }: { ok: boolean; okText: string; noText: string }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${ok ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}
    >
      {ok ? okText : noText}
    </span>
  )
}

const toList = (s: string): string[] =>
  s.split(',').map((x) => x.trim()).filter(Boolean)

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function Account() {
  const { user, demo, refresh, logout } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState<UserProfile | null>(user)
  const [queriesText, setQueriesText] = useState('')
  const [locationsText, setLocationsText] = useState('')
  const [channelsText, setChannelsText] = useState('')
  const [portfolioText, setPortfolioText] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!user) return
    setForm(user)
    setQueriesText(user.queries.join(', '))
    setLocationsText(user.locations.join(', '))
    setChannelsText(user.telegram_channels.join(', '))
    setPortfolioText(user.portfolio_links.join(', '))
  }, [user])

  if (!form) return null

  const set = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setForm((f) => (f ? { ...f, [key]: value } : f))
    setSaved(false)
  }

  const exportData = async () => {
    try {
      const blob = await exportMyData()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'jobfox-export.json'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      setError('Export failed — check that the backend is reachable.')
    }
  }

  const deleteAccount = async () => {
    const sure = window.confirm(
      'Permanently delete your account?\n\nThis removes your profile, CV, all ' +
        'jobs, applications and history, and revokes Gmail access. No undo.',
    )
    if (!sure) return
    try {
      await deleteMyAccount()
      logout()
      navigate('/')
    } catch {
      setError('Deletion failed — check that the backend is reachable.')
    }
  }

  const handleCvFile = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      await uploadCv(file)
      await refresh()
      setSaved(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'CV upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const upgrade = async (plan: 'pro' | 'power') => {
    try {
      window.location.href = await startCheckout(plan)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Checkout unavailable.')
    }
  }

  const manageBilling = async () => {
    try {
      window.location.href = await openBillingPortal()
    } catch {
      setError('Billing portal unavailable.')
    }
  }

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      await patchMe({
        name: form.name ?? '',
        email: form.email ?? '',
        queries: toList(queriesText),
        locations: toList(locationsText),
        telegram_channels: toList(channelsText),
        portfolio_links: toList(portfolioText),
        desired_role: form.desired_role ?? '',
        salary_min: form.salary_min,
        salary_currency: form.salary_currency,
        employment_type: form.employment_type,
        muted_companies: form.muted_companies,
        auto_apply: form.auto_apply,
        paused: form.paused,
        email_digest: form.email_digest ?? false,
        min_score_notify: form.min_score_notify,
        min_score_auto_apply: form.min_score_auto_apply,
        worldwide_ratio: form.worldwide_ratio,
      })
      await refresh()
      setSaved(true)
    } catch {
      setError('Saving failed — check that the backend is reachable.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-neutral-900">Account</h1>
        {demo && (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
            Demo mode — changes stay in this browser
          </span>
        )}
      </div>

      <div className="mt-8 space-y-6">
        <Section title="Plan" hint="Applies count on a rolling 7-day window.">
          <div className="flex flex-wrap items-center gap-4">
            <span className="rounded-full bg-fox px-4 py-1.5 text-sm font-semibold capitalize text-white">
              {form.tier}
            </span>
            <span className="text-sm text-neutral-600">
              {form.applies_this_week}/{form.apply_quota} applies used this week
            </span>
            <div className="ml-auto flex gap-2">
              {form.tier === 'free' && (
                <>
                  <button
                    onClick={() => upgrade('pro')}
                    className="rounded-xl bg-gradient-to-r from-fox-accent to-fox px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    Upgrade to Pro $19
                  </button>
                  <button
                    onClick={() => upgrade('power')}
                    className="rounded-xl border border-edge px-4 py-2 text-sm font-semibold transition hover:border-fox-accent/40"
                  >
                    Power $49
                  </button>
                </>
              )}
              {form.tier !== 'free' && (
                <button
                  onClick={manageBilling}
                  className="rounded-xl border border-edge px-4 py-2 text-sm font-semibold transition hover:border-fox-accent/40"
                >
                  Manage billing
                </button>
              )}
            </div>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
            <div
              className="h-full rounded-full bg-fox-accent transition-all"
              style={{ width: `${Math.min(100, (form.applies_this_week / Math.max(1, form.apply_quota)) * 100)}%` }}
            />
          </div>
        </Section>

        <Section title="Profile" hint="Used in cover letters and apply emails.">
          <Field label="Name">
            <input
              className={inputCls}
              value={form.name ?? ''}
              onChange={(e) => set('name', e.target.value)}
              placeholder="Narek Kolyan"
            />
          </Field>
          <Field label="Email (Reply-To on applications)">
            <input
              className={inputCls}
              type="email"
              value={form.email ?? ''}
              onChange={(e) => set('email', e.target.value)}
              placeholder="you@gmail.com"
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <StatusBadge
              ok={form.cv_uploaded}
              okText={`CV: ${form.cv_filename ?? 'uploaded'}`}
              noText="CV missing"
            />
            <input
              ref={fileInput}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => void handleCvFile(e.target.files?.[0])}
            />
            <button
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className="rounded-xl border border-edge px-4 py-1.5 text-xs font-semibold transition hover:border-fox-accent/40 disabled:opacity-50"
            >
              {uploading ? 'Uploading…' : form.cv_uploaded ? 'Replace CV (PDF)' : 'Upload CV (PDF)'}
            </button>
            <StatusBadge
              ok={form.gmail_connected}
              okText={`Gmail: ${form.gmail_address ?? 'connected'}`}
              noText="Gmail not connected — /connect_gmail in the bot"
            />
          </div>
        </Section>

        <Section title="Job target" hint="What you want — feeds the AI scoring directly.">
          <Field label="Desired role">
            <input
              className={inputCls}
              value={form.desired_role ?? ''}
              onChange={(e) => set('desired_role', e.target.value)}
              placeholder="Senior Frontend Engineer"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Minimum salary (monthly)">
              <input
                className={inputCls}
                type="number"
                min={0}
                value={form.salary_min ?? ''}
                onChange={(e) => set('salary_min', e.target.value === '' ? null : Number(e.target.value))}
                placeholder="3000"
              />
            </Field>
            <Field label="Currency">
              <select
                className={inputCls}
                value={form.salary_currency}
                onChange={(e) => set('salary_currency', e.target.value)}
              >
                {['USD', 'AMD', 'EUR', 'RUB'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Employment type">
              <select
                className={inputCls}
                value={form.employment_type}
                onChange={(e) => set('employment_type', e.target.value as EmploymentType)}
              >
                <option value="any">Any</option>
                <option value="full_time">Full-time</option>
                <option value="part_time">Part-time</option>
                <option value="contract">Contract</option>
              </select>
            </Field>
          </div>
          <Field label="Portfolio links (comma-separated, added to applications)">
            <input
              className={inputCls}
              value={portfolioText}
              onChange={(e) => { setPortfolioText(e.target.value); setSaved(false) }}
              placeholder="https://github.com/you, https://you.dev"
            />
          </Field>
        </Section>

        <Section title="Job search" hint="What JobFox hunts for every day.">
          <Field label="Search queries (comma-separated)">
            <input
              className={inputCls}
              value={queriesText}
              onChange={(e) => { setQueriesText(e.target.value); setSaved(false) }}
              placeholder="react, frontend, typescript"
            />
          </Field>
          <Field label="Locations for worldwide (LinkedIn) search">
            <input
              className={inputCls}
              value={locationsText}
              onChange={(e) => { setLocationsText(e.target.value); setSaved(false) }}
              placeholder="Yerevan, Remote"
            />
          </Field>
          <Field label="Extra Telegram channels">
            <input
              className={inputCls}
              value={channelsText}
              onChange={(e) => { setChannelsText(e.target.value); setSaved(false) }}
              placeholder="senior_frontender, easy_frontend_jobs"
            />
          </Field>
          <div>
            <span className="text-sm font-medium text-neutral-700">Always-on channels</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {form.default_channels.map((c) => (
                <span key={c} className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-600">
                  @{c} 🔒
                </span>
              ))}
            </div>
          </div>
          <Field label={`Worldwide ratio: ${form.worldwide_ratio.toFixed(2)} (share of non-Armenian jobs)`}>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={form.worldwide_ratio}
              onChange={(e) => set('worldwide_ratio', Number(e.target.value))}
              className="w-full accent-fox"
            />
          </Field>
        </Section>

        <Section title="Automation" hint="How proactive should the fox be?">
          <Field label={`Notify me when fit score ≥ ${form.min_score_notify}`}>
            <input
              type="range"
              min={1}
              max={10}
              value={form.min_score_notify}
              onChange={(e) => set('min_score_notify', Number(e.target.value))}
              className="w-full accent-fox"
            />
          </Field>
          <Toggle
            checked={form.auto_apply}
            onChange={(v) => set('auto_apply', v)}
            label="Auto-apply"
            sub="Apply automatically when a match clears the threshold below"
          />
          {form.auto_apply && (
            <Field label={`Auto-apply when fit score ≥ ${form.min_score_auto_apply}`}>
              <input
                type="range"
                min={1}
                max={10}
                value={form.min_score_auto_apply}
                onChange={(e) => set('min_score_auto_apply', Number(e.target.value))}
                className="w-full accent-fox"
              />
            </Field>
          )}
          <Toggle
            checked={form.paused}
            onChange={(v) => set('paused', v)}
            label="Pause JobFox"
            sub="Stops daily discovery and notifications until you resume"
          />
          <Toggle
            checked={form.email_digest ?? false}
            onChange={(v) => set('email_digest', v)}
            label="Daily email digest"
            sub={
              form.email
                ? `New matches and upcoming interviews, every morning at 9:00, to ${form.email}`
                : 'Add your email above to get new matches and interviews by email every morning'
            }
          />
        </Section>

        <Section title="Muted companies" hint="JobFox never shows jobs from these.">
          {form.muted_companies.length === 0 ? (
            <p className="text-sm text-neutral-500">Nothing muted.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {form.muted_companies.map((c) => (
                <button
                  key={c}
                  onClick={() => set('muted_companies', form.muted_companies.filter((x) => x !== c))}
                  className="group rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-700 transition hover:bg-red-50 hover:text-red-700"
                  title="Unmute"
                >
                  {c} <span className="text-neutral-400 group-hover:text-red-400">×</span>
                </button>
              ))}
            </div>
          )}
        </Section>

        <div className="flex items-center gap-4">
          <button
            onClick={save}
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-fox-accent to-fox px-7 py-3 font-semibold text-white shadow-md shadow-sky-200/50 transition hover:brightness-110 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          {saved && <span className="text-sm font-medium text-green-600">✓ Saved</span>}
          {error && <span className="text-sm text-red-600">{error}</span>}
        </div>

        <Section
          title="Data & privacy"
          hint="Your data is yours — take it or wipe it, no questions asked."
        >
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={exportData}
              className="rounded-xl border border-edge px-5 py-2.5 text-sm font-semibold text-neutral-700 transition hover:border-fox-accent/40 hover:text-fox-accent"
            >
              ⬇ Export my data (JSON)
            </button>
            <button
              onClick={deleteAccount}
              className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              Delete account…
            </button>
          </div>
          <p className="text-xs text-neutral-400">
            Deleting removes your profile, CV, jobs, applications and history,
            and revokes our Gmail authorization. See the{' '}
            <a href="/privacy" className="underline">Privacy Policy</a>.
          </p>
        </Section>
      </div>
    </main>
  )
}
