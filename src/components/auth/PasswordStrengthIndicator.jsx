/**
 * PasswordStrengthIndicator — Evaluates password quality and displays Weak / Medium / Strong visual meter
 */

import { calculatePasswordStrength } from '../../utils/password'

export function PasswordStrengthIndicator({ password }) {
  if (!password) return null

  const { score, label, color, textColor, feedback } = calculatePasswordStrength(password)

  return (
    <div className="flex flex-col gap-1 w-full mt-2" aria-live="polite">
      {/* 3 segment progress bar */}
      <div className="grid grid-cols-3 gap-1.5 h-1.5 w-full">
        <div className={`rounded-full transition-all duration-200 ${score >= 1 ? color : 'bg-gray-200'}`} />
        <div className={`rounded-full transition-all duration-200 ${score >= 2 ? color : 'bg-gray-200'}`} />
        <div className={`rounded-full transition-all duration-200 ${score >= 3 ? color : 'bg-gray-200'}`} />
      </div>

      <div className="flex items-center justify-between text-xs mt-0.5">
        <span className="text-gray-500 text-[11px]">{feedback}</span>
        <span
          className={`font-bold uppercase tracking-wider text-[10px] ${textColor}`}
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          {label}
        </span>
      </div>
    </div>
  )
}

export default PasswordStrengthIndicator
