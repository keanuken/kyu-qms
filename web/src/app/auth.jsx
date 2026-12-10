import { createContext, useContext, useEffect, useState } from 'react'
import { Center, Loader } from '@mantine/core'
import { Navigate, useLocation } from 'react-router'
import { getToken, request, setToken } from './api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(() => Boolean(getToken()))

  useEffect(() => {
    const signOut = () => setUser(null)
    window.addEventListener('kyu:signed-out', signOut)
    if (getToken()) {
      request('/auth/me')
        .then((payload) => setUser(payload.user))
        .catch(() => setUser(null))
        .finally(() => setChecking(false))
    }
    return () => window.removeEventListener('kyu:signed-out', signOut)
  }, [])

  async function signIn(username, password) {
    const payload = await request('/auth/login', { method: 'POST', body: { username, password } })
    setToken(payload.token)
    setUser(payload.user)
  }

  function signOut() {
    setToken(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, checking, signIn, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

// Halaman yang butuh login: tunggu pengecekan token, lalu arahkan ke /login dengan alamat
// asal supaya setelah masuk pengguna kembali ke halaman yang tadi dibuka.
export function RequireUser({ children }) {
  const { user, checking } = useAuth()
  const location = useLocation()
  if (checking) {
    return (
      <Center h="100vh">
        <Loader size="sm" />
      </Center>
    )
  }
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  return children(user)
}
