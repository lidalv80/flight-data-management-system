import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getFirstAllowedPath } from '../constants/modules'

export default function ProtectedModule({ moduleId, children }) {
  const { user, canAccessModule } = useAuth()
  if (!user) return null
  if (!moduleId || canAccessModule(moduleId)) return children
  return <Navigate to={getFirstAllowedPath(user.moduleIds)} replace />
}
