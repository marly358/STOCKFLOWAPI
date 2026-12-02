import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import LoginPage from '../LoginPage.jsx'

vi.mock('../../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}))

function LocationOutput() {
  const location = useLocation()

  return (
    <output data-testid="current-location">
      {`${location.pathname}${location.search}${location.hash}`}
    </output>
  )
}

function renderLogin({ auth = {}, initialEntries = ['/login'] } = {}) {
  const login = vi.fn().mockResolvedValue(undefined)
  useAuth.mockReturnValue({
    login,
    isAuthenticated: false,
    isLoading: false,
    ...auth,
  })

  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<h1>Inicio</h1>} />
        <Route path="/inventory" element={<h1>Inventario</h1>} />
        <Route path="*" element={<h1>No encontrado</h1>} />
      </Routes>
      <LocationOutput />
    </MemoryRouter>,
  )

  return { login }
}

async function enterCredentials(user, { email, password }) {
  if (email) {
    await user.type(screen.getByRole('textbox', { name: 'Correo electrónico' }), email)
  }

  if (password) {
    await user.type(screen.getByLabelText('Contraseña'), password)
  }
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('LoginPage form', () => {
  it('renders the login heading, labeled fields, and submit button', () => {
    renderLogin()

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Correo electrónico' })).toBeInTheDocument()
    expect(screen.getByLabelText('Contraseña')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it('allows entering an email address and password', async () => {
    const user = userEvent.setup()
    renderLogin()

    await enterCredentials(user, {
      email: 'ana@example.com',
      password: 'valid-password',
    })

    expect(screen.getByRole('textbox', { name: 'Correo electrónico' })).toHaveValue(
      'ana@example.com',
    )
    expect(screen.getByLabelText('Contraseña')).toHaveValue('valid-password')
  })

  it('prevents submission when both required fields are empty', async () => {
    const user = userEvent.setup()
    const { login } = renderLogin()

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa el correo y la contraseña.')
    expect(login).not.toHaveBeenCalled()
  })

  it('prevents submission when the email is empty', async () => {
    const user = userEvent.setup()
    const { login } = renderLogin()
    await enterCredentials(user, { password: 'valid-password' })

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa el correo y la contraseña.')
    expect(login).not.toHaveBeenCalled()
  })

  it('prevents submission when the password is empty', async () => {
    const user = userEvent.setup()
    const { login } = renderLogin()
    await enterCredentials(user, { email: 'ana@example.com' })

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa el correo y la contraseña.')
    expect(login).not.toHaveBeenCalled()
  })
})

describe('login submission and navigation', () => {
  it('calls login with the entered credentials and navigates to the home page', async () => {
    const user = userEvent.setup()
    const { login } = renderLogin()
    await enterCredentials(user, {
      email: 'ana@example.com',
      password: 'valid-password',
    })

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(login).toHaveBeenCalledWith({
      email: 'ana@example.com',
      password: 'valid-password',
    })
    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent('/')
    })
    expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
  })

  it('returns to the original protected location after a successful login', async () => {
    const user = userEvent.setup()
    const { login } = renderLogin({
      initialEntries: [
        {
          pathname: '/login',
          state: {
            from: {
              pathname: '/inventory',
              search: '?page=2',
              hash: '#stock',
            },
          },
        },
      ],
    })
    await enterCredentials(user, {
      email: 'ana@example.com',
      password: 'valid-password',
    })

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(login).toHaveBeenCalledWith({
      email: 'ana@example.com',
      password: 'valid-password',
    })
    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent(
        '/inventory?page=2#stock',
      )
    })
    expect(screen.getByRole('heading', { name: 'Inventario' })).toBeInTheDocument()
  })

  it.each([
    [
      'HTTP 401',
      {
        httpStatus: 401,
        response: { data: { message: 'Credenciales inválidas.' } },
      },
      'Credenciales inválidas.',
    ],
    ['HTTP 403', { httpStatus: 403 }, 'No tienes permisos para iniciar sesión.'],
    [
      'a network error',
      { isNetworkError: true },
      'No se pudo conectar con el servidor. Verifica tu conexión.',
    ],
    [
      'a timeout',
      { isTimeoutError: true },
      'La solicitud tardó demasiado. Intenta nuevamente.',
    ],
    ['HTTP 500', { httpStatus: 500 }, 'El servidor no pudo iniciar la sesión.'],
  ])('shows the expected message for %s', async (_label, error, expectedMessage) => {
    const user = userEvent.setup()
    const { login } = renderLogin()
    login.mockRejectedValue(error)
    await enterCredentials(user, {
      email: 'ana@example.com',
      password: 'invalid-password',
    })

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(expectedMessage)
    expect(screen.getByTestId('current-location')).toHaveTextContent('/login')
  })
})

describe('loading and authenticated states', () => {
  it('shows the session verification state without a submittable form while loading', () => {
    const { login } = renderLogin({ auth: { isLoading: true } })

    expect(screen.getByText('Verificando sesión...')).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Correo electrónico' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Iniciar sesión' })).not.toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('disables the submit button and prevents repeated submissions while login is pending', async () => {
    const user = userEvent.setup()
    let resolveLogin
    const { login } = renderLogin()
    login.mockReturnValue(
      new Promise((resolve) => {
        resolveLogin = resolve
      }),
    )
    await enterCredentials(user, {
      email: 'ana@example.com',
      password: 'valid-password',
    })

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    const submittingButton = screen.getByRole('button', { name: 'Iniciando sesión...' })
    expect(submittingButton).toBeDisabled()
    expect(screen.getByRole('textbox', { name: 'Correo electrónico' })).toBeDisabled()
    expect(screen.getByLabelText('Contraseña')).toBeDisabled()

    await user.click(submittingButton)
    expect(login).toHaveBeenCalledOnce()

    await act(async () => {
      resolveLogin()
    })

    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent('/')
    })
  })

  it('redirects an already authenticated user to the home page', () => {
    renderLogin({
      auth: { isAuthenticated: true },
      initialEntries: [
        {
          pathname: '/login',
          state: { from: { pathname: '/inventory' } },
        },
      ],
    })

    expect(screen.getByTestId('current-location')).toHaveTextContent('/')
    expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
  })
})
