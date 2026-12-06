/**
 * ProfilePreview — Design-system preview card for the Profile Interface
 * White / Windows Blue / Retro desktop windows — Resume-style layout
 *
 * Refinements (Stage 1.1):
 *  - Two-column layout: left = profile info + subjects, right = stats + activity
 *  - Fictional sample data labelled explicitly with a "SAMPLE DATA" badge
 *  - Richer profile.info window: larger avatar, cleaner info rows
 *  - subjects.enrolled window added in left column
 *  - stats.overview window in right column with better number hierarchy
 *  - activity.log window in right column (timeline-style)
 *  - All data is clearly marked as placeholder/fictional
 */

import { BookOpen, Award, Clock, ExternalLink, GraduationCap, AlertCircle } from 'lucide-react'
import Button from '../common/Button'

/* ── Reusable retro window chrome ────────────────────────────────── */
function WindowBar({ title, children, className = '' }) {
  return (
    <div
      className={`rounded-[2px] overflow-hidden ${className}`}
      style={{ border: '2px solid #0055cc', background: '#fff' }}
    >
      {/* Title bar */}
      <div
        className="flex items-center justify-between px-3 py-1.5"
        style={{ background: '#0055cc', borderBottom: '2px solid #003d99' }}
      >
        <span
          className="text-[11px] font-bold text-white"
          style={{ fontFamily: '"DM Mono", monospace' }}
        >
          {title}
        </span>
        <div className="flex items-center gap-1">
          <span className="w-3.5 h-3.5 bg-[#5593e0] border border-white/30 rounded-[1px] text-white text-[8px] flex items-center justify-center">_</span>
          <span className="w-3.5 h-3.5 bg-[#5593e0] border border-white/30 rounded-[1px] text-white text-[8px] flex items-center justify-center">□</span>
          <span className="w-3.5 h-3.5 bg-[#cc3333] border border-white/30 rounded-[1px] text-white text-[8px] flex items-center justify-center">×</span>
        </div>
      </div>
      {/* Content */}
      <div className="p-3">{children}</div>
    </div>
  )
}

/* ── Sample data notice ──────────────────────────────────────────── */
function SampleDataBadge() {
  return (
    <div
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] mb-4 text-[11px] font-semibold"
      style={{
        background: '#fff9e6',
        border: '1.5px solid #d0a000',
        color: '#7a5c00',
        fontFamily: '"DM Mono", monospace',
      }}
    >
      <AlertCircle size={12} />
      Sample / placeholder data only — not a real student record
    </div>
  )
}

export function ProfilePreview() {
  return (
    <div
      className="rounded-[4px] p-4 w-full"
      style={{ background: '#f3f6fa', border: '2px solid #0055cc', fontFamily: '"Space Grotesk", sans-serif' }}
    >
      {/* ── App title bar ───────────────────────────────────── */}
      <div
        className="flex items-center justify-between mb-4 px-3 py-2 rounded-[2px]"
        style={{ background: '#0055cc', border: '2px solid #003d99' }}
      >
        <span className="text-sm font-bold text-white" style={{ fontFamily: '"DM Mono", monospace' }}>
          UNSTUCK — Student Profile
        </span>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-white/50" style={{ fontFamily: '"DM Mono", monospace' }}>preview mode</span>
          <div className="flex gap-1">
            <span className="w-3.5 h-3.5 bg-[#5593e0] border border-white/30 rounded-[1px] text-white text-[8px] flex items-center justify-center">_</span>
            <span className="w-3.5 h-3.5 bg-[#5593e0] border border-white/30 rounded-[1px] text-white text-[8px] flex items-center justify-center">□</span>
            <span className="w-3.5 h-3.5 bg-[#cc3333] border border-white/30 rounded-[1px] text-white text-[8px] flex items-center justify-center">×</span>
          </div>
        </div>
      </div>

      {/* Sample data notice */}
      <SampleDataBadge />

      {/* ── Two-column layout ───────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

        {/* ── Left column ─────────────────────────────────── */}
        <div className="flex flex-col gap-3">

          {/* profile.info window */}
          <WindowBar title="profile.info">
            <div className="flex items-start gap-3">
              {/* Avatar */}
              <div
                className="w-14 h-14 rounded-[2px] flex items-center justify-center text-white font-black text-2xl shrink-0"
                style={{ background: '#0055cc', border: '2px solid #003d99', fontFamily: '"Space Grotesk", sans-serif' }}
              >
                A
              </div>
              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-black text-[#1a1a2e] text-base leading-tight">Arjun Thakkar</p>
                <div className="flex flex-col gap-0.5 mt-1">
                  {[
                    ['Dept', 'B.Tech — Computer Science'],
                    ['Sem',  'Semester 5'],
                    ['Roll', 'CS2024087'],
                    ['Batch', '2024–2028'],
                  ].map(([label, val]) => (
                    <p key={label} className="text-[11px] text-[#5a6a7a]" style={{ fontFamily: '"DM Mono", monospace' }}>
                      <span className="text-[#0055cc] font-bold">{label}:</span> {val}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </WindowBar>

          {/* subjects.enrolled window */}
          <WindowBar title="subjects.enrolled">
            <div className="flex flex-col gap-1.5">
              {[
                { code: 'CS301', name: 'Operating Systems' },
                { code: 'CS302', name: 'Database Systems' },
                { code: 'CS201', name: 'Data Structures' },
                { code: 'CS202', name: 'Algorithms' },
              ].map(s => (
                <div
                  key={s.code}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-[2px]"
                  style={{ background: '#f3f6fa', border: '1.5px solid #d0d7de' }}
                >
                  <GraduationCap size={11} className="text-[#0055cc] shrink-0" />
                  <span
                    className="text-[10px] font-bold text-[#0055cc]"
                    style={{ fontFamily: '"DM Mono", monospace', minWidth: '44px' }}
                  >
                    {s.code}
                  </span>
                  <span className="text-[11px] text-[#1a1a2e] font-medium truncate">{s.name}</span>
                </div>
              ))}
            </div>
          </WindowBar>

        </div>

        {/* ── Right column ────────────────────────────────── */}
        <div className="flex flex-col gap-3">

          {/* stats.overview window */}
          <WindowBar title="stats.overview">
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: <BookOpen size={13} />, label: 'Questions Asked', val: 18 },
                { icon: <Award    size={13} />, label: 'Answers Given',   val: 42 },
                { icon: <Clock    size={13} />, label: 'Days Active',     val: 67 },
              ].map((s, i) => (
                <div
                  key={i}
                  className="rounded-[2px] p-2.5 text-center"
                  style={{ border: '2px solid #0055cc', background: '#fff' }}
                >
                  <div className="flex justify-center text-[#0055cc] mb-1.5">{s.icon}</div>
                  <p
                    className="font-black text-xl text-[#1a1a2e] leading-none"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    {s.val}
                  </p>
                  <p
                    className="text-[9px] text-[#5a6a7a] mt-1 leading-tight"
                    style={{ fontFamily: '"DM Mono", monospace' }}
                  >
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </WindowBar>

          {/* activity.log window */}
          <WindowBar title="activity.log">
            <div className="flex flex-col gap-0">
              {[
                { action: 'Asked a question',    subject: 'Data Structures',    time: '2h ago',  type: 'ask' },
                { action: 'Answered a question', subject: 'Algorithms',         time: '1d ago',  type: 'ans' },
                { action: 'Marked as solved',    subject: 'Operating Systems',  time: '2d ago',  type: 'sol' },
                { action: 'Asked a question',    subject: 'Computer Networks',  time: '3d ago',  type: 'ask' },
              ].map((entry, i, arr) => (
                <div key={i} className="flex items-start gap-2.5 py-2" style={{ borderBottom: i < arr.length - 1 ? '1px solid #e8ecf0' : 'none' }}>
                  {/* Timeline dot */}
                  <div className="flex flex-col items-center shrink-0 mt-0.5">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ background: entry.type === 'sol' ? '#b8d8b0' : entry.type === 'ans' ? '#a8cce4' : '#0055cc' }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-[#1a1a2e] leading-none">{entry.action}</p>
                    <p className="text-[10px] text-[#5a6a7a] mt-0.5" style={{ fontFamily: '"DM Mono", monospace' }}>
                      {entry.subject} · {entry.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </WindowBar>

          {/* CTA */}
          <Button theme="profile" size="sm" variant="primary" className="w-full">
            <ExternalLink size={13} /> View Full Profile
          </Button>

        </div>
      </div>
    </div>
  )
}

export default ProfilePreview
