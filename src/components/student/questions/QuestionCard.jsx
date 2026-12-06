/**
 * QuestionCard.jsx — Neo-brutalist interactive question card for Student Question Queue
 */
import { MessageSquare, ThumbsUp, Bookmark, Sparkles, AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react'

export function QuestionCard({
  question,
  isSaved = false,
  hasUpvoted = false,
  onUpvote,
  onToggleSave,
  onSelect,
}) {
  const getInitial = (name) => {
    return (name || 'S').trim().charAt(0).toUpperCase()
  }

  const avatarColorMap = {
    'avatar-blue': 'bg-[#0055cc] text-white',
    'avatar-lime': 'bg-[#c6f135] text-[#111111]',
    'avatar-dark': 'bg-[#111111] text-[#c6f135]',
    'avatar-coral': 'bg-[#f59e0b] text-white',
  }
  const avatarClass = avatarColorMap[question.author?.avatarKey] || 'bg-[#0055cc] text-white'

  const answerCount = question.answers?.length || 0
  const isUrgent = question.priority === 'urgent'

  const formatTimestamp = (isoOrText) => {
    if (!isoOrText) return 'Recently'
    if (isoOrText.includes('ago') || isoOrText.includes('Yesterday')) return isoOrText
    try {
      const date = new Date(isoOrText)
      const now = new Date()
      const diffMs = now - date
      const diffHrs = Math.floor(diffMs / (1000 * 60 * 60))
      if (diffHrs < 1) return 'Just now'
      if (diffHrs === 1) return '1 hour ago'
      if (diffHrs < 24) return `${diffHrs} hours ago`
      const diffDays = Math.floor(diffHrs / 24)
      return diffDays === 1 ? 'Yesterday' : `${diffDays} days ago`
    } catch {
      return 'Recently'
    }
  }

  return (
    <article
      onClick={() => onSelect(question)}
      className="p-5 sm:p-6 rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] hover:shadow-[5px_5px_0px_#111111] transition-shadow cursor-pointer flex flex-col justify-between group min-w-0"
      style={{ boxSizing: 'border-box' }}
    >
      <div>
        {/* Top Badges & Metadata Row */}
        <div className="flex items-center justify-between gap-2 flex-wrap mb-3.5">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Subject Code Badge */}
            <span
              className="text-xs font-bold font-mono px-2.5 py-1 rounded-[3px] bg-[#111111] text-[#c6f135] shrink-0"
            >
              {question.subjectCode}
            </span>

            {/* Subject Name / Channel */}
            <span className="text-xs font-bold text-[#555555] font-mono truncate max-w-[200px]">
              {question.subjectName}
            </span>

            {/* Topic Badge if present */}
            {question.topic && (
              <span className="hidden sm:inline-block text-[11px] font-mono font-medium px-2 py-0.5 rounded-[3px] bg-[#f4efe1] text-[#333333] border border-[#d5cfbe] truncate max-w-[180px]">
                {question.topic}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Urgent Priority Badge */}
            {isUrgent && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold font-mono px-2 py-0.5 rounded-[3px] bg-[#ffe4e6] text-[#b91c1c] border border-[#fca5a5]">
                <AlertCircle size={11} className="text-[#b91c1c]" />
                URGENT
              </span>
            )}

            {/* Faculty Verified Badge */}
            {question.hasFacultyVerified && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold font-mono px-2 py-0.5 rounded-[3px] bg-[#c6f135] text-[#111111] border border-black/30">
                <Sparkles size={11} />
                VERIFIED
              </span>
            )}

            {/* Status (Answered vs Open Queue) */}
            {question.isSolved ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold font-mono px-2 py-0.5 rounded-[3px] bg-emerald-100 text-emerald-800 border border-emerald-300">
                <CheckCircle2 size={11} />
                ANSWERED
              </span>
            ) : (
              <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-[3px] bg-amber-100 text-amber-800 border border-amber-300">
                OPEN QUEUE
              </span>
            )}
          </div>
        </div>

        {/* Question Title */}
        <h3
          className="text-base sm:text-lg font-black text-[#111111] group-hover:text-[#0055cc] transition-colors leading-snug mb-2"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          {question.title}
        </h3>

        {/* Short Description Preview */}
        <p
          className="text-xs sm:text-sm text-[#4b5563] leading-relaxed line-clamp-2 mb-4"
          style={{ fontFamily: '"DM Sans", sans-serif' }}
        >
          {question.description}
        </p>

        {/* Tags Row */}
        {question.tags && question.tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap mb-4">
            {question.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-mono text-[#555555] bg-neutral-100 px-2 py-0.5 rounded-[2px] border border-neutral-200"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card Footer: Author, Stats & Action Links */}
      <div className="pt-3.5 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Author Info */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-7 h-7 rounded-[3px] flex items-center justify-center font-bold text-xs shrink-0 border border-black/20 ${avatarClass}`}
          >
            {getInitial(question.author?.name)}
          </div>
          <div className="min-w-0">
            <span className="font-bold text-[#111111] block truncate text-xs">
              {question.author?.name || 'Fellow Scholar'}
            </span>
            <span className="text-[10px] text-gray-500 font-mono block">
              {formatTimestamp(question.createdAt)}
            </span>
          </div>
        </div>

        {/* Action Controls & Counters */}
        <div className="flex items-center gap-3.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          {/* Upvote Button */}
          <button
            type="button"
            onClick={() => onUpvote(question.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border font-mono text-xs font-bold transition-all cursor-pointer ${
              hasUpvoted
                ? 'bg-[#c6f135] text-[#111111] border-[#111111] shadow-[1px_1px_0px_#111111]'
                : 'bg-neutral-50 text-neutral-700 border-neutral-300 hover:bg-neutral-100'
            }`}
            title={hasUpvoted ? 'Remove upvote' : 'Upvote this doubt'}
          >
            <ThumbsUp size={13} className={hasUpvoted ? 'fill-current' : ''} />
            <span>{question.upvotes}</span>
          </button>

          {/* Answer Counter */}
          <div
            className="inline-flex items-center gap-1 text-xs font-mono font-bold text-neutral-700"
            title={`${answerCount} peer answers submitted`}
          >
            <MessageSquare size={14} className="text-[#0055cc]" />
            <span>{answerCount} {answerCount === 1 ? 'answer' : 'answers'}</span>
          </div>

          {/* Bookmark / Save Button */}
          <button
            type="button"
            onClick={() => onToggleSave(question.id)}
            className={`p-1.5 rounded-[4px] border transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#0055cc] text-white border-[#003d99]'
                : 'bg-neutral-50 text-neutral-500 border-neutral-300 hover:text-[#111111]'
            }`}
            title={isSaved ? 'Remove from saved' : 'Save for review'}
            aria-label="Save question"
          >
            <Bookmark size={13} className={isSaved ? 'fill-current' : ''} />
          </button>

          {/* Open Details Arrow */}
          <div className="text-neutral-400 group-hover:text-[#0055cc] group-hover:translate-x-1 transition-all">
            <ChevronRight size={16} />
          </div>
        </div>
      </div>
    </article>
  )
}

export default QuestionCard
