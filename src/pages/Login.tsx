import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FoxMark } from '../components/FoxMark'
import { telegramLogin } from '../lib/api'
import type { TelegramAuthPayload } from '../lib/api'
import { useAuth } from '../lib/auth'

// BotFather username (without @). The Telegram Login Widget also requires
// the site domain to be registered via /setdomain in BotFather.
const BOT_USERNAME = import.meta.env.VITE_TELEGRAM_BOT_USERNAME ?? ''

declare global {
  interface Window {
    onTelegramAuth?: (user: TelegramAuthPayload) => void
  }
}

export function Login() {
  const { login, loginDemo, user } = useAuth()
  const navigate = useNavigate()
  const widgetRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true })
  }, [user, navigate])

  useEffect(() => {
    if (!BOT_USERNAME || !widgetRef.current) return
    window.onTelegramAuth = async (payload) => {
      try {
        const { token, user: u } = await telegramLogin(payload)
        login(token, u)
        navigate('/dashboard')
      } catch {
        setError('Login failed — is the backend running and the bot domain registered?')
      }
    }
    const script = document.createElement('script')
    script.src = 'https://telegram.org/js/telegram-widget.js?22'
    script.async = true
    script.setAttribute('data-telegram-login', BOT_USERNAME)
    script.setAttribute('data-size', 'large')
    script.setAttribute('data-radius', '12')
    script.setAttribute('data-onauth', 'onTelegramAuth(user)')
    script.setAttribute('data-request-access', 'write')
    widgetRef.current.appendChild(script)
    return () => {
      delete window.onTelegramAuth
    }
  }, [login, navigate])

  return (
    <main className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[640px] -translate-x-1/2 rounded-full bg-gradient-to-br from-sky-200/60 via-cyan-100/40 to-orange-100/30 opacity-90 blur-3xl"
      />
      <div className="relative mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
        <FoxMark size={64} color="#0ea5e9" />
        <h1 className="font-display mt-6 text-3xl font-bold text-neutral-900">Sign in to JobFox</h1>
        <p className="mt-3 text-neutral-600">
          Your account lives in Telegram — sign in with the same identity the bot
          knows. No passwords.
        </p>

        <div className="glass-strong mt-10 w-full rounded-3xl p-8">
          {BOT_USERNAME ? (
            <>
              <div ref={widgetRef} className="flex justify-center" />
              <p className="mt-4 text-xs text-neutral-400">
                Telegram verifies your identity; we never see a password.
              </p>
            </>
          ) : (
            <p className="text-sm text-neutral-500">
              Telegram login isn't configured —{' '}
              <code className="rounded bg-neutral-100 px-1.5 py-0.5">
                VITE_TELEGRAM_BOT_USERNAME
              </code>{' '}
              is unset.
            </p>
          )}

          <div className="my-6 flex items-center gap-3 text-xs text-neutral-400">
            <span className="h-px flex-1 bg-neutral-200" /> or{' '}
            <span className="h-px flex-1 bg-neutral-200" />
          </div>

          <button
            onClick={() => {
              loginDemo()
              navigate('/dashboard')
            }}
            className="w-full rounded-xl border border-edge py-3 font-semibold text-neutral-700 transition hover:border-fox-accent/40 hover:text-fox-accent"
          >
            Explore in demo mode
          </button>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <p className="mt-6 text-xs text-neutral-400">
          By signing in you agree to the{' '}
          <a href="/terms" className="underline hover:text-neutral-600">Terms of Service</a> and{' '}
          <a href="/privacy" className="underline hover:text-neutral-600">Privacy Policy</a>.
        </p>
      </div>
    </main>
  )
}
