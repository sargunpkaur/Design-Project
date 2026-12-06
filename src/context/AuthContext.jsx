// AuthContext.jsx — Demonstration session & profile management for UNSTUCK
// NOTE: This is a frontend demonstration prototype. No real passwords or credentials are stored.
// Uses React state with non-sensitive session cache in sessionStorage and role-scoped profile caches in localStorage.
// Ready for Supabase Auth / Database swap when backend credentials are configured.

import { useState, useEffect } from 'react'
import { AuthContext } from './useAuth'

const SESSION_KEY = 'unstuck_demo_session'
const STUDENT_PROFILE_KEY_PREFIX = 'unstuck_student_profile_'
const TEACHER_PROFILE_KEY_PREFIX = 'unstuck_teacher_profile_'

/**
 * Helper to retrieve stored student profile
 */
function loadStoredStudentProfile(email) {
  if (!email) return null
  try {
    const raw = localStorage.getItem(STUDENT_PROFILE_KEY_PREFIX + email.trim().toLowerCase())
    if (raw) {
      return JSON.parse(raw)
    }
  } catch {
    // LocalStorage unavailable or parsing failed
  }
  return null
}

/**
 * Helper to retrieve stored teacher profile
 */
function loadStoredTeacherProfile(email) {
  if (!email) return null
  try {
    const raw = localStorage.getItem(TEACHER_PROFILE_KEY_PREFIX + email.trim().toLowerCase())
    if (raw) {
      return JSON.parse(raw)
    }
  } catch {
    // LocalStorage unavailable or parsing failed
  }
  return null
}

/**
 * Determine whether teacher onboarding is legitimately complete
 * (requires onboardingCompleted flag AND at least 1 assigned course)
 */
function isTeacherOnboardingComplete(profile) {
  return !!(
    profile &&
    profile.onboardingCompleted &&
    Array.isArray(profile.assignedCourses) &&
    profile.assignedCourses.length > 0
  )
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && parsed.email && parsed.role === 'student') {
          const profile = loadStoredStudentProfile(parsed.email)
          return {
            ...parsed,
            profile,
            hasCompletedOnboarding: !!(profile && profile.onboardingCompleted),
          }
        }
        if (parsed && parsed.email && parsed.role === 'teacher') {
          const profile = loadStoredTeacherProfile(parsed.email)
          return {
            ...parsed,
            name: profile?.fullName || parsed.name,
            profile,
            hasCompletedOnboarding: isTeacherOnboardingComplete(profile),
          }
        }
        return parsed
      }
    } catch {
      // sessionStorage not available or parsing failed
    }
    return null
  })

  const [isLoading, setIsLoading] = useState(false)

  // Sync session metadata to sessionStorage (non-sensitive info only: name, email, role, onboarding status)
  useEffect(() => {
    try {
      if (user) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({
          name: user.name,
          email: user.email,
          role: user.role,
          hasCompletedOnboarding: !!user.hasCompletedOnboarding,
          loggedInAt: user.loggedInAt || new Date().toISOString(),
        }))
      } else {
        sessionStorage.removeItem(SESSION_KEY)
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [user])

  /**
   * Prototype login function
   * Simulates authentication verification with mock delay
   */
  const login = async ({ email, role }) => {
    setIsLoading(true)
    return new Promise((resolve) => {
      setTimeout(() => {
        const normalizedEmail = email.trim().toLowerCase()
        const storedProfile =
          role === 'student'
            ? loadStoredStudentProfile(normalizedEmail)
            : role === 'teacher'
            ? loadStoredTeacherProfile(normalizedEmail)
            : null

        // Derive a display name if not provided
        const derivedName = normalizedEmail.split('@')[0].replace(/[._-]/g, ' ')
        const capitalizedName = derivedName
          .split(' ')
          .filter(Boolean)
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ')

        const hasCompleted =
          role === 'student'
            ? !!(storedProfile && storedProfile.onboardingCompleted)
            : role === 'teacher'
            ? isTeacherOnboardingComplete(storedProfile)
            : false

        const newUser = {
          name: (storedProfile?.fullName) || (role === 'teacher' && capitalizedName ? `Prof. ${capitalizedName}` : capitalizedName) || (role === 'teacher' ? 'Prof. Faculty' : 'Student Scholar'),
          email: normalizedEmail,
          role: role, // 'student' | 'teacher'
          isPrototypeSession: true,
          hasCompletedOnboarding: hasCompleted,
          profile: storedProfile || null,
          loggedInAt: new Date().toISOString(),
        }

        setUser(newUser)
        setIsLoading(false)
        resolve({ success: true, user: newUser })
      }, 500)
    })
  }

  /**
   * Prototype signup function
   */
  const signup = async ({ name, email, role }) => {
    setIsLoading(true)
    return new Promise((resolve) => {
      setTimeout(() => {
        const normalizedEmail = email.trim().toLowerCase()
        const storedProfile =
          role === 'student'
            ? loadStoredStudentProfile(normalizedEmail)
            : role === 'teacher'
            ? loadStoredTeacherProfile(normalizedEmail)
            : null

        const hasCompleted =
          role === 'student'
            ? !!(storedProfile && storedProfile.onboardingCompleted)
            : role === 'teacher'
            ? isTeacherOnboardingComplete(storedProfile)
            : false

        const newUser = {
          name: name.trim(),
          email: normalizedEmail,
          role: role,
          isPrototypeSession: true,
          hasCompletedOnboarding: hasCompleted,
          profile: storedProfile || null,
          loggedInAt: new Date().toISOString(),
        }

        setUser(newUser)
        setIsLoading(false)
        resolve({ success: true, user: newUser })
      }, 600)
    })
  }

  /**
   * Save or update student profile in localStorage and active user state
   */
  const saveStudentProfile = (profileData) => {
    if (!user || user.role !== 'student') {
      return { success: false, error: 'User is not a student' }
    }

    const email = user.email.toLowerCase()
    const updatedProfile = {
      ...(user.profile || {}),
      ...profileData,
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    }

    try {
      localStorage.setItem(STUDENT_PROFILE_KEY_PREFIX + email, JSON.stringify(updatedProfile))
    } catch (e) {
      console.warn('Could not persist student profile to localStorage:', e)
    }

    setUser(prev => ({
      ...prev,
      name: updatedProfile.fullName || prev.name,
      hasCompletedOnboarding: true,
      profile: updatedProfile,
    }))

    return { success: true, profile: updatedProfile }
  }

  /**
   * Save or update teacher profile & course assignments in localStorage and active user state
   */
  const saveTeacherProfile = (profileData) => {
    if (!user || user.role !== 'teacher') {
      return { success: false, error: 'User is not a teacher' }
    }

    const email = user.email.toLowerCase()
    const updatedProfile = {
      ...(user.profile || {}),
      ...profileData,
      email,
      isPrototypeData: true,
      updatedAt: new Date().toISOString(),
    }

    const completed = isTeacherOnboardingComplete(updatedProfile)
    updatedProfile.onboardingCompleted = completed

    try {
      localStorage.setItem(TEACHER_PROFILE_KEY_PREFIX + email, JSON.stringify(updatedProfile))
    } catch (e) {
      console.warn('Could not persist teacher profile to localStorage:', e)
    }

    setUser(prev => ({
      ...prev,
      name: updatedProfile.fullName || prev.name,
      hasCompletedOnboarding: completed,
      profile: updatedProfile,
    }))

    return { success: true, profile: updatedProfile }
  }

  /**
   * Helper to get student profile by email
   */
  const getStudentProfile = (email) => {
    return loadStoredStudentProfile(email || user?.email)
  }

  /**
   * Helper to get teacher profile by email
   */
  const getTeacherProfile = (email) => {
    return loadStoredTeacherProfile(email || user?.email)
  }

  /**
   * Logout function
   */
  const logout = () => {
    setUser(null)
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // Ignore
    }
  }

  const value = {
    user,
    role: user?.role || null,
    isAuthenticated: !!user,
    hasCompletedOnboarding: !!user?.hasCompletedOnboarding,
    studentProfile: user?.role === 'student' ? (user?.profile || null) : null,
    teacherProfile: user?.role === 'teacher' ? (user?.profile || null) : null,
    isLoading,
    isPrototype: true,
    login,
    signup,
    logout,
    saveStudentProfile,
    saveTeacherProfile,
    getStudentProfile,
    getTeacherProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
