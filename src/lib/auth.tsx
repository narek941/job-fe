import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { clearToken, getMe, getToken, setToken } from './api'
import type { UserProfile } from './api'

type AuthState = {
  user: UserProfile | null
  loading: boolean
  demo: boolean
  login: (token: string, user: UserProfile) => void
  loginDemo: () => void
  logout: () => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      setUser(await getMe())
    } catch {
      // Token expired or backend unreachable — fall back to logged out.
      clearToken()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const login = useCallback((token: string, u: UserProfile) => {
    setToken(token)
    setUser(u)
    setLoading(false)
  }, [])

  const loginDemo = useCallback(() => {
    setToken('demo')
    void getMe().then(setUser)
    setLoading(false)
  }, [])

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{ user, loading, demo: getToken() === 'demo', login, loginDemo, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth outside AuthProvider')
  return ctx
}
