/**
 * QuestionQueueLeftSidebar.jsx — Feeds & Subject Channels navigation
 */
import {
  Compass,
  HelpCircle,
  Sparkles,
  Bookmark,
  User,
  Layers,
  Hash,
  Filter,
} from 'lucide-react'

export function QuestionQueueLeftSidebar({
  currentFeed = 'all',
  onSelectFeed,
  currentSubject = 'all',
  onSelectSubject,
  subjects = [],
  counts = {
    all: 0,
    unanswered: 0,
    verified: 0,
    saved: 0,
    mine: 0,
  },
  subjectCounts = {},
  className = '',
}) {
  const feeds = [
    { id: 'all', label: 'All Doubts', icon: Compass, count: counts.all },
    { id: 'unanswered', label: 'Unanswered', icon: HelpCircle, count: counts.unanswered, badgeColor: 'bg-[#fef08a] text-[#854d0e]' },
    { id: 'verified', label: 'Faculty Verified', icon: Sparkles, count: counts.verified, badgeColor: 'bg-[#dcfce7] text-[#166534]' },
    { id: 'saved', label: 'Saved Doubts', icon: Bookmark, count: counts.saved },
    { id: 'mine', label: 'My Doubts', icon: User, count: counts.mine },
  ]

  return (
    <aside className={`flex flex-col gap-5 ${className}`}>
      {/* ── Main Feeds Card ────────────────────────────────────── */}
      <div 
        className="rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] p-4 sm:p-5"
        style={{ boxSizing: 'border-box' }}
      >
        <div className="flex items-center gap-2 mb-3 pb-2.5 border-b-2 border-neutral-200">
          <Filter size={16} className="text-[#111111]" />
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111]">
            Discussion Feeds
          </h2>
        </div>

        <nav className="flex flex-col gap-1.5" aria-label="Question feeds">
          {feeds.map((feed) => {
            const Icon = feed.icon
            const isActive = currentFeed === feed.id

            return (
              <button
                key={feed.id}
                onClick={() => onSelectFeed(feed.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[5px] text-xs sm:text-sm font-bold transition-all text-left cursor-pointer border ${
                  isActive
                    ? 'bg-[#c6f135] text-[#111111] border-[#111111] shadow-[2px_2px_0px_#111111]'
                    : 'bg-white text-[#333333] border-transparent hover:bg-neutral-100 hover:text-[#111111]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon size={16} className={isActive ? 'text-[#111111]' : 'text-neutral-500'} />
                  <span className="truncate">{feed.label}</span>
                </div>
                <span
                  className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-[3px] shrink-0 border ${
                    isActive
                      ? 'bg-[#111111] text-[#c6f135] border-[#111111]'
                      : feed.badgeColor || 'bg-neutral-100 text-neutral-700 border-neutral-200'
                  }`}
                >
                  {feed.count}
                </span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* ── Subject Channels Card ──────────────────────────────── */}
      <div 
        className="rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] p-4 sm:p-5"
        style={{ boxSizing: 'border-box' }}
      >
        <div className="flex items-center justify-between mb-3 pb-2.5 border-b-2 border-neutral-200">
          <div className="flex items-center gap-2">
            <Layers size={16} className="text-[#111111]" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111]">
              Course Channels
            </h2>
          </div>
          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600 border border-neutral-200">
            {subjects.length}
          </span>
        </div>

        <nav className="flex flex-col gap-1.5 max-h-[360px] overflow-y-auto pr-1" aria-label="Course channels">
          {/* All Subjects Item */}
          <button
            onClick={() => onSelectSubject('all')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-[5px] text-xs sm:text-sm font-bold transition-all text-left cursor-pointer border ${
              currentSubject === 'all'
                ? 'bg-[#111111] text-white border-[#111111] shadow-[2px_2px_0px_#c6f135]'
                : 'bg-white text-[#333333] border-transparent hover:bg-neutral-100'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Hash size={14} className={currentSubject === 'all' ? 'text-[#c6f135]' : 'text-neutral-400'} />
              <span className="truncate">All Enrolled Channels</span>
            </div>
            <span
              className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded ${
                currentSubject === 'all'
                  ? 'bg-[#c6f135] text-[#111111]'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {counts.all}
            </span>
          </button>

          {/* Individual Subjects */}
          {subjects.map((sub) => {
            const isSelected = currentSubject === sub.code
            const subCount = subjectCounts[sub.code] || 0

            return (
              <button
                key={sub.code}
                onClick={() => onSelectSubject(sub.code)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[5px] text-xs font-bold transition-all text-left cursor-pointer border ${
                  isSelected
                    ? 'bg-[#c6f135] text-[#111111] border-[#111111] shadow-[2px_2px_0px_#111111]'
                    : 'bg-white text-[#333333] border-transparent hover:bg-neutral-100 hover:text-[#111111]'
                }`}
                title={`${sub.code} — ${sub.name}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded-[3px] border font-bold shrink-0 ${
                      isSelected
                        ? 'bg-[#111111] text-[#c6f135] border-[#111111]'
                        : 'bg-neutral-100 text-neutral-700 border-neutral-300'
                    }`}
                  >
                    {sub.code}
                  </span>
                  <span className="truncate">{sub.name}</span>
                </div>
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ${
                    isSelected
                      ? 'bg-[#111111] text-white'
                      : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {subCount}
                </span>
              </button>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
