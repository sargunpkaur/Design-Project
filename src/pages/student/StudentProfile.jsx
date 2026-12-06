/**
 * StudentProfile.jsx — Full Student Profile Page
 *
 * STRICT DESIGN REQUIREMENTS:
 *  - White background
 *  - Windows Blue (#0055cc) borders and title bars
 *  - Retro desktop window styling with blue window controls (_ □ ×)
 *  - DM Mono for technical labels and metadata
 *  - White content panels
 *  - Clean, structured resume-like layout
 *  - Sections:
 *      1. Profile information
 *      2. Academic details
 *      3. Enrolled subjects
 *      4. Questions asked
 *      5. Answers given
 *      6. Questions solved
 *      7. Recent activity
 *      8. Edit profile button
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  GraduationCap,
  BookOpen,
  MessageSquare,
  Award,
  CheckCircle2,
  Clock,
  Edit3,
  LogOut,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import ProfileWindow from '../../components/profile/ProfileWindow'
import { SAMPLE_STUDENT_PROFILE } from '../../data/mockStudentProfile'

export function StudentProfile() {
  const { user, studentProfile, logout } = useAuth()
  const navigate = useNavigate()

  // Active question filter tab (all, solved, open)
  const [questionTab, setQuestionTab] = useState('all')

  // Merge loaded student profile with fallback sample data
  const profile = {
    ...SAMPLE_STUDENT_PROFILE,
    ...(studentProfile || {}),
    fullName: studentProfile?.fullName || user?.name || SAMPLE_STUDENT_PROFILE.fullName,
    email: user?.email || SAMPLE_STUDENT_PROFILE.email,
  }

  const getInitial = () => {
    return (profile.fullName || 'A').trim().charAt(0).toUpperCase()
  }

  const avatarColorMap = {
    'avatar-blue': { bg: '#0055cc', text: '#ffffff' },
    'avatar-lime': { bg: '#c6f135', text: '#111111' },
    'avatar-dark': { bg: '#111111', text: '#c6f135' },
    'avatar-coral': { bg: '#f59e0b', text: '#ffffff' },
  }
  const avatarStyle = avatarColorMap[profile.avatarKey] || avatarColorMap['avatar-blue']

  const questions = profile.questions || SAMPLE_STUDENT_PROFILE.questions
  const answers = profile.answers || SAMPLE_STUDENT_PROFILE.answers
  const recentActivity = profile.recentActivity || SAMPLE_STUDENT_PROFILE.recentActivity
  const stats = profile.stats || SAMPLE_STUDENT_PROFILE.stats

  const filteredQuestions = questions.filter((q) => {
    if (questionTab === 'solved') return q.isSolved
    if (questionTab === 'open') return !q.isSolved
    return true
  })

  const solvedQuestions = questions.filter((q) => q.isSolved)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div
      className="min-h-screen bg-white"
      style={{
        fontFamily: '"DM Sans", sans-serif',
        background: '#ffffff',
      }}
    >
      {/* ── Desktop OS Top Chrome ───────────────────────────── */}
      <header
        className="px-4 sm:px-6 py-2.5 flex items-center justify-between border-b-2"
        style={{
          background: '#0055cc',
          borderColor: '#003d99',
        }}
      >
        <div className="flex items-center gap-3">
          <Link to="/" title="UNSTUCK Home" className="flex items-center gap-2">
            <span
              className="text-white font-black text-sm tracking-tight"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              UNSTUCK
            </span>
            <span
              className="hidden sm:inline-block text-[10px] text-white/75 font-mono px-1.5 py-0.5 rounded-[2px] bg-white/15"
            >
              PROFILE_VIEWER.EXE
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/student"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-white/10 hover:bg-white/20 text-white text-xs font-mono font-bold transition-colors"
          >
            <ArrowLeft size={13} />
            <span className="hidden sm:inline">Student Portal</span>
          </Link>

          <Link
            to="/student/onboarding?mode=edit"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-[2px] bg-white text-[#0055cc] text-xs font-bold font-mono hover:bg-neutral-100 transition-colors shadow-xs"
          >
            <Edit3 size={13} />
            <span className="hidden sm:inline">Edit Profile</span>
            <span className="sm:hidden">Edit</span>
          </Link>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] bg-[#cc3333] hover:bg-[#b32424] text-white text-xs font-mono font-bold transition-colors cursor-pointer"
            title="Log out of session"
          >
            <LogOut size={12} />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </header>

      {/* ── Main Profile Canvas ─────────────────────────────── */}
      <main className="student-profile-container py-6 sm:py-8 flex flex-col gap-6">
        {/* Sample Data Disclaimer Badge */}
        <div
          className="flex items-center justify-between flex-wrap gap-2 px-4 py-2.5 rounded-[3px] text-xs font-semibold"
          style={{
            background: '#fff9e6',
            border: '1.5px solid #d0a000',
            color: '#7a5c00',
            fontFamily: '"DM Mono", monospace',
          }}
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0 text-[#b48200]" />
            <span className="leading-snug">
              [DEMO MODE] Fictional sample records for prototype demonstration · Stage 3 Profile Interface
            </span>
          </div>
          <span className="text-[11px] bg-[#d0a000]/20 px-2 py-0.5 rounded-[2px] font-bold shrink-0">
            PROTOTYPE ACTIVE
          </span>
        </div>

        {/* ── Two-Column Resume Desktop Layout ────────────────── */}
        <div className="unstuck-profile-grid">
          {/* ────────────────────────────────────────────────────
              LEFT COLUMN (lg:col-span-5)
              Profile Info, Academic Record, Enrolled Subjects
          ──────────────────────────────────────────────────── */}
          <div className="lg:col-span-5 flex flex-col gap-6 min-w-0">
            {/* 1. profile.info Window */}
            <ProfileWindow
              title="profile.info"
              subtitle="student_identity"
              icon={<User size={15} />}
              badge="VERIFIED"
            >
              <div className="flex flex-col gap-5">
                {/* Avatar and Primary Identity */}
                <div className="flex items-start gap-4">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.fullName}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-[3px] object-cover shrink-0"
                      style={{ border: '2px solid #0055cc' }}
                    />
                  ) : (
                    <div
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-[3px] flex items-center justify-center font-black text-3xl sm:text-4xl shrink-0"
                      style={{
                        background: avatarStyle.bg,
                        color: avatarStyle.text,
                        border: '2px solid #003d99',
                        fontFamily: '"Space Grotesk", sans-serif',
                      }}
                    >
                      {getInitial()}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h2
                        className="font-black text-xl sm:text-2xl text-[#1a1a2e] leading-tight truncate"
                        style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                      >
                        {profile.fullName}
                      </h2>
                    </div>

                    <p className="text-sm sm:text-base text-[#0055cc] font-bold mt-1 truncate">
                      {profile.programme}
                    </p>
                    <p className="text-xs sm:text-sm text-[#4b5563] mt-0.5 truncate">
                      {profile.department}
                    </p>

                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-[3px] bg-[#f3f6fa] text-[#0055cc] border border-[#d0d7de] font-mono"
                      >
                        {profile.currentYear}
                      </span>
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-[3px] bg-[#f3f6fa] text-[#0055cc] border border-[#d0d7de] font-mono"
                      >
                        {profile.currentSemester}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Metadata key-value rows */}
                <div
                  className="rounded-[3px] p-4 sm:p-4.5 flex flex-col gap-3"
                  style={{ background: '#f3f6fa', border: '1.5px solid #d0d7de' }}
                >
                  {[
                    ['College', profile.university],
                    ['Email', profile.email],
                    ['Reg No', profile.regNumber || 'CS2024087'],
                    ['Status', 'Active Student · Matriculated'],
                  ].map(([label, val]) => (
                    <div
                      key={label}
                      className="flex items-baseline justify-between text-xs sm:text-sm gap-4 py-0.5"
                    >
                      <span
                        className="text-[#0055cc] font-bold font-mono text-xs sm:text-sm shrink-0"
                      >
                        {label}:
                      </span>
                      <span className="text-[#1a1a2e] font-medium text-right truncate">
                        {val}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Edit Profile Action Button */}
                <Link
                  to="/student/onboarding?mode=edit"
                  className="w-full py-2.5 sm:py-3 px-4 rounded-[3px] text-center text-xs sm:text-sm font-bold font-mono text-white transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs hover:bg-[#003d99]"
                  style={{ background: '#0055cc' }}
                >
                  <Edit3 size={14} />
                  <span>8. Edit Profile Information</span>
                </Link>
              </div>
            </ProfileWindow>

            {/* 2. academic.details Window */}
            <ProfileWindow
              title="academic.details"
              subtitle="record_summary"
              icon={<GraduationCap size={15} />}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div
                  className="p-3 sm:p-3.5 rounded-[3px]"
                  style={{ background: '#f3f6fa', border: '1.5px solid #d0d7de' }}
                >
                  <span className="text-xs text-[#5a6a7a] font-mono font-bold block mb-1">REGISTRATION NO.</span>
                  <span className="font-mono font-bold text-base sm:text-lg text-[#0055cc]">
                    {profile.regNumber || 'CS2024087'}
                  </span>
                </div>

                <div
                  className="p-3 sm:p-3.5 rounded-[3px]"
                  style={{ background: '#f3f6fa', border: '1.5px solid #d0d7de' }}
                >
                  <span className="text-xs text-[#5a6a7a] font-mono font-bold block mb-1">SECTION</span>
                  <span className="font-bold text-base sm:text-lg text-[#1a1a2e]">
                    {profile.section || 'CSE-3A'}
                  </span>
                </div>

                <div
                  className="p-3 sm:p-3.5 rounded-[3px]"
                  style={{ background: '#f3f6fa', border: '1.5px solid #d0d7de' }}
                >
                  <span className="text-xs text-[#5a6a7a] font-mono font-bold block mb-1">BATCH</span>
                  <span className="font-bold text-base sm:text-lg text-[#1a1a2e]">
                    {profile.batch || '2024–2028'}
                  </span>
                </div>

                <div
                  className="p-3 sm:p-3.5 rounded-[3px]"
                  style={{ background: '#f3f6fa', border: '1.5px solid #d0d7de' }}
                >
                  <span className="text-xs text-[#5a6a7a] font-mono font-bold block mb-1">ATTENDANCE (DEMO)</span>
                  <span className="font-bold text-base sm:text-lg text-emerald-700 font-mono">
                    {profile.attendance || '92.4%'}
                  </span>
                </div>
              </div>

              {/* UMS Sync Footer Notice */}
              <div
                className="mt-3.5 p-3 rounded-[3px] flex items-center justify-between text-xs sm:text-sm"
                style={{ background: '#eef5ff', border: '1px solid #b3d1ff' }}
              >
                <span className="flex items-center gap-1.5 font-bold text-[#0055cc] font-mono">
                  <Sparkles size={14} />
                  {profile.umsImported ? 'UMS Synchronized' : 'Manual Entry Verified'}
                </span>
                <span className="font-mono text-xs font-bold text-gray-600">CGPA: {profile.cgpa || '8.74'}</span>
              </div>
            </ProfileWindow>

            {/* 3. subjects.enrolled Window */}
            <ProfileWindow
              title="subjects.enrolled"
              subtitle={`count: ${profile.enrolledSubjects?.length || 0}`}
              icon={<BookOpen size={15} />}
              actions={
                <Link
                  to="/student/onboarding?mode=edit"
                  className="text-white/80 hover:text-white text-xs font-mono mr-1 hover:underline"
                >
                  +edit
                </Link>
              }
            >
              <div className="flex flex-col gap-2">
                {profile.enrolledSubjects?.map((sub) => (
                  <div
                    key={sub.code}
                    className="flex items-center justify-between p-3 rounded-[3px] gap-3"
                    style={{ background: '#f3f6fa', border: '1.5px solid #d0d7de' }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="text-xs font-bold text-white px-2 py-1 rounded-[2px] font-mono shrink-0"
                        style={{ background: '#0055cc' }}
                      >
                        {sub.code}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#1a1a2e] truncate">
                        {sub.name}
                      </span>
                    </div>
                    <span className="text-xs text-[#5a6a7a] font-mono truncate ml-2 shrink-0">
                      {sub.faculty || 'Faculty'}
                    </span>
                  </div>
                ))}
              </div>
            </ProfileWindow>
          </div>

          {/* ────────────────────────────────────────────────────
              RIGHT COLUMN (lg:col-span-7)
              Stats, Questions Asked, Answers Given, Questions Solved, Activity
          ──────────────────────────────────────────────────── */}
          <div className="lg:col-span-7 flex flex-col gap-6 min-w-0">
            {/* stats.overview Window */}
            <ProfileWindow
              title="stats.overview"
              subtitle="academic_contributions"
              icon={<Award size={15} />}
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: 'Doubts Asked', val: stats.questionsAsked, icon: <MessageSquare size={16} /> },
                  { label: 'Answers Contributed', val: stats.answersGiven, icon: <Award size={16} /> },
                  { label: 'Verified Solved', val: stats.questionsSolved, icon: <CheckCircle2 size={16} /> },
                  { label: 'Peer Acceptance', val: stats.acceptedRate || '88%', icon: <TrendingUp size={16} /> },
                ].map((s, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 rounded-[3px] text-center flex flex-col items-center justify-center"
                    style={{ border: '1.5px solid #0055cc', background: '#fbfdff' }}
                  >
                    <div className="flex justify-center text-[#0055cc] mb-2">{s.icon}</div>
                    <p
                      className="font-black text-2xl sm:text-3xl text-[#1a1a2e] leading-none mb-1"
                      style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                    >
                      {s.val}
                    </p>
                    <p
                      className="text-xs text-[#4b5563] mt-1 font-mono leading-tight font-bold"
                    >
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </ProfileWindow>

            {/* 4. questions.asked Window */}
            <ProfileWindow
              title="questions.asked"
              subtitle={`total: ${questions.length}`}
              icon={<MessageSquare size={15} />}
              actions={
                <div className="flex items-center gap-1.5 text-xs font-mono mr-1">
                  {['all', 'solved', 'open'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setQuestionTab(t)}
                      className={`px-2 py-0.5 rounded-[2px] uppercase cursor-pointer ${
                        questionTab === t
                          ? 'bg-white text-[#0055cc] font-bold'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              }
            >
              <div className="flex flex-col gap-3.5">
                {filteredQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 sm:p-5 rounded-[3px] flex flex-col gap-2.5"
                    style={{ background: '#f8fafc', border: '1.5px solid #d0d7de' }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-bold text-xs sm:text-sm text-[#1a1a2e] leading-snug flex-1">
                        {q.title}
                      </h4>
                      {q.isSolved ? (
                        <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-[2px] bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0 flex items-center gap-1">
                          <CheckCircle2 size={12} /> SOLVED
                        </span>
                      ) : (
                        <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-[2px] bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
                          OPEN QUEUE
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between text-xs text-[#5a6a7a] font-mono pt-2.5 border-t border-neutral-200 gap-y-1.5">
                      <span className="text-[#0055cc] font-bold">{q.code} · {q.subject}</span>
                      <div className="flex items-center gap-3">
                        <span>{q.answers} answers</span>
                        <span>{q.upvotes} upvotes</span>
                        <span>{q.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ProfileWindow>

            {/* 5. answers.given Window */}
            <ProfileWindow
              title="answers.given"
              subtitle={`contributions: ${answers.length}`}
              icon={<Award size={15} />}
            >
              <div className="flex flex-col gap-3.5">
                {answers.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 sm:p-5 rounded-[3px] flex flex-col gap-2.5"
                    style={{ background: '#f8fafc', border: '1.5px solid #d0d7de' }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-bold font-mono text-[#0055cc]">
                        {a.code} · In response to doubt:
                      </span>
                      {a.isAccepted && (
                        <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-[2px] bg-[#c6f135] text-[#111111] border border-black/20 shrink-0">
                          FACULTY VERIFIED
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-xs sm:text-sm text-[#1a1a2e]">{a.questionTitle}</p>
                    <p className="text-xs sm:text-sm text-[#333333] leading-relaxed italic bg-white p-3 sm:p-3.5 rounded-[3px] border border-neutral-200">
                      "{a.snippet}"
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500 font-mono mt-0.5">
                      <span>{a.upvotes} peer upvotes</span>
                      <span>{a.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </ProfileWindow>

            {/* 6. questions.solved Window */}
            <ProfileWindow
              title="questions.solved"
              subtitle={`verified: ${solvedQuestions.length}`}
              icon={<CheckCircle2 size={15} />}
            >
              <div className="flex flex-col gap-3">
                {solvedQuestions.map((sq) => (
                  <div
                    key={sq.id}
                    className="p-3.5 sm:p-4 rounded-[3px] flex items-center justify-between gap-3"
                    style={{ background: '#f0fdf4', border: '1.5px solid #86efac' }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle2 size={14} className="text-emerald-700 shrink-0" />
                        <span className="font-mono text-xs font-bold text-emerald-800">
                          {sq.code}
                        </span>
                        <span className="font-bold text-xs sm:text-sm text-emerald-950 truncate">
                          {sq.title}
                        </span>
                      </div>
                      <p className="text-xs text-emerald-700 font-mono pl-5">
                        {sq.answers} peer solutions verified · {sq.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ProfileWindow>

            {/* 7. activity.log Window */}
            <ProfileWindow
              title="activity.log"
              subtitle="recent_actions"
              icon={<Clock size={15} />}
            >
              <div className="flex flex-col gap-0">
                {recentActivity.map((entry, idx, arr) => (
                  <div
                    key={entry.id || idx}
                    className="flex items-start gap-3 py-3"
                    style={{
                      borderBottom: idx < arr.length - 1 ? '1px solid #e8ecf0' : 'none',
                    }}
                  >
                    {/* Retro timeline indicator */}
                    <div className="flex flex-col items-center shrink-0 mt-1">
                      <div
                        className="w-2.5 h-2.5 rounded-full border"
                        style={{
                          background:
                            entry.type === 'sol'
                              ? '#16a34a'
                              : entry.type === 'ans'
                              ? '#0055cc'
                              : '#f59e0b',
                          borderColor: '#003d99',
                        }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-bold text-xs sm:text-sm text-[#1a1a2e] leading-snug">
                          {entry.action}
                        </p>
                        <span className="text-xs text-[#5a6a7a] font-mono shrink-0">
                          {entry.time}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#4b5563] mt-0.5 truncate">
                        {entry.detail}
                      </p>
                      <span className="text-xs text-[#0055cc] font-mono font-semibold">
                        {entry.subject}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </ProfileWindow>
          </div>
        </div>
      </main>

      {/* ── Desktop OS Status Bar Footer ────────────────────── */}
      <footer
        className="mt-10 px-4 sm:px-6 py-3 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs font-mono text-[#5a6a7a] gap-2"
        style={{ background: '#f3f6fa', borderColor: '#d0d7de' }}
      >
        <div className="status-bar-hide-mobile items-center gap-3">
          <span>STATUS: READY</span>
          <span>·</span>
          <span>MEMORY: 128MB (DEMO)</span>
          <span>·</span>
          <span>ENROLLED: {profile.enrolledSubjects?.length || 0} COURSES</span>
        </div>
        <div className="sm:text-right">
          <span>UNSTUCK Stage 3 · Windows-Inspired Academic Profile</span>
        </div>
      </footer>
    </div>
  )
}

export default StudentProfile
