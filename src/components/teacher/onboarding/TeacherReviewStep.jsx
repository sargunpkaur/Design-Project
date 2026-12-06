/**
 * TeacherReviewStep.jsx — Step 4 of Teacher Onboarding
 * Displays faculty summary, selected courses, and assigned classes/sections with Edit buttons.
 */
import {
  CheckCircle2,
  Edit2,
  ArrowLeft,
  User,
  BookOpen,
  Info,
} from 'lucide-react'

export function TeacherReviewStep({
  data,
  onJumpToStep,
  onComplete,
  onBack,
  isSubmitting,
}) {
  const assignedCourses = data.assignedCourses || []
  const totalSections = assignedCourses.reduce(
    (sum, c) => sum + (c.sections?.length || 0),
    0
  )

  return (
    <div className="rounded-[12px] border border-black/10 bg-white p-5 sm:p-8 shadow-xs flex flex-col gap-6">
      {/* Header */}
      <div className="border-b border-neutral-100 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-full"
            style={{ background: '#b8d8b0', color: '#1c3821' }}
          >
            Step 4 of 4
          </span>
          <span className="text-xs font-mono text-neutral-400">Final Verification</span>
        </div>
        <h2
          className="text-xl sm:text-2xl font-bold text-[#2c2c2c] tracking-tight"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          Review & Complete Setup
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 mt-1">
          Verify your faculty details and course sections before entering your Teacher Dashboard.
        </p>
      </div>

      {/* Prototype Persistence Notice */}
      <div className="p-3.5 rounded-[8px] bg-[#faf9f6] border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
        <Info size={16} className="shrink-0 text-amber-600 mt-0.5" />
        <div>
          <strong className="font-semibold">Prototype Demonstration Storage:</strong>{' '}
          Your faculty profile and teaching assignments are stored locally in your browser (with architecture ready for institutional Supabase synchronization) and can be updated anytime from <em>My Subjects</em> or <em>Settings</em>.
        </div>
      </div>

      {/* Section 1: Faculty Information */}
      <div className="rounded-[10px] border border-neutral-200 bg-[#faf9f6] p-4 sm:p-5">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <User size={16} className="text-[#1e3a5f]" />
            <h3 className="font-bold text-sm text-[#2c2c2c]">Faculty Information</h3>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(1)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e3a5f] hover:underline cursor-pointer"
          >
            <Edit2 size={12} />
            <span>Edit</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase text-neutral-400 block">Full Name</span>
            <span className="font-semibold text-[#2c2c2c] [overflow-wrap:anywhere]">{data.fullName}</span>
          </div>
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase text-neutral-400 block">Institutional Email</span>
            <span className="font-mono text-[#2c2c2c] [overflow-wrap:anywhere]">{data.email}</span>
          </div>
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase text-neutral-400 block">Faculty / Employee ID</span>
            <span className="font-mono font-bold text-[#2c2c2c] [overflow-wrap:anywhere]">{data.facultyId}</span>
          </div>
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase text-neutral-400 block">Department</span>
            <span className="text-[#2c2c2c] [overflow-wrap:anywhere]">{data.department}</span>
          </div>
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase text-neutral-400 block">Designation</span>
            <span className="text-[#2c2c2c] [overflow-wrap:anywhere]">{data.designation}</span>
          </div>
        </div>
      </div>

      {/* Section 2 & 3: Selected Courses & Assigned Classes */}
      <div className="rounded-[10px] border border-neutral-200 bg-[#faf9f6] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 flex-wrap pb-3 mb-4 border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-[#1c3821]" />
            <h3 className="font-bold text-sm text-[#2c2c2c]">
              Selected Courses ({assignedCourses.length}) & Sections ({totalSections})
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onJumpToStep(2)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e3a5f] hover:underline cursor-pointer"
            >
              <Edit2 size={12} />
              <span>Edit Courses</span>
            </button>
            <button
              type="button"
              onClick={() => onJumpToStep(3)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e3a5f] hover:underline cursor-pointer"
            >
              <Edit2 size={12} />
              <span>Edit Sections</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {assignedCourses.map((course) => (
            <div
              key={course.code}
              className="p-4 rounded-[8px] bg-white border border-neutral-200 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#22252a] text-[#b8d8b0]">
                    {course.code}
                  </span>
                  <span className="font-bold text-sm text-[#2c2c2c]">{course.name}</span>
                </div>
                <span className="text-[11px] font-mono text-neutral-500">
                  {course.department} · {course.programme}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {(course.sections || []).map((sec) => (
                  <div
                    key={sec.id}
                    className="p-2.5 rounded-[6px] bg-[#faf9f6] border border-neutral-200 text-xs flex flex-col gap-0.5"
                  >
                    <div className="flex items-center justify-between font-semibold text-[#2c2c2c]">
                      <span>{sec.sectionName}</span>
                      <span className="font-mono text-[10px] text-neutral-500">
                        Batch {sec.batch}
                      </span>
                    </div>
                    <span className="text-[11px] text-neutral-600">{sec.academicYear}</span>
                    {(sec.schedule || sec.classroom) && (
                      <span className="text-[11px] text-neutral-400 font-mono">
                        {[sec.schedule, sec.classroom].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="pt-4 border-t border-neutral-100 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] border border-neutral-300 bg-white text-[#2c2c2c] text-xs sm:text-sm font-semibold hover:bg-neutral-50 transition-colors cursor-pointer"
        >
          <ArrowLeft size={15} />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onComplete}
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[8px] bg-[#22252a] text-white text-xs sm:text-sm font-semibold hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs disabled:opacity-60"
        >
          <CheckCircle2 size={16} className="text-[#b8d8b0]" />
          <span>{isSubmitting ? 'Saving Setup...' : 'Complete Setup'}</span>
        </button>
      </div>
    </div>
  )
}

export default TeacherReviewStep
