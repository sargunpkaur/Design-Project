/**
 * StudentPortalPlaceholder — Route /student
 *
 * Requirements:
 *  - Preserves the Student visual system:
 *    Lime green (#c6f135), Warm cream (#faf4e1), Black outlines (#111111), Neo-brutalist cards
 *  - If student hasn't completed onboarding, redirects to /student/onboarding
 *  - Returning students see their academic profile snapshot and quick link to /student/profile
 *  - Edit profile link (to /student/onboarding?mode=edit)
 *  - Logout button
 *  - Fully centered responsive layout with max-w-1200px container
 *  - Responsive 3-col (desktop) -> 2-col (tablet) -> 1-col (mobile) feature cards
 *  - Full-width profile banner with non-overlapping action
 */

import { Link, useNavigate, Navigate } from 'react-router-dom'
import {
  LogOut,
  GraduationCap,
  ArrowLeft,
  Sparkles,
  BookOpen,
  MessageSquare,
  User,
  ExternalLink,
  Edit3,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import UnstuckLogo from '../../components/common/UnstuckLogo'

export function StudentPortalPlaceholder() {
  const { user, studentProfile, hasCompletedOnboarding, logout } = useAuth()
  const navigate = useNavigate()

  // First-time student redirect to onboarding
  if (user?.role === 'student' && !hasCompletedOnboarding) {
    return <Navigate to="/student/onboarding" replace />
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const profile = studentProfile || {}
  const enrolledCount = profile.enrolledSubjects?.length || 0

  return (
    <div
      className="min-h-screen flex flex-col justify-between"
      style={{
        background: '#faf4e1',
        fontFamily: '"Space Grotesk", sans-serif',
      }}
    >
      {/* ── Top Bar (Neo-brutalist Window Chrome) ─────────────── */}
      <header
        className="px-4 sm:px-6 py-3 border-b-2 border-[#111111] flex items-center justify-between gap-2"
        style={{ background: '#c6f135' }}
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <Link to="/" title="UNSTUCK Home" className="shrink-0 flex items-center">
            <UnstuckLogo size="sm" variant="dark" />
          </Link>
          <span
            className="hidden sm:inline-block text-[11px] font-black bg-[#111111] text-[#c6f135] px-2 py-0.5 rounded-[3px] uppercase tracking-wider shrink-0"
          >
            Student Portal
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Link
            to="/student/profile"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[4px] border-2 border-[#111111] bg-white text-[#0055cc] text-xs font-bold shadow-[2px_2px_0px_#111111] hover:bg-neutral-50 transition-all cursor-pointer font-mono shrink-0"
            title="View Student Profile"
          >
            <User size={13} />
            <span className="hidden sm:inline">View Profile</span>
            <span className="sm:hidden">Profile</span>
          </Link>

          <Link
            to="/student/onboarding?mode=edit"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border-2 border-[#111111] bg-[#faf4e1] text-[#111111] text-xs font-bold shadow-[2px_2px_0px_#111111] hover:bg-white transition-all cursor-pointer shrink-0"
          >
            <Edit3 size={13} />
            <span>Edit Setup</span>
          </Link>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[4px] border-2 border-[#111111] bg-white text-[#111111] text-xs font-bold shadow-[2px_2px_0px_#111111] hover:bg-neutral-100 transition-all cursor-pointer shrink-0"
            title="Sign out of student account"
          >
            <LogOut size={13} />
            <span className="hidden sm:inline">Log out</span>
          </button>
        </div>
      </header>

      {/* ── Main Content Area (Centered Container) ─────────────── */}
      <main className="flex-1 flex flex-col justify-center student-portal-container py-6 sm:py-8 md:py-10 text-center">
        {/* ── 1. Welcome Section ────────────────────────────────── */}
        <div className="mb-6 sm:mb-8 flex flex-col items-center">
          {/* Retro University Badge */}
          <div
            className="inline-flex items-center gap-2 mb-3 px-3.5 py-1.5 rounded-[4px] border-2 border-[#111111] bg-white shadow-[2px_2px_0px_#111111]"
          >
            <GraduationCap size={16} className="text-[#111111] shrink-0" />
            <span className="text-xs font-bold text-[#111111] uppercase tracking-wider font-mono">
              {profile.university || 'Apex Institute of Science & Technology'} · {profile.currentSemester || 'Semester 5'}
            </span>
          </div>

          {/* Heading */}
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-black text-[#111111] tracking-tight leading-tight mb-2 sm:mb-3"
          >
            Welcome, {profile.fullName || user?.name || 'Scholar'}!
          </h1>

          {/* Description */}
          <p
            className="text-sm sm:text-base md:text-lg text-[#333333] max-w-2xl mx-auto font-medium leading-relaxed"
            style={{ fontFamily: '"DM Sans", sans-serif' }}
          >
            Your academic profile is ready. You are enrolled in{' '}
            <strong className="text-[#111111] underline font-bold">{enrolledCount} active courses</strong>.
            Ask doubts, share verified solutions with peers, and access faculty guidance.
          </p>
        </div>

        {/* ── 2. Full-Width Profile Banner ──────────────────────── */}
        <div className="w-full mb-8 sm:mb-10 p-5 sm:p-6 rounded-[8px] border-2 border-[#0055cc] bg-white shadow-[3px_3px_0px_#0055cc] text-left flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6">
          <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[4px] bg-[#0055cc] text-white flex items-center justify-center font-bold font-mono text-sm shrink-0 shadow-xs">
              _□×
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <h3 className="font-bold text-sm sm:text-base text-[#0055cc] font-mono leading-snug">
                  student.profile [Windows Desktop Interface]
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-[2px] bg-[#eef5ff] text-[#0055cc] border border-[#b3d1ff]">
                  ACADEMIC DOSSIER
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#555555] leading-relaxed" style={{ fontFamily: '"DM Sans", sans-serif' }}>
                View your resume-style academic dossier, questions asked, peer answers, and faculty-verified solutions.
              </p>
            </div>
          </div>

          <Link
            to="/student/profile"
            className="w-full md:w-auto px-5 py-2.5 rounded-[4px] bg-[#0055cc] text-white text-xs sm:text-sm font-bold font-mono hover:bg-[#003d99] active:translate-x-[1px] active:translate-y-[1px] transition-all shadow-[2px_2px_0px_#003d99] inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <span>Open Profile Window</span>
            <ExternalLink size={14} />
          </Link>
        </div>

        {/* ── 3. Three Equal Feature Cards (Clickable) ──────────── */}
        <div className="student-feature-grid text-left">
          {/* Card 1: Question Queue */}
          <Link
            to="/student/questions"
            className="unstuck-feature-card rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] hover:shadow-[5px_5px_0px_#111111] transition-shadow group cursor-pointer block"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-[6px] bg-[#c6f135] border-2 border-[#111111] flex items-center justify-center font-bold text-[#111111] shadow-[1px_1px_0px_#111111]">
                  <MessageSquare size={18} />
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-[3px] bg-neutral-100 text-neutral-700 border border-neutral-300">
                  DISCUSS
                </span>
              </div>
              <h3 className="font-bold text-base sm:text-lg text-[#111111] mb-2 sm:mb-2.5 group-hover:text-[#0055cc] transition-colors leading-snug">
                Question Queue
              </h3>
              <p className="text-xs sm:text-sm text-[#555555] leading-relaxed mb-4" style={{ fontFamily: '"DM Sans", sans-serif' }}>
                Browse structured subject doubt queues with peer discussions and faculty guidance.
              </p>
            </div>
            <div className="mt-auto pt-3.5 border-t border-neutral-200 flex items-center justify-between text-xs sm:text-sm font-bold text-[#111111] font-mono">
              <span>View Queue</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform text-[#0055cc]" />
            </div>
          </Link>

          {/* Card 2: Enrolled Subjects */}
          <Link
            to="/student/onboarding?mode=edit"
            className="unstuck-feature-card rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] hover:shadow-[5px_5px_0px_#111111] transition-shadow group cursor-pointer block"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-[6px] bg-[#c6f135] border-2 border-[#111111] flex items-center justify-center font-bold text-[#111111] shadow-[1px_1px_0px_#111111]">
                  <BookOpen size={18} />
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-[3px] bg-[#c6f135]/40 text-[#111111] border border-[#111111]/30">
                  {enrolledCount} COURSES
                </span>
              </div>
              <h3 className="font-bold text-base sm:text-lg text-[#111111] mb-2 sm:mb-2.5 group-hover:text-[#0055cc] transition-colors leading-snug">
                Enrolled Subjects
              </h3>
              <p className="text-xs sm:text-sm text-[#555555] leading-relaxed mb-4" style={{ fontFamily: '"DM Sans", sans-serif' }}>
                Manage semester courses, faculty channels, and subject resources tailored to your batch.
              </p>
            </div>
            <div className="mt-auto pt-3.5 border-t border-neutral-200 flex items-center justify-between text-xs sm:text-sm font-bold text-[#111111] font-mono">
              <span>Manage Courses</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform text-[#0055cc]" />
            </div>
          </Link>

          {/* Card 3: Faculty Verified */}
          <Link
            to="/student/profile"
            className="unstuck-feature-card rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] hover:shadow-[5px_5px_0px_#111111] transition-shadow group cursor-pointer block md:col-span-2 lg:col-span-1"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-[6px] bg-[#c6f135] border-2 border-[#111111] flex items-center justify-center font-bold text-[#111111] shadow-[1px_1px_0px_#111111]">
                  <Sparkles size={18} />
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-[3px] bg-emerald-100 text-emerald-800 border border-emerald-300">
                  ENDORSED
                </span>
              </div>
              <h3 className="font-bold text-base sm:text-lg text-[#111111] mb-2 sm:mb-2.5 group-hover:text-[#0055cc] transition-colors leading-snug">
                Faculty Verified
              </h3>
              <p className="text-xs sm:text-sm text-[#555555] leading-relaxed mb-4" style={{ fontFamily: '"DM Sans", sans-serif' }}>
                Explore solutions reviewed by professors, marked with faculty verification badges.
              </p>
            </div>
            <div className="mt-auto pt-3.5 border-t border-neutral-200 flex items-center justify-between text-xs sm:text-sm font-bold text-[#111111] font-mono">
              <span>View Solutions</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform text-[#0055cc]" />
            </div>
          </Link>
        </div>

        {/* ── 4. Bottom Navigation Links ────────────────────────── */}
        <div className="student-bottom-nav text-xs sm:text-sm font-bold text-[#111111]">
          <Link
            to="/student/onboarding?mode=edit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[4px] border border-[#111111] bg-white shadow-[1px_1px_0px_#111111] hover:bg-[#c6f135] transition-colors cursor-pointer"
          >
            <Edit3 size={14} />
            <span>Update Academic Details</span>
          </Link>

          <span className="hidden sm:inline text-gray-400">·</span>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[4px] border border-[#111111] bg-white shadow-[1px_1px_0px_#111111] hover:bg-[#c6f135] transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Overview Preview</span>
          </Link>
        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer
        className="px-4 sm:px-6 py-4 border-t-2 border-[#111111] text-[11px] sm:text-xs text-center text-[#555555]"
        style={{ fontFamily: '"DM Mono", monospace' }}
      >
        UNSTUCK Student Portal · Stage 3 Complete · Every question has a way forward.
      </footer>
    </div>
  )
}

export default StudentPortalPlaceholder
