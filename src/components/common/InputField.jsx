/**
 * InputField — theme-aware reusable input component
 *
 * Props:
 *   theme       — 'student' | 'teacher' | 'profile'
 *   label       — string (optional)
 *   error       — string (optional error message)
 *   helperText  — string (optional helper text)
 *   icon        — React node (optional leading icon)
 *   ...rest     — all standard input props
 */

const BASE_INPUT = 'w-full transition-all duration-150 outline-none font-normal text-base'

const THEME_INPUT = {
  student: `
    bg-[#faf4e1] text-[#111111] placeholder-[#888]
    border-2 border-[#111111] rounded-[4px]
    px-3 py-2.5
    focus:ring-2 focus:ring-[#c6f135] focus:ring-offset-1
    shadow-[2px_2px_0px_#111111]
  `,
  teacher: `
    bg-white text-[#2c2c2c] placeholder-[#9a9a9a]
    border border-[rgba(0,0,0,0.18)] rounded-[8px]
    px-4 py-3
    focus:border-[#a8cce4] focus:ring-2 focus:ring-[rgba(168,204,228,0.3)]
    shadow-sm
  `,
  profile: `
    bg-white text-[#1a1a2e] placeholder-[#8a9ab0]
    border-2 border-[#d0d7de] rounded-[2px]
    px-3 py-2.5
    focus:border-[#0055cc] focus:ring-2 focus:ring-[rgba(0,85,204,0.2)]
  `,
}

const LABEL_STYLE = {
  student: 'text-[#111111] font-semibold text-sm mb-1',
  teacher: 'text-[#2c2c2c] font-medium text-sm mb-1.5',
  profile: 'text-[#1a1a2e] font-semibold text-sm mb-1 font-mono',
}

export function InputField({
  theme = 'student',
  label,
  error,
  helperText,
  icon,
  id,
  className = '',
  ...rest
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <div className="flex flex-col w-full">
      {label && (
        <label
          htmlFor={inputId}
          className={`block ${LABEL_STYLE[theme] ?? LABEL_STYLE.student}`}
          style={{ fontFamily: theme === 'profile' ? '"DM Mono", monospace' : '"Space Grotesk", sans-serif' }}
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-3 text-current opacity-50 pointer-events-none">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          className={`${BASE_INPUT} ${THEME_INPUT[theme] ?? THEME_INPUT.student} ${icon ? 'pl-10' : ''} ${className}`}
          style={{ fontFamily: '"DM Sans", sans-serif' }}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          {...rest}
        />
      </div>

      {error && (
        <p id={`${inputId}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={`${inputId}-helper`} className="mt-1 text-xs opacity-60">
          {helperText}
        </p>
      )}
    </div>
  )
}

export default InputField
