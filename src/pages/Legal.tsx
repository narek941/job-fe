// Terms of Service and Privacy Policy.
// NOTE: solid SaaS template grounded in what JobFox actually does — have a
// lawyer review before charging money or submitting Google verification.

const LAST_UPDATED = 'June 12, 2026'
const CONTACT_EMAIL = 'hello@jobfox.app' // TODO: real support address

function LegalShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-display text-3xl font-bold text-neutral-900">{title}</h1>
      <p className="mt-2 text-sm text-neutral-500">Last updated: {LAST_UPDATED}</p>
      <div className="prose-sm mt-8 space-y-6 leading-relaxed text-neutral-700 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-neutral-900 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1">
        {children}
      </div>
    </main>
  )
}

export function Terms() {
  return (
    <LegalShell title="Terms of Service">
      <section>
        <h2>1. What JobFox is</h2>
        <p>
          JobFox ("we", "us") is an AI job-search assistant. It discovers job
          listings, scores how well they match your CV, generates application
          drafts (cover letters and emails), and — only with your action or
          your explicitly enabled auto-apply setting — prepares or sends
          applications on your behalf. JobFox is available through Telegram
          and this website.
        </p>
      </section>
      <section>
        <h2>2. Your account</h2>
        <p>
          You sign in with your Telegram identity. You are responsible for
          the accuracy of the information you provide (CV, contact details,
          preferences) and for everything sent from your connected accounts.
          You must be legally able to work in the jurisdictions you apply to
          and be at least 16 years old.
        </p>
      </section>
      <section>
        <h2>3. Applications are yours</h2>
        <ul>
          <li>
            Applications are sent from <em>your</em> Gmail account only when
            you tap Apply on a job, or when you have turned on auto-apply.
            Sends are capped per day to protect your account.
          </li>
          <li>
            If you enable <strong>auto-apply</strong>, you authorize JobFox
            to send applications above your chosen fit threshold on your
            behalf, within your plan's limits. You can disable it at any time.
          </li>
          <li>
            You are the author of record of every application. Review
            AI-generated text before relying on it — we do not guarantee it
            is error-free.
          </li>
        </ul>
      </section>
      <section>
        <h2>4. Acceptable use</h2>
        <p>
          Don't use JobFox to spam, misrepresent your identity or
          qualifications, apply on behalf of someone else without authority,
          or probe/disrupt the service. We may suspend accounts that abuse
          the service or harm recruiters' trust in it.
        </p>
      </section>
      <section>
        <h2>5. Plans and billing</h2>
        <p>
          Free and paid plans are described on the pricing page. Paid plans
          renew monthly until cancelled; you can cancel any time and keep
          access until the end of the billing period. Quotas (e.g. applies
          per week) reset weekly. We may change pricing with at least 30
          days' notice.
        </p>
      </section>
      <section>
        <h2>6. Third-party services</h2>
        <p>
          JobFox connects to services you authorize (Telegram, Google/Gmail)
          and reads public job listings. Those services have their own terms.
          We are not affiliated with the job boards we index, and listings'
          accuracy belongs to their publishers.
        </p>
      </section>
      <section>
        <h2>7. Disclaimers and liability</h2>
        <p>
          JobFox is provided "as is". We do not guarantee job offers,
          interviews, replies, uninterrupted service, or that AI-generated
          content is accurate. To the maximum extent permitted by law, our
          total liability is limited to the amount you paid us in the 3
          months before the claim.
        </p>
      </section>
      <section>
        <h2>8. Termination</h2>
        <p>
          You can delete your account at any time (Account → delete, or
          /delete_me in the bot) — this removes your data as described in the
          Privacy Policy. We may terminate accounts that violate these terms.
        </p>
      </section>
      <section>
        <h2>9. Changes and contact</h2>
        <p>
          We may update these terms; material changes will be announced in
          the bot or by email at least 14 days in advance. Questions:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
    </LegalShell>
  )
}

export function Privacy() {
  return (
    <LegalShell title="Privacy Policy">
      <section>
        <h2>1. What we collect</h2>
        <ul>
          <li>
            <strong>Profile data</strong> you provide: name, email, CV (text
            and PDF), desired roles, salary expectations, locations, language,
            settings.
          </li>
          <li>
            <strong>Telegram identity</strong>: your Telegram user id and
            first name, received via Telegram's login flow.
          </li>
          <li>
            <strong>Gmail authorization</strong> (optional): an OAuth refresh
            token with the <code>gmail.send</code> scope only. It lets us send
            the applications you approve from your Gmail; it cannot read,
            search or delete your mail. To learn whether an employer replied,
            the Telegram bot asks you a few days after each application.
          </li>
          <li>
            <strong>Usage data</strong>: jobs shown to you, applications,
            outcomes you record, and product analytics events.
          </li>
        </ul>
      </section>
      <section>
        <h2>2. How we use it</h2>
        <p>
          To run the product: match jobs to your CV, generate application
          drafts, track your funnel, and improve JobFox. Your CV text and job
          descriptions are processed by a large-language-model provider
          (currently Google Gemini) to produce scores and drafts. We do not
          sell your data, and we do not use your CV to train models.
        </p>
      </section>
      <section>
        <h2>3. Where it lives (subprocessors)</h2>
        <ul>
          <li>Supabase (PostgreSQL hosting) — profile, jobs, applications</li>
          <li>Render — application hosting</li>
          <li>Google — Gmail API, Gemini API</li>
          <li>Telegram — bot messaging</li>
          <li>Stripe — payments (paid plans only; we never see card numbers)</li>
          <li>Sentry / PostHog — error and product analytics</li>
        </ul>
      </section>
      <section>
        <h2>4. Retention and deletion</h2>
        <p>
          We keep your data while your account is active. Deleting your
          account (Account page, or /delete_me in the bot) permanently removes
          your profile, CV, jobs, applications, and events, and revokes our
          Gmail authorization with Google. Backups expire within 30 days.
        </p>
      </section>
      <section>
        <h2>5. Your rights</h2>
        <p>
          You can export everything we hold about you (Account → Export data,
          a JSON download) and delete it at any time, without asking us.
          For anything else — correction, complaints, questions — write to{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
      <section>
        <h2>6. Security</h2>
        <p>
          Transport is TLS everywhere; Gmail tokens are stored server-side
          and never exposed to the browser; access to production data is
          limited to the operator. No method is 100% secure — if a breach
          affects you, we will notify you without undue delay.
        </p>
      </section>
    </LegalShell>
  )
}
