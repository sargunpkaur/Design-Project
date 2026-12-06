/**
 * ProtectedRoute — Route guard handling authorization & role checking
 *
 * Requirements:
 *  - Logged-out users cannot access protected portal routes (redirects to /login)
 *  - Student users cannot access teacher portal (redirects to /student)
 *  - Teacher users cannot access student portal (redirects to /teacher)
 *  - Supports redirecting back to intended page after login
 */

import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

export function ProtectedRoute({ children, allowedRole }) {
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf4e1]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-[#111111] border-t-[#c6f135] rounded-full animate-spin" />
          <p className="text-sm font-semibold text-[#111111]" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
            Checking demonstration session...
          </p>
        </div>
      </div>
    )
  }

  // Not logged in -> send to /login with state
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Role restriction mismatch
  if (allowedRole) {
    const isAllowed = Array.isArray(allowedRole)
      ? allowedRole.includes(user.role)
      : user.role === allowedRole

    if (!isAllowed) {
      // If student tries to visit unauthorized route, redirect to /student
      if (user.role === 'student') {
        return <Navigate to={user.hasCompletedOnboarding ? '/student' : '/student/onboarding'} replace />
      }
      // If teacher tries to visit unauthorized route, redirect to /teacher or onboarding
      if (user.role === 'teacher') {
        return <Navigate to={user.hasCompletedOnboarding ? '/teacher' : '/teacher/onboarding'} replace />
      }
    }
  }

  // Ensure teachers with incomplete onboarding cannot access dashboard sub-pages directly
  if (
    user.role === 'teacher' &&
    !user.hasCompletedOnboarding &&
    location.pathname.startsWith('/teacher') &&
    location.pathname !== '/teacher/onboarding'
  ) {
    return <Navigate to="/teacher/onboarding" replace />
  }

  return children
}

/**
 * PublicOnlyRoute — For /login and /signup
 * If user is already authenticated, redirect them to their respective portal
 */
export function PublicOnlyRoute({ children }) {
  const { user, isAuthenticated } = useAuth()

  if (isAuthenticated && user) {
    if (user.role === 'student') {
      return <Navigate to={user.hasCompletedOnboarding ? '/student' : '/student/onboarding'} replace />
    }
    return <Navigate to={user.hasCompletedOnboarding ? '/teacher' : '/teacher/onboarding'} replace />
  }

  return children
}

export default ProtectedRoute
