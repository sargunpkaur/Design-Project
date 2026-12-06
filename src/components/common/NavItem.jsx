/**
 * NavItem — theme-aware sidebar/navigation item
 *
 * Props:
 *   theme     — 'student' | 'teacher' | 'profile'
 *   icon      — React node (Lucide icon)
 *   label     — string
 *   active    — boolean
 *   badge     — string | number (optional notification badge)
 *   onClick   — function
 */

const NAV_THEMES = {
  student: {
    base: 'flex items-center gap-3 px-3 py-2.5 rounded-[4px] text-[#111111] font-semibold text-sm transition-all duration-100 cursor-pointer border-2 border-transparent',
    active: 'bg-[#c6f135] border-2 border-[#111111] shadow-[2px_2px_0px_#111111]',
    hover: 'hover:bg-[#f0e8c8] hover:border-[#111111]',
    badge: 'ml-auto bg-[#111111] text-[#c6f135] text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center',
    font: '"Space Grotesk", sans-serif',
  },
  teacher: {
    base: 'flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-[#e8e4dc] font-medium text-sm transition-all duration-100 cursor-pointer',
    active: 'bg-white/15 text-white',
    hover: 'hover:bg-white/10',
    badge: 'ml-auto bg-[#f7c5d0] text-[#2c2c2c] text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center',
    font: '"DM Sans", sans-serif',
  },
  profile: {
    base: 'flex items-center gap-3 px-3 py-2 rounded-[2px] text-[#1a1a2e] font-medium text-sm transition-all duration-100 cursor-pointer border-2 border-transparent font-mono',
    active: 'bg-[#0055cc] text-white border-2 border-[#0055cc]',
    hover: 'hover:bg-[#f3f6fa] hover:border-[#d0d7de]',
    badge: 'ml-auto bg-[#0055cc] text-white text-xs font-bold px-1.5 py-0.5 rounded-[2px] min-w-[20px] text-center',
    font: '"DM Mono", monospace',
  },
}

export function NavItem({ theme = 'student', icon, label, active = false, badge, onClick, className = '' }) {
  const t = NAV_THEMES[theme] ?? NAV_THEMES.student

  return (
    <button
      onClick={onClick}
      className={`w-full text-left ${t.base} ${active ? t.active : t.hover} ${className}`}
      style={{ fontFamily: t.font }}
      aria-current={active ? 'page' : undefined}
    >
      {icon && <span className="shrink-0 opacity-80">{icon}</span>}
      <span className="flex-1">{label}</span>
      {badge !== undefined && (
        <span className={t.badge}>{badge}</span>
      )}
    </button>
  )
}

export default NavItem
