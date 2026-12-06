/**
 * ReviewStep.jsx — Step 4 of Student Onboarding
 *
 * Shows full summary of entered profile info:
 *  - Personal information
 *  - Academic details
 *  - Enrolled subjects
 *  - UMS demonstration status
 *  - Shortcuts to jump back and edit any step
 *  - Final "Complete Setup" button
 */

import { CheckCircle2, Edit3, BookOpen, GraduationCap, User, Loader2 } from 'lucide-react'

export function ReviewStep({ data, onJumpToStep, onComplete, onBack, isSubmitting }) {
  const getInitial = () => {
    return (data.fullName || 'S').trim().charAt(0).toUpperCase()
  }

  const avatarColorMap = {
    'avatar-blue': { bg: '#0055cc', text: '#ffffff' },
    'avatar-lime': { bg: '#c6f135', text: '#111111' },
    'avatar-dark': { bg: '#111111', text: '#c6f135' },
    'avatar-coral': { bg: '#f59e0b', text: '#ffffff' },
  }

  const preset = avatarColorMap[data.avatarKey] || avatarColorMap['avatar-blue']

  return (
    <div className="flex flex-col gap-6">
      {/* ── Ready to Launch Banner ──────────────────────────── */}
      <div className="p-4 rounded-[6px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 size={20} className="shrink-0" />
          <div>
            <p className="font-black text-sm leading-tight" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
              Profile Setup Complete!
            </p>
            <p className="text-xs font-medium" style={{ fontFamily: '"DM Sans", sans-serif' }}>
              Please review your details below before entering the UNSTUCK academic community.
            </p>
          </div>
        </div>
        <span className="text-[10px] uppercase font-bold font-mono px-2 py-0.5 rounded-[3px] bg-[#111111] text-[#c6f135] shrink-0">
          Step 4 of 4
        </span>
      </div>

      {/* ── Section 1: Personal Info Card ───────────────────── */}
      <div className="p-4 sm:p-6 md:p-8 rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111]">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-4">
          <h3 className="font-bold text-sm text-[#111111] flex items-center gap-2" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
            <User size={16} />
            <span>1. Personal Information</span>
          </h3>
          <button
            type="button"
            onClick={() => onJumpToStep(1)}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0055cc] hover:underline cursor-pointer"
          >
            <Edit3 size={12} /> Edit
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Avatar Preview */}
          <div className="shrink-0">
            {data.avatarUrl ? (
              <img
                src={data.avatarUrl}
                alt={data.fullName}
                className="w-16 h-16 rounded-[8px] border-2 border-[#111111] object-cover shadow-[2px_2px_0px_#111111]"
              />
            ) : (
              <div
                className="w-16 h-16 rounded-[8px] border-2 border-[#111111] flex items-center justify-center font-black text-2xl shadow-[2px_2px_0px_#111111]"
                style={{
                  background: preset.bg,
                  color: preset.text,
                  fontFamily: '"Space Grotesk", sans-serif',
                }}
              >
                {getInitial()}
              </div>
            )}
          </div>

          {/* Details Table */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 flex-1 text-xs">
            <div>
              <span className="text-gray-500 font-mono block text-[10px]">FULL NAME:</span>
              <span className="font-bold text-[#111111] text-sm">{data.fullName || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500 font-mono block text-[10px]">COLLEGE / UNIVERSITY:</span>
              <span className="font-semibold text-gray-800">{data.university || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500 font-mono block text-[10px]">PROGRAMME:</span>
              <span className="font-medium text-gray-800">{data.programme || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500 font-mono block text-[10px]">DEPARTMENT:</span>
              <span className="font-medium text-gray-800">{data.department || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500 font-mono block text-[10px]">YEAR & SEMESTER:</span>
              <span className="font-bold text-[#111111]">
                {data.currentYear || '—'} · {data.currentSemester || '—'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Section 2: Academic Info Card ───────────────────── */}
      <div className="p-4 sm:p-6 md:p-8 rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111]">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-4">
          <h3 className="font-bold text-sm text-[#111111] flex items-center gap-2" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
            <GraduationCap size={16} />
            <span>2. Academic & University Record</span>
          </h3>
          <button
            type="button"
            onClick={() => onJumpToStep(2)}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0055cc] hover:underline cursor-pointer"
          >
            <Edit3 size={12} /> Edit
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs mb-3">
          <div className="p-2.5 bg-[#faf4e1] rounded-[4px] border border-[#111111]">
            <span className="text-[10px] text-gray-600 block font-mono">REGISTRATION NO.</span>
            <span className="font-mono font-bold text-sm text-[#0055cc]">
              {data.regNumber || 'Not specified'}
            </span>
          </div>
          <div className="p-2.5 bg-[#faf4e1] rounded-[4px] border border-[#111111]">
            <span className="text-[10px] text-gray-600 block font-mono">BATCH</span>
            <span className="font-bold text-sm text-[#111111]">{data.batch || '—'}</span>
          </div>
          <div className="p-2.5 bg-[#faf4e1] rounded-[4px] border border-[#111111]">
            <span className="text-[10px] text-gray-600 block font-mono">CLASS / SECTION</span>
            <span className="font-bold text-sm text-[#111111]">{data.section || '—'}</span>
          </div>
          <div className="p-2.5 bg-[#faf4e1] rounded-[4px] border border-[#111111]">
            <span className="text-[10px] text-gray-600 block font-mono">UMS SYNC STATUS</span>
            <span className="font-bold text-xs text-emerald-700 flex items-center gap-1 mt-0.5">
              {data.umsImported ? '✓ UMS Verified' : 'Manual Entry'}
            </span>
          </div>
        </div>

        {data.cgpa && (
          <div className="flex items-center gap-4 text-xs font-mono text-gray-600 pt-1">
            <span>CGPA (Demo): <strong className="text-emerald-700">{data.cgpa}</strong></span>
            <span>Attendance (Demo): <strong className="text-emerald-700">{data.attendance}</strong></span>
          </div>
        )}
      </div>

      {/* ── Section 3: Enrolled Subjects Card ───────────────── */}
      <div className="p-4 sm:p-6 md:p-8 rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111]">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-4">
          <h3 className="font-bold text-sm text-[#111111] flex items-center gap-2" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
            <BookOpen size={16} />
            <span>3. Enrolled Subjects ({data.enrolledSubjects?.length || 0})</span>
          </h3>
          <button
            type="button"
            onClick={() => onJumpToStep(2)}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0055cc] hover:underline cursor-pointer"
          >
            <Edit3 size={12} /> Add / Remove
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {data.enrolledSubjects?.map((sub) => (
            <div
              key={sub.code}
              className="p-2.5 rounded-[4px] border border-neutral-300 bg-neutral-50 flex items-center justify-between"
            >
              <div>
                <span className="font-mono text-xs font-bold text-[#0055cc] mr-2">{sub.code}</span>
                <span className="text-xs font-bold text-[#111111]">{sub.name}</span>
              </div>
              <span className="text-[10px] text-gray-500 font-mono shrink-0 ml-2">
                {sub.faculty || 'Faculty'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Navigation Actions ──────────────────────────────── */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t-2 border-[#111111]">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="w-full sm:w-auto px-5 h-[48px] rounded-[6px] border-2 border-[#111111] bg-white text-[#111111] font-bold text-sm shadow-[2px_2px_0px_#111111] hover:bg-neutral-100 transition-all cursor-pointer disabled:opacity-50 text-center"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          ← Back to UMS Step
        </button>

        <button
          type="button"
          onClick={onComplete}
          disabled={isSubmitting}
          className="w-full sm:w-auto px-8 h-[48px] rounded-[6px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] font-black text-sm shadow-[3px_3px_0px_#111111] hover:shadow-[4px_4px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Saving Student Profile...</span>
            </>
          ) : (
            <>
              <span>Complete Setup & Enter UNSTUCK</span>
              <span>✓</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export default ReviewStep
