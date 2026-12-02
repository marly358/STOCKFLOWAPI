import { act, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import ProtectedRoute from '../ProtectedRoute.jsx'

vi.mock('../../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}))

const protectedUrl = '/inventory?category=tools&page=2#item-4'
const originalLocation = {
  pathname: '/inventory',
  search: '?category=tools&page=2',
  hash: '#item-4',
}

function RouterState() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const from = location.state?.from

  return (
    <>
      <output data-testid="current-location">
        {`${location.pathname}${location.search}${location.hash}`}
      </output>
      <output data-testid="redirect-location">
        {from
          ? JSON.stringify({
              pathname: from.pathname,
              search: from.search,
              hash: from.hash,
            })
          : ''}
      </output>
      <output data-testid="navigation-type">{navigationType}</output>
    </>
  )
}

function LoginDestination() {
  return <h1>Login destination</h1>
}

function ProtectedContent() {
  return <h1>Protected inventory</h1>
}

function routeTree(initialEntries) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/previous" element={<h1>Previous page</h1>} />
        <Route path="/login" element={<LoginDestination />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/inventory" element={<ProtectedContent />} />
        </Route>
      </Routes>
      <RouterState />
    </MemoryRouter>
  )
}

function renderProtected(auth, initialEntries = [protectedUrl]) {
  useAuth.mockReturnValue({
    isAuthenticated: false,
    isLoading: false,
    ...auth,
  })

  return render(routeTree(initialEntries))
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('ProtectedRoute access control', () => {
  it('renders the Outlet content for an authenticated user', () => {
    renderProtected({ isAuthenticated: true, isLoading: false })

    expect(screen.getByRole('heading', { name: 'Protected inventory' })).toBeInTheDocument()
    expect(screen.getByTestId('current-location')).toHaveTextContent(protectedUrl)
    expect(screen.queryByRole('heading', { name: 'Login destination' })).not.toBeInTheDocument()
  })

  it('redirects an unauthenticated user to login using replace and preserves the original location', async () => {
    renderProtected(
      { isAuthenticated: false, isLoading: false },
      ['/previous', protectedUrl],
    )

    expect(await screen.findByRole('heading', { name: 'Login destination' })).toBeInTheDocument()
    expect(screen.getByTestId('current-location')).toHaveTextContent('/login')
    expect(screen.getByTestId('navigation-type')).toHaveTextContent('REPLACE')
    expect(screen.getByTestId('redirect-location')).toHaveTextContent(
      JSON.stringify(originalLocation),
    )
    expect(screen.queryByRole('heading', { name: 'Protected inventory' })).not.toBeInTheDocument()
  })

  it('shows the session verification message without rendering or redirecting during loading', () => {
    renderProtected({ isAuthenticated: false, isLoading: true })

    expect(screen.getByText('Verificando sesión...')).toBeInTheDocument()
    expect(screen.getByTestId('current-location')).toHaveTextContent(protectedUrl)
    expect(screen.queryByRole('heading', { name: 'Protected inventory' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Login destination' })).not.toBeInTheDocument()
  })
})

describe('ProtectedRoute loading transitions', () => {
  it('renders the protected Outlet when loading finishes with an authenticated user', async () => {
    const initialEntries = [protectedUrl]
    const view = renderProtected({ isAuthenticated: false, isLoading: true }, initialEntries)

    useAuth.mockReturnValue({ isAuthenticated: true, isLoading: false })
    await act(async () => {
      view.rerender(routeTree(initialEntries))
    })

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Protected inventory' })).toBeInTheDocument()
    })
    expect(screen.getByTestId('current-location')).toHaveTextContent(protectedUrl)
  })

  it('redirects to login with the original location when loading finishes unauthenticated', async () => {
    const initialEntries = [protectedUrl]
    const view = renderProtected({ isAuthenticated: false, isLoading: true }, initialEntries)

    useAuth.mockReturnValue({ isAuthenticated: false, isLoading: false })
    await act(async () => {
      view.rerender(routeTree(initialEntries))
    })

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Login destination' })).toBeInTheDocument()
    })
    expect(screen.getByTestId('current-location')).toHaveTextContent('/login')
    expect(screen.getByTestId('redirect-location')).toHaveTextContent(
      JSON.stringify(originalLocation),
    )
  })
})
