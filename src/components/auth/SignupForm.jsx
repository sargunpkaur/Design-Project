/**
 * SignupForm — Registration form redesigned for clean alignment and visual polish
 * Layout Order:
 *  4. Full name (no leading icon)
 *  5. Email address (no leading icon)
 *  6. Password (trailing eye only)
 *  7. Password strength indicator
 *  8. Confirm password (trailing eye only)
 *  9. Role selection (compact cards)
 *  10. CAPTCHA (clean single row)
 *  11. Terms and conditions
 *  12. Create Account button
 *  13. Login link
 *  14. Prototype disclaimer
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import RoleSelector from './RoleSelector'
import Captcha from './Captcha'
import PasswordInput from './PasswordInput'
import PasswordStrengthIndicator from './PasswordStrengthIndicator'
import FormError from './FormError'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function SignupForm() {
  const navigate = useNavigate()
  const { signup } = useAuth()

  // Form State
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [captchaValid, setCaptchaValid] = useState(false)

  // UI & Validation State
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const validateForm = () => {
    const newErrors = {}

    // Name validation
    if (!name.trim()) {
      newErrors.name = 'Full name is required.'
    } else if (name.trim().length < 2) {
      newErrors.name = 'Please enter your full name.'
    }

    // Email validation
    if (!email.trim()) {
      newErrors.email = 'Email address is required.'
    } else if (!EMAIL_REGEX.test(email.trim())) {
      newErrors.email = 'Please enter a valid academic or personal email.'
    }

    // Password validation
    if (!password) {
      newErrors.password = 'Password is required.'
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.'
    }

    // Confirm password validation
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password.'
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.'
    }

    // Role validation
    if (!role) {
      newErrors.role = 'Please select your role (Student or Teacher).'
    }

    // CAPTCHA validation
    if (!captchaValid) {
      newErrors.captcha = 'Please complete the verification problem.'
    }

    // Terms validation
    if (!termsAccepted) {
      newErrors.terms = 'You must accept the terms and community guidelines.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    try {
      const res = await signup({ name, email, password, role })
      if (res.success) {
        if (role === 'teacher') {
          navigate(res.user?.hasCompletedOnboarding ? '/teacher' : '/teacher/onboarding', { replace: true })
        } else {
          navigate(res.user?.hasCompletedOnboarding ? '/student' : '/student/onboarding', { replace: true })
        }
      }
    } catch {
      setServerError('Registration failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full">
      {serverError && <FormError message={serverError} className="mb-4" />}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* 4. Full Name field (no leading icon) */}
        <div className="flex flex-col w-full">
          <label
            htmlFor="signup-name"
            className="block text-[#111111] font-semibold text-sm mb-[7px] leading-none"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Full name <span className="text-red-500">*</span>
          </label>
          <input
            id="signup-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (errors.name) setErrors((prev) => ({ ...prev, name: null }))
            }}
            placeholder="e.g. Arjun Thakkar"
            autoComplete="name"
            className={`w-full h-[46px] px-3 bg-white text-[#111111] placeholder-gray-400 border rounded-[5px] outline-none text-sm transition-all box-border ${
              errors.name
                ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-100'
                : 'border-neutral-300 focus:border-[#111111] focus:ring-2 focus:ring-[#c6f135]'
            }`}
            style={{ fontFamily: '"DM Sans", sans-serif' }}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600 font-medium">{errors.name}</p>
          )}
        </div>

        {/* 5. Email Address field (no leading icon) */}
        <div className="flex flex-col w-full">
          <label
            htmlFor="signup-email"
            className="block text-[#111111] font-semibold text-sm mb-[7px] leading-none"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Email address <span className="text-red-500">*</span>
          </label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) setErrors((prev) => ({ ...prev, email: null }))
            }}
            placeholder="you@university.edu"
            autoComplete="email"
            className={`w-full h-[46px] px-3 bg-white text-[#111111] placeholder-gray-400 border rounded-[5px] outline-none text-sm transition-all box-border ${
              errors.email
                ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-100'
                : 'border-neutral-300 focus:border-[#111111] focus:ring-2 focus:ring-[#c6f135]'
            }`}
            style={{ fontFamily: '"DM Sans", sans-serif' }}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600 font-medium">{errors.email}</p>
          )}
        </div>

        {/* 6. Password field */}
        <div>
          <PasswordInput
            id="signup-password"
            label="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (errors.password) setErrors((prev) => ({ ...prev, password: null }))
            }}
            error={errors.password}
            autoComplete="new-password"
          />

          {/* 7. Password strength indicator */}
          <PasswordStrengthIndicator password={password} />
        </div>

        {/* 8. Confirm Password field */}
        <div>
          <PasswordInput
            id="signup-confirm-password"
            label="Confirm password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: null }))
            }}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
        </div>

        {/* 9. Role selection */}
        <div>
          <RoleSelector
            selectedRole={role}
            onChange={(selected) => {
              setRole(selected)
              if (errors.role) setErrors((prev) => ({ ...prev, role: null }))
            }}
            error={errors.role}
          />
        </div>

        {/* 10. CAPTCHA verification */}
        <div>
          <Captcha
            onValidChange={(valid) => {
              setCaptchaValid(valid)
              if (valid && errors.captcha) {
                setErrors((prev) => ({ ...prev, captcha: null }))
              }
            }}
            error={errors.captcha}
          />
        </div>

        {/* 11. Terms and conditions */}
        <div className="pt-0.5">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => {
                setTermsAccepted(e.target.checked)
                if (errors.terms) setErrors((prev) => ({ ...prev, terms: null }))
              }}
              className="mt-0.5 w-4 h-4 rounded border-gray-300 text-[#111111] focus:ring-[#c6f135] accent-[#111111] shrink-0"
            />
            <span className="text-xs text-gray-700 leading-normal">
              I agree to the <span className="font-semibold text-[#111111]">Terms of Service</span> and academic <span className="font-semibold text-[#111111]">Community Guidelines</span>.
            </span>
          </label>
          {errors.terms && (
            <p className="mt-1 text-xs text-red-600 font-medium">{errors.terms}</p>
          )}
        </div>

        {/* 12. Create Account button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`
            w-full h-[46px] px-5 rounded-[5px] border-2 border-[#111111] font-bold text-sm
            flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer
            bg-[#c6f135] text-[#111111] shadow-[3px_3px_0px_#111111]
            hover:shadow-[4px_4px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px]
            active:shadow-none active:translate-x-[1px] active:translate-y-[1px]
            disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-[1px_1px_0px_#111111]
            mt-1
          `}
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Creating your account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>

        {/* 13. Login link */}
        <div className="text-center pt-2.5 border-t border-gray-100">
          <p className="text-xs text-gray-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-[#111111] hover:underline"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Log in here
            </Link>
          </p>
        </div>

        {/* 14. Prototype disclaimer */}
        <div className="p-2.5 rounded-[5px] border border-amber-300 bg-amber-50/70 text-amber-900 text-[11px] text-center leading-relaxed">
          <span className="font-bold">Prototype Notice:</span> This is a demonstration authentication flow for Stage 2. No real passwords or student records are stored.
        </div>
      </form>
    </div>
  )
}

export default SignupForm
