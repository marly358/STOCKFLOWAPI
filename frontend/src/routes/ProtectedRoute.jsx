import { Outlet } from 'react-router-dom'

// TEMPORARY: HU-003 will replace this pass-through with useAuth(),
// isLoading, and Navigate behavior using the shared AuthContext contract.
function ProtectedRoute() {
  return <Outlet />
}

export default ProtectedRoute
