/**
 * TeacherPortalPlaceholder — Route /teacher
 *
 * Requirements:
 *  - Preserves the Teacher visual system:
 *    Ivory (#faf9f6), Charcoal sidebar (#2c2c2c), Pastel pink (#f7c5d0),
 *    yellow (#fde98e), sage (#b8d8b0), and soft blue (#a8cce4).
 *  - UNSTUCK logo
 *  - Heading: "Teacher Portal"
 *  - Text: "Your faculty workspace is being prepared."
 *  - Logout button
 *  - Temporary placeholder notice for Stage 2
 */

import { useNavigate } from 'react-router-dom'
import { LogOut, BookOpen, LayoutDashboard, MessageSquare, ArrowLeft, Shield } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import NavItem from '../../components/common/NavItem'

export function TeacherPortalPlaceholder() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div
      className="min-h-screen flex flex-col md:flex-row"
      style={{
        background: '#faf9f6',
        fontFamily: '"DM Sans", sans-serif',
      }}
    >
      {/* ── Charcoal Sidebar ─────────────────────────────────── */}
      <aside
        className="w-full md:w-64 lg:w-72 flex-shrink-0 flex flex-col"
        style={{ background: '#2c2c2c' }}
      >
        {/* Brand header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2
              className="font-bold text-lg text-white tracking-tight"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              UNSTUCK
            </h2>
            <p className="text-xs text-white/50 mt-0.5">Faculty Workspace</p>
          </div>
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ background: '#b8d8b0', color: '#2c2c2c' }}
          >
            Teacher
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 flex flex-col gap-1">
          <NavItem theme="teacher" icon={<LayoutDashboard size={16} />} label="Overview" active />
          <NavItem theme="teacher" icon={<MessageSquare size={16} />} label="Student Doubts" badge="Demo" />
          <NavItem theme="teacher" icon={<BookOpen size={16} />} label="Learning Materials" />
        </nav>

        {/* User Profile + Logout Footer */}
        <div className="p-4 border-t border-white/10 flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
              style={{ background: '#fde98e', color: '#2c2c2c' }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : 'T'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {user?.name || 'Prof. Faculty'}
              </p>
              <p className="text-[11px] text-white/50 truncate">
                {user?.email}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[6px] text-xs font-semibold text-white/80 hover:text-white bg-white/10 hover:bg-white/15 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content Area ─────────────────────────────────── */}
      <main className="flex-1 flex flex-col p-5 sm:p-8 md:p-10 justify-between">
        <div className="max-w-4xl mx-auto w-full">
          {/* Top breadcrumb / back link */}
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-black transition-colors"
            >
              <ArrowLeft size={15} />
              Return to Overview
            </button>

            <span
              className="inline-flex items-center gap-1.5 text-xs text-gray-500 font-mono"
            >
              <Shield size={13} className="text-emerald-600" />
              Role Verified: Faculty
            </span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h1
              className="text-3xl md:text-5xl font-bold text-[#2c2c2c] tracking-tight leading-tight"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Teacher Portal
            </h1>
            <p className="text-base text-[#6b6b6b] mt-2">
              Your faculty workspace is being prepared.
            </p>
          </div>

          {/* Pastel Metric Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
            <div
              className="p-4 rounded-[10px] border"
              style={{ background: '#f7c5d0', borderColor: '#e8a0b0' }}
            >
              <span className="text-xs font-semibold text-[#2c2c2c]/80">Pending Doubts</span>
              <p
                className="text-2xl font-black text-[#2c2c2c] mt-1"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                0
              </p>
              <span className="text-[11px] text-[#2c2c2c]/60">Stage 2 Placeholder</span>
            </div>

            <div
              className="p-4 rounded-[10px] border"
              style={{ background: '#fde98e', borderColor: '#f0d060' }}
            >
              <span className="text-xs font-semibold text-[#2c2c2c]/80">Verified Answers</span>
              <p
                className="text-2xl font-black text-[#2c2c2c] mt-1"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                0
              </p>
              <span className="text-[11px] text-[#2c2c2c]/60">Stage 2 Placeholder</span>
            </div>

            <div
              className="p-4 rounded-[10px] border"
              style={{ background: '#b8d8b0', borderColor: '#90c090' }}
            >
              <span className="text-xs font-semibold text-[#2c2c2c]/80">Classes</span>
              <p
                className="text-2xl font-black text-[#2c2c2c] mt-1"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                —
              </p>
              <span className="text-[11px] text-[#2c2c2c]/60">To be linked</span>
            </div>

            <div
              className="p-4 rounded-[10px] border"
              style={{ background: '#a8cce4', borderColor: '#80aace' }}
            >
              <span className="text-xs font-semibold text-[#2c2c2c]/80">Materials Shared</span>
              <p
                className="text-2xl font-black text-[#2c2c2c] mt-1"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                —
              </p>
              <span className="text-[11px] text-[#2c2c2c]/60">Resources module</span>
            </div>
          </div>

          {/* Prototype details notice */}
          <div
            className="p-5 rounded-[10px] bg-white border border-[rgba(0,0,0,0.08)] shadow-[0_2px_12px_rgba(0,0,0,0.05)] leading-relaxed"
          >
            <h3
              className="text-sm font-bold text-[#2c2c2c] mb-1.5"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Stage 2 Role Authentication Verified
            </h3>
            <p className="text-xs text-[#6b6b6b]">
              You are signed in as <strong>{user?.name}</strong> (<code>{user?.email}</code>).
              Protected role routing has successfully verified your Faculty credential.
              The full faculty management dashboard and doubt-verification queues will be integrated in subsequent stages.
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 pt-4 border-t border-gray-200 text-xs text-gray-400 text-center md:text-left">
          UNSTUCK Teacher Portal · Prototype Placeholder · Never Stay Stuck.
        </footer>
      </main>
    </div>
  )
}

export default TeacherPortalPlaceholder
