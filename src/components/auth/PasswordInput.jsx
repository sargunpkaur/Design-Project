/**
 * PasswordInput — Reusable password input with show/hide toggle
 * Clean UI Redesign:
 *  - NO decorative leading icons (zero placeholder overlap)
 *  - Trailing eye icon for password visibility
 *  - Height: 46px
 *  - Border: 1px solid neutral grey (#d1d5db)
 *  - Border radius: 5px
 *  - Padding: 12px left, 40px right (for eye icon)
 *  - Label spacing: 7px (mb-[7px])
 */

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export function PasswordInput({
  label = 'Password',
  id = 'password',
  value,
  onChange,
  error,
  helperText,
  placeholder = '••••••••',
  required = true,
  autoComplete = 'current-password',
}) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="flex flex-col w-full">
      <label
        htmlFor={id}
        className="block text-[#111111] font-semibold text-sm mb-[7px] leading-none"
        style={{ fontFamily: '"Space Grotesk", sans-serif' }}
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <div className="relative flex items-center w-full">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
          className={`w-full h-[46px] pl-3 pr-10 bg-white text-[#111111] placeholder-gray-400 border rounded-[5px] outline-none text-sm transition-all box-border ${
            error
              ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-100'
              : 'border-neutral-300 focus:border-[#111111] focus:ring-2 focus:ring-[#c6f135]'
          }`}
          style={{ fontFamily: '"DM Sans", sans-serif' }}
        />

        {/* Trailing eye toggle */}
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-2.5 p-1 text-gray-500 hover:text-[#111111] focus:outline-none transition-colors"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          title={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600 font-medium">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={`${id}-helper`} className="mt-1 text-xs text-gray-500">
          {helperText}
        </p>
      )}
    </div>
  )
}

export default PasswordInput
