/**
 * StudentQuestionQueue.jsx — Stage 4: Student Question Queue for UNSTUCK
 * Neo-brutalist 3-column academic discussion forum with search, filters,
 * subject channels, faculty verification, and upvoting.
 */
import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { SAMPLE_STUDENT_PROFILE } from '../../data/mockStudentProfile'
import {
  getStoredQuestions,
  persistQuestions,
  getSavedQuestionIds,
  toggleSavedQuestionId,
  getUserVotes,
  persistUserVotes,
} from '../../data/mockQuestions'
import { getStoredTeacherResources } from '../../data/mockTeacherData'
import { QuestionCard } from '../../components/student/questions/QuestionCard'
import { QuestionDetailModal } from '../../components/student/questions/QuestionDetailModal'
import { AskQuestionModal } from '../../components/student/questions/AskQuestionModal'
import { QuestionQueueLeftSidebar } from '../../components/student/questions/QuestionQueueLeftSidebar'
import { QuestionQueueRightSidebar } from '../../components/student/questions/QuestionQueueRightSidebar'
import {
  Search,
  Plus,
  ArrowUpDown,
  Filter,
  CheckCircle2,
  X,
  ArrowLeft,
  User,
  LogOut,
  HelpCircle,
  Hash,
} from 'lucide-react'

export default function StudentQuestionQueue() {
  const { user, studentProfile: authStudentProfile, logout } = useAuth()
  const navigate = useNavigate()

  // ── Profile & Enrolled Subjects ─────────────────────────────
  const studentProfile = useMemo(() => {
    if (authStudentProfile) return authStudentProfile
    try {
      const stored = localStorage.getItem('unstuck_student_profile')
      if (stored) return JSON.parse(stored)
    } catch {}
    return SAMPLE_STUDENT_PROFILE
  }, [authStudentProfile])

  const enrolledSubjects = useMemo(() => {
    return studentProfile?.enrolledSubjects?.length > 0
      ? studentProfile.enrolledSubjects
      : SAMPLE_STUDENT_PROFILE.enrolledSubjects
  }, [studentProfile])

  // ── Persistent Questions, Saved Doubts & User Votes ─────────
  const [questions, setQuestions] = useState(() => getStoredQuestions())
  const [savedIds, setSavedIds] = useState(() => getSavedQuestionIds())
  const currentUserEmail = user?.email || 'arjun.demo@university.edu'
  const [userVotes, setUserVotes] = useState(() => getUserVotes(currentUserEmail))

  // Persist questions when updated
  const updateQuestionsState = (newQuestions) => {
    setQuestions(newQuestions)
    persistQuestions(newQuestions)
  }

  // ── Filters & Search State ──────────────────────────────────
  const [currentFeed, setCurrentFeed] = useState('all') // 'all' | 'unanswered' | 'verified' | 'saved' | 'mine'
  const [currentSubject, setCurrentSubject] = useState('all') // 'all' | subjectCode

  // Faculty resources visible for student's enrolled subjects (or active subject channel)
  const visibleResources = useMemo(() => {
    const enrolledCodes = new Set(enrolledSubjects.map((s) => s.code))
    const allRes = getStoredTeacherResources()
    return allRes.filter((r) => {
      if (currentSubject !== 'all') return r.subjectCode === currentSubject
      return enrolledCodes.has(r.subjectCode)
    })
  }, [enrolledSubjects, currentSubject])
  const [selectedTopic, setSelectedTopic] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'open' | 'answered'
  const [sortBy, setSortBy] = useState('latest') // 'latest' | 'upvotes' | 'answers'

  // Modals state
  const [activeQuestion, setActiveQuestion] = useState(null)
  const [isAskModalOpen, setIsAskModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  // Mobile drawer controls
  const [mobileDrawerTab, setMobileDrawerTab] = useState(null) // null | 'feeds' | 'topics'

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3500)
  }

  // ── Feed & Subject Counts ───────────────────────────────────
  const feedCounts = useMemo(() => {
    return {
      all: questions.length,
      unanswered: questions.filter((q) => (q.answers?.length || 0) === 0).length,
      verified: questions.filter(
        (q) => q.hasFacultyVerified || q.answers?.some((a) => a.isFacultyVerified)
      ).length,
      saved: questions.filter((q) => savedIds.includes(q.id)).length,
      mine: questions.filter(
        (q) => q.author?.email?.toLowerCase() === currentUserEmail.toLowerCase()
      ).length,
    }
  }, [questions, savedIds, currentUserEmail])

  const subjectCounts = useMemo(() => {
    const counts = {}
    enrolledSubjects.forEach((sub) => {
      counts[sub.code] = questions.filter((q) => q.subjectCode === sub.code).length
    })
    return counts
  }, [questions, enrolledSubjects])

  // Extract dynamic trending topics from questions
  const trendingTopics = useMemo(() => {
    const topicMap = {}
    questions.forEach((q) => {
      if (q.tags && Array.isArray(q.tags)) {
        q.tags.forEach((tag) => {
          topicMap[tag] = (topicMap[tag] || 0) + 1
        })
      }
    })
    return Object.entries(topicMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tag, count]) => ({ tag, name: tag, count }))
  }, [questions])

  // ── Filtered & Sorted Questions ─────────────────────────────
  const filteredQuestions = useMemo(() => {
    return questions
      .filter((q) => {
        // 1. Feed filter
        if (currentFeed === 'unanswered' && (q.answers?.length || 0) > 0) return false
        if (
          currentFeed === 'verified' &&
          !q.hasFacultyVerified &&
          !q.answers?.some((a) => a.isFacultyVerified)
        )
          return false
        if (currentFeed === 'saved' && !savedIds.includes(q.id)) return false
        if (
          currentFeed === 'mine' &&
          q.author?.email?.toLowerCase() !== currentUserEmail.toLowerCase()
        )
          return false

        // 2. Subject filter
        if (currentSubject !== 'all' && q.subjectCode !== currentSubject) return false

        // 3. Status filter
        if (statusFilter === 'open' && (q.isSolved || (q.answers?.length || 0) > 0)) return false
        if (statusFilter === 'answered' && (q.answers?.length || 0) === 0) return false

        // 4. Topic filter
        if (selectedTopic) {
          const matchTag = q.tags?.some(
            (t) => t.toLowerCase() === selectedTopic.toLowerCase()
          )
          const matchTopic = q.topic?.toLowerCase().includes(selectedTopic.toLowerCase())
          if (!matchTag && !matchTopic) return false
        }

        // 5. Search query
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim()
          const matchTitle = q.title?.toLowerCase().includes(query)
          const matchDesc = q.description?.toLowerCase().includes(query)
          const matchSubject =
            q.subjectName?.toLowerCase().includes(query) ||
            q.subjectCode?.toLowerCase().includes(query)
          const matchTopic = q.topic?.toLowerCase().includes(query)
          const matchAuthor = q.author?.name?.toLowerCase().includes(query)
          const matchTags = q.tags?.some((t) => t.toLowerCase().includes(query))
          if (!matchTitle && !matchDesc && !matchSubject && !matchTopic && !matchAuthor && !matchTags) {
            return false
          }
        }

        return true
      })
      .sort((a, b) => {
        if (sortBy === 'upvotes') {
          return (b.upvotes || 0) - (a.upvotes || 0)
        }
        if (sortBy === 'answers') {
          return (b.answers?.length || 0) - (a.answers?.length || 0)
        }
        // default: latest
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      })
  }, [
    questions,
    currentFeed,
    currentSubject,
    statusFilter,
    selectedTopic,
    searchQuery,
    sortBy,
    savedIds,
    currentUserEmail,
  ])

  // ── Actions & Handlers ──────────────────────────────────────

  // Toggle upvote question
  const handleUpvoteQuestion = (questionId) => {
    const hasVoted = !!userVotes[questionId]
    const updatedVotes = { ...userVotes, [questionId]: !hasVoted }
    setUserVotes(updatedVotes)
    persistUserVotes(currentUserEmail, updatedVotes)

    const updatedQuestions = questions.map((q) => {
      if (q.id === questionId) {
        const diff = hasVoted ? -1 : 1
        return {
          ...q,
          upvotes: Math.max(0, (q.upvotes || 0) + diff),
        }
      }
      return q
    })

    updateQuestionsState(updatedQuestions)

    if (activeQuestion && activeQuestion.id === questionId) {
      setActiveQuestion((prev) => ({
        ...prev,
        upvotes: Math.max(0, (prev.upvotes || 0) + (hasVoted ? -1 : 1)),
      }))
    }
  }

  // Toggle save / bookmark
  const handleToggleSaveQuestion = (questionId) => {
    const updatedSaved = toggleSavedQuestionId(questionId)
    setSavedIds(updatedSaved)
    showToast(
      updatedSaved.includes(questionId)
        ? 'Doubt saved to your bookmarks!'
        : 'Removed doubt from bookmarks.'
    )
  }

  // Select question to view modal
  const handleSelectQuestion = (q) => {
    // Find freshest copy
    const latest = questions.find((item) => item.id === q.id) || q
    setActiveQuestion(latest)
  }

  // Add new answer to active question
  const handleAddAnswer = (questionId, newAnswer) => {
    const updatedQuestions = questions.map((q) => {
      if (q.id === questionId) {
        const answers = q.answers || []
        const hasVerified = answers.some((a) => a.isFacultyVerified) || newAnswer.isFacultyVerified
        return {
          ...q,
          answers: [...answers, newAnswer],
          isSolved: true,
          hasFacultyVerified: hasVerified,
        }
      }
      return q
    })

    updateQuestionsState(updatedQuestions)

    // Update active modal view
    const updatedActive = updatedQuestions.find((q) => q.id === questionId)
    if (updatedActive) {
      setActiveQuestion(updatedActive)
    }

    showToast('Your answer was posted to the queue!')
  }

  // Upvote answer
  const handleUpvoteAnswer = (questionId, answerId) => {
    const hasVoted = !!userVotes[answerId]
    const updatedVotes = { ...userVotes, [answerId]: !hasVoted }
    setUserVotes(updatedVotes)
    persistUserVotes(currentUserEmail, updatedVotes)

    const updatedQuestions = questions.map((q) => {
      if (q.id === questionId) {
        const answers = (q.answers || []).map((ans) => {
          if (ans.id === answerId) {
            const diff = hasVoted ? -1 : 1
            return {
              ...ans,
              upvotes: Math.max(0, (ans.upvotes || 0) + diff),
            }
          }
          return ans
        })
        return { ...q, answers }
      }
      return q
    })

    updateQuestionsState(updatedQuestions)

    const updatedActive = updatedQuestions.find((q) => q.id === questionId)
    if (updatedActive) {
      setActiveQuestion(updatedActive)
    }
  }

  // Teacher verify answer
  const handleToggleVerifyAnswer = (questionId, answerId) => {
    const updatedQuestions = questions.map((q) => {
      if (q.id === questionId) {
        const answers = (q.answers || []).map((ans) => {
          if (ans.id === answerId) {
            const nextVerified = !ans.isFacultyVerified
            return {
              ...ans,
              isFacultyVerified: nextVerified,
              verifiedBy: nextVerified ? `${user?.name || 'Faculty Member'} (Verified Instructor)` : null,
              verifiedAt: nextVerified ? new Date().toISOString() : null,
            }
          }
          return ans
        })
        const hasAnyVerified = answers.some((a) => a.isFacultyVerified)
        return {
          ...q,
          answers,
          hasFacultyVerified: hasAnyVerified,
        }
      }
      return q
    })

    updateQuestionsState(updatedQuestions)

    const updatedActive = updatedQuestions.find((q) => q.id === questionId)
    if (updatedActive) {
      setActiveQuestion(updatedActive)
    }
    showToast('Faculty verification status updated.')
  }

  // Create new question
  const handleCreateQuestion = (newQData) => {
    const newQuestion = {
      ...newQData,
      id: `q-${Date.now()}`,
      author: {
        name: studentProfile?.fullName || user?.name || 'Student Scholar',
        email: currentUserEmail,
        role: user?.role || 'student',
        avatarKey: studentProfile?.avatarKey || 'avatar-blue',
      },
      createdAt: new Date().toISOString(),
      upvotes: 0,
      upvotedBy: [],
      isSolved: false,
      hasFacultyVerified: false,
      answers: [],
    }

    const updated = [newQuestion, ...questions]
    updateQuestionsState(updated)
    setIsAskModalOpen(false)
    showToast('Your academic doubt was posted to the queue!')
    // Open the new question in modal immediately
    setActiveQuestion(newQuestion)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#faf4e1] text-[#111111] flex flex-col font-sans">
      {/* ── Toast Notification ─────────────────────────────────── */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-[6px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] font-bold text-xs sm:text-sm shadow-[4px_4px_0px_#111111] animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── Sticky Top Navigation Bar ──────────────────────────── */}
      <header className="sticky top-0 z-40 bg-[#c6f135] border-b-2 border-[#111111] px-4 sm:px-6 md:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
          {/* Logo & Portal Back Link */}
          <div className="flex items-center gap-3">
            <Link
              to="/student"
              className="flex items-center gap-2 group"
              title="Return to Student Portal"
            >
              <span className="font-mono text-xl sm:text-2xl font-black text-[#111111] tracking-tight group-hover:underline">
                UNSTUCK
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-[3px] bg-[#111111] text-[#c6f135] tracking-widest uppercase hidden sm:inline-block">
                QUEUE
              </span>
            </Link>

            <span className="text-neutral-500 font-bold hidden md:inline">/</span>

            <Link
              to="/student"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-[#111111] hover:underline"
            >
              <ArrowLeft size={13} />
              <span>Student Portal</span>
            </Link>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Ask Question Trigger Button */}
            <button
              onClick={() => setIsAskModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-[5px] border-2 border-[#111111] bg-[#111111] text-[#c6f135] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#ffffff] hover:bg-neutral-800 transition-all cursor-pointer shrink-0"
            >
              <Plus size={16} />
              <span>Ask Doubt</span>
            </button>

            {/* Profile Link */}
            <Link
              to="/student/profile"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border-2 border-[#111111] bg-white text-[#111111] text-xs font-bold shadow-[2px_2px_0px_#111111] hover:bg-neutral-100 transition-all cursor-pointer shrink-0"
            >
              <User size={13} />
              <span>Profile</span>
            </Link>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] border-2 border-[#111111] bg-white text-[#111111] text-xs font-bold shadow-[2px_2px_0px_#111111] hover:bg-neutral-100 transition-all cursor-pointer shrink-0"
              title="Sign out"
            >
              <LogOut size={13} />
              <span className="hidden lg:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Subheader / Mobile Segmented Control ────────────────── */}
      <div className="lg:hidden bg-white border-b-2 border-[#111111] px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setMobileDrawerTab(mobileDrawerTab === 'feeds' ? null : 'feeds')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-bold border-2 border-[#111111] ${
                mobileDrawerTab === 'feeds'
                  ? 'bg-[#c6f135] text-[#111111] shadow-[2px_2px_0px_#111111]'
                  : 'bg-[#faf4e1] text-[#111111]'
              }`}
            >
              <Filter size={13} />
              <span>Feeds & Channels</span>
            </button>

            <button
              onClick={() => setMobileDrawerTab(mobileDrawerTab === 'topics' ? null : 'topics')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-bold border-2 border-[#111111] ${
                mobileDrawerTab === 'topics'
                  ? 'bg-[#c6f135] text-[#111111] shadow-[2px_2px_0px_#111111]'
                  : 'bg-[#faf4e1] text-[#111111]'
              }`}
            >
              <Hash size={13} />
              <span>Topics</span>
            </button>
          </div>

          <span className="text-[11px] font-mono font-bold text-neutral-600">
            {filteredQuestions.length} doubts
          </span>
        </div>

        {/* Mobile Expandable Drawer */}
        {mobileDrawerTab === 'feeds' && (
          <div className="mt-3 pt-3 border-t-2 border-neutral-200">
            <QuestionQueueLeftSidebar
              currentFeed={currentFeed}
              onSelectFeed={(feed) => {
                setCurrentFeed(feed)
                setMobileDrawerTab(null)
              }}
              currentSubject={currentSubject}
              onSelectSubject={(subj) => {
                setCurrentSubject(subj)
                setMobileDrawerTab(null)
              }}
              subjects={enrolledSubjects}
              counts={feedCounts}
              subjectCounts={subjectCounts}
            />
          </div>
        )}

        {mobileDrawerTab === 'topics' && (
          <div className="mt-3 pt-3 border-t-2 border-neutral-200">
            <QuestionQueueRightSidebar
              trendingTopics={trendingTopics}
              selectedTopic={selectedTopic}
              onSelectTopic={(topic) => {
                setSelectedTopic(topic)
                setMobileDrawerTab(null)
              }}
              courseResources={visibleResources}
            />
          </div>
        )}
      </div>

      {/* ── Main Layout: 3 Columns on Desktop ──────────────────── */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ── Left Sidebar (Desktop): Feeds & Channels ─────────── */}
          <div className="hidden lg:block lg:col-span-3 sticky top-20">
            <QuestionQueueLeftSidebar
              currentFeed={currentFeed}
              onSelectFeed={setCurrentFeed}
              currentSubject={currentSubject}
              onSelectSubject={setCurrentSubject}
              subjects={enrolledSubjects}
              counts={feedCounts}
              subjectCounts={subjectCounts}
            />
          </div>

          {/* ── Center Column: Search, Controls & Question Feed ──── */}
          <div className="lg:col-span-6 flex flex-col gap-4 min-w-0">
            {/* Search & Sorting Toolbar */}
            <div
              className="rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] p-4 sm:p-5"
              style={{ boxSizing: 'border-box' }}
            >
              {/* Search Input Bar */}
              <div className="relative mb-3.5">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  type="text"
                  placeholder="Search questions by title, concept, topic, or tag..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-[5px] border-2 border-[#111111] bg-[#faf4e1] text-xs sm:text-sm font-medium placeholder:text-neutral-500 focus:outline-none focus:bg-white focus:shadow-[2px_2px_0px_#111111] transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-800 p-1"
                    title="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Status and Sort Controls Row */}
              <div className="flex items-center justify-between gap-3 flex-wrap pt-2 border-t border-neutral-100">
                {/* Status Segmented Buttons */}
                <div className="flex items-center gap-1 bg-[#faf4e1] p-1 rounded-[5px] border border-neutral-300">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-2.5 py-1 text-xs font-bold rounded transition-colors ${
                      statusFilter === 'all'
                        ? 'bg-[#111111] text-white shadow-xs'
                        : 'text-neutral-600 hover:text-[#111111]'
                    }`}
                  >
                    All Status
                  </button>
                  <button
                    onClick={() => setStatusFilter('open')}
                    className={`px-2.5 py-1 text-xs font-bold rounded transition-colors ${
                      statusFilter === 'open'
                        ? 'bg-[#111111] text-white shadow-xs'
                        : 'text-neutral-600 hover:text-[#111111]'
                    }`}
                  >
                    Open
                  </button>
                  <button
                    onClick={() => setStatusFilter('answered')}
                    className={`px-2.5 py-1 text-xs font-bold rounded transition-colors ${
                      statusFilter === 'answered'
                        ? 'bg-[#111111] text-white shadow-xs'
                        : 'text-neutral-600 hover:text-[#111111]'
                    }`}
                  >
                    Answered
                  </button>
                </div>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-neutral-500 uppercase flex items-center gap-1">
                    <ArrowUpDown size={12} />
                    Sort:
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="text-xs font-bold border-2 border-[#111111] rounded-[4px] px-2.5 py-1 bg-white shadow-[1px_1px_0px_#111111] focus:outline-none cursor-pointer"
                  >
                    <option value="latest">Latest First</option>
                    <option value="upvotes">Most Upvoted</option>
                    <option value="answers">Most Discussed</option>
                  </select>
                </div>
              </div>

              {/* Active Filter Badges */}
              {(currentFeed !== 'all' ||
                currentSubject !== 'all' ||
                selectedTopic ||
                searchQuery ||
                statusFilter !== 'all') && (
                <div className="mt-3 pt-2.5 border-t border-neutral-100 flex items-center gap-2 flex-wrap text-xs">
                  <span className="font-mono text-neutral-400 font-bold uppercase text-[10px]">
                    Filtered by:
                  </span>

                  {currentFeed !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#c6f135] text-[#111111] font-bold border border-[#111111] text-[11px]">
                      Feed: {currentFeed}
                      <button onClick={() => setCurrentFeed('all')} className="hover:opacity-75">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {currentSubject !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-100 text-[#0055cc] font-bold border border-[#0055cc] text-[11px]">
                      Course: {currentSubject}
                      <button onClick={() => setCurrentSubject('all')} className="hover:opacity-75">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {selectedTopic && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-100 text-purple-900 font-bold border border-purple-400 text-[11px]">
                      Topic: #{selectedTopic}
                      <button onClick={() => setSelectedTopic('')} className="hover:opacity-75">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {searchQuery && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-yellow-100 text-yellow-900 font-bold border border-yellow-400 text-[11px]">
                      &quot;{searchQuery}&quot;
                      <button onClick={() => setSearchQuery('')} className="hover:opacity-75">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  {statusFilter !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-neutral-200 text-neutral-800 font-bold border border-neutral-400 text-[11px]">
                      Status: {statusFilter}
                      <button onClick={() => setStatusFilter('all')} className="hover:opacity-75">
                        <X size={12} />
                      </button>
                    </span>
                  )}

                  <button
                    onClick={() => {
                      setCurrentFeed('all')
                      setCurrentSubject('all')
                      setSelectedTopic('')
                      setSearchQuery('')
                      setStatusFilter('all')
                    }}
                    className="text-[#0055cc] hover:underline font-bold text-[11px] ml-auto"
                  >
                    Reset all
                  </button>
                </div>
              )}
            </div>

            {/* List of Questions */}
            <div className="flex flex-col gap-4">
              {filteredQuestions.length === 0 ? (
                /* Empty State */
                <div
                  className="rounded-[8px] border-2 border-dashed border-[#111111] bg-white p-8 sm:p-12 text-center"
                  style={{ boxSizing: 'border-box' }}
                >
                  <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-[#faf4e1] border-2 border-[#111111] flex items-center justify-center text-[#111111] shadow-[2px_2px_0px_#111111]">
                    <HelpCircle size={24} />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#111111] mb-1">
                    No doubts match your filters
                  </h3>
                  <p className="text-xs sm:text-sm text-[#555555] max-w-sm mx-auto mb-4">
                    Try adjusting your search query, selecting another course channel, or be the first to ask!
                  </p>
                  <button
                    onClick={() => setIsAskModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[5px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111111] hover:bg-[#b5e028] transition-all cursor-pointer"
                  >
                    <Plus size={15} />
                    <span>Ask a Question</span>
                  </button>
                </div>
              ) : (
                filteredQuestions.map((q) => (
                  <QuestionCard
                    key={q.id}
                    question={q}
                    isSaved={savedIds.includes(q.id)}
                    hasUpvoted={!!userVotes[q.id]}
                    onUpvote={handleUpvoteQuestion}
                    onToggleSave={handleToggleSaveQuestion}
                    onSelect={handleSelectQuestion}
                  />
                ))
              )}
            </div>
          </div>

          {/* ── Right Sidebar (Desktop): Topics & Guidelines ─────── */}
          <div className="hidden lg:block lg:col-span-3 sticky top-20">
            <QuestionQueueRightSidebar
              trendingTopics={trendingTopics}
              selectedTopic={selectedTopic}
              onSelectTopic={setSelectedTopic}
              courseResources={visibleResources}
            />
          </div>
        </div>
      </main>

      {/* ── Question Detail Modal ───────────────────────────────── */}
      <QuestionDetailModal
        question={activeQuestion}
        isOpen={!!activeQuestion}
        onClose={() => setActiveQuestion(null)}
        isSaved={activeQuestion ? savedIds.includes(activeQuestion.id) : false}
        hasUpvotedQuestion={activeQuestion ? !!userVotes[activeQuestion.id] : false}
        onUpvoteQuestion={handleUpvoteQuestion}
        onToggleSave={handleToggleSaveQuestion}
        onAddAnswer={handleAddAnswer}
        onUpvoteAnswer={handleUpvoteAnswer}
        onToggleVerifyAnswer={handleToggleVerifyAnswer}
        userVotes={userVotes}
      />

      {/* ── Ask Question Modal ──────────────────────────────────── */}
      <AskQuestionModal
        isOpen={isAskModalOpen}
        onClose={() => setIsAskModalOpen(false)}
        onSubmit={handleCreateQuestion}
        enrolledSubjects={enrolledSubjects}
      />
    </div>
  )
}
