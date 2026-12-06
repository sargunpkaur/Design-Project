/**
 * QuestionDetailModal.jsx — Interactive detailed discussion view for academic questions
 */
import { useState, useId } from 'react'
import {
  X,
  ThumbsUp,
  Bookmark,
  MessageSquare,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Paperclip,
  Send,
  ShieldCheck,
  ArrowUpDown,
  CornerDownRight,
} from 'lucide-react'

export function QuestionDetailModal({
  question,
  currentUser,
  isSaved = false,
  hasUpvoted = false,
  userVotes = {},
  onClose,
  onUpvoteQuestion,
  onToggleSaveQuestion,
  onSubmitAnswer,
  onToggleUpvoteAnswer,
  onToggleFacultyVerifyAnswer,
}) {
  const [newAnswerText, setNewAnswerText] = useState('')
  const [answerError, setAnswerError] = useState('')
  const [answerSort, setAnswerSort] = useState('upvotes') // 'upvotes' | 'newest'
  const [isSubmitting, setIsSubmitting] = useState(false)
  const answerInputId = useId()

  if (!question) return null

  const isTeacher = currentUser?.role === 'teacher'
  const isUrgent = question.priority === 'urgent'

  const formatTimestamp = (isoOrText) => {
    if (!isoOrText) return 'Recently'
    if (isoOrText.includes('ago') || isoOrText.includes('Yesterday')) return isoOrText
    try {
      const date = new Date(isoOrText)
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return 'Recently'
    }
  }

  // Handle answer submission
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!newAnswerText.trim()) {
      setAnswerError('Please write your answer or solution before submitting.')
      return
    }
    if (newAnswerText.trim().length < 15) {
      setAnswerError('Please provide a slightly more descriptive answer (at least 15 characters).')
      return
    }

    setAnswerError('')
    setIsSubmitting(true)

    onSubmitAnswer({
      questionId: question.id,
      content: newAnswerText.trim(),
    })

    setNewAnswerText('')
    setIsSubmitting(false)
  }

  // Sort answers
  const sortedAnswers = [...(question.answers || [])].sort((a, b) => {
    if (answerSort === 'newest') {
      return new Date(b.createdAt) - new Date(a.createdAt)
    }
    // Default: Most Upvoted (with faculty-verified answers anchored near top)
    if (a.isFacultyVerified && !b.isFacultyVerified) return -1
    if (!a.isFacultyVerified && b.isFacultyVerified) return 1
    return (b.upvotes || 0) - (a.upvotes || 0)
  })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-black/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-question-title"
    >
      <div
        className="w-full max-w-3xl my-auto rounded-[8px] border-2 border-[#111111] bg-white shadow-[6px_6px_0px_#111111] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
        style={{ fontFamily: '"DM Sans", sans-serif' }}
      >
        {/* ── Top Bar Header ────────────────────────────────────── */}
        <div
          className="px-4 sm:px-6 py-3 border-b-2 border-[#111111] flex items-center justify-between gap-3 select-none"
          style={{ background: '#c6f135' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-black font-mono px-2 py-0.5 rounded-[2px] bg-[#111111] text-[#c6f135] shrink-0">
              {question.subjectCode}
            </span>
            <span className="font-bold text-xs sm:text-sm text-[#111111] font-mono truncate">
              {question.subjectName} · Academic Discussion
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Bookmark button in header */}
            <button
              type="button"
              onClick={() => onToggleSaveQuestion(question.id)}
              className={`p-1.5 rounded-[3px] border border-[#111111] text-xs font-bold transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#0055cc] text-white'
                  : 'bg-white text-[#111111] hover:bg-neutral-100'
              }`}
              title={isSaved ? 'Remove from Saved' : 'Save Question'}
              aria-label="Save question"
            >
              <Bookmark size={14} className={isSaved ? 'fill-current' : ''} />
            </button>

            {/* Close Modal Button */}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-[4px] border-2 border-[#111111] bg-white text-[#111111] font-bold text-lg flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
              aria-label="Close discussion modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ── Scrollable Body Canvas ────────────────────────────── */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 flex flex-col gap-6">
          {/* Question Main Block */}
          <section className="flex flex-col gap-3">
            {/* Badges line */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {question.topic && (
                  <span className="text-xs font-bold font-mono px-2.5 py-0.5 rounded-[3px] bg-[#f4efe1] text-[#111111] border border-[#d5cfbe]">
                    {question.topic}
                  </span>
                )}
                {isUrgent && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold font-mono px-2.5 py-0.5 rounded-[3px] bg-red-100 text-red-800 border border-red-300">
                    <AlertCircle size={12} /> URGENT
                  </span>
                )}
                {question.hasFacultyVerified && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold font-mono px-2.5 py-0.5 rounded-[3px] bg-[#c6f135] text-[#111111] border border-black/30">
                    <Sparkles size={12} /> FACULTY VERIFIED
                  </span>
                )}
              </div>

              {/* Status Indicator */}
              {question.isSolved ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold font-mono px-2.5 py-0.5 rounded-[3px] bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <CheckCircle2 size={12} /> ANSWERED
                </span>
              ) : (
                <span className="text-xs font-bold font-mono px-2.5 py-0.5 rounded-[3px] bg-amber-100 text-amber-800 border border-amber-300">
                  OPEN QUEUE
                </span>
              )}
            </div>

            {/* Title */}
            <h2
              id="modal-question-title"
              className="text-xl sm:text-2xl font-black text-[#111111] leading-tight tracking-tight"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              {question.title}
            </h2>

            {/* Author and Date Meta */}
            <div className="flex items-center justify-between gap-3 text-xs text-[#555555] font-mono pb-3 border-b border-neutral-200">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#111111]">{question.author?.name || 'Fellow Student'}</span>
                <span>·</span>
                <span>{formatTimestamp(question.createdAt)}</span>
              </div>

              {/* Question Upvote Toggle */}
              <button
                type="button"
                onClick={() => onUpvoteQuestion(question.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] border-2 font-mono text-xs font-bold transition-all cursor-pointer ${
                  hasUpvoted
                    ? 'bg-[#c6f135] text-[#111111] border-[#111111] shadow-[2px_2px_0px_#111111]'
                    : 'bg-white text-neutral-800 border-[#111111] hover:bg-neutral-50 shadow-[1px_1px_0px_#111111]'
                }`}
                title={hasUpvoted ? 'Remove upvote' : 'Upvote this question'}
              >
                <ThumbsUp size={13} className={hasUpvoted ? 'fill-current' : ''} />
                <span>{question.upvotes} Upvotes</span>
              </button>
            </div>

            {/* Full Question Description */}
            <div className="text-sm sm:text-base text-[#222222] leading-relaxed whitespace-pre-wrap py-2">
              {question.description}
            </div>

            {/* Attachments preview if present */}
            {question.attachments && question.attachments.length > 0 && (
              <div className="mt-2 p-3 rounded-[4px] border border-neutral-300 bg-neutral-50 flex flex-col gap-2">
                <span className="text-xs font-bold font-mono text-neutral-700 flex items-center gap-1.5">
                  <Paperclip size={13} />
                  Attached Academic References ({question.attachments.length})
                </span>
                <div className="flex flex-wrap gap-2">
                  {question.attachments.map((att, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[3px] border border-neutral-300 bg-white text-xs font-mono"
                    >
                      <Paperclip size={12} className="text-[#0055cc]" />
                      <span className="font-bold text-neutral-800">{att.name}</span>
                      <span className="text-neutral-500">({att.size})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {question.tags && question.tags.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap pt-2">
                {question.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono text-[#555555] bg-neutral-100 px-2.5 py-0.5 rounded-[3px] border border-neutral-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* ── Answers Discussion Section ──────────────────────── */}
          <section className="flex flex-col gap-4 pt-4 border-t-2 border-neutral-200">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <MessageSquare size={18} className="text-[#0055cc]" />
                <h3
                  className="font-black text-lg text-[#111111]"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  Answers & Peer Contributions ({sortedAnswers.length})
                </h3>
              </div>

              {/* Sort answers */}
              {sortedAnswers.length > 1 && (
                <div className="flex items-center gap-1 text-xs font-mono">
                  <span className="text-neutral-500 flex items-center gap-1 mr-1">
                    <ArrowUpDown size={12} /> Sort:
                  </span>
                  <button
                    type="button"
                    onClick={() => setAnswerSort('upvotes')}
                    className={`px-2.5 py-1 rounded-[3px] border transition-colors cursor-pointer ${
                      answerSort === 'upvotes'
                        ? 'bg-[#111111] text-[#c6f135] border-[#111111] font-bold'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
                    }`}
                  >
                    Top Upvoted
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnswerSort('newest')}
                    className={`px-2.5 py-1 rounded-[3px] border transition-colors cursor-pointer ${
                      answerSort === 'newest'
                        ? 'bg-[#111111] text-[#c6f135] border-[#111111] font-bold'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
                    }`}
                  >
                    Newest
                  </button>
                </div>
              )}
            </div>

            {/* Answer Cards List */}
            {sortedAnswers.length === 0 ? (
              <div className="p-6 text-center rounded-[6px] border border-dashed border-neutral-300 bg-neutral-50">
                <p className="font-bold text-sm text-neutral-700 mb-1">
                  No answers submitted yet.
                </p>
                <p className="text-xs text-neutral-500">
                  Be the first classmate to post a verified solution or helpful guidance!
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {sortedAnswers.map((ans) => {
                  const hasUpvotedAns = !!userVotes[ans.id]
                  return (
                    <div
                      key={ans.id}
                      className={`p-4 sm:p-5 rounded-[6px] border-2 flex flex-col gap-3 transition-all ${
                        ans.isFacultyVerified
                          ? 'border-[#0055cc] bg-[#f7faff] shadow-[2px_2px_0px_#0055cc]'
                          : 'border-[#111111] bg-white shadow-[2px_2px_0px_#111111]'
                      }`}
                    >
                      {/* Answer header: Author & badges */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-7 h-7 rounded-[3px] flex items-center justify-center font-bold text-xs shrink-0 ${
                              ans.author?.role === 'teacher'
                                ? 'bg-[#0055cc] text-white border border-[#003d99]'
                                : 'bg-[#c6f135] text-[#111111] border border-black/30'
                            }`}
                          >
                            {ans.author?.name ? ans.author.name.charAt(0).toUpperCase() : 'U'}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs sm:text-sm text-[#111111]">
                                {ans.author?.name}
                              </span>
                              {ans.author?.role === 'teacher' && (
                                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-[2px] bg-[#0055cc] text-white">
                                  FACULTY
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[#555555] font-mono block">
                              {formatTimestamp(ans.createdAt)}
                            </span>
                          </div>
                        </div>

                        {/* Faculty Verified Badge */}
                        {ans.isFacultyVerified && (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] bg-[#c6f135] text-[#111111] border border-black/30 font-mono text-xs font-bold">
                            <Sparkles size={13} />
                            <span>FACULTY VERIFIED</span>
                          </div>
                        )}
                      </div>

                      {/* Answer text */}
                      <div className="text-xs sm:text-sm text-[#222222] leading-relaxed whitespace-pre-wrap pl-1 sm:pl-2">
                        {ans.content}
                      </div>

                      {/* Verified endorsement note */}
                      {ans.isFacultyVerified && ans.verifiedBy && (
                        <div className="mt-1 p-2 rounded-[3px] bg-white border border-[#0055cc]/30 flex items-center gap-2 text-xs font-mono text-[#0055cc]">
                          <ShieldCheck size={14} className="shrink-0" />
                          <span>Endorsed by: <strong>{ans.verifiedBy}</strong></span>
                        </div>
                      )}

                      {/* Answer Footer Actions: Upvoting & Teacher Verification Toggle */}
                      <div className="pt-2.5 border-t border-neutral-200 flex items-center justify-between gap-3 flex-wrap">
                        {/* Upvote button */}
                        <button
                          type="button"
                          onClick={() => onToggleUpvoteAnswer(question.id, ans.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[3px] border font-mono text-xs font-bold transition-all cursor-pointer ${
                            hasUpvotedAns
                              ? 'bg-[#c6f135] text-[#111111] border-[#111111] shadow-[1px_1px_0px_#111111]'
                              : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
                          }`}
                          title={hasUpvotedAns ? 'Remove upvote' : 'Upvote helpful answer'}
                        >
                          <ThumbsUp size={12} className={hasUpvotedAns ? 'fill-current' : ''} />
                          <span>{ans.upvotes || 0} Upvotes</span>
                        </button>

                        {/* Teacher Role Only: Toggle Faculty Verified */}
                        {isTeacher && (
                          <button
                            type="button"
                            onClick={() => onToggleFacultyVerifyAnswer(question.id, ans.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] border text-xs font-mono font-bold transition-colors cursor-pointer ${
                              ans.isFacultyVerified
                                ? 'bg-red-50 text-red-700 border-red-300 hover:bg-red-100'
                                : 'bg-[#c6f135] text-[#111111] border-black hover:bg-[#b8e622]'
                            }`}
                          >
                            <Sparkles size={12} />
                            <span>{ans.isFacultyVerified ? 'Revoke Verification' : 'Mark as Faculty Verified'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* ── Add Answer Form ──────────────────────────────── */}
            <form onSubmit={handleSubmit} className="mt-4 p-4 sm:p-5 rounded-[6px] border-2 border-[#111111] bg-[#faf4e1] flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={answerInputId}
                  className="font-black text-sm text-[#111111] flex items-center gap-1.5"
                >
                  <CornerDownRight size={15} />
                  <span>Submit an Answer or Verified Solution</span>
                </label>
                <span className="text-[11px] font-mono text-neutral-600">
                  Posting as: <strong>{currentUser?.name || 'Scholar'}</strong>
                </span>
              </div>

              <textarea
                id={answerInputId}
                rows={4}
                value={newAnswerText}
                onChange={(e) => {
                  setNewAnswerText(e.target.value)
                  if (answerError) setAnswerError('')
                }}
                placeholder="Explain the concept clearly. Cite algorithms, theorem steps, or lecture notes where applicable..."
                className="w-full p-3 rounded-[4px] border-2 border-[#111111] bg-white text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#0055cc]"
              />

              {answerError && (
                <p className="text-xs font-bold text-red-600 font-mono">
                  {answerError}
                </p>
              )}

              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-[11px] text-neutral-500 font-mono">
                  Keep answers respectful and educational.
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] border-2 border-[#111111] bg-[#111111] text-[#c6f135] text-xs font-bold font-mono shadow-[2px_2px_0px_#c6f135] hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <Send size={13} />
                  <span>Post Answer</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}

export default QuestionDetailModal
