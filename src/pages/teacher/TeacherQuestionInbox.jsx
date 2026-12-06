/**
 * TeacherQuestionInbox.jsx — Teacher Academic Doubt Inbox (/teacher/questions)
 * Visual Identity:
 * - Warm Ivory background
 * - Spacious split-pane master-detail or responsive card view
 * - Full peer answer inspection, teacher answer submission, editing/deleting own answers,
 * - Faculty verification and revocation toggles with instant persistence to shared store.
 */
import { useState, useMemo, useId } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { getStoredQuestions, persistQuestions } from '../../data/mockQuestions'
import {
  Inbox,
  Search,
  ArrowUpDown,
  Sparkles,
  CheckCircle2,
  ThumbsUp,
  MessageSquare,
  CornerDownRight,
  ShieldCheck,
  Edit2,
  Trash2,
  X,
  FileText,
  User,
  ArrowLeft,
  Send,
} from 'lucide-react'

export default function TeacherQuestionInbox() {
  const { user, teacherProfile } = useAuth()
  const [searchParams] = useSearchParams()

  const subjects = useMemo(() => {
    return teacherProfile?.assignedCourses || []
  }, [teacherProfile])

  const assignedCodes = useMemo(() => {
    return new Set(subjects.map((s) => s.code))
  }, [subjects])

  const [questions, setQuestions] = useState(() => getStoredQuestions())
  const qParam = searchParams.get('q')
  const [selectedQuestionId, setSelectedQuestionId] = useState(
    () => qParam || undefined
  )

  // Filters & search
  const [subjectFilter, setSubjectFilter] = useState(
    () => searchParams.get('subject') || 'all'
  )
  const [statusFilter, setStatusFilter] = useState(
    () => searchParams.get('status') || 'all' // 'all' | 'unanswered' | 'answered' | 'urgent' | 'verified'
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest') // 'newest' | 'oldest' | 'upvotes'

  // Teacher answer submission state
  const [answerContent, setAnswerContent] = useState('')
  const [markAsVerifiedOnSubmit, setMarkAsVerifiedOnSubmit] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingAnswerId, setEditingAnswerId] = useState(null)
  const [editContent, setEditContent] = useState('')

  // Toast feedback
  const [toastMessage, setToastMessage] = useState('')
  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3500)
  }

  // Sync state with shared LocalStorage
  const updateQuestionsStore = (newQuestions) => {
    setQuestions(newQuestions)
    persistQuestions(newQuestions)
  }

  // Filtered and sorted questions (strictly scoped to teacher's assigned courses)
  const filteredQuestions = useMemo(() => {
    return questions
      .filter((q) => {
        // 0. Only show questions from teacher's assigned courses
        if (!assignedCodes.has(q.subjectCode)) {
          return false
        }

        // 1. Subject filter
        if (subjectFilter !== 'all' && q.subjectCode !== subjectFilter) {
          return false
        }

        // 2. Status filter
        const answersCount = q.answers?.length || 0
        if (statusFilter === 'unanswered' && answersCount > 0) return false
        if (statusFilter === 'answered' && answersCount === 0) return false
        if (statusFilter === 'urgent' && q.priority !== 'urgent') return false
        if (
          statusFilter === 'verified' &&
          !q.hasFacultyVerified &&
          !q.answers?.some((a) => a.isFacultyVerified)
        )
          return false

        // 3. Search query
        if (searchQuery.trim()) {
          const qStr = searchQuery.toLowerCase().trim()
          const matchTitle = q.title?.toLowerCase().includes(qStr)
          const matchDesc = q.description?.toLowerCase().includes(qStr)
          const matchTopic = q.topic?.toLowerCase().includes(qStr)
          const matchAuthor = q.author?.name?.toLowerCase().includes(qStr)
          const matchSubject =
            q.subjectName?.toLowerCase().includes(qStr) ||
            q.subjectCode?.toLowerCase().includes(qStr)
          const matchTags = q.tags?.some((t) => t.toLowerCase().includes(qStr))
          if (!matchTitle && !matchDesc && !matchTopic && !matchAuthor && !matchSubject && !matchTags) {
            return false
          }
        }

        return true
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') {
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
        }
        if (sortBy === 'upvotes') {
          return (b.upvotes || 0) - (a.upvotes || 0)
        }
        // default: newest
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      })
  }, [questions, assignedCodes, subjectFilter, statusFilter, searchQuery, sortBy])

  // Active question ID & object (auto-selects first on desktop unless user backed out on mobile)
  const effectiveSelectedId =
    selectedQuestionId === null
      ? null
      : (selectedQuestionId ??
        qParam ??
        (typeof window !== 'undefined' && window.innerWidth >= 1024
          ? filteredQuestions[0]?.id ?? null
          : null))

  const activeQuestion = useMemo(() => {
    if (!effectiveSelectedId) return null
    return questions.find((q) => q.id === effectiveSelectedId) || null
  }, [questions, effectiveSelectedId])

  // ── Actions ─────────────────────────────────────────────────

  // Teacher submits answer
  const handleSubmitTeacherAnswer = (e) => {
    e.preventDefault()
    if (!answerContent.trim() || !activeQuestion) return
    setIsSubmitting(true)

    const teacherName = user?.name || 'Prof. Ramesh Kumar'
    const teacherEmail = user?.email || 'ramesh.kumar@faculty.ac.in'

    const newAnswer = {
      id: `ans-faculty-${Date.now()}`,
      author: {
        name: teacherName,
        email: teacherEmail,
        role: 'teacher',
        title: 'Faculty / Course Instructor',
      },
      content: answerContent.trim(),
      createdAt: new Date().toISOString(),
      upvotes: 0,
      upvotedBy: [],
      isFacultyVerified: markAsVerifiedOnSubmit,
      verifiedBy: markAsVerifiedOnSubmit ? `${teacherName} (Course Instructor)` : null,
      verifiedAt: markAsVerifiedOnSubmit ? new Date().toISOString() : null,
    }

    const updatedQuestions = questions.map((q) => {
      if (q.id === activeQuestion.id) {
        const answers = q.answers || []
        const hasVerified = markAsVerifiedOnSubmit || answers.some((a) => a.isFacultyVerified)
        return {
          ...q,
          answers: [...answers, newAnswer],
          isSolved: true,
          hasFacultyVerified: hasVerified,
        }
      }
      return q
    })

    updateQuestionsStore(updatedQuestions)
    setAnswerContent('')
    setIsSubmitting(false)
    showToast('Faculty solution published successfully!')
  }

  // Teacher edits answer
  const handleSaveEditAnswer = (answerId) => {
    if (!editContent.trim() || !activeQuestion) return

    const updatedQuestions = questions.map((q) => {
      if (q.id === activeQuestion.id) {
        const answers = (q.answers || []).map((ans) => {
          if (ans.id === answerId) {
            return {
              ...ans,
              content: editContent.trim(),
              updatedAt: new Date().toISOString(),
            }
          }
          return ans
        })
        return { ...q, answers }
      }
      return q
    })

    updateQuestionsStore(updatedQuestions)
    setEditingAnswerId(null)
    setEditContent('')
    showToast('Your faculty answer was updated.')
  }

  // Teacher deletes answer
  const handleDeleteAnswer = (answerId) => {
    if (!activeQuestion) return
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this answer? This action will remove it from student discussion.'
    )
    if (!confirmDelete) return

    const updatedQuestions = questions.map((q) => {
      if (q.id === activeQuestion.id) {
        const filteredAnswers = (q.answers || []).filter((ans) => ans.id !== answerId)
        const hasVerified = filteredAnswers.some((a) => a.isFacultyVerified)
        return {
          ...q,
          answers: filteredAnswers,
          hasFacultyVerified: hasVerified,
          isSolved: filteredAnswers.length > 0,
        }
      }
      return q
    })

    updateQuestionsStore(updatedQuestions)
    showToast('Answer removed.')
  }

  // Teacher toggles verification on ANY answer
  const handleToggleVerification = (answerId) => {
    if (!activeQuestion) return
    const teacherName = user?.name || 'Prof. Ramesh Kumar'

    const updatedQuestions = questions.map((q) => {
      if (q.id === activeQuestion.id) {
        const answers = (q.answers || []).map((ans) => {
          if (ans.id === answerId) {
            const nextVerified = !ans.isFacultyVerified
            return {
              ...ans,
              isFacultyVerified: nextVerified,
              verifiedBy: nextVerified ? `${teacherName} (Faculty Instructor)` : null,
              verifiedAt: nextVerified ? new Date().toISOString() : null,
            }
          }
          return ans
        })
        const hasVerified = answers.some((a) => a.isFacultyVerified)
        return {
          ...q,
          answers,
          hasFacultyVerified: hasVerified,
        }
      }
      return q
    })

    updateQuestionsStore(updatedQuestions)
    showToast('Faculty verification status updated.')
  }

  const answerInputId = useId()

  return (
    <div className="flex flex-col gap-6">
      {/* ── Toast Feedback ────────────────────────────────────── */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-[8px] border border-black/10 bg-[#22252a] text-white font-medium text-xs sm:text-sm shadow-lg animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 size={16} className="text-[#b8d8b0]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── Page Header & Statistics Bar ──────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/10">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1
              className="text-2xl sm:text-3xl font-bold text-[#2c2c2c] tracking-tight"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Academic Question Inbox
            </h1>
            <span
              className="text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0"
              style={{ background: '#f7c5d0', color: '#2c2c2c' }}
            >
              {filteredQuestions.length} Questions
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600">
            Review coursework questions, provide faculty solutions, and endorse syllabus-compliant peer answers.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              setSubjectFilter('all')
              setStatusFilter('unanswered')
              setSearchQuery('')
            }}
            className="px-3 py-1.5 rounded-[6px] border border-black/10 bg-white hover:bg-neutral-50 text-xs font-semibold text-[#2c2c2c] transition-colors"
          >
            Show Unanswered
          </button>
          <button
            onClick={() => {
              setSubjectFilter('all')
              setStatusFilter('urgent')
              setSearchQuery('')
            }}
            className="px-3 py-1.5 rounded-[6px] border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 transition-colors"
          >
            Show Urgent Doubts
          </button>
        </div>
      </div>

      {/* ── Filters & Search Toolbar ──────────────────────────── */}
      <div className="rounded-[10px] border border-black/10 bg-white p-4 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search input */}
        <div className="relative flex-1 min-w-0">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search by title, student name, concept topic, or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 rounded-[6px] border border-neutral-200 bg-[#faf9f6] text-xs sm:text-sm text-[#2c2c2c] placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-neutral-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 p-1"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filters group */}
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          {/* Subject dropdown */}
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full sm:w-auto max-w-full min-w-0 text-xs font-medium border border-neutral-200 rounded-[6px] px-2.5 py-2 bg-white text-neutral-700 focus:outline-none cursor-pointer"
          >
            <option value="all">All Assigned Courses</option>
            {subjects.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} · {s.name}
              </option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto max-w-full min-w-0 text-xs font-medium border border-neutral-200 rounded-[6px] px-2.5 py-2 bg-white text-neutral-700 focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="unanswered">Unanswered Only</option>
            <option value="answered">Answered Only</option>
            <option value="urgent">Urgent Doubts</option>
            <option value="verified">Faculty Verified</option>
          </select>

          {/* Sort order */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-mono w-full sm:w-auto">
            <ArrowUpDown size={13} className="shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-auto max-w-full min-w-0 text-xs font-medium border border-neutral-200 rounded-[6px] px-2 py-2 bg-white text-neutral-700 focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="upvotes">Most Upvoted</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── 2-Column Split Workspace (Questions List & Detail) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ── Left Column (Questions List): 5 cols on desktop ── */}
        <div
          className={`lg:col-span-5 min-w-0 flex flex-col gap-3 ${
            effectiveSelectedId ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-mono text-neutral-500 px-1">
            <span>Doubts Feed ({filteredQuestions.length})</span>
            {statusFilter !== 'all' && (
              <button
                onClick={() => setStatusFilter('all')}
                className="text-[#1e3a5f] hover:underline cursor-pointer"
              >
                Clear filter
              </button>
            )}
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="rounded-[10px] border border-dashed border-neutral-300 bg-white p-8 text-center">
              <CheckCircle2 size={32} className="mx-auto mb-2 text-neutral-400" />
              <p className="text-sm font-semibold text-[#2c2c2c]">No questions match filters</p>
              <p className="text-xs text-neutral-400 mt-1">
                Try selecting &quot;All Assigned Courses&quot; or resetting your search.
              </p>
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const isSelected = q.id === effectiveSelectedId
              const answersCount = q.answers?.length || 0
              const hasVerified =
                q.hasFacultyVerified || q.answers?.some((a) => a.isFacultyVerified)

              return (
                <div
                  key={q.id}
                  onClick={() => setSelectedQuestionId(q.id)}
                  className={`p-4 rounded-[10px] border transition-all cursor-pointer flex flex-col gap-2 relative ${
                    isSelected
                      ? 'border-[#22252a] bg-white shadow-sm ring-1 ring-[#22252a]'
                      : 'border-neutral-200 bg-[#faf9f6] hover:bg-white hover:border-neutral-300'
                  }`}
                >
                  {/* Badges row */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-[#22252a] text-[#b8d8b0]">
                        {q.subjectCode}
                      </span>
                      <span className="text-xs text-neutral-500 truncate max-w-[130px]">
                        {q.topic}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {q.priority === 'urgent' && (
                        <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-red-100 text-red-700">
                          Urgent
                        </span>
                      )}
                      {hasVerified && (
                        <span
                          className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded flex items-center gap-1"
                          style={{ background: '#b8d8b0', color: '#1c3821' }}
                        >
                          <Sparkles size={10} />
                          <span>Verified</span>
                        </span>
                      )}
                      {answersCount === 0 && (
                        <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-[#f7c5d0] text-[#2c2c2c]">
                          Unanswered
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & snippet */}
                  <h3 className="font-semibold text-sm text-[#2c2c2c] line-clamp-2 leading-snug">
                    {q.title}
                  </h3>

                  {/* Footer metadata */}
                  <div className="flex items-center justify-between gap-3 text-xs text-neutral-400 pt-1 font-mono border-t border-neutral-100">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <User size={12} className="shrink-0" />
                      <span className="truncate">{q.author?.name || 'Student'}</span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="flex items-center gap-1">
                        <ThumbsUp size={11} /> {q.upvotes || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare size={11} /> {answersCount}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ── Right Column (Question Detail & Workspace): 7 cols ── */}
        <div
          className={`lg:col-span-7 min-w-0 flex flex-col gap-4 ${
            !effectiveSelectedId ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Mobile Back Button */}
          {effectiveSelectedId && (
            <button
              onClick={() => setSelectedQuestionId(null)}
              className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e3a5f] pb-2 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Back to Question List</span>
            </button>
          )}

          {!activeQuestion ? (
            <div className="rounded-[12px] border border-black/10 bg-white p-12 text-center text-neutral-400">
              <Inbox size={40} className="mx-auto mb-3 opacity-60" />
              <p className="text-base font-semibold text-[#2c2c2c]">Select a student question</p>
              <p className="text-xs text-neutral-500 mt-1">
                Choose any question from the left inbox to review discussion, submit answers, or verify solutions.
              </p>
            </div>
          ) : (
            <div className="rounded-[12px] border border-black/10 bg-white shadow-xs p-5 sm:p-7 flex flex-col gap-6 min-w-0">
              {/* Question Header & Subject */}
              <div className="pb-4 border-b border-neutral-200 flex flex-col gap-3 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap min-w-0 max-w-full">
                    <span className="text-xs font-bold font-mono px-2.5 py-1 rounded bg-[#22252a] text-[#b8d8b0] max-w-full [overflow-wrap:anywhere]">
                      {activeQuestion.subjectCode} · {activeQuestion.subjectName}
                    </span>
                    <span className="text-xs font-mono text-neutral-500 [overflow-wrap:anywhere]">
                      Topic: <strong>{activeQuestion.topic}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {activeQuestion.priority === 'urgent' && (
                      <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-red-100 text-red-700 border border-red-200">
                        Urgent Doubt
                      </span>
                    )}
                    {activeQuestion.hasFacultyVerified && (
                      <span
                        className="text-xs font-bold font-mono px-2.5 py-1 rounded flex items-center gap-1.5"
                        style={{ background: '#b8d8b0', color: '#1c3821' }}
                      >
                        <Sparkles size={12} />
                        <span>Faculty Endorsed</span>
                      </span>
                    )}
                  </div>
                </div>

                <h2
                  className="text-xl sm:text-2xl font-bold text-[#2c2c2c] tracking-tight leading-snug [overflow-wrap:anywhere]"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  {activeQuestion.title}
                </h2>

                <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-neutral-500 font-mono min-w-0">
                  <span className="[overflow-wrap:anywhere]">Asked by {activeQuestion.author?.name} ({activeQuestion.author?.email})</span>
                  <span>·</span>
                  <span>{new Date(activeQuestion.createdAt).toLocaleDateString()}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1 font-semibold text-[#2c2c2c]">
                    <ThumbsUp size={12} /> {activeQuestion.upvotes || 0} student upvotes
                  </span>
                </div>
              </div>

              {/* Full Problem Context Description */}
              <div className="text-sm text-neutral-700 leading-relaxed whitespace-pre-line [overflow-wrap:anywhere] bg-[#faf9f6] p-4 sm:p-5 rounded-[8px] border border-neutral-200 min-w-0">
                {activeQuestion.description}

                {/* Attachments */}
                {activeQuestion.attachments && activeQuestion.attachments.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-neutral-200/80 flex flex-col gap-2">
                    <span className="text-xs font-mono font-bold text-neutral-500">
                      Student Attachments:
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      {activeQuestion.attachments.map((att, idx) => (
                        <div
                          key={idx}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-white border border-neutral-300 text-xs font-mono text-neutral-700"
                        >
                          <FileText size={13} className="text-neutral-500" />
                          <span className="font-semibold">{att.name}</span>
                          <span className="text-neutral-400">({att.size})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tags */}
                {activeQuestion.tags && activeQuestion.tags.length > 0 && (
                  <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                    {activeQuestion.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[11px] font-mono text-neutral-600 bg-white px-2 py-0.5 rounded border border-neutral-200"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Existing Discussion Thread (Answers) ──────────── */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3
                    className="font-bold text-base text-[#2c2c2c] flex items-center gap-2"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    <MessageSquare size={16} className="text-[#88afcb]" />
                    <span>Answers & Discussion ({activeQuestion.answers?.length || 0})</span>
                  </h3>
                  <span className="text-xs text-neutral-400 font-mono">
                    Faculty answers highlighted
                  </span>
                </div>

                {(!activeQuestion.answers || activeQuestion.answers.length === 0) ? (
                  <div className="p-6 rounded-[8px] border border-dashed border-neutral-200 text-center text-neutral-500">
                    <p className="text-xs font-medium">No answers contributed yet for this doubt.</p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Be the first faculty member to provide a syllabus-compliant solution below.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3.5">
                    {activeQuestion.answers.map((ans) => {
                      const isTeacherAuthor = ans.author?.role === 'teacher'
                      const isOwnAnswer = ans.author?.email === user?.email || (isTeacherAuthor && !ans.author?.email)
                      const isEditing = editingAnswerId === ans.id

                      return (
                        <div
                          key={ans.id}
                          className={`p-4 sm:p-5 rounded-[8px] border transition-all flex flex-col gap-3 ${
                            ans.isFacultyVerified
                              ? 'bg-[#f0fdf4] border-[#86efac] shadow-xs'
                              : isTeacherAuthor
                              ? 'bg-[#f8fafc] border-[#cbd5e1]'
                              : 'bg-white border-neutral-200'
                          }`}
                        >
                          {/* Answer Author & Badges */}
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                                  isTeacherAuthor
                                    ? 'bg-[#22252a] text-[#b8d8b0]'
                                    : 'bg-[#a8cce4] text-[#1e3a5f]'
                                }`}
                              >
                                {ans.author?.name ? ans.author.name.charAt(0) : 'U'}
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-semibold text-xs text-[#2c2c2c] [overflow-wrap:anywhere]">
                                    {ans.author?.name}
                                  </span>
                                  {isTeacherAuthor && (
                                    <span className="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-[#22252a] text-[#b8d8b0] shrink-0">
                                      FACULTY
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-neutral-400 font-mono">
                                  {new Date(ans.createdAt).toLocaleString()}
                                </p>
                              </div>
                            </div>

                            {/* Verification Badge */}
                            {ans.isFacultyVerified && (
                              <div
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-bold shrink-0"
                                style={{ background: '#b8d8b0', color: '#1c3821' }}
                              >
                                <Sparkles size={12} />
                                <span>Faculty Verified</span>
                              </div>
                            )}
                          </div>

                          {/* Answer Body / Edit View */}
                          {isEditing ? (
                            <div className="flex flex-col gap-2">
                              <textarea
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                rows={4}
                                className="w-full p-3 rounded-[6px] border border-neutral-300 text-xs text-neutral-800 focus:outline-none focus:ring-1 focus:ring-neutral-400"
                              />
                              <div className="flex items-center gap-2 justify-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingAnswerId(null)
                                    setEditContent('')
                                  }}
                                  className="px-3 py-1 rounded text-xs font-medium text-neutral-600 hover:bg-neutral-100"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditAnswer(ans.id)}
                                  className="px-3 py-1 rounded bg-[#22252a] text-white text-xs font-semibold hover:bg-neutral-800"
                                >
                                  Save Changes
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs sm:text-sm text-neutral-800 leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">
                              {ans.content}
                            </p>
                          )}

                          {/* Answer Action Bar */}
                          <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-xs text-neutral-500 font-mono flex items-center gap-1">
                              <ThumbsUp size={12} /> {ans.upvotes || 0} Upvotes
                            </span>

                            {/* Faculty Verification & Author Controls */}
                            <div className="flex items-center gap-2">
                              {/* Toggle Verify / Revoke (All teachers can verify any answer) */}
                              <button
                                type="button"
                                onClick={() => handleToggleVerification(ans.id)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] text-xs font-mono font-semibold transition-colors cursor-pointer border ${
                                  ans.isFacultyVerified
                                    ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                                    : 'bg-[#faf9f6] text-[#1c3821] border-[#b8d8b0] hover:bg-[#dcfce7]'
                                }`}
                                title={
                                  ans.isFacultyVerified
                                    ? 'Revoke syllabus verification'
                                    : 'Endorse as faculty verified'
                                }
                              >
                                <ShieldCheck size={13} />
                                <span>{ans.isFacultyVerified ? 'Revoke Verification' : 'Verify Answer'}</span>
                              </button>

                              {/* Edit / Delete (Teacher's own answers) */}
                              {isOwnAnswer && !isEditing && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingAnswerId(ans.id)
                                      setEditContent(ans.content)
                                    }}
                                    className="p-1 rounded text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100"
                                    title="Edit answer"
                                  >
                                    <Edit2 size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteAnswer(ans.id)}
                                    className="p-1 rounded text-red-500 hover:text-red-700 hover:bg-red-50"
                                    title="Delete answer"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* ── Submit Faculty Answer Form ─────────────────────── */}
              <form
                onSubmit={handleSubmitTeacherAnswer}
                className="rounded-[10px] border border-black/10 bg-[#faf9f6] p-4 sm:p-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={answerInputId}
                    className="font-bold text-sm text-[#2c2c2c] flex items-center gap-1.5"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    <CornerDownRight size={15} />
                    <span>Submit Faculty Solution</span>
                  </label>

                  <span className="text-[11px] font-mono text-neutral-500">
                    Posting as: <strong>{user?.name || 'Prof. Ramesh Kumar'}</strong>
                  </span>
                </div>

                <textarea
                  id={answerInputId}
                  rows={4}
                  value={answerContent}
                  onChange={(e) => setAnswerContent(e.target.value)}
                  placeholder="Provide step-by-step academic explanation, algorithm complexities, lecture citations, or code corrections..."
                  className="w-full p-3.5 rounded-[6px] border border-neutral-300 bg-white text-xs sm:text-sm text-[#2c2c2c] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-400"
                  required
                />

                <div className="flex items-center justify-between gap-3 flex-wrap">
                  {/* Mark as verified checkbox */}
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={markAsVerifiedOnSubmit}
                      onChange={(e) => setMarkAsVerifiedOnSubmit(e.target.checked)}
                      className="rounded border-neutral-300 text-[#22252a] focus:ring-neutral-400 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-[#1c3821] flex items-center gap-1">
                      <Sparkles size={12} className="text-[#1c3821]" />
                      Mark this answer as Faculty Verified on submit
                    </span>
                  </label>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting || !answerContent.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#22252a] text-white text-xs font-semibold hover:bg-neutral-800 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Send size={13} />
                    <span>Publish Solution</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
