/**
 * FormError — displays an inline error or validation alert message
 */

import { AlertCircle } from 'lucide-react'

export function FormError({ message, className = '' }) {
  if (!message) return null

  return (
    <div
      role="alert"
      className={`flex items-start gap-2 p-2.5 rounded-[4px] bg-red-50 border border-red-300 text-red-800 text-xs font-medium animate-fadeIn ${className}`}
      style={{ fontFamily: '"DM Sans", sans-serif' }}
    >
      <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" />
      <span className="flex-1 leading-snug">{message}</span>
    </div>
  )
}

export default FormError
