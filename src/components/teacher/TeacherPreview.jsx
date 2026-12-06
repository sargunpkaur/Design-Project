/**
 * TeacherPreview — Design-system preview card for the Teacher Interface
 * Ivory / Charcoal sidebar / Soft pastels — Professional & spacious
 *
 * Refinements (Stage 1.1):
 *  - Sidebar widened to 200px for balanced proportions
 *  - Main content uses full horizontal space with a two-column layout
 *  - Stat cards use 4-column row (not 2×2 grid) on the full-width area
 *  - Added a recent doubts list panel alongside stats
 *  - Improved spacing between all dashboard elements
 *  - Sidebar user footer is better structured
 */

import { LayoutDashboard, MessageSquare, BookOpen, Users, TrendingUp, Bell, CheckCircle, Clock } from 'lucide-react'
import Button from '../common/Button'
import NavItem from '../common/NavItem'

const mockStats = [
  { label: 'Open Doubts',     value: 24, color: '#f7c5d0', border: '#e8a0b0', delta: '+3 today' },
  { label: 'Answered Today',  value: 8,  color: '#fde98e', border: '#f0d060', delta: '↑ from 5' },
  { label: 'Students Active', value: 47, color: '#b8d8b0', border: '#90c090', delta: 'this week' },
  { label: 'Resources Shared',value: 12, color: '#a8cce4', border: '#80aace', delta: 'total' },
]

const recentDoubts = [
  { title: 'What is the master theorem?', student: 'Arjun T.', status: 'open',     time: '10m ago' },
  { title: 'Difference between BFS and DFS?', student: 'Priya S.', status: 'answered', time: '1h ago' },
  { title: 'How does Dijkstra work?',   student: 'Ravi M.',  status: 'open',     time: '2h ago' },
]

export function TeacherPreview() {
  return (
    <div
      className="rounded-[10px] overflow-hidden w-full"
      style={{
        background: '#faf9f6',
        border: '1px solid rgba(0,0,0,0.1)',
        fontFamily: '"DM Sans", sans-serif',
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
      }}
    >
      <div className="flex" style={{ minHeight: '420px' }}>

        {/* ── Sidebar ────────────────────────────────────────── */}
        <div className="flex flex-col shrink-0" style={{ width: '200px', background: '#2c2c2c' }}>

          {/* Logo area */}
          <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <span
              className="font-bold text-base text-white tracking-tight"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              UNSTUCK
            </span>
            <p className="text-[11px] text-white/40 mt-0.5">Teacher Portal</p>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-3 flex flex-col gap-0.5">
            <NavItem theme="teacher" icon={<LayoutDashboard size={15} />} label="Dashboard"      active />
            <NavItem theme="teacher" icon={<MessageSquare  size={15} />} label="Student Doubts" badge={24} />
            <NavItem theme="teacher" icon={<BookOpen       size={15} />} label="Resources" />
            <NavItem theme="teacher" icon={<Users          size={15} />} label="My Classes" />
            <NavItem theme="teacher" icon={<TrendingUp     size={15} />} label="Analytics" />
          </nav>

          {/* User profile footer */}
          <div className="px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-[#2c2c2c] shrink-0"
                style={{ background: '#f7c5d0' }}
              >
                P
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white leading-none truncate">Prof. Priya Rajan</p>
                <p className="text-[10px] text-white/40 mt-0.5 truncate">Algorithms · CSE</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main Content ────────────────────────────────────── */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Top bar */}
          <div
            className="flex items-center justify-between px-6 py-3 shrink-0"
            style={{ borderBottom: '1px solid rgba(0,0,0,0.07)', background: '#faf9f6' }}
          >
            <div>
              <h3
                className="text-base font-bold text-[#2c2c2c] leading-none"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                Good morning, Prof. Priya 👋
              </h3>
              <p className="text-xs text-[#6b6b6b] mt-0.5">Monday, 23 November · Algorithms — Sem 5</p>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="relative w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ background: '#f2efea', border: '1px solid rgba(0,0,0,0.1)' }}
              >
                <Bell size={15} className="text-[#2c2c2c]" />
                <span
                  className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[9px] font-black text-white flex items-center justify-center"
                  style={{ background: '#f7c5d0', color: '#2c2c2c', border: '1.5px solid #faf9f6' }}
                >
                  3
                </span>
              </div>
              <Button theme="teacher" size="sm" variant="primary">
                + Post Resource
              </Button>
            </div>
          </div>

          {/* Dashboard body */}
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">

            {/* ── Stat cards row (4 cols) ─────────────────────── */}
            <div className="grid grid-cols-4 gap-3">
              {mockStats.map((stat, i) => (
                <div
                  key={i}
                  className="rounded-[8px] p-3.5"
                  style={{ background: stat.color, border: `1px solid ${stat.border}` }}
                >
                  <p
                    className="text-2xl font-black text-[#2c2c2c] leading-none"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    {stat.value}
                  </p>
                  <p className="text-xs text-[#2c2c2c] font-semibold mt-1 leading-tight">{stat.label}</p>
                  <p className="text-[10px] text-[#2c2c2c]/50 mt-0.5">{stat.delta}</p>
                </div>
              ))}
            </div>

            {/* ── Recent doubts panel ─────────────────────────── */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4
                  className="text-sm font-bold text-[#2c2c2c]"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  Recent Student Doubts
                </h4>
                <button className="text-xs text-[#6b6b6b] hover:text-[#2c2c2c] font-medium transition-colors">
                  View all →
                </button>
              </div>

              <div
                className="rounded-[8px] overflow-hidden"
                style={{ border: '1px solid rgba(0,0,0,0.08)' }}
              >
                {recentDoubts.map((d, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-4 py-3"
                    style={{
                      borderBottom: i < recentDoubts.length - 1 ? '1px solid rgba(0,0,0,0.06)' : 'none',
                      background: '#fff',
                    }}
                  >
                    {/* Status icon */}
                    {d.status === 'answered' ? (
                      <CheckCircle size={15} style={{ color: '#90c090', flexShrink: 0 }} />
                    ) : (
                      <Clock size={15} style={{ color: '#e8a0b0', flexShrink: 0 }} />
                    )}

                    {/* Title */}
                    <p className="flex-1 text-sm text-[#2c2c2c] font-medium truncate">{d.title}</p>

                    {/* Student + time */}
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          background: d.status === 'answered' ? '#b8d8b0' : '#f7c5d0',
                          color: '#2c2c2c',
                        }}
                      >
                        {d.status === 'answered' ? 'Answered' : 'Open'}
                      </span>
                      <span className="text-[10px] text-[#9a9a9a]">{d.student} · {d.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default TeacherPreview
