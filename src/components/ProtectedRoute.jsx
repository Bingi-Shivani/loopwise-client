import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, mongoUser } = useAuth()

  if (!user) {
    return <Navigate to="/login" />
  }

  if (adminOnly && mongoUser?.role !== 'admin') {
    return <Navigate to="/" />
  }

  return children
}

export default ProtectedRoute