import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { FoxMark } from './components/FoxMark'
import { AuthProvider, useAuth } from './lib/auth'
import { Account } from './pages/Account'
import { Calendar } from './pages/Calendar'
import { Dashboard } from './pages/Dashboard'
import { Landing } from './pages/Landing'
import { Privacy, Terms } from './pages/Legal'
import { Login } from './pages/Login'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

function Nav() {
  const { user, logout } = useAuth()
  return (
    <header className="sticky top-0 z-50 border-b border-edge/80 bg-white/75 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-neutral-900">
          <FoxMark size={24} color="#0ea5e9" />
          <span className={user ? 'hidden sm:inline' : ''}>JobFox</span>
        </Link>
        <div className="flex items-center gap-3 whitespace-nowrap text-[13px] font-medium text-neutral-600 sm:gap-6 sm:text-sm">
          <a href="/#how" className="hidden transition hover:text-fox-accent sm:block">
            How it works
          </a>
          <a href="/#pricing" className="hidden transition hover:text-fox-accent sm:block">
            Pricing
          </a>
          <a href="/#faq" className="hidden transition hover:text-fox-accent sm:block">
            FAQ
          </a>
          {user ? (
            <>
              <Link to="/dashboard" className="hover:underline">
                Dashboard
              </Link>
              <Link to="/calendar" className="hover:underline">
                Interviews
              </Link>
              <Link to="/account" className="hover:underline">
                Account
              </Link>
              <button onClick={logout} className="text-neutral-500 hover:underline">
                Log out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-gradient-to-r from-fox-accent to-fox px-4 py-2 text-white shadow-md shadow-sky-200/60 transition hover:brightness-110"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Nav />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/calendar"
            element={
              <RequireAuth>
                <Calendar />
              </RequireAuth>
            }
          />
          <Route
            path="/account"
            element={
              <RequireAuth>
                <Account />
              </RequireAuth>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
