import { Outlet } from 'react-router-dom'
import AppHeader from './components/AppHeader.jsx'
import './styles/app.css'

function App() {
  return (
    <div className="app-shell">
      <AppHeader />
      <Outlet />
    </div>
  )
}

export default App
