/**
 * StudentPreview — Design-system preview card for the Student Interface
 * Lime / Cream / Black — Neo-brutalist retro community aesthetic
 *
 * Refinements (Stage 1.1):
 *  - Wider sidebar with section labels for better visual hierarchy
 *  - Increased card padding and gap for breathing room
 *  - Richer question card anatomy: author chip, tag pills, metadata row
 *  - Distinct SOLVED vs OPEN visual treatment
 *  - Third question card added to show the queue concept better
 *  - Channel header area improved with question count
 */

import { BookOpen, MessageCircle, Users, Folder, Hash, ArrowUpRight, CheckCircle2, Clock, ChevronUp } from 'lucide-react'
import Button from '../common/Button'
import NavItem from '../common/NavItem'

const mockChannels = [
  { label: 'data-structures', badge: 3 },
  { label: 'operating-systems', badge: 0 },
  { label: 'computer-networks', badge: 1 },
  { label: 'algorithms', badge: 0 },
]

const mockQuestions = [
  {
    title: 'What is the difference between a stack and a queue?',
    author: 'Ravi M.',
    votes: 12,
    answers: 3,
    resolved: false,
    tags: ['basics', 'linear-ds'],
    time: '2h ago',
  },
  {
    title: 'How does virtual memory work in an operating system?',
    author: 'Priya S.',
    votes: 24,
    answers: 5,
    resolved: true,
    tags: ['memory', 'OS'],
    time: '1d ago',
  },
  {
    title: 'Time complexity of merge sort vs quicksort — when to prefer which?',
    author: 'Arjun T.',
    votes: 8,
    answers: 1,
    resolved: false,
    tags: ['sorting', 'complexity'],
    time: '30m ago',
  },
]

export function StudentPreview() {
  return (
    <div
      className="rounded-[6px] border-2 border-[#111111] overflow-hidden w-full"
      style={{ background: '#faf4e1', fontFamily: '"Space Grotesk", sans-serif' }}
    >
      {/* ── Top bar (window chrome) ─────────────────────────── */}
      <div className="bg-[#c6f135] border-b-2 border-[#111111] px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="font-black text-base text-[#111111] tracking-tight">UNSTUCK</span>
          <span className="text-[10px] font-black bg-[#111111] text-[#c6f135] px-2 py-0.5 rounded-[3px] tracking-wider uppercase">
            Student View
          </span>
        </div>
        {/* Window dots */}
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#111111]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#111111]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#111111]" />
        </div>
      </div>

      {/* ── Layout: sidebar + main ──────────────────────────── */}
      <div className="flex" style={{ minHeight: '420px' }}>

        {/* Sidebar */}
        <div
          className="w-48 shrink-0 border-r-2 border-[#111111] flex flex-col"
          style={{ background: '#f0e8c8' }}
        >
          {/* Subjects section */}
          <div className="p-3 border-b-2 border-[#111111]">
            <p className="text-[10px] font-black text-[#111111] uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Folder size={11} /> Subjects
            </p>
            <div className="flex flex-col gap-0.5">
              {mockChannels.map((ch, i) => (
                <NavItem
                  key={i}
                  theme="student"
                  icon={<Hash size={13} />}
                  label={ch.label}
                  active={i === 0}
                  badge={ch.badge > 0 ? ch.badge : undefined}
                />
              ))}
            </div>
          </div>

          {/* Community section */}
          <div className="p-3">
            <p className="text-[10px] font-black text-[#111111] uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Users size={11} /> Community
            </p>
            <div className="flex flex-col gap-0.5">
              <NavItem theme="student" icon={<MessageCircle size={13} />} label="general" />
              <NavItem theme="student" icon={<BookOpen size={13} />} label="resources" />
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Channel header */}
          <div
            className="flex items-center justify-between px-5 py-3 border-b-2 border-[#111111] shrink-0"
            style={{ background: '#faf4e1' }}
          >
            <div>
              <h3 className="text-sm font-black text-[#111111] leading-none">
                # data-structures
              </h3>
              <p className="text-[11px] text-[#555] mt-0.5 font-medium">
                3 open questions
              </p>
            </div>
            <Button theme="student" size="sm" variant="primary">
              + Ask Question
            </Button>
          </div>

          {/* Question feed */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            {mockQuestions.map((q, i) => (
              <QuestionCard key={i} question={q} />
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}

/* ── Question Card ───────────────────────────────────────────────── */
function QuestionCard({ question: q }) {
  return (
    <div
      className="rounded-[5px] border-2 border-[#111111] p-4 flex gap-3"
      style={{
        background: q.resolved ? '#edf7d0' : '#faf4e1',
        boxShadow: '2px 2px 0px #111111',
      }}
    >
      {/* Vote column */}
      <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
        <ChevronUp size={16} className="text-[#111]" />
        <span className="text-sm font-black text-[#111111] leading-none">{q.votes}</span>
      </div>

      {/* Content column */}
      <div className="flex-1 min-w-0">
        {/* Title row */}
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold text-[#111111] leading-snug flex-1">{q.title}</p>
          <ArrowUpRight size={15} className="text-[#111111] shrink-0 mt-0.5 opacity-50" />
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5">
          {/* Status badge */}
          {q.resolved ? (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-[3px] border border-[#111]"
              style={{ background: '#c6f135', color: '#111111' }}
            >
              <CheckCircle2 size={10} /> SOLVED
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-[3px] border border-[#111]"
              style={{ background: '#faf4e1', color: '#111111' }}
            >
              <Clock size={10} /> OPEN
            </span>
          )}

          {/* Answer count */}
          <span className="text-[11px] font-semibold text-[#444]">
            {q.answers} {q.answers === 1 ? 'answer' : 'answers'}
          </span>

          {/* Tags */}
          {q.tags.map(tag => (
            <span
              key={tag}
              className="text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] border border-[#111]"
              style={{ background: '#fff', color: '#111' }}
            >
              {tag}
            </span>
          ))}

          {/* Author + time — pushed to right */}
          <span className="ml-auto text-[10px] text-[#777] font-medium">
            {q.author} · {q.time}
          </span>
        </div>
      </div>
    </div>
  )
}

export default StudentPreview
