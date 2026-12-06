/**
 * Card — theme-aware reusable card component
 *
 * Props:
 *   theme     — 'student' | 'teacher' | 'profile'
 *   as        — element override (default: 'div')
 *   hover     — enable hover effect (default: false)
 *   ...rest   — standard div props
 */

const CARD_THEMES = {
  student: {
    base: `
      bg-[#faf4e1] border-2 border-[#111111] rounded-[6px]
      shadow-[3px_3px_0px_#111111]
    `,
    hover: `
      hover:shadow-[5px_5px_0px_#111111]
      hover:-translate-x-[1px] hover:-translate-y-[1px]
      cursor-pointer
    `,
  },
  teacher: {
    base: `
      bg-white border border-[rgba(0,0,0,0.08)] rounded-[10px]
      shadow-[0_2px_12px_rgba(0,0,0,0.07)]
    `,
    hover: `
      hover:shadow-[0_6px_24px_rgba(0,0,0,0.12)]
      hover:-translate-y-[2px]
      cursor-pointer
    `,
  },
  profile: {
    base: `
      bg-white border-2 border-[#0055cc] rounded-[2px]
      shadow-none
    `,
    hover: `
      hover:shadow-[0_0_0_3px_rgba(0,85,204,0.2)]
      cursor-pointer
    `,
  },
}

export function Card({
  theme = 'student',
  hover = false,
  as: Tag = 'div',
  className = '',
  children,
  ...rest
}) {
  const t = CARD_THEMES[theme] ?? CARD_THEMES.student
  return (
    <Tag
      className={`
        transition-all duration-150
        ${t.base}
        ${hover ? t.hover : ''}
        ${className}
      `}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export default Card
