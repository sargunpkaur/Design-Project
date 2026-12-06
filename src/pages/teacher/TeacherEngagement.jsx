/**
 * TeacherEngagement.jsx — Student Engagement & Coursework Analytics (/teacher/engagement)
 * Reflects the teacher's assigned courses and sections alongside clearly labeled demonstration analytics.
 */
import { useMemo } from 'react'
import { useAuth } from '../../context/useAuth'
import { TEACHER_ENGAGEMENT_ANALYTICS } from '../../data/mockTeacherData'
import { getStoredQuestions } from '../../data/mockQuestions'
import {
  BarChart3,
  TrendingUp,
  Clock,
  Award,
  Users,
  Sparkles,
  Info,
} from 'lucide-react'

const PASTEL_BARS = ['#f7c5d0', '#fde98e', '#b8d8b0', '#a8cce4', '#e9d5ff']

export default function TeacherEngagement() {
  const { teacherProfile } = useAuth()
  const data = TEACHER_ENGAGEMENT_ANALYTICS

  const assignedCourses = useMemo(() => {
    return teacherProfile?.assignedCourses || []
  }, [teacherProfile])

  const assignedCodes = useMemo(() => {
    return new Set(assignedCourses.map((c) => c.code))
  }, [assignedCourses])

  const questions = useMemo(() => {
    try {
      return getStoredQuestions().filter((q) => assignedCodes.has(q.subjectCode))
    } catch {
      return []
    }
  }, [assignedCodes])

  // Channel breakdown computed dynamically from assigned courses + live questions
  const channelBreakdown = useMemo(() => {
    const items = assignedCourses.map((course, index) => {
      const courseQs = questions.filter((q) => q.subjectCode === course.code)
      const verified = courseQs.filter(
        (q) => q.hasFacultyVerified || q.answers?.some((a) => a.isFacultyVerified)
      ).length
      const secCount = course.sections?.length || 1
      return {
        code: course.code,
        name: course.name,
        sectionsCount: secCount,
        questionsCount: courseQs.length,
        verifiedCount: verified,
        color: PASTEL_BARS[index % PASTEL_BARS.length],
      }
    })
    return items
  }, [assignedCourses, questions])

  const maxCourseDoubts = Math.max(1, ...channelBreakdown.map((c) => c.questionsCount))

  // Topic/Concept breakdown derived from questions in teacher's assigned courses
  const frequentConcepts = useMemo(() => {
    const map = {}
    questions.forEach((q) => {
      const key = `${q.topic || 'Coursework'}__${q.subjectCode}`
      if (!map[key]) {
        map[key] = {
          name: q.topic || 'General Discussion',
          subject: q.subjectCode,
          doubts: 0,
          avgResolution: '2.1 hrs (Demo)',
        }
      }
      map[key].doubts += 1
    })
    const live = Object.values(map).sort((a, b) => b.doubts - a.doubts).slice(0, 5)
    return live.length > 0 ? live : data.frequentConcepts
  }, [questions, data.frequentConcepts])

  const totalSections = assignedCourses.reduce((sum, c) => sum + (c.sections?.length || 0), 0)
  const verificationRate = questions.length > 0
    ? `${Math.round((questions.filter((q) => q.hasFacultyVerified || q.answers?.some((a) => a.isFacultyVerified)).length / questions.length) * 100)}%`
    : data.facultyVerificationRate

  const maxWeeklyCount = Math.max(...data.weeklyVolume.map((w) => w.count))

  return (
    <div className="flex flex-col gap-6">
      {/* ── Page Header ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/10">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1
              className="text-2xl sm:text-3xl font-bold text-[#2c2c2c] tracking-tight"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Student Academic Engagement Analytics
            </h1>
            <span
              className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-full"
              style={{ background: '#b8d8b0', color: '#1c3821' }}
            >
              {assignedCourses.length} {assignedCourses.length === 1 ? 'Course' : 'Courses'} · {totalSections} {totalSections === 1 ? 'Section' : 'Sections'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600">
            Track doubt resolution and topic activity across your assigned courses and sections.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-amber-50 border border-amber-200 text-amber-800 text-xs font-mono shrink-0">
          <Info size={13} />
          <span>Prototype Demonstration Analytics</span>
        </div>
      </div>

      {/* ── Key Efficiency Stat Cards ──────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[10px] p-5 bg-[#faf9f6] border border-neutral-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold uppercase text-neutral-500">
              Avg Turnaround (Demo)
            </span>
            <Clock size={16} className="text-[#88afcb]" />
          </div>
          <div
            className="text-2xl sm:text-3xl font-bold text-[#2c2c2c]"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            {data.averageResponseTimeHours}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1 font-mono">
            Simulated faculty response speed
          </p>
        </div>

        <div className="rounded-[10px] p-5 bg-[#faf9f6] border border-neutral-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold uppercase text-neutral-500">
              Verified Rate (Live)
            </span>
            <Sparkles size={16} className="text-[#97be8e]" />
          </div>
          <div
            className="text-2xl sm:text-3xl font-bold text-[#2c2c2c]"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            {verificationRate}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1 font-mono">
            Across {questions.length} course doubts
          </p>
        </div>

        <div className="rounded-[10px] p-5 bg-[#faf9f6] border border-neutral-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold uppercase text-neutral-500">
              Assigned Sections
            </span>
            <Users size={16} className="text-[#f7c5d0]" />
          </div>
          <div
            className="text-2xl sm:text-3xl font-bold text-[#2c2c2c]"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            {totalSections}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1 font-mono">
            Across {assignedCourses.length} assigned subjects
          </p>
        </div>

        <div className="rounded-[10px] p-5 bg-[#faf9f6] border border-neutral-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold uppercase text-neutral-500">
              Satisfaction (Demo)
            </span>
            <Award size={16} className="text-[#fde98e]" />
          </div>
          <div
            className="text-2xl sm:text-3xl font-bold text-[#2c2c2c]"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            {data.satisfactionScore}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1 font-mono">
            Prototype feedback rating
          </p>
        </div>
      </div>

      {/* ── Visual Charts Grid ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-[12px] border border-black/10 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-neutral-100">
              <h2
                className="font-bold text-base text-[#2c2c2c] flex items-center gap-2"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                <TrendingUp size={16} className="text-[#1e3a5f]" />
                <span>Weekly Doubt Volume Trajectory (Demo)</span>
              </h2>
              <span className="text-[10px] font-mono text-neutral-400">Simulated Trend</span>
            </div>
            <p className="text-xs text-neutral-500 mb-6">
              Illustrative distribution of incoming student queries across the academic week:
            </p>

            <div className="flex items-end justify-between gap-2 h-44 pt-4 px-2 pb-2 border-b border-neutral-200">
              {data.weeklyVolume.map((item) => {
                const heightPercent = Math.round((item.count / maxWeeklyCount) * 100)
                const isPeak = item.count === maxWeeklyCount

                return (
                  <div key={item.day} className="flex-1 flex flex-col items-center gap-2 group">
                    <span className="text-[10px] font-mono font-semibold text-neutral-600 group-hover:text-[#2c2c2c]">
                      {item.count}
                    </span>
                    <div
                      className="w-full max-w-[42px] rounded-t-[4px] transition-all group-hover:opacity-90"
                      style={{
                        height: `${heightPercent}%`,
                        background: isPeak ? '#22252a' : '#a8cce4',
                      }}
                    />
                    <span className="text-xs font-mono text-neutral-500">{item.day}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-neutral-400 font-mono mt-4 pt-2">
            <span>Demo trajectory for your assigned courses</span>
            <span>{questions.length} live questions tracked</span>
          </div>
        </div>

        {/* Course Channel Breakdown ─ 5 cols */}
        <div className="lg:col-span-5 rounded-[12px] border border-black/10 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-neutral-100">
              <h2
                className="font-bold text-base text-[#2c2c2c] flex items-center gap-2"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                <BarChart3 size={16} className="text-[#88afcb]" />
                <span>Assigned Channel Engagement</span>
              </h2>
              <span className="text-[10px] font-mono text-neutral-400">Live Queue Counts</span>
            </div>
            <p className="text-xs text-neutral-500 mb-4">
              Live question volume across your assigned subjects:
            </p>

            <div className="flex flex-col gap-3.5">
              {channelBreakdown.map((sub) => {
                const percent = sub.questionsCount > 0 ? Math.max(12, Math.round((sub.questionsCount / maxCourseDoubts) * 100)) : 5
                return (
                  <div key={sub.code} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-1.5 font-semibold text-[#2c2c2c] min-w-0">
                        <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-neutral-100 shrink-0">
                          {sub.code}
                        </span>
                        <span className="truncate">{sub.name}</span>
                      </div>
                      <span className="text-neutral-500 font-mono text-[11px] shrink-0">
                        {sub.questionsCount} doubts ({sub.verifiedCount} verified)
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${percent}%`,
                          background: sub.color,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-100 text-[11px] font-mono text-neutral-400 mt-4">
            Showing live doubt counts for {assignedCourses.length} assigned {assignedCourses.length === 1 ? 'course' : 'courses'}.
          </div>
        </div>
      </div>

      {/* ── Two Column Bottom Area ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-[12px] border border-black/10 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-neutral-100">
            <h2
              className="font-bold text-base text-[#2c2c2c]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Frequently Discussed Concepts
            </h2>
            <span className="text-[10px] font-mono text-neutral-400">Your Subjects</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {frequentConcepts.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-[8px] bg-[#faf9f6] border border-neutral-200 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold text-[#2c2c2c]">{item.name}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-neutral-200 text-neutral-700">
                      {item.subject}
                    </span>
                  </div>
                  <span className="text-[11px] text-neutral-400 font-mono">
                    Turnaround: {item.avgResolution}
                  </span>
                </div>

                <span className="font-mono font-bold text-xs px-2.5 py-1 rounded bg-white border border-neutral-200 text-[#2c2c2c] shrink-0">
                  {item.doubts} {item.doubts === 1 ? 'doubt' : 'doubts'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-[12px] border border-black/10 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-neutral-100">
            <h2
              className="font-bold text-base text-[#2c2c2c]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Top Student Peer Contributors (Demo)
            </h2>
            <span className="text-[10px] font-mono text-neutral-400">Sample Data</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {data.topStudentContributors.map((st, idx) => (
              <div
                key={idx}
                className="p-3 rounded-[8px] bg-[#faf9f6] border border-neutral-200 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-[#fde98e] text-[#2c2c2c] font-bold flex items-center justify-center text-xs shrink-0">
                    {idx + 1}
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-[#2c2c2c] truncate block">
                      {st.name}
                    </span>
                    <span className="text-[11px] text-neutral-400 font-mono">
                      {st.section} · {st.answersProvided} solutions contributed
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                  <span className="px-2 py-0.5 rounded bg-white border border-neutral-200 text-[#1e3a5f]">
                    {st.upvotesEarned} upvotes
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#b8d8b0] text-[#1c3821] font-bold">
                    {st.verifiedCount} verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
