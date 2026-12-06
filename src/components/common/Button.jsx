/**
 * Button — theme-aware reusable button component
 *
 * Props:
 *   theme    — 'student' | 'teacher' | 'profile' (default: 'student')
 *   variant  — 'primary' | 'secondary' | 'ghost' (default: 'primary')
 *   size     — 'sm' | 'md' | 'lg' (default: 'md')
 *   as       — element type override, e.g. 'a' (default: 'button')
 *   ...rest  — all standard button/anchor props
 */

const BASE = 'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2'

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-base',
  lg: 'px-7 py-3.5 text-lg',
}

/* ── Student (neo-brutalist) ───────────────────────────────────── */
const STUDENT = {
  primary: `
    bg-[#c6f135] text-[#111111] border-2 border-[#111111]
    shadow-[2px_2px_0px_#111111]
    hover:shadow-[4px_4px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px]
    active:shadow-none active:translate-x-[1px] active:translate-y-[1px]
    rounded-[4px]
  `,
  secondary: `
    bg-[#faf4e1] text-[#111111] border-2 border-[#111111]
    shadow-[2px_2px_0px_#111111]
    hover:shadow-[4px_4px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px]
    active:shadow-none active:translate-x-[1px] active:translate-y-[1px]
    rounded-[4px]
  `,
  ghost: `
    bg-transparent text-[#111111] border-2 border-transparent
    hover:border-[#111111] hover:bg-[#f0e8c8]
    rounded-[4px]
  `,
}

/* ── Teacher (soft & professional) ────────────────────────────── */
const TEACHER = {
  primary: `
    bg-[#2c2c2c] text-[#faf9f6] border border-[#2c2c2c]
    hover:bg-[#1a1a1a]
    active:bg-[#111111]
    rounded-[8px] shadow-sm
  `,
  secondary: `
    bg-[#faf9f6] text-[#2c2c2c] border border-[rgba(0,0,0,0.15)]
    hover:bg-[#f2efea] hover:border-[rgba(0,0,0,0.25)]
    rounded-[8px] shadow-sm
  `,
  ghost: `
    bg-transparent text-[#2c2c2c] border border-transparent
    hover:bg-[#f2efea]
    rounded-[8px]
  `,
}

/* ── Profile (windows-inspired) ────────────────────────────────── */
const PROFILE = {
  primary: `
    bg-[#0055cc] text-white border-2 border-[#0055cc]
    hover:bg-[#1a69e0] hover:border-[#1a69e0]
    active:bg-[#003d99]
    rounded-[2px]
  `,
  secondary: `
    bg-white text-[#0055cc] border-2 border-[#0055cc]
    hover:bg-[#f3f6fa]
    rounded-[2px]
  `,
  ghost: `
    bg-transparent text-[#0055cc] border-2 border-transparent
    hover:border-[#d0d7de] hover:bg-[#f3f6fa]
    rounded-[2px]
  `,
}

const THEMES = { student: STUDENT, teacher: TEACHER, profile: PROFILE }

export function Button({
  theme = 'student',
  variant = 'primary',
  size = 'md',
  as: Tag = 'button',
  className = '',
  children,
  ...rest
}) {
  const themeStyles = THEMES[theme]?.[variant] ?? STUDENT.primary
  const sizeStyles  = SIZES[size] ?? SIZES.md

  return (
    <Tag
      className={`${BASE} ${sizeStyles} ${themeStyles} ${className}`}
      style={{ fontFamily: '"Space Grotesk", sans-serif' }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export default Button
