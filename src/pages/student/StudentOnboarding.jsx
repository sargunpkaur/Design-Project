/**
 * StudentOnboarding.jsx — Multi-step student onboarding experience
 *
 * Requirements:
 *  - Step 1: Personal Information
 *  - Step 2: Academic Information
 *  - Step 3: UMS Information (Demo Only)
 *  - Step 4: Review Profile
 *  - Clear progress indicator
 *  - Form validation on each step
 *  - Back / Continue navigation
 *  - Persistent storage in AuthContext & localStorage
 *  - Redirects to /student dashboard upon completion
 */

import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, Check, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import UnstuckLogo from '../../components/common/UnstuckLogo'
import PersonalInfoStep from '../../components/student/onboarding/PersonalInfoStep'
import AcademicInfoStep from '../../components/student/onboarding/AcademicInfoStep'
import UMSImportStep from '../../components/student/onboarding/UMSImportStep'
import ReviewStep from '../../components/student/onboarding/ReviewStep'
import { SAMPLE_STUDENT_PROFILE } from '../../data/mockStudentProfile'

const STEPS = [
  { id: 1, title: 'Personal Info', desc: 'Identity & College' },
  { id: 2, title: 'Academic Record', desc: 'Batch, Section & Courses' },
  { id: 3, title: 'UMS Import', desc: 'Simulated Portal Sync' },
  { id: 4, title: 'Review Profile', desc: 'Verification & Finalize' },
]

export function StudentOnboarding() {
  const { user, studentProfile, saveStudentProfile, logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isEditMode = searchParams.get('mode') === 'edit'

  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Initialize form state from existing studentProfile or defaults
  const [formData, setFormData] = useState(() => {
    if (studentProfile) {
      return { ...studentProfile }
    }
    return {
      fullName: user?.name || '',
      avatarKey: 'avatar-blue',
      avatarUrl: null,
      university: 'Apex Institute of Science & Technology',
      programme: 'B.Tech (Bachelor of Technology)',
      department: 'Computer Science & Engineering',
      currentYear: '3rd Year',
      currentSemester: 'Semester 5',
      regNumber: '',
      batch: '2024–2028',
      section: 'CSE-3A',
      cgpa: null,
      attendance: null,
      enrolledSubjects: [
        { code: 'CS201', name: 'Data Structures', department: 'Computer Science', faculty: 'Prof. Meera Nair' },
        { code: 'CS301', name: 'Operating Systems', department: 'Computer Science', faculty: 'Prof. Ramesh Kumar' },
        { code: 'CS302', name: 'Database Management Systems', department: 'Computer Science', faculty: 'Prof. Sanjay Patel' },
      ],
      umsImported: false,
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
      // Simulate brief network delay for polish
      await new Promise((r) => setTimeout(r, 600))

      const profilePayload = {
        ...formData,
        email: user?.email,
        onboardingCompleted: true,
        stats: formData.stats || SAMPLE_STUDENT_PROFILE.stats,
        questions: formData.questions || SAMPLE_STUDENT_PROFILE.questions,
        answers: formData.answers || SAMPLE_STUDENT_PROFILE.answers,
        recentActivity: formData.recentActivity || SAMPLE_STUDENT_PROFILE.recentActivity,
      }

      saveStudentProfile(profilePayload)
      navigate('/student', { replace: true })
    } catch (err) {
      console.error('Error saving profile:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col justify-between"
      style={{
        background: '#faf4e1',
        fontFamily: '"DM Sans", sans-serif',
      }}
    >
      {/* ── Top Navigation Bar ──────────────────────────────── */}
      <header
        className="px-4 sm:px-8 py-3.5 border-b-2 border-[#111111] flex items-center justify-between"
        style={{ background: '#c6f135' }}
      >
        <div className="flex items-center gap-3">
          <Link to="/" title="UNSTUCK Home">
            <UnstuckLogo size="sm" variant="dark" />
          </Link>
          <span className="hidden sm:inline-block font-mono text-xs font-black uppercase px-2 py-0.5 rounded-[3px] bg-[#111111] text-[#c6f135]">
            Student Onboarding
          </span>
        </div>

        <div className="flex items-center gap-3">
          {isEditMode ? (
            <Link
              to="/student/profile"
              className="text-xs font-bold text-[#111111] hover:underline flex items-center gap-1"
            >
              <ArrowLeft size={14} /> Back to Profile
            </Link>
          ) : (
            <span className="text-xs font-bold text-[#111111] font-mono">
              Welcome, {user?.name?.split(' ')[0] || 'Student'}!
            </span>
          )}

          <button
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] border-2 border-[#111111] bg-white text-[#111111] text-xs font-bold shadow-[2px_2px_0px_#111111] hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <LogOut size={12} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* ── Main Onboarding Container ───────────────────────── */}
      <main className="flex-1 onboarding-container py-6 sm:py-10">
        {/* Onboarding Heading */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-[#111111] bg-white text-[11px] font-bold text-[#111111] shadow-[2px_2px_0px_#111111] mb-2 font-mono">
            <ShieldCheck size={13} className="text-emerald-700" />
            <span>Stage 3 · Academic Onboarding & Profile Setup</span>
          </div>
          <h1
            className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111111] tracking-tight"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            {isEditMode ? 'Edit Academic Profile' : 'Set Up Your Student Profile'}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1 max-w-lg mx-auto">
            Connect your university, coursework, and peers so you can ask doubts and never stay stuck.
          </p>
        </div>

        {/* ── Progress Stepper Indicator ──────────────────────── */}
        <div className="mb-6 sm:mb-8 p-4 sm:p-5 rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111]">
          {/* Stepper Steps Row */}
          <div className="grid grid-cols-4 gap-1 sm:gap-3 md:gap-4">
            {STEPS.map((s) => {
              const isPast = currentStep > s.id
              const isCurrent = currentStep === s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => isPast && handleJumpToStep(s.id)}
                  disabled={!isPast && !isCurrent}
                  className={`flex flex-col items-center text-center p-2 rounded-[5px] transition-all ${
                    isPast
                      ? 'cursor-pointer hover:bg-neutral-100'
                      : isCurrent
                      ? 'bg-[#c6f135]/30 border border-[#111111]'
                      : 'opacity-40 cursor-not-allowed'
                  }`}
                >
                  <div
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 flex items-center justify-center font-mono font-bold text-xs mb-1 transition-colors ${
                      isPast
                        ? 'bg-[#111111] text-[#c6f135] border-[#111111]'
                        : isCurrent
                        ? 'bg-[#c6f135] text-[#111111] border-[#111111] ring-2 ring-[#c6f135]'
                        : 'bg-white text-gray-500 border-gray-300'
                    }`}
                  >
                    {isPast ? <Check size={13} strokeWidth={3} /> : s.id}
                  </div>
                  <span
                    className="font-bold text-[11px] sm:text-xs md:text-sm text-[#111111] leading-tight truncate w-full"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    {s.title}
                  </span>
                  <span className="hidden sm:inline text-[9px] md:text-xs text-gray-500 font-mono mt-0.5 truncate w-full">
                    {s.desc}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Progress Bar Bar */}
          <div className="w-full h-1.5 bg-neutral-100 rounded-full mt-3 overflow-hidden border border-neutral-300">
            <div
              className="h-full bg-[#111111] transition-all duration-300"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* ── Active Step Component ───────────────────────────── */}
        <div className="w-full">
          {currentStep === 1 && (
            <PersonalInfoStep data={formData} onChange={setFormData} onNext={handleNext} />
          )}

          {currentStep === 2 && (
            <AcademicInfoStep
              data={formData}
              onChange={setFormData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 3 && (
            <UMSImportStep
              data={formData}
              onChange={setFormData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 4 && (
            <ReviewStep
              data={formData}
              onJumpToStep={handleJumpToStep}
              onComplete={handleComplete}
              onBack={handleBack}
              isSubmitting={isSubmitting}
            />
          )}
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="w-full text-center py-4 text-xs font-mono text-gray-500 border-t border-black/10">
        UNSTUCK · Stage 3 · Every question has a way forward.
      </footer>
    </div>
  )
}

export default StudentOnboarding
