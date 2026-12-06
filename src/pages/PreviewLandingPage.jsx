/**
 * PreviewLandingPage — Temporary design-system showcase
 *
 * Refinements (Stage 1.1):
 *  - Wider max-width for previews (max-w-7xl) to use desktop space better
 *  - Section containers no longer clip the previews — previews own their width
 *  - Section header bars are more compact; colour pills moved inline
 *  - Reduced hero vertical padding slightly for tighter mobile feel
 *  - Gap between sections reduced from gap-20 → gap-16
 *  - Intro banner made more compact
 *  - Full responsiveness: stack on mobile, full-width on tablet+
 */

import { Link } from 'react-router-dom'
import { ArrowRight, Users, GraduationCap, UserCircle, MessageCircle, BookOpen, Zap, LogIn, UserPlus } from 'lucide-react'
import UnstuckLogo from '../components/common/UnstuckLogo'
import StudentPreview from '../components/student/StudentPreview'
import TeacherPreview from '../components/teacher/TeacherPreview'
import ProfilePreview from '../components/profile/ProfilePreview'

/* ── Section header ────────────────────────────────────────────── */
function SectionHeader({ number, title, description, pills, pillStyle, labelStyle }) {
  return (
    <div className="px-5 py-4 flex flex-wrap items-start gap-4">
      {/* Number badge */}
      <div
        className="w-9 h-9 rounded flex items-center justify-center font-black text-base shrink-0"
        style={labelStyle}
      >
        {number}
      </div>

      {/* Title + description */}
      <div className="flex-1 min-w-0">
        <h2
          className="text-lg font-black tracking-tight leading-none"
          style={{ fontFamily: '"Space Grotesk", sans-serif', color: labelStyle.color }}
        >
          {title}
        </h2>
        <p
          className="text-xs mt-1 opacity-70"
          style={{ fontFamily: '"DM Sans", sans-serif', color: labelStyle.color }}
        >
          {description}
        </p>
        {/* Colour pills */}
        <div className="flex flex-wrap gap-1.5 mt-2">
          {pills.map(p => (
            <span key={p} className="text-[10px] font-bold px-2 py-0.5 rounded-[3px]" style={pillStyle}>
              {p}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ── Feature pill ──────────────────────────────────────────────── */
function FeaturePill({ icon, label }) {
  return (
    <div
      className="inline-flex items-center gap-1.5 bg-[#f0f0f0] border border-[#ddd] rounded-full px-3 py-1 text-xs text-[#444] font-medium"
      style={{ fontFamily: '"DM Sans", sans-serif' }}
    >
      {icon}
      {label}
    </div>
  )
}

/* ── Main page ─────────────────────────────────────────────────── */
export function PreviewLandingPage() {
  return (
    <div className="min-h-screen" style={{ background: '#f9f8f5' }}>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{ background: '#faf4e1', borderBottom: '3px solid #111111' }}
      >
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.12] pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg,#111 0,#111 1px,transparent 1px,transparent 48px),' +
              'repeating-linear-gradient(90deg,#111 0,#111 1px,transparent 1px,transparent 48px)',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-24">
          {/* Header row with Stage badge and Auth links */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] border-2 border-[#111111]"
              style={{ background: '#c6f135', fontFamily: '"Space Grotesk", sans-serif' }}
            >
              <Zap size={13} className="text-[#111111]" />
              <span className="text-[11px] font-black text-[#111111] uppercase tracking-wider">
                Stage 2 Ready — Auth & Role Selection
              </span>
            </div>

            {/* Quick Auth links */}
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border-2 border-[#111111] bg-white text-[#111111] text-xs font-bold shadow-[2px_2px_0px_#111111] hover:shadow-[3px_3px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                <LogIn size={13} />
                <span>Sign In</span>
              </Link>

              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] text-xs font-bold shadow-[2px_2px_0px_#111111] hover:shadow-[3px_3px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                <UserPlus size={13} />
                <span>Join Community</span>
              </Link>
            </div>
          </div>

          {/* Logo */}
          <div className="mb-7">
            <UnstuckLogo size="lg" variant="dark" />
          </div>

          {/* Headline */}
          <h1
            className="text-5xl sm:text-6xl md:text-7xl font-black text-[#111111] leading-none tracking-tight mb-5"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Every question
            <br />
            has a way{' '}
            <span
              className="relative inline-block"
              style={{
                background: '#c6f135',
                padding: '2px 10px',
                border: '3px solid #111',
                borderRadius: '4px',
                boxShadow: '4px 4px 0 #111',
              }}
            >
              forward.
            </span>
          </h1>

          <p
            className="text-lg md:text-xl text-[#444] max-w-xl mb-7 leading-relaxed"
            style={{ fontFamily: '"DM Sans", sans-serif' }}
          >
            A collaborative academic doubt-solving platform — students ask,
            peers answer, and faculty guide. Structured, subject-specific, community-driven.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            <FeaturePill icon={<MessageCircle size={12} />} label="Question Queue" />
            <FeaturePill icon={<Users size={12} />}         label="Peer Answers" />
            <FeaturePill icon={<GraduationCap size={12} />} label="Faculty Verified" />
            <FeaturePill icon={<BookOpen size={12} />}      label="Subject Resources" />
            <FeaturePill icon={<UserCircle size={12} />}    label="Student Profiles" />
          </div>

          {/* Stage 2 Direct Authentication Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <Link
              to="/login"
              className="px-6 py-3 rounded-[4px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] font-bold text-sm flex items-center gap-2 shadow-[3px_3px_0px_#111111] hover:shadow-[5px_5px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              <LogIn size={16} />
              <span>Test Stage 2 Login</span>
            </Link>

            <Link
              to="/signup"
              className="px-6 py-3 rounded-[4px] border-2 border-[#111111] bg-white text-[#111111] font-bold text-sm flex items-center gap-2 shadow-[3px_3px_0px_#111111] hover:shadow-[5px_5px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              <UserPlus size={16} />
              <span>Test Stage 2 Registration</span>
            </Link>
          </div>

          <p
            className="text-xs font-black tracking-[0.3em] text-[#111111] uppercase opacity-40"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Never Stay Stuck.
          </p>
        </div>
      </section>

      {/* ── Intro notice ─────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <div
          className="flex items-start gap-3 rounded-[6px] border border-[#ddd] bg-white px-5 py-4"
          style={{ fontFamily: '"DM Sans", sans-serif' }}
        >
          <ArrowRight size={18} className="text-[#999] shrink-0 mt-0.5" />
          <div>
            <p
              className="font-semibold text-sm text-[#111]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Design System Preview
            </p>
            <p className="text-sm text-[#666] mt-0.5 leading-relaxed">
              Three distinct visual systems — Student, Teacher, and Profile — each with its own deliberate
              colour palette, typography, and interaction style. All data shown is fictional sample data only.
              Full dashboards will be built in Stage 2+.
            </p>
          </div>
        </div>
      </div>

      {/* ── Three Interface Previews ──────────────────────────── */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 flex flex-col gap-16">

        {/* ── 01 Student Interface ───────────────────────────── */}
        <section>
          <div
            className="rounded-[6px] border-2 border-[#111] overflow-hidden"
            style={{ boxShadow: '4px 4px 0 #111' }}
          >
            {/* Section header */}
            <div style={{ background: '#c6f135', borderBottom: '2px solid #111' }}>
              <SectionHeader
                number="01"
                title="Student Interface"
                description="Lime / Cream / Black — Community-driven, retro-inspired academic hub"
                pills={['Lime #c6f135', 'Cream #faf4e1', 'Black #111111', 'Neo-brutalist', 'Channel nav']}
                labelStyle={{ background: '#111', color: '#c6f135', border: '2px solid #111' }}
                pillStyle={{ background: '#111', color: '#c6f135' }}
              />
            </div>
            {/* Preview */}
            <div className="p-4 sm:p-6" style={{ background: '#f0e8c8' }}>
              <StudentPreview />
            </div>
          </div>
        </section>

        {/* ── 02 Teacher Interface ───────────────────────────── */}
        <section>
          <div
            className="rounded-[10px] overflow-hidden"
            style={{ border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 6px 28px rgba(0,0,0,0.09)' }}
          >
            {/* Section header */}
            <div style={{ background: '#faf9f6', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
              <SectionHeader
                number="02"
                title="Teacher Interface"
                description="Ivory / Charcoal / Soft Pastels — Professional, spacious, analytics-ready"
                pills={['Ivory #faf9f6', 'Charcoal #2c2c2c', 'Pastel Pink', 'Pastel Yellow', 'Sage Green', 'Soft Blue']}
                labelStyle={{ background: '#fde98e', color: '#2c2c2c', border: '1px solid rgba(0,0,0,0.15)' }}
                pillStyle={{ background: '#f7c5d0', color: '#2c2c2c', borderRadius: '999px' }}
              />
            </div>
            {/* Preview */}
            <div className="p-4 sm:p-6" style={{ background: '#ede9e3' }}>
              <TeacherPreview />
            </div>
          </div>
        </section>

        {/* ── 03 Profile & Onboarding ────────────────────────── */}
        <section>
          <div
            className="rounded-[4px] overflow-hidden"
            style={{ border: '2px solid #0055cc', boxShadow: '0 0 0 4px rgba(0,85,204,0.08)' }}
          >
            {/* Section header */}
            <div style={{ background: '#0055cc', borderBottom: '2px solid #003d99' }}>
              <SectionHeader
                number="03"
                title="Profile & Onboarding"
                description="White / Windows Blue — Structured, resume-like, retro desktop windows"
                pills={['White #ffffff', 'Windows Blue #0055cc', 'Retro windows', 'Resume panels', 'DM Mono']}
                labelStyle={{ background: '#fff', color: '#0055cc', border: '2px solid #fff' }}
                pillStyle={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '2px' }}
              />
            </div>
            {/* Preview */}
            <div className="p-4 sm:p-6" style={{ background: '#e8edf5' }}>
              <ProfilePreview />
            </div>
          </div>
        </section>

      </div>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer
        className="border-t-2 border-[#111]"
        style={{ background: '#111111' }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-3">
          <UnstuckLogo size="sm" variant="light" />
          <p
            className="text-xs text-white/35 text-center sm:text-right"
            style={{ fontFamily: '"DM Mono", monospace' }}
          >
            Design System v1.1 · Stage 1 · Never Stay Stuck.
          </p>
        </div>
      </footer>

    </div>
  )
}

export default PreviewLandingPage
