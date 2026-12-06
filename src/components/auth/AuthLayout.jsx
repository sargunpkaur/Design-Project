/**
 * AuthLayout — Shared responsive container for Login and Signup
 * Spacing refinement:
 *  - Controlled maximum width: 520px on desktop
 *  - Dedicated inner content wrapper with explicit horizontal padding:
 *      Desktop (1440px): 36px (md:px-[36px])
 *      Tablet: 28px (sm:px-[28px])
 *      Mobile (390px): 20px (px-[20px])
 *  - Vertical padding:
 *      Desktop: 32px (md:py-8)
 *      Tablet: 28px (sm:py-7)
 *      Mobile: 24px (py-6)
 *  - Top navigation aligned with card boundaries
 *  - Natural card height without overflow
 */

import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import UnstuckLogo from '../common/UnstuckLogo'

export function AuthLayout({
  children,
  title,
  subtitle,
}) {
  return (
    <div
      className="auth-page-container min-h-screen flex flex-col justify-between py-6 sm:py-8 px-4"
      style={{
        background: '#faf4e1',
        fontFamily: '"DM Sans", sans-serif',
      }}
    >
      {/* ── Top Navigation Bar ──────────────────────────────── */}
      <header className="w-full max-w-[520px] mx-auto flex items-center justify-between gap-3 mb-4 sm:mb-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#111111] hover:text-black transition-colors"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Overview</span>
        </Link>

        {/* Prototype badge */}
        <div
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-[#111111] bg-white text-[10px] sm:text-[11px] font-bold text-[#111111] shadow-[2px_2px_0px_#111111] shrink-0"
          style={{ fontFamily: '"DM Mono", monospace' }}
        >
          <ShieldCheck size={13} className="text-emerald-700 shrink-0" />
          <span>Stage 2 · Auth Prototype</span>
        </div>
      </header>

      {/* ── Main Authentication Card ────────────────────────── */}
      <main className="flex-1 flex items-center justify-center w-full my-auto">
        <div className="w-full max-w-[520px] bg-white border-2 border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[10px] box-border">
          {/* Dedicated inner content wrapper with explicit side spacing (20px mobile / 28px tablet / 36px desktop) */}
          <div className="auth-card-content w-full box-border px-5 py-6 sm:px-7 sm:py-7 md:px-9 md:py-8">
            {/* Header branding & typography */}
            <div className="flex flex-col items-center text-center mb-5 sm:mb-6">
              <Link
                to="/"
                className="mb-3.5 inline-block hover:opacity-90 transition-opacity"
                title="UNSTUCK Home"
              >
                <UnstuckLogo size="md" variant="dark" />
              </Link>

              <h1
                className="text-2xl sm:text-[28px] font-black text-[#111111] tracking-tight leading-tight"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                {title}
              </h1>

              {subtitle && (
                <p
                  className="text-xs sm:text-sm text-[#555555] mt-1 max-w-sm leading-relaxed"
                  style={{ fontFamily: '"DM Sans", sans-serif' }}
                >
                  {subtitle}
                </p>
              )}
            </div>

            {/* Form & Children content */}
            <div className="w-full box-border">
              {children}
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="w-full max-w-[520px] mx-auto text-center py-4">
        <p className="font-mono text-[11px] text-gray-500">
          UNSTUCK · Every question has a way forward. · Never Stay Stuck.
        </p>
      </footer>
    </div>
  )
}

export default AuthLayout
