import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import PreviewLandingPage from './pages/PreviewLandingPage'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import StudentPortalPlaceholder from './pages/student/StudentPortalPlaceholder'
import StudentOnboarding from './pages/student/StudentOnboarding'
import StudentProfile from './pages/student/StudentProfile'
import StudentQuestionQueue from './pages/student/StudentQuestionQueue'
import { TeacherLayout } from './components/teacher/TeacherLayout'
import TeacherDashboard from './pages/teacher/TeacherDashboard'
import TeacherQuestionInbox from './pages/teacher/TeacherQuestionInbox'
import TeacherSubjects from './pages/teacher/TeacherSubjects'
import TeacherResources from './pages/teacher/TeacherResources'
import TeacherEngagement from './pages/teacher/TeacherEngagement'
import TeacherSettings from './pages/teacher/TeacherSettings'
import TeacherOnboarding from './pages/teacher/TeacherOnboarding'
import NotFoundPage from './pages/NotFoundPage'
import { ProtectedRoute, PublicOnlyRoute } from './components/auth/ProtectedRoute'
import './styles/themes.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Stage 1 Preview Landing Page */}
          <Route path="/" element={<PreviewLandingPage />} />

          {/* Public Auth Routes (Redirects authenticated users to their portal) */}
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicOnlyRoute>
                <SignupPage />
              </PublicOnlyRoute>
            }
          />

          {/* Protected Role-Based Portals & Stage 3 Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentPortalPlaceholder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/onboarding"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentOnboarding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/questions"
            element={
              <ProtectedRoute allowedRole={['student', 'teacher']}>
                <StudentQuestionQueue />
              </ProtectedRoute>
            }
          />
          {/* Protected Teacher Onboarding & Portal Routes (Stage 5) */}
          <Route
            path="/teacher/onboarding"
            element={
              <ProtectedRoute allowedRole="teacher">
                <TeacherOnboarding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher"
            element={
              <ProtectedRoute allowedRole="teacher">
                <TeacherLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<TeacherDashboard />} />
            <Route path="questions" element={<TeacherQuestionInbox />} />
            <Route path="subjects" element={<TeacherSubjects />} />
            <Route path="resources" element={<TeacherResources />} />
            <Route path="engagement" element={<TeacherEngagement />} />
            <Route path="settings" element={<TeacherSettings />} />
          </Route>

          {/* 404 Catch-All */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
