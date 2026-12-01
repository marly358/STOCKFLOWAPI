import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function AppHeader() {
  const { isAuthenticated, logout, user } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="app-header">
      <Link className="app-brand" to="/" aria-label="StockFlowAPI, inicio">
        STOCKFLOW<span>API</span>
      </Link>
      <div className="app-header-actions">
        {isAuthenticated && (
          <span className="app-user">
            {user?.email}
          </span>
        )}
        {isAuthenticated && (
          <button className="logout-button" type="button" onClick={handleLogout}>
            Cerrar sesión
          </button>
        )}
      </div>
    </header>
  )
}

export default AppHeader
