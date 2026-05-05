import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('cortex_token'))
  const [loading, setLoading] = useState(true)

  // On mount, verify the stored token
  useEffect(() => {
    if (token) {
      api.me()
        .then(setUser)
        .catch(() => {
          localStorage.removeItem('cortex_token')
          setToken(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    const data = await api.login(email, password)
    localStorage.setItem('cortex_token', data.token.access_token)
    setToken(data.token.access_token)
    setUser(data.user)
    return data
  }

  const register = async (email, password, fullName) => {
    const data = await api.register(email, password, fullName)
    localStorage.setItem('cortex_token', data.token.access_token)
    setToken(data.token.access_token)
    setUser(data.user)
    return data
  }

  const logout = () => {
    localStorage.removeItem('cortex_token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
