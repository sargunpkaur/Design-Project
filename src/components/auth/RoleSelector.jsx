/**
 * RoleSelector — Reusable role card selection component
 * Redesigned for compact, balanced presentation:
 *  - Two compact cards with equal 125–130px heights on desktop
 *  - Top-aligned content (no excessive empty space)
 *  - 12px gap between cards
 *  - Clear selection indicator and active state
 *  - Label spacing: 7px
 */

import { GraduationCap, BookOpen, Check } from 'lucide-react'

export function RoleSelector({ selectedRole, onChange, error }) {
  const roles = [
    {
      id: 'student',
      title: 'Student',
      description: 'Ask questions, share knowledge, and learn together.',
      icon: <GraduationCap size={18} />,
      badge: 'Peer Network',
    },
    {
      id: 'teacher',
      title: 'Teacher',
      description: 'Guide students, answer doubts, and share resources.',
      icon: <BookOpen size={18} />,
      badge: 'Faculty',
    },
  ]

  return (
    <div className="flex flex-col w-full">
      <label
        className="block text-[#111111] font-semibold text-sm mb-[7px] leading-none"
        style={{ fontFamily: '"Space Grotesk", sans-serif' }}
      >
        Select your role <span className="text-red-500">*</span>
      </label>

      {/* Grid of equal height and width compact cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
        {roles.map((r) => {
          const isSelected = selectedRole === r.id
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onChange(r.id)}
              aria-pressed={isSelected}
              className={`
                relative text-left p-3.5 rounded-[6px] border transition-all cursor-pointer box-border
                flex flex-col items-start justify-start h-auto sm:h-[128px] w-full
                ${isSelected
                  ? 'border-2 border-[#111111] bg-[#c6f135]/25 shadow-[2px_2px_0px_#111111]'
                  : 'border-neutral-300 bg-white hover:border-[#111111] hover:bg-[#faf4e1]/40'
                }
              `}
            >
              {/* Header row: Icon, Role Name, Badge, Indicator */}
              <div className="flex items-center justify-between w-full mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-[4px] border flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-[#c6f135] text-[#111111] border-[#111111]'
                        : 'bg-neutral-100 text-[#111111] border-neutral-300'
                    }`}
                  >
                    {r.icon}
                  </div>
                  <span
                    className="font-bold text-sm text-[#111111]"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    {r.title}
                  </span>
                </div>

                {/* Selection indicator */}
                {isSelected ? (
                  <span className="w-4 h-4 rounded-full bg-[#111111] text-[#c6f135] flex items-center justify-center shrink-0">
                    <Check size={11} strokeWidth={3} />
                  </span>
                ) : (
                  <span className="w-4 h-4 rounded-full border border-neutral-300 bg-white shrink-0" />
                )}
              </div>

              {/* Description - top aligned right below header */}
              <p
                className="text-xs text-[#555555] leading-relaxed pr-1"
                style={{ fontFamily: '"DM Sans", sans-serif' }}
              >
                {r.description}
              </p>
            </button>
          )
        })}
      </div>

      {error && (
        <p className="mt-1 text-xs text-red-600 font-medium">
          {error}
        </p>
      )}
    </div>
  )
}

export default RoleSelector
