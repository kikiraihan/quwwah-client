import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Wraps a route so only authenticated users (with optional role check) can access it.
 *
 * @param {string[]} [allowedRoles] - If provided, only these roles can access the route.
 * @param {string}   [redirectTo]   - Where to send unauthenticated users (default: /login).
 */
export default function ProtectedRoute({
  children,
  allowedRoles,
  redirectTo = '/login',
}) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect non-teachers away from teacher-only pages
    return <Navigate to="/mystats" replace />
  }

  return children
}
