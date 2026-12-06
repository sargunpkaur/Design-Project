/**
 * PageHeading — theme-aware page title component
 *
 * Props:
 *   theme     — 'student' | 'teacher' | 'profile'
 *   level     — heading level 1–4 (default: 1)
 *   subtitle  — optional subtitle string
 *   badge     — optional badge text
 */

const HEADING_THEME = {
  student: {
    heading: 'text-[#111111] font-black tracking-tight leading-none',
    subtitle: 'text-[#555555] font-medium',
    badge: 'bg-[#c6f135] text-[#111111] border-2 border-[#111111] text-xs font-bold px-2 py-0.5 rounded-[3px]',
    font: '"Space Grotesk", sans-serif',
  },
  teacher: {
    heading: 'text-[#2c2c2c] font-bold tracking-tight leading-tight',
    subtitle: 'text-[#6b6b6b] font-normal',
    badge: 'bg-[#b8d8b0] text-[#2c2c2c] text-xs font-semibold px-2.5 py-0.5 rounded-full',
    font: '"Space Grotesk", sans-serif',
  },
  profile: {
    heading: 'text-[#1a1a2e] font-bold tracking-tight',
    subtitle: 'text-[#5a6a7a] font-normal',
    badge: 'bg-[#f3f6fa] text-[#0055cc] border-2 border-[#0055cc] text-xs font-mono font-bold px-2 py-0.5 rounded-[2px]',
    font: '"Space Grotesk", sans-serif',
  },
}

const SIZE_MAP = {
  1: 'text-4xl md:text-5xl',
  2: 'text-3xl md:text-4xl',
  3: 'text-2xl md:text-3xl',
  4: 'text-xl md:text-2xl',
}

export function PageHeading({
  theme = 'student',
  level = 1,
  subtitle,
  badge,
  children,
  className = '',
}) {
  const Tag = `h${level}`
  const t = HEADING_THEME[theme] ?? HEADING_THEME.student
  const textSize = SIZE_MAP[level] ?? SIZE_MAP[1]

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {badge && <span className={`w-fit ${t.badge}`}>{badge}</span>}
      <Tag
        className={`${textSize} ${t.heading}`}
        style={{ fontFamily: t.font }}
      >
        {children}
      </Tag>
      {subtitle && (
        <p
          className={`text-base md:text-lg ${t.subtitle}`}
          style={{ fontFamily: '"DM Sans", sans-serif' }}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}

export default PageHeading
