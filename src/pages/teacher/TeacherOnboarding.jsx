/**
 * TeacherOnboarding.jsx — Multi-step Teacher Academic Onboarding (/teacher/onboarding)
 * Visual Identity:
 * - Warm Ivory background (#faf9f6)
 * - Dark Charcoal header & progress stepper (#22252a)
 * - Soft pastel accents (yellow, soft blue, pink, sage green)
 * - 4 Steps: Faculty Info -> Select Courses Taught -> Assign Classes/Sections -> Review & Complete
 */
import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Check, LogOut, ArrowLeft, GraduationCap } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import FacultyInfoStep from '../../components/teacher/onboarding/FacultyInfoStep'
import CourseSelectionStep from '../../components/teacher/onboarding/CourseSelectionStep'
import SectionAssignmentStep from '../../components/teacher/onboarding/SectionAssignmentStep'
import TeacherReviewStep from '../../components/teacher/onboarding/TeacherReviewStep'

const STEPS = [
  { id: 1, title: 'Faculty Info', desc: 'Profile & Dept' },
  { id: 2, title: 'Select Courses', desc: 'Course Catalogue' },
  { id: 3, title: 'Assign Sections', desc: 'Batches & Times' },
  { id: 4, title: 'Review & Finish', desc: 'Confirm Setup' },
]

export function TeacherOnboarding() {
  const { user, teacherProfile, saveTeacherProfile, logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isEditMode = searchParams.get('mode') === 'edit'

  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState(() => {
    if (teacherProfile) {
      return { ...teacherProfile }
    }
    return {
      fullName: user?.name || '',
      email: user?.email || '',
      facultyId: '',
      department: 'Computer Science & Engineering',
      designation: 'Assistant Professor',
      officeRoom: '',
      officeHours: '',
      assignedCourses: [],
    }
  })

  const handleNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, 4))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleJumpToStep = (stepNumber) => {
    setCurrentStep(stepNumber)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleComplete = async () => {
    setIsSubmitting(true)
    try {
      await new Promise((r) => setTimeout(r, 350))
      const payload = {
        ...formData,
        email: (formData.email || user?.email || '').trim().toLowerCase(),
        onboardingCompleted: true,
      }
      saveTeacherProfile(payload)
      navigate(isEditMode ? '/teacher/subjects' : '/teacher', { replace: true })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col justify-between text-[#2c2c2c]"
      style={{
        background: '#faf9f6',
        fontFamily: '"DM Sans", sans-serif',
      }}
    >
      {/* ── Charcoal Faculty Top Bar ──────────────────────────── */}
      <header
        className="px-4 sm:px-8 py-3.5 border-b border-black/10 flex items-center justify-between"
        style={{ background: '#22252a' }}
      >
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <span
              className="font-bold text-lg sm:text-xl text-white tracking-tight"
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
          </Link>
          <span className="hidden sm:inline-block text-xs font-mono text-white/60">
            Academic Onboarding
          </span>
        </div>

        <div className="flex items-center gap-3">
          {isEditMode ? (
            <Link
              to="/teacher/subjects"
              className="text-xs font-semibold text-white/80 hover:text-white flex items-center gap-1"
            >
              <ArrowLeft size={14} /> Back to Dashboard
            </Link>
          ) : (
            <span className="hidden sm:inline text-xs text-white/70 font-mono">
              {user?.email}
            </span>
          )}

          <button
            onClick={() => {
              logout()
              navigate('/login', { replace: true })
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut size={13} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      {/* ── Main Centered Onboarding Wrapper ─────────────────── */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Heading */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-black/10 text-xs font-mono text-neutral-600 mb-3 shadow-xs">
            <GraduationCap size={14} className="text-[#1e3a5f]" />
            <span>Faculty Course & Section Setup · Demonstration Prototype</span>
          </div>
          <h1
            className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#2c2c2c] tracking-tight"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            {isEditMode ? 'Manage Teaching Assignments' : 'Set Up Your Faculty Workspace'}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1.5 max-w-xl mx-auto">
            Select the university courses you teach and assign class sections so your Question Inbox and analytics match your actual teaching load.
          </p>
        </div>

        {/* ── Progress Stepper ───────────────────────────────── */}
        <div className="mb-6 sm:mb-8 p-4 sm:p-5 rounded-[12px] border border-black/10 bg-white shadow-xs">
          <div className="grid grid-cols-4 gap-1 sm:gap-3">
            {STEPS.map((s) => {
              const isPast = currentStep > s.id
              const isCurrent = currentStep === s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => isPast && handleJumpToStep(s.id)}
                  disabled={!isPast && !isCurrent}
                  className={`flex flex-col items-center text-center p-2 rounded-[8px] transition-all ${
                    isPast
                      ? 'cursor-pointer hover:bg-[#faf9f6]'
                      : isCurrent
                      ? 'bg-[#faf9f6] border border-black/10'
                      : 'opacity-45 cursor-not-allowed'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-xs mb-1.5 transition-colors ${
                      isPast
                        ? 'bg-[#b8d8b0] text-[#1c3821]'
                        : isCurrent
                        ? 'bg-[#22252a] text-white'
                        : 'bg-neutral-100 text-neutral-500 border border-neutral-200'
                    }`}
                  >
                    {isPast ? <Check size={13} strokeWidth={3} /> : s.id}
                  </div>
                  <span
                    className="font-bold text-[11px] sm:text-xs md:text-sm text-[#2c2c2c] leading-tight truncate w-full"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    {s.title}
                  </span>
                  <span className="hidden sm:inline text-[10px] text-neutral-400 font-mono mt-0.5 truncate w-full">
                    {s.desc}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="w-full h-1.5 bg-neutral-100 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-[#22252a] transition-all duration-300"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* ── Active Step Panel ──────────────────────────────── */}
        <div className="w-full">
          {currentStep === 1 && (
            <FacultyInfoStep
              data={formData}
              onChange={setFormData}
              onNext={handleNext}
            />
          )}

          {currentStep === 2 && (
            <CourseSelectionStep
              data={formData}
              onChange={setFormData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 3 && (
            <SectionAssignmentStep
              data={formData}
              onChange={setFormData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 4 && (
            <TeacherReviewStep
              data={formData}
              onJumpToStep={handleJumpToStep}
              onComplete={handleComplete}
              onBack={handleBack}
              isSubmitting={isSubmitting}
            />
          )}
        </div>
      </main>

      <footer className="px-6 py-4 border-t border-black/5 text-center text-xs text-neutral-400 font-mono">
        UNSTUCK Faculty Administration · Demonstration Prototype
      </footer>
    </div>
  )
}

export default TeacherOnboarding
