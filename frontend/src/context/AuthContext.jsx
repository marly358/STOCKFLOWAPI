import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import * as authService from '../services/authService.js'
import { getToken, removeToken, setToken } from '../services/tokenStorage.js'

const AuthContext = createContext(null)

function normalizeUser(user) {
  if (!user) {
    return null
  }

  const id = user.id ?? user._id ?? null
  const role = typeof user.role === 'string' ? user.role : null

  if (!id || !user.email || !['admin', 'bodeguero'].includes(role)) {
    return null
  }

  return {
    id: String(id),
    email: String(user.email),
    role,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setStoredToken] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function restoreSession() {
      const savedToken = getToken()

      if (!savedToken) {
        if (active) {
          setStoredToken(null)
          setUser(null)
          setIsLoading(false)
        }
        return
      }

      try {
        const profile = await authService.getCurrentUser()
        const normalizedUser = normalizeUser(profile?.user)

        if (!active) {
          return
        }

        if (!normalizedUser) {
          removeToken()
          setStoredToken(null)
          setUser(null)
        } else {
          setStoredToken(savedToken)
          setUser(normalizedUser)
        }
      } catch (error) {
        if (error.httpStatus === 401) {
          removeToken()
          if (active) {
            setStoredToken(null)
            setUser(null)
          }
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    restoreSession()

    return () => {
      active = false
    }
  }, [])

  async function login({ email, password }) {
    const normalizedEmail = typeof email === 'string' ? email.trim() : ''
    const normalizedPassword = typeof password === 'string' ? password : ''

    if (!normalizedEmail || !normalizedPassword) {
      throw new Error('El correo y la contraseña son obligatorios.')
    }

    const response = await authService.login({
      email: normalizedEmail,
      password: normalizedPassword,
    })
    const normalizedUser = normalizeUser(response?.usuario)

    if (!response?.token || !normalizedUser) {
      throw new Error('El servidor no devolvió una sesión válida.')
    }

    setToken(response.token)
    setStoredToken(response.token)
    setUser(normalizedUser)
    return normalizedUser
  }

  function logout() {
    removeToken()
    setStoredToken(null)
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isLoading,
      login,
      logout,
    }),
    [user, token, isLoading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider.')
  }

  return context
}
