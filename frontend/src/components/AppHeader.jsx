import { Link } from 'react-router-dom'

function AppHeader() {
  return (
    <header className="app-header">
      <Link className="app-brand" to="/" aria-label="StockFlowAPI, inicio">
        STOCKFLOW<span>API</span>
      </Link>
      <span className="app-label">Frontend</span>
    </header>
  )
}

export default AppHeader
