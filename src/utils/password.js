/**
 * password.js — Utility for calculating password strength
 */

export function calculatePasswordStrength(password = '') {
  if (!password) return { score: 0, label: '', color: '', percent: 0, feedback: '' }

  let score = 0

  // Length criteria
  if (password.length >= 6) score += 1
  if (password.length >= 10) score += 1

  // Complexity criteria
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  if (score <= 2) {
    return {
      score: 1,
      label: 'Weak',
      color: 'bg-red-500',
      textColor: 'text-red-700',
      percent: 33,
      feedback: 'Use at least 8 characters with letters and numbers',
    }
  }

  if (score <= 4) {
    return {
      score: 2,
      label: 'Medium',
      color: 'bg-amber-400',
      textColor: 'text-amber-700',
      percent: 66,
      feedback: 'Add special symbols or mixed case for a stronger password',
    }
  }

  return {
    score: 3,
    label: 'Strong',
    color: 'bg-emerald-500',
    textColor: 'text-emerald-700',
    percent: 100,
    feedback: 'Great password! Hard to guess.',
  }
}
