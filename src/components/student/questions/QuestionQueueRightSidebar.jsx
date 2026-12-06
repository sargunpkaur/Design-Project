/**
 * QuestionQueueRightSidebar.jsx — Trending Topics & Community Academic Guidelines
 */
import { TrendingUp, ShieldCheck, Award, ExternalLink, Lightbulb, FolderOpen, FileText } from 'lucide-react'

export function QuestionQueueRightSidebar({
  trendingTopics = [],
  selectedTopic = '',
  onSelectTopic,
  courseResources = [],
  className = '',
}) {
  const defaultTopics = [
    { tag: 'virtual-memory', name: 'Virtual Memory Paging', count: 8 },
    { tag: 'dijkstra', name: "Dijkstra's Algorithm & Heaps", count: 6 },
    { tag: 'btree-indexing', name: 'B+ Tree Indexing & Buffers', count: 5 },
    { tag: 'tcp-handshake', name: 'TCP 3-Way Handshake & FIN', count: 5 },
    { tag: 'transactions-acid', name: 'ACID Properties & 2PL', count: 4 },
    { tag: 'red-black-tree', name: 'Red-Black Tree Rotations', count: 3 },
  ]

  const topics = trendingTopics.length > 0 ? trendingTopics : defaultTopics

  return (
    <aside className={`flex flex-col gap-5 ${className}`}>
      {/* ── Trending Academic Topics ───────────────────────────── */}
      <div
        className="rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] p-4 sm:p-5"
        style={{ boxSizing: 'border-box' }}
      >
        <div className="flex items-center gap-2 mb-3 pb-2.5 border-b-2 border-neutral-200">
          <TrendingUp size={16} className="text-[#111111]" />
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111]">
            Trending Concepts
          </h2>
        </div>

        <p className="text-xs text-[#555555] mb-3 leading-relaxed">
          Popular academic discussions actively being solved by peers and faculty this week:
        </p>

        <div className="flex flex-col gap-1.5">
          {topics.map((t) => {
            const isActive = selectedTopic === t.tag || selectedTopic === t.name
            return (
              <button
                key={t.tag || t.name}
                onClick={() => onSelectTopic(isActive ? '' : (t.tag || t.name))}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-[5px] text-xs font-medium transition-all text-left cursor-pointer border ${
                  isActive
                    ? 'bg-[#c6f135] text-[#111111] border-[#111111] font-bold shadow-[2px_2px_0px_#111111]'
                    : 'bg-neutral-50 text-[#333333] border-neutral-200 hover:bg-neutral-100 hover:border-neutral-400'
                }`}
              >
                <span className="truncate">#{t.tag || t.name}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white text-neutral-600 border border-neutral-200 shrink-0">
                  {t.count}
                </span>
              </button>
            )
          })}
        </div>

        {selectedTopic && (
          <button
            onClick={() => onSelectTopic('')}
            className="mt-3 w-full py-1.5 text-xs text-center text-[#0055cc] hover:underline font-bold"
          >
            Clear concept filter
          </button>
        )}
      </div>

      {/* ── Faculty Verification Notice ────────────────────────── */}
      <div
        className="rounded-[8px] border-2 border-[#166534] bg-[#f0fdf4] shadow-[3px_3px_0px_#166534] p-4 sm:p-5"
        style={{ boxSizing: 'border-box' }}
      >
        <div className="flex items-center gap-2 mb-2 text-[#166534]">
          <ShieldCheck size={18} className="shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            Faculty Endorsement
          </h3>
        </div>
        <p className="text-xs text-[#14532d] leading-relaxed mb-3">
          Answers bearing the <strong className="font-bold">Faculty Verified</strong> badge have been reviewed and approved by course instructors for syllabus accuracy.
        </p>
        <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-[#166534] bg-white px-2.5 py-1.5 rounded border border-[#166534]/30">
          <Award size={14} className="text-[#166534]" />
          <span>Instructors review daily</span>
        </div>
      </div>

      {/* ── Faculty Course Resources (Enrolled Subjects) ──────── */}
      <div
        className="rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] p-4 sm:p-5"
        style={{ boxSizing: 'border-box' }}
      >
        <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b-2 border-neutral-200 text-[#111111]">
          <div className="flex items-center gap-2">
            <FolderOpen size={16} />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
              Course Resources
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#c6f135] border border-[#111111]">
            {courseResources.length}
          </span>
        </div>

        {courseResources.length === 0 ? (
          <p className="text-xs text-[#555555]">
            No faculty materials uploaded yet for the selected channel.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {courseResources.slice(0, 4).map((res) => (
              <a
                key={res.id}
                href={res.url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-[5px] bg-[#faf4e1] border border-[#111111] hover:bg-[#c6f135]/40 transition-colors flex flex-col gap-1 group"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-[#111111] text-[#c6f135]">
                    {res.subjectCode}
                  </span>
                  <span className="text-[10px] font-mono uppercase text-neutral-600 flex items-center gap-1">
                    <FileText size={10} />
                    {res.type}
                  </span>
                </div>
                <span className="text-xs font-bold text-[#111111] leading-snug group-hover:underline line-clamp-2">
                  {res.title}
                </span>
                <span className="text-[10px] font-mono text-[#0055cc] flex items-center gap-1">
                  <span>Open material</span>
                  <ExternalLink size={10} />
                </span>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* ── Academic Discussion Guidelines ─────────────────────── */}
      <div
        className="rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] p-4 sm:p-5"
        style={{ boxSizing: 'border-box' }}
      >
        <div className="flex items-center gap-2 mb-2 pb-2 border-b-2 border-neutral-200 text-[#111111]">
          <Lightbulb size={16} />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            Posting Guidelines
          </h3>
        </div>

        <ul className="text-xs text-[#444444] space-y-2 list-disc list-inside leading-relaxed">
          <li>
            <strong className="text-[#111111]">Be specific:</strong> Include lecture/syllabus topic and step where you got stuck.
          </li>
          <li>
            <strong className="text-[#111111]">Show your attempt:</strong> Explain what you tried before asking.
          </li>
          <li>
            <strong className="text-[#111111]">Honor code:</strong> Do not post active exam or timed quiz questions.
          </li>
          <li>
            <strong className="text-[#111111]">Upvote helpful peer answers:</strong> Help classmates get recognized.
          </li>
        </ul>
      </div>
    </aside>
  )
}
