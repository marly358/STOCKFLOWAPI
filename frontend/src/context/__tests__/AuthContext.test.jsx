import { act, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authService from '../../services/authService.js'
import { getToken, removeToken, setToken } from '../../services/tokenStorage.js'
import { AuthProvider, useAuth } from '../AuthContext.jsx'

vi.mock('../../services/authService.js', () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
}))

vi.mock('../../services/tokenStorage.js', () => ({
  getToken: vi.fn(),
  removeToken: vi.fn(),
  setToken: vi.fn(),
}))

let currentAuth

function AuthState() {
  currentAuth = useAuth()

  const { user, token, isAuthenticated, isLoading, login, logout } = currentAuth

  return (
    <output data-testid="auth-state">
      {JSON.stringify({
        user,
        token,
        isAuthenticated,
        isLoading,
        hasLogin: typeof login === 'function',
        hasLogout: typeof logout === 'function',
      })}
    </output>
  )
}

function renderAuth() {
  return render(
    <AuthProvider>
      <AuthState />
    </AuthProvider>,
  )
}

function readAuthState() {
  return JSON.parse(screen.getByTestId('auth-state').textContent)
}

function deferred() {
  let resolve
  let reject
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })

  return { promise, resolve, reject }
}

function httpError(status) {
  return Object.assign(new Error(`HTTP ${status}`), {
    httpStatus: status,
    statusCode: status,
    kind: 'http',
  })
}

const validUser = {
  id: 'user-1',
  email: 'ana@example.com',
  role: 'admin',
}

beforeEach(() => {
  vi.resetAllMocks()
  currentAuth = null
  getToken.mockReturnValue(null)
})

describe('AuthProvider initialization and session restoration', () => {
  it('stays loading while it checks the saved session and exposes the context API', async () => {
    const request = deferred()
    getToken.mockReturnValue('saved-token')
    authService.getCurrentUser.mockReturnValue(request.promise)

    renderAuth()

    expect(readAuthState()).toMatchObject({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: true,
      hasLogin: true,
      hasLogout: true,
    })

    await act(async () => {
      request.resolve({ user: validUser })
      await request.promise
    })

    await waitFor(() => {
      expect(readAuthState().isLoading).toBe(false)
    })
  })

  it('finishes loading without authenticating when no token is stored', async () => {
    renderAuth()

    await waitFor(() => {
      expect(readAuthState()).toMatchObject({
        token: null,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        hasLogin: true,
        hasLogout: true,
      })
    })

    expect(authService.getCurrentUser).not.toHaveBeenCalled()
    expect(removeToken).not.toHaveBeenCalled()
  })

  it('restores a valid profile and retains the stored token', async () => {
    getToken.mockReturnValue('saved-token')
    authService.getCurrentUser.mockResolvedValue({
      user: { ...validUser, id: 42 },
    })

    renderAuth()

    await waitFor(() => {
      expect(readAuthState()).toMatchObject({
        token: 'saved-token',
        user: { id: '42', email: validUser.email, role: 'admin' },
        isAuthenticated: true,
        isLoading: false,
      })
    })

    expect(authService.getCurrentUser).toHaveBeenCalledOnce()
    expect(removeToken).not.toHaveBeenCalled()
    expect(setToken).not.toHaveBeenCalled()
  })

  it('removes the stored token when the profile request responds with HTTP 401', async () => {
    getToken.mockReturnValue('expired-token')
    authService.getCurrentUser.mockRejectedValue(httpError(401))

    renderAuth()

    await waitFor(() => {
      expect(readAuthState()).toMatchObject({
        token: null,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      })
    })

    expect(removeToken).toHaveBeenCalledOnce()
  })

  it.each([
    ['a network error', () => Object.assign(new Error('Network error'), { kind: 'network' })],
    [
      'a timeout',
      () =>
        Object.assign(new Error('Request timed out'), {
          code: 'ECONNABORTED',
          kind: 'timeout',
        }),
    ],
    ['HTTP 403', () => httpError(403)],
    ['HTTP 500', () => httpError(500)],
  ])('retains the saved token and stays unauthenticated after %s', async (_label, createError) => {
    getToken.mockReturnValue('saved-token')
    authService.getCurrentUser.mockRejectedValue(createError())

    renderAuth()

    await waitFor(() => {
      expect(readAuthState()).toMatchObject({
        token: null,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      })
    })

    expect(removeToken).not.toHaveBeenCalled()
  })
})

describe('login', () => {
  it('normalizes credentials and user data, saves the token, and authenticates', async () => {
    authService.login.mockResolvedValue({
      token: 'issued-token',
      usuario: {
        _id: 42,
        email: validUser.email,
        role: 'bodeguero',
      },
    })

    renderAuth()
    await waitFor(() => {
      expect(readAuthState().isLoading).toBe(false)
    })

    let returnedUser
    await act(async () => {
      returnedUser = await currentAuth.login({
        email: ` ${validUser.email} `,
        password: 'password-value',
      })
    })

    expect(authService.login).toHaveBeenCalledWith({
      email: validUser.email,
      password: 'password-value',
    })
    expect(setToken).toHaveBeenCalledWith('issued-token')
    expect(returnedUser).toEqual({
      id: '42',
      email: validUser.email,
      role: 'bodeguero',
    })
    expect(readAuthState()).toMatchObject({
      token: 'issued-token',
      user: returnedUser,
      isAuthenticated: true,
      isLoading: false,
    })
  })

  it('rejects incomplete credentials without calling the service', async () => {
    renderAuth()
    await waitFor(() => {
      expect(readAuthState().isLoading).toBe(false)
    })

    await expect(
      currentAuth.login({ email: '  ', password: 'password-value' }),
    ).rejects.toThrow('El correo y la contraseña son obligatorios.')
    await expect(
      currentAuth.login({ email: validUser.email, password: '' }),
    ).rejects.toThrow('El correo y la contraseña son obligatorios.')

    expect(authService.login).not.toHaveBeenCalled()
    expect(setToken).not.toHaveBeenCalled()
  })

  it('rejects a response without a token', async () => {
    authService.login.mockResolvedValue({ usuario: validUser })
    renderAuth()
    await waitFor(() => {
      expect(readAuthState().isLoading).toBe(false)
    })

    await expect(
      currentAuth.login({ email: validUser.email, password: 'password-value' }),
    ).rejects.toThrow('El servidor no devolvió una sesión válida.')

    expect(setToken).not.toHaveBeenCalled()
    expect(readAuthState().isAuthenticated).toBe(false)
  })

  it.each([
    ['a user without an identifier', { email: validUser.email, role: 'admin' }],
    ['a user without an email', { id: 'user-2', role: 'admin' }],
    [
      'a user with a disallowed role',
      { id: 'user-3', email: validUser.email, role: 'usuario' },
    ],
  ])('rejects %s in the login response', async (_label, usuario) => {
    authService.login.mockResolvedValue({ token: 'issued-token', usuario })
    renderAuth()
    await waitFor(() => {
      expect(readAuthState().isLoading).toBe(false)
    })

    await expect(
      currentAuth.login({ email: validUser.email, password: 'password-value' }),
    ).rejects.toThrow('El servidor no devolvió una sesión válida.')

    expect(setToken).not.toHaveBeenCalled()
    expect(readAuthState()).toMatchObject({
      token: null,
      user: null,
      isAuthenticated: false,
    })
  })

  it('propagates errors from the authentication service', async () => {
    const serviceError = httpError(500)
    authService.login.mockRejectedValue(serviceError)
    renderAuth()
    await waitFor(() => {
      expect(readAuthState().isLoading).toBe(false)
    })

    await expect(
      currentAuth.login({ email: validUser.email, password: 'password-value' }),
    ).rejects.toBe(serviceError)

    expect(setToken).not.toHaveBeenCalled()
  })
})

describe('logout and useAuth', () => {
  it('removes the token and clears the authenticated user on logout', async () => {
    getToken.mockReturnValue('saved-token')
    authService.getCurrentUser.mockResolvedValue({ user: validUser })
    renderAuth()

    await waitFor(() => {
      expect(readAuthState().isAuthenticated).toBe(true)
    })

    act(() => {
      currentAuth.logout()
    })

    expect(removeToken).toHaveBeenCalledOnce()
    expect(readAuthState()).toMatchObject({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    })
  })

  it('throws the documented error when useAuth is called outside AuthProvider', () => {
    function OutsideProvider() {
      useAuth()
      return null
    }

    expect(() => render(<OutsideProvider />)).toThrow(
      'useAuth debe utilizarse dentro de AuthProvider.',
    )
  })
})
