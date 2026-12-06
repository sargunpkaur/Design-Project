/**
 * UnstuckLogo — reusable brand logo component
 * Renders the U + forward-arrow symbol with the UNSTUCK wordmark.
 * Props:
 *   size    — 'sm' | 'md' | 'lg' (default: 'md')
 *   variant — 'dark' | 'light' | 'lime' (default: 'dark')
 *   showTagline — boolean (default: false)
 */

const sizeMap = {
  sm: { icon: 28, wordmark: 'text-lg', tagline: 'text-xs' },
  md: { icon: 40, wordmark: 'text-2xl', tagline: 'text-sm' },
  lg: { icon: 60, wordmark: 'text-4xl', tagline: 'text-base' },
}

const variantMap = {
  dark:  { text: '#111111', accent: '#c6f135', iconBg: '#111111', iconFg: '#c6f135' },
  light: { text: '#ffffff', accent: '#c6f135', iconBg: '#ffffff', iconFg: '#111111' },
  lime:  { text: '#111111', accent: '#111111', iconBg: '#c6f135', iconFg: '#111111' },
}

export function UnstuckLogo({ size = 'md', variant = 'dark', showTagline = false, className = '' }) {
  const s = sizeMap[size] || sizeMap.md
  const v = variantMap[variant] || variantMap.dark
  const iconSize = s.icon

  return (
    <div className={`flex items-center gap-3 ${className}`} role="img" aria-label="UNSTUCK logo">
      {/* Icon: U shape with forward arrow */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Background square */}
        <rect width="48" height="48" rx="4" fill={v.iconBg} />

        {/* U shape — two vertical strokes + bottom curve */}
        <path
          d="M12 10 L12 28 Q12 38 24 38 Q36 38 36 28 L36 10"
          stroke={v.iconFg}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Forward arrow — right side, pointing right */}
        <path
          d="M28 24 L36 24 M31 20 L36 24 L31 28"
          stroke={v.iconFg}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Wordmark + optional tagline */}
      <div className="flex flex-col leading-none">
        <span
          className={`${s.wordmark} font-bold tracking-tight`}
          style={{ fontFamily: '"Space Grotesk", sans-serif', color: v.text, letterSpacing: '-0.02em' }}
        >
          UNSTUCK
        </span>
        {showTagline && (
          <span
            className={`${s.tagline} mt-0.5`}
            style={{ fontFamily: '"DM Sans", sans-serif', color: v.text, opacity: 0.65 }}
          >
            Every question has a way forward.
          </span>
        )}
      </div>
    </div>
  )
}

export default UnstuckLogo
