/**
 * Sidebar — theme-aware sidebar wrapper component
 *
 * Props:
 *   theme     — 'student' | 'teacher' | 'profile'
 *   header    — React node (optional sidebar header/logo)
 *   footer    — React node (optional sidebar footer)
 *   collapsed — boolean (mobile collapse state)
 *   onClose   — function (mobile close handler)
 */

const SIDEBAR_THEMES = {
  student: {
    wrapper: 'bg-[#faf4e1] border-r-2 border-[#111111] flex flex-col h-full',
    header: 'border-b-2 border-[#111111] p-4',
    body: 'flex-1 overflow-y-auto p-3',
    footer: 'border-t-2 border-[#111111] p-4',
  },
  teacher: {
    wrapper: 'bg-[#2c2c2c] flex flex-col h-full',
    header: 'border-b border-white/10 p-5',
    body: 'flex-1 overflow-y-auto p-3',
    footer: 'border-t border-white/10 p-4',
  },
  profile: {
    wrapper: 'bg-[#f3f6fa] border-r-2 border-[#0055cc] flex flex-col h-full',
    header: 'border-b-2 border-[#0055cc] p-4',
    body: 'flex-1 overflow-y-auto p-3',
    footer: 'border-t-2 border-[#0055cc] p-4',
  },
}

export function Sidebar({
  theme = 'student',
  header,
  footer,
  children,
  className = '',
}) {
  const t = SIDEBAR_THEMES[theme] ?? SIDEBAR_THEMES.student

  return (
    <aside className={`${t.wrapper} ${className}`} aria-label="Sidebar navigation">
      {header && <div className={t.header}>{header}</div>}
      <nav className={t.body}>{children}</nav>
      {footer && <div className={t.footer}>{footer}</div>}
    </aside>
  )
}

export default Sidebar
