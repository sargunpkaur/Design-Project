/**
 * ProfileWindow.jsx — Reusable retro desktop window frame
 *
 * STRICT DESIGN REQUIREMENTS:
 *  - White content background
 *  - Windows Blue (#0055cc) borders and title bars
 *  - DM Mono for title and technical metadata
 *  - Blue window controls (minimise, maximise, close)
 *  - Interactive minimise toggle
 */

import { useState } from 'react'

export function ProfileWindow({
  title,
  subtitle,
  icon,
  children,
  badge,
  className = '',
  defaultMinimized = false,
  actions,
}) {
  const [isMinimized, setIsMinimized] = useState(defaultMinimized)
  const [isMaximized, setIsMaximized] = useState(false)

  return (
    <div
      className={`rounded-[3px] overflow-hidden min-w-0 transition-all duration-150 ${className}`}
      style={{
        border: '2px solid #0055cc',
        background: '#ffffff',
        boxShadow: isMaximized ? '0 8px 24px rgba(0, 85, 204, 0.15)' : '2px 2px 0px rgba(0, 85, 204, 0.25)',
      }}
    >
      {/* ── Title Bar (Windows Blue #0055cc) ─────────────────── */}
      <div
        className="flex items-center justify-between px-3.5 sm:px-4 py-2 select-none"
        style={{
          background: '#0055cc',
          borderBottom: isMinimized ? 'none' : '2px solid #003d99',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {icon && <span className="text-white shrink-0">{icon}</span>}
          <span
            className="text-xs font-bold text-white tracking-wide truncate"
            style={{ fontFamily: '"DM Mono", monospace' }}
          >
            {title}
          </span>
          {subtitle && (
            <span
              className="hidden sm:inline text-[10px] text-white/70 font-mono"
            >
              · {subtitle}
            </span>
          )}
          {badge && (
            <span
              className="text-[9px] font-bold px-1.5 py-0.2 rounded-[2px] bg-white text-[#0055cc] font-mono shrink-0 uppercase"
            >
              {badge}
            </span>
          )}
        </div>

        {/* Windows retro controls */}
        <div className="flex items-center gap-1 shrink-0 ml-2">
          {actions}
          <button
            type="button"
            onClick={() => setIsMinimized(!isMinimized)}
            className="w-5 h-5 sm:w-4 sm:h-4 bg-[#5593e0] border border-white/40 rounded-[1px] text-white text-[9px] flex items-center justify-center hover:bg-[#3a85ff] active:bg-[#003d99] cursor-pointer"
            title={isMinimized ? 'Restore' : 'Minimise'}
            aria-label="Minimise window"
          >
            _
          </button>
          <button
            type="button"
            onClick={() => setIsMaximized(!isMaximized)}
            className="w-5 h-5 sm:w-4 sm:h-4 bg-[#5593e0] border border-white/40 rounded-[1px] text-white text-[9px] flex items-center justify-center hover:bg-[#3a85ff] active:bg-[#003d99] cursor-pointer"
            title="Maximise"
            aria-label="Maximise window"
          >
            □
          </button>
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            className="w-5 h-5 sm:w-4 sm:h-4 bg-[#cc3333] border border-white/40 rounded-[1px] text-white text-[9px] flex items-center justify-center hover:bg-[#e60000] active:bg-[#990000] cursor-pointer"
            title="Close / Hide"
            aria-label="Close window"
          >
            ×
          </button>
        </div>
      </div>

      {/* ── Content Body (White panel) ───────────────────────── */}
      {!isMinimized && (
        <div className="p-5 sm:p-6 bg-white" style={{ fontFamily: '"DM Sans", sans-serif' }}>
          {children}
        </div>
      )}
    </div>
  )
}

export default ProfileWindow
