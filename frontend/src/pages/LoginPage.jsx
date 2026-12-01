import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')

    if (isLoading || isAuthenticated || isSubmitting) {
      return
    }

    if (!email.trim() || !password) {
      setErrorMessage('Ingresa el correo y la contraseña.')
      return
    }

    setIsSubmitting(true)

    try {
      await login({ email, password })

      const from = location.state?.from
      const destination = from
        ? `${from.pathname || '/'}${from.search || ''}${from.hash || ''}`
        : '/'

      navigate(destination, { replace: true })
    } catch (error) {
      if (error.isNetworkError) {
        setErrorMessage('No se pudo conectar con el servidor. Verifica tu conexión.')
      } else if (error.isTimeoutError) {
        setErrorMessage('La solicitud tardó demasiado. Intenta nuevamente.')
      } else if (error.httpStatus === 401) {
        setErrorMessage(error.response?.data?.message || 'Correo o contraseña incorrectos.')
      } else if (error.httpStatus === 403) {
        setErrorMessage(error.response?.data?.message || 'No tienes permisos para iniciar sesión.')
      } else if (error.httpStatus) {
        setErrorMessage(error.response?.data?.message || 'El servidor no pudo iniciar la sesión.')
      } else {
        setErrorMessage(error.message || 'Ocurrió un error inesperado al iniciar sesión.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <main className="page-shell" aria-live="polite">
        <p className="welcome-copy">Verificando sesión...</p>
      </main>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="page-shell">
      <section className="welcome-panel" aria-labelledby="login-title">
        <p className="welcome-eyebrow">Acceso seguro</p>
        <h1 id="login-title">Iniciar sesión</h1>
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isSubmitting}
            required
          />

          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            required
          />

          {errorMessage && (
            <p className="form-error" role="alert">
              {errorMessage}
            </p>
          )}

          <button className="login-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default LoginPage
