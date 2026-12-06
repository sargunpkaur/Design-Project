/**
 * TeacherLayout.jsx — Teacher Interface Shell
 * Visual Identity:
 * - Warm Ivory Canvas (#faf9f6)
 * - Dark Charcoal Sidebar (#22252a)
 * - Soft pastel accents (pink #f7c5d0, yellow #fde98e, sage #b8d8b0, soft blue #a8cce4)
 * - Clean academic administration design
 */
import { useState, useMemo } from 'react'
import { NavLink, Outlet, useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { getStoredQuestions } from '../../data/mockQuestions'
import {
  LayoutDashboard,
  Inbox,
  BookOpen,
  FolderOpen,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react'

export function TeacherLayout() {
  const { user, teacherProfile, hasCompletedOnboarding, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const assignedCourses = useMemo(() => {
    return teacherProfile?.assignedCourses || []
  }, [teacherProfile])

  const assignedCodes = useMemo(() => {
    return new Set(assignedCourses.map((c) => c.code))
  }, [assignedCourses])

  // Calculate live question inbox badges from stored questions matching teacher's assigned courses
  const assignedQuestions = (() => {
    try {
      const all = getStoredQuestions()
      if (assignedCodes.size === 0) return []
      return all.filter((q) => assignedCodes.has(q.subjectCode))
    } catch {
      return []
    }
  })()

  const unansweredCount = assignedQuestions.filter((q) => (q.answers?.length || 0) === 0).length

  // Build live notifications from recent questions in teacher's assigned courses
  const recentNotifications = assignedQuestions.slice(0, 3).map((q) => ({
    id: q.id,
    title: q.priority === 'urgent' ? 'Urgent doubt in ' + q.subjectCode : 'Student doubt in ' + q.subjectCode,
    desc: `${q.author?.name || 'Student'}: ${q.title}`,
    time: new Date(q.createdAt).toLocaleDateString(),
    urgent: q.priority === 'urgent',
  }))
  const notifications = recentNotifications.length > 0 ? recentNotifications : [
    {
      id: 'n-empty',
      title: 'All caught up',
      desc: 'No new questions in your assigned courses right now.',
      time: 'Live',
      urgent: false,
    },
  ]

  // Redirect un-onboarded or assignment-less teachers to /teacher/onboarding (placed after all hooks)
  if (user?.role === 'teacher' && !hasCompletedOnboarding) {
    return <Navigate to="/teacher/onboarding" replace />
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const navLinks = [
    {
      to: '/teacher',
      end: true,
      label: 'Overview',
      icon: LayoutDashboard,
    },
    {
      to: '/teacher/questions',
      label: 'Question Inbox',
      icon: Inbox,
      badge: unansweredCount > 0 ? `${unansweredCount} new` : null,
      badgeColor: 'bg-[#f7c5d0] text-[#2c2c2c]',
    },
    {
      to: '/teacher/subjects',
      label: 'My Subjects',
      icon: BookOpen,
      badge: `${assignedCourses.length} ${assignedCourses.length === 1 ? 'Course' : 'Courses'}`,
      badgeColor: 'bg-[#a8cce4] text-[#1e3a5f]',
    },
    {
      to: '/teacher/resources',
      label: 'Resources',
      icon: FolderOpen,
    },
    {
      to: '/teacher/engagement',
      label: 'Student Engagement',
      icon: BarChart3,
      badge: 'Analytics',
      badgeColor: 'bg-[#b8d8b0] text-[#1c3821]',
    },
    {
      to: '/teacher/settings',
      label: 'Settings',
      icon: Settings,
    },
  ]

  const displayName = teacherProfile?.fullName || user?.name || 'Faculty Instructor'
  const displayDept = teacherProfile?.department || 'Academic Faculty'

  return (
    <div
      className="min-h-screen flex flex-col md:flex-row text-[#2c2c2c]"
      style={{
        background: '#faf9f6',
        fontFamily: '"DM Sans", sans-serif',
      }}
    >
      {/* ── Dark Charcoal Sidebar (Desktop) ──────────────────────── */}
      <aside
        className="hidden md:flex flex-col w-64 lg:w-72 shrink-0 border-r border-black/10 select-none z-30"
        style={{ background: '#22252a' }}
        aria-label="Teacher Portal Sidebar"
      >
        {/* Brand header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="font-bold text-xl text-white tracking-tight"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                UNSTUCK
              </span>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase"
                style={{ background: '#b8d8b0', color: '#1c3821' }}
              >
                FACULTY
              </span>
            </div>
            <p className="text-xs text-white/50 mt-1 truncate max-w-[180px]">{displayDept}</p>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 p-3.5 flex flex-col gap-1 overflow-y-auto" aria-label="Main Navigation">
          <div className="px-3 py-2 text-[11px] font-bold font-mono uppercase tracking-wider text-white/40">
            Navigation
          </div>

          {navLinks.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `w-full flex items-center justify-between px-3 py-2.5 rounded-[8px] text-xs sm:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white/15 text-white shadow-xs font-semibold'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon size={16} className="shrink-0 opacity-80" />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full shrink-0 ${
                      item.badgeColor || 'bg-white/20 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Faculty User Footer */}
        <div className="p-4 border-t border-white/10 flex flex-col gap-3">
          <div className="flex items-center gap-3 p-2 rounded-[8px] bg-white/5 border border-white/10">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
              style={{ background: '#fde98e', color: '#2c2c2c' }}
            >
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-white/50 truncate font-mono">
                {user?.email || teacherProfile?.email}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[8px] text-xs font-semibold text-white/80 hover:text-white bg-white/10 hover:bg-white/15 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* ── Mobile Top Header & Drawer ─────────────────────────── */}
      <div className="md:hidden sticky top-0 z-40 bg-[#22252a] text-white border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="font-bold text-lg text-white tracking-tight"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            UNSTUCK
          </span>
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ background: '#b8d8b0', color: '#1c3821' }}
          >
            Faculty
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-[6px] text-white/80 hover:text-white hover:bg-white/10 relative cursor-pointer"
            aria-label="Toggle notifications"
          >
            <Bell size={18} />
            {unansweredCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#f7c5d0] absolute top-1.5 right-1.5" />
            )}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-[6px] text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Dropdown */}
      {mobileMenuOpen && (
        <div
          className="md:hidden bg-[#22252a] border-b border-white/10 p-4 flex flex-col gap-2 z-30"
          style={{ fontFamily: '"DM Sans", sans-serif' }}
        >
          <div className="flex items-center gap-3 p-2.5 rounded-[8px] bg-white/5 border border-white/10 mb-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
              style={{ background: '#fde98e', color: '#2c2c2c' }}
            >
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1 text-white">
              <p className="text-xs font-semibold truncate">{displayName}</p>
              <p className="text-[11px] text-white/50 truncate font-mono">{user?.email}</p>
            </div>
          </div>

          {navLinks.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-[6px] text-xs font-medium ${
                    isActive ? 'bg-white/20 text-white font-bold' : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={16} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full ${
                      item.badgeColor || 'bg-white/20 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}

          <button
            onClick={handleLogout}
            className="mt-3 flex items-center justify-center gap-2 p-2.5 rounded-[6px] text-xs font-semibold bg-red-500/20 text-red-200 hover:bg-red-500/30 transition-colors"
          >
            <LogOut size={14} />
            <span>Sign out of Faculty Account</span>
          </button>
        </div>
      )}

      {/* ── Main Layout Column ─────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Desktop Sticky Header */}
        <header className="hidden md:flex sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-black/5 px-6 lg:px-8 py-3.5 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="text-sm font-bold text-[#2c2c2c] tracking-tight"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Faculty Academic Console
            </span>
            <span className="text-black/20">/</span>
            <span className="text-xs font-medium text-neutral-500 font-mono">
              {teacherProfile?.designation || 'Faculty'} · {assignedCourses.length} Assigned {assignedCourses.length === 1 ? 'Course' : 'Courses'}
            </span>
          </div>

          {/* Right Header Tools */}
          <div className="flex items-center gap-3">
            {/* Notifications Popover Trigger */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-full text-neutral-600 hover:text-[#2c2c2c] hover:bg-neutral-100 transition-colors relative cursor-pointer"
                title="Academic notifications"
                aria-label="Notifications"
              >
                <Bell size={18} />
                {unansweredCount > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f7c5d0] border-2 border-white absolute top-1.5 right-1.5" />
                )}
              </button>

              {notificationsOpen && (
                <div
                  className="absolute right-0 mt-2 w-80 rounded-[10px] border border-black/10 bg-white shadow-lg p-4 z-50 text-left"
                  style={{ fontFamily: '"DM Sans", sans-serif' }}
                >
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-neutral-100">
                    <span className="font-bold text-xs text-[#2c2c2c] uppercase font-mono tracking-wider">
                      Course Alerts
                    </span>
                    <span className="text-[10px] text-neutral-400 font-mono">Assigned Courses</span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-[6px] bg-[#faf9f6] border border-neutral-200 text-xs hover:border-neutral-300 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="font-bold text-[#2c2c2c] truncate">{n.title}</span>
                          {n.urgent && (
                            <span className="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-red-100 text-red-700">
                              Urgent
                            </span>
                          )}
                        </div>
                        <p className="text-[#555555] text-[11px] leading-relaxed mb-1 line-clamp-2">{n.desc}</p>
                        <span className="text-[10px] text-neutral-400 font-mono">{n.time}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setNotificationsOpen(false)
                      navigate('/teacher/questions')
                    }}
                    className="mt-3 w-full py-1.5 text-center text-xs font-semibold text-[#1e3a5f] hover:underline cursor-pointer"
                  >
                    View all in Question Inbox →
                  </button>
                </div>
              )}
            </div>

            <NavLink
              to="/teacher/settings"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-medium text-[#2c2c2c] bg-neutral-100 hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              <GraduationCap size={14} />
              <span>Faculty Profile</span>
            </NavLink>
          </div>
        </header>

        {/* ── Main Router Content ──────────────────────────────── */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        {/* Clean Footer */}
        <footer className="px-6 py-4 border-t border-black/5 text-center text-xs text-neutral-400 font-mono">
          UNSTUCK Faculty Administration Platform · Demonstration Session · Prototype records stored locally
        </footer>
      </div>
    </div>
  )
}
