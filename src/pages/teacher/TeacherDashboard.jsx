/**
 * TeacherDashboard.jsx — Teacher Portal Overview (/teacher)
 * Dynamically reflects the signed-in teacher's onboarded profile, assigned courses, and sections.
 */
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { getStoredQuestions } from '../../data/mockQuestions'
import { TEACHER_ENGAGEMENT_ANALYTICS } from '../../data/mockTeacherData'
import {
  MessageSquare,
  Clock,
  Sparkles,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Calendar,
  ChevronRight,
  FolderOpen,
  TrendingUp,
} from 'lucide-react'

export default function TeacherDashboard() {
  const { user, teacherProfile } = useAuth()

  const assignedCourses = useMemo(() => {
    return teacherProfile?.assignedCourses || []
  }, [teacherProfile])

  const assignedCodes = useMemo(() => {
    return new Set(assignedCourses.map((c) => c.code))
  }, [assignedCourses])

  const totalSections = useMemo(() => {
    return assignedCourses.reduce((sum, c) => sum + (c.sections?.length || 0), 0)
  }, [assignedCourses])

  // Load questions scoped strictly to teacher's assigned courses
  const questions = useMemo(() => {
    try {
      const all = getStoredQuestions()
      return all.filter((q) => assignedCodes.has(q.subjectCode))
    } catch {
      return []
    }
  }, [assignedCodes])

  // Dynamic statistics based on assigned courses
  const stats = useMemo(() => {
    const total = questions.length
    const unanswered = questions.filter((q) => (q.answers?.length || 0) === 0).length
    const answered = questions.filter((q) => (q.answers?.length || 0) > 0).length
    const verified = questions.filter(
      (q) => q.hasFacultyVerified || q.answers?.some((a) => a.isFacultyVerified)
    ).length

    return [
      {
        id: 'total',
        label: 'Total Doubts Received',
        value: total,
        subtitle: `Across ${assignedCourses.length} assigned ${assignedCourses.length === 1 ? 'course' : 'courses'}`,
        color: '#fde98e',
        borderColor: '#e2cf70',
        textColor: '#2c2c2c',
        icon: MessageSquare,
      },
      {
        id: 'unanswered',
        label: 'Unanswered Doubts',
        value: unanswered,
        subtitle: 'Awaiting faculty or peer answer',
        color: '#f7c5d0',
        borderColor: '#dfa6b4',
        textColor: '#2c2c2c',
        icon: HelpCircle,
      },
      {
        id: 'answered',
        label: 'Answered Discussions',
        value: answered,
        subtitle: 'Peer and faculty solutions',
        color: '#b8d8b0',
        borderColor: '#97be8e',
        textColor: '#1c3821',
        icon: CheckCircle2,
      },
      {
        id: 'verified',
        label: 'Faculty Verified Solutions',
        value: verified,
        subtitle: 'Syllabus approved solutions',
        color: '#a8cce4',
        borderColor: '#88afcb',
        textColor: '#1e3a5f',
        icon: Sparkles,
      },
      {
        id: 'response-time',
        label: 'Avg Response Time (Demo)',
        value: TEACHER_ENGAGEMENT_ANALYTICS.averageResponseTimeHours,
        subtitle: 'Prototype metric',
        color: '#e9d5ff',
        borderColor: '#cbb2e8',
        textColor: '#3b2554',
        icon: Clock,
      },
    ]
  }, [questions, assignedCourses.length])

  // Recent unresolved / urgent questions from assigned courses
  const openQuestions = useMemo(() => {
    return questions
      .filter((q) => (q.answers?.length || 0) === 0 || q.priority === 'urgent')
      .slice(0, 4)
  }, [questions])

  const facultyName = teacherProfile?.fullName || user?.name || 'Faculty Member'
  const department = teacherProfile?.department || 'Academic Department'
  const designation = teacherProfile?.designation || 'Instructor'

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* ── 1. Welcome & Semester Banner ───────────────────────── */}
      <div className="rounded-[12px] border border-black/10 bg-white p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#faf9f6] border border-black/10 text-xs font-mono font-medium text-neutral-600 mb-3 max-w-full flex-wrap">
              <Calendar size={13} className="text-neutral-500 shrink-0" />
              <span className="[overflow-wrap:anywhere]">{designation} · {department}</span>
            </div>
            <h1
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2c2c2c] tracking-tight mb-2 [overflow-wrap:anywhere]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Welcome back, {facultyName}
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 max-w-2xl leading-relaxed">
              You are instructing <strong>{assignedCourses.length} assigned {assignedCourses.length === 1 ? 'course' : 'courses'}</strong> across{' '}
              <strong>{totalSections} {totalSections === 1 ? 'section' : 'sections'}</strong>.
              Review student doubts, verify peer solutions, and share syllabus resources.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <Link
              to="/teacher/questions"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#22252a] text-white text-xs sm:text-sm font-semibold hover:bg-neutral-800 transition-colors shadow-xs"
            >
              <span>Open Question Inbox</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#fde98e]/20 blur-2xl pointer-events-none" />
      </div>

      {/* ── 2. Statistics Cards Row ────────────────────────────── */}
      <section aria-label="Faculty Academic Metrics">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold font-mono uppercase tracking-wider text-neutral-500">
            Academic Overview Metrics
          </h2>
          <span className="text-xs text-neutral-400 font-mono">Scoped to your courses</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {stats.map((s) => {
            const Icon = s.icon
            return (
              <div
                key={s.id}
                className="rounded-[10px] p-5 flex flex-col justify-between border transition-all hover:shadow-xs"
                style={{
                  background: s.color,
                  borderColor: s.borderColor,
                  color: s.textColor,
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider font-mono opacity-80">
                    {s.label}
                  </span>
                  <Icon size={18} className="shrink-0 opacity-80" />
                </div>

                <div className="my-2">
                  <div
                    className="text-3xl font-bold tracking-tight"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    {s.value}
                  </div>
                </div>

                <p className="text-[11px] font-medium opacity-75 mt-auto truncate">
                  {s.subtitle}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── 3. Two Column Area: Doubts Needing Review & Subjects ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): Doubts Needing Review */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="rounded-[12px] border border-black/10 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} className="text-[#dfa6b4]" />
                <h3
                  className="font-bold text-base text-[#2c2c2c]"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  Student Doubts Requiring Review
                </h3>
              </div>
              <Link
                to="/teacher/questions"
                className="text-xs font-semibold text-[#1e3a5f] hover:underline flex items-center gap-1"
              >
                <span>View all</span>
                <ChevronRight size={13} />
              </Link>
            </div>

            {openQuestions.length === 0 ? (
              <div className="p-8 text-center text-neutral-500">
                <CheckCircle2 size={32} className="mx-auto mb-2 text-[#97be8e]" />
                <p className="text-sm font-semibold">No pending urgent or unanswered doubts!</p>
                <p className="text-xs text-neutral-400 mt-1">
                  All active questions across your assigned courses have responses.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {openQuestions.map((q) => (
                  <Link
                    key={q.id}
                    to={`/teacher/questions?q=${q.id}`}
                    className="p-3.5 rounded-[8px] border border-neutral-200 bg-[#faf9f6] hover:bg-white hover:border-neutral-300 transition-all flex flex-col gap-2 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-[#22252a] text-[#b8d8b0]">
                          {q.subjectCode}
                        </span>
                        <span className="text-xs text-neutral-500 font-medium">
                          {q.subjectName}
                        </span>
                      </div>
                      {q.priority === 'urgent' && (
                        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-red-100 text-red-700 border border-red-200">
                          Urgent Priority
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-semibold text-[#2c2c2c] group-hover:text-[#1e3a5f] transition-colors line-clamp-1">
                      {q.title}
                    </h4>

                    <div className="flex items-center justify-between text-xs text-neutral-400 pt-1 font-mono">
                      <span>Asked by {q.author?.name || 'Student'}</span>
                      <span className="flex items-center gap-1 text-[#1e3a5f] font-semibold font-sans">
                        <span>Answer Doubt</span>
                        <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (5 cols): Assigned Courses & Quick Links ─ */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="rounded-[12px] border border-black/10 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <BookOpen size={18} className="text-[#88afcb]" />
                <h3
                  className="font-bold text-base text-[#2c2c2c]"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  My Course Channels ({assignedCourses.length})
                </h3>
              </div>
              <Link
                to="/teacher/subjects"
                className="text-xs font-semibold text-[#1e3a5f] hover:underline"
              >
                Manage
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              {assignedCourses.map((course) => {
                const subDoubts = questions.filter((q) => q.subjectCode === course.code).length
                const secNames = (course.sections || []).map((s) => s.sectionName).join(', ') || 'Assigned'
                return (
                  <div
                    key={course.code}
                    className="p-3 rounded-[8px] bg-[#faf9f6] border border-neutral-200 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono text-[#2c2c2c]">
                          {course.code}
                        </span>
                        <span className="text-xs font-medium text-neutral-700 truncate">
                          {course.name}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
                        {secNames} · {course.semester}
                      </p>
                    </div>

                    <Link
                      to={`/teacher/questions?subject=${course.code}`}
                      className="text-xs font-semibold font-mono px-2.5 py-1 rounded bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-700 shrink-0"
                    >
                      {subDoubts} {subDoubts === 1 ? 'doubt' : 'doubts'}
                    </Link>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-[12px] border border-black/10 bg-[#faf9f6] p-5 shadow-xs flex flex-col gap-3">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-neutral-500">
              Quick Faculty Actions
            </span>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/teacher/resources"
                className="p-3 rounded-[8px] bg-white border border-neutral-200 hover:border-neutral-300 hover:shadow-xs transition-all flex flex-col gap-1.5"
              >
                <FolderOpen size={18} className="text-[#88afcb]" />
                <span className="text-xs font-bold text-[#2c2c2c]">Upload Resource</span>
                <span className="text-[10px] text-neutral-400">PDF, slides, notes</span>
              </Link>

              <Link
                to="/teacher/engagement"
                className="p-3 rounded-[8px] bg-white border border-neutral-200 hover:border-neutral-300 hover:shadow-xs transition-all flex flex-col gap-1.5"
              >
                <TrendingUp size={18} className="text-[#97be8e]" />
                <span className="text-xs font-bold text-[#2c2c2c]">Analytics</span>
                <span className="text-[10px] text-neutral-400">Student activity</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
