/**
 * LoginForm — Dedicated login form redesigned for clean alignment and visual polish
 * Layout Order:
 *  4. Email address (no leading icon)
 *  5. Password (trailing eye only)
 *  6. Remember me / Forgot password
 *  7. Role selection (compact cards)
 *  8. CAPTCHA (clean single row)
 *  9. Sign In button
 *  10. Create Account link
 *  11. Prototype disclaimer
 */

import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ArrowRight, Loader2, Info, X } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import RoleSelector from './RoleSelector'
import Captcha from './Captcha'
import PasswordInput from './PasswordInput'
import FormError from './FormError'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  // Form State
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [captchaValid, setCaptchaValid] = useState(false)

  // Validation & UI State
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [showForgotModal, setShowForgotModal] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotSubmitted, setForgotSubmitted] = useState(false)

  const validateForm = () => {
    const newErrors = {}

    // Email validation
    if (!email.trim()) {
      newErrors.email = 'Email address is required.'
    } else if (!EMAIL_REGEX.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address.'
    }

    // Password validation
    if (!password) {
      newErrors.password = 'Password is required.'
    }

    // Role validation
    if (!role) {
      newErrors.role = 'Please select your role (Student or Teacher).'
    }

    // CAPTCHA validation
    if (!captchaValid) {
      newErrors.captcha = 'Please complete the verification problem.'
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
      const res = await login({ email, password, role, rememberMe })
      if (res.success) {
        if (role === 'teacher') {
          const target = res.user?.hasCompletedOnboarding
            ? (location.state?.from?.pathname?.startsWith('/teacher') ? location.state.from.pathname : '/teacher')
            : '/teacher/onboarding'
          navigate(target, { replace: true })
        } else {
          const target = res.user?.hasCompletedOnboarding
            ? (location.state?.from?.pathname?.startsWith('/student') ? location.state.from.pathname : '/student')
            : '/student/onboarding'
          navigate(target, { replace: true })
        }
      }
    } catch {
      setServerError('An unexpected error occurred during login. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleForgotSubmit = (e) => {
    e.preventDefault()
    if (!forgotEmail || !EMAIL_REGEX.test(forgotEmail)) return
    setForgotSubmitted(true)
  }

  return (
    <div className="w-full">
      {serverError && <FormError message={serverError} className="mb-4" />}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* 4. Email address field (no leading icon) */}
        <div className="flex flex-col w-full">
          <label
            htmlFor="login-email"
            className="block text-[#111111] font-semibold text-sm mb-[7px] leading-none"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Email address <span className="text-red-500">*</span>
          </label>
          <input
            id="login-email"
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
            <p className="mt-1 text-xs text-red-600 font-medium">
              {errors.email}
            </p>
          )}
        </div>

        {/* 5. Password field */}
        <div>
          <PasswordInput
            id="login-password"
            label="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (errors.password) setErrors((prev) => ({ ...prev, password: null }))
            }}
            error={errors.password}
          />

          {/* 6. Remember me / Forgot password row */}
          <div className="flex items-center justify-between mt-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-[#111111] focus:ring-[#c6f135] accent-[#111111]"
              />
              <span className="text-xs text-gray-700 font-medium">Remember me</span>
            </label>

            <button
              type="button"
              onClick={() => {
                setShowForgotModal(true)
                setForgotSubmitted(false)
                setForgotEmail(email)
              }}
              className="text-xs text-[#111111] hover:underline font-semibold"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Forgot password?
            </button>
          </div>
        </div>

        {/* 7. Role selection */}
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

        {/* 8. CAPTCHA verification */}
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

        {/* 9. Sign In button */}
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
              <span>Verifying session...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>

        {/* 10. Create Account link */}
        <div className="text-center pt-2.5 border-t border-gray-100">
          <p className="text-xs text-gray-600">
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="font-bold text-[#111111] hover:underline"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Create an account
            </Link>
          </p>
        </div>

        {/* 11. Prototype disclaimer */}
        <div className="p-2.5 rounded-[5px] border border-amber-300 bg-amber-50/70 text-amber-900 text-[11px] text-center leading-relaxed">
          <span className="font-bold">Prototype Notice:</span> This is a demonstration authentication flow for Stage 2. No real passwords or student records are stored.
        </div>
      </form>

      {/* ── Forgot Password Demonstration Modal ─────────────── */}
      {showForgotModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            className="w-full max-w-md bg-white border-2 border-[#111111] rounded-[8px] p-6 shadow-[4px_4px_0px_#111111]"
            style={{ fontFamily: '"DM Sans", sans-serif' }}
          >
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Info size={17} className="text-[#111111]" />
                <h3
                  className="font-bold text-base text-[#111111]"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  Password Reset Demonstration
                </h3>
              </div>
              <button
                onClick={() => setShowForgotModal(false)}
                className="p-1 text-gray-500 hover:text-[#111111] rounded"
                aria-label="Close dialog"
              >
                <X size={17} />
              </button>
            </div>

            {!forgotSubmitted ? (
              <form onSubmit={handleForgotSubmit} className="flex flex-col gap-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  Enter your registered institutional email address. In this prototype, we demonstrate the reset interface without sending real emails.
                </p>

                <div>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="student@college.edu"
                    required
                    className="w-full h-[44px] px-3 border border-neutral-300 rounded-[5px] text-xs outline-none focus:border-[#111111]"
                  />
                </div>

                <div className="p-2 rounded bg-amber-50 border border-amber-300 text-amber-800 text-[11px]">
                  <strong>Prototype Simulation:</strong> No external email delivery service is configured in Stage 2.
                </div>

                <div className="flex items-center justify-end gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 text-xs font-bold bg-[#c6f135] text-[#111111] border border-[#111111] rounded shadow-[1px_1px_0px_#111111]"
                  >
                    Send Simulation Link
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col gap-2.5 text-center py-2">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-700 border border-emerald-600 rounded-full flex items-center justify-center mx-auto text-sm font-bold">
                  ✓
                </div>
                <h4 className="font-bold text-sm text-[#111111]">
                  Simulation Link Prepared
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  In a production deployment, a secure one-time token would be dispatched to <strong>{forgotEmail}</strong>.
                  For this Stage 2 prototype, simply use any demonstration credentials to sign in.
                </p>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="mt-1 w-full h-[38px] bg-[#111111] text-[#c6f135] font-bold text-xs rounded border border-[#111111] flex items-center justify-center"
                >
                  Return to Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default LoginForm
