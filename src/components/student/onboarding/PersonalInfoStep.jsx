/**
 * PersonalInfoStep.jsx — Step 1 of Student Onboarding
 *
 * Fields:
 *  - Full name (pre-filled from auth/signup)
 *  - Profile picture / avatar upload & default presets
 *  - University / College name
 *  - Programme / Stream (B.Tech, BBA, BCA, MBA, etc.)
 *  - Department
 *  - Current year
 *  - Current semester
 */

import { useState, useRef } from 'react'
import { Upload, Camera, Check, AlertCircle } from 'lucide-react'
import { PROGRAMMES, DEPARTMENTS, YEARS, SEMESTERS } from '../../../data/subjectList'

const AVATAR_PRESETS = [
  { id: 'avatar-blue', label: 'Classic Blue', bg: '#0055cc', text: '#ffffff' },
  { id: 'avatar-lime', label: 'Neo Lime', bg: '#c6f135', text: '#111111' },
  { id: 'avatar-dark', label: 'Minimal Black', bg: '#111111', text: '#c6f135' },
  { id: 'avatar-coral', label: 'Warm Amber', bg: '#f59e0b', text: '#ffffff' },
]

export function PersonalInfoStep({ data, onChange, onNext }) {
  const [errors, setErrors] = useState({})
  const fileInputRef = useRef(null)

  const getInitial = () => {
    return (data.fullName || 'S').trim().charAt(0).toUpperCase()
  }

  const handleAvatarSelect = (presetId) => {
    onChange({
      ...data,
      avatarKey: presetId,
      avatarUrl: null,
    })
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, avatar: 'Please select a valid image file (PNG, JPG, WebP).' }))
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, avatar: 'Image file size must be less than 2MB.' }))
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      onChange({
        ...data,
        avatarUrl: event.target.result,
        avatarKey: 'custom',
      })
      setErrors((prev) => ({ ...prev, avatar: null }))
    }
    reader.readAsDataURL(file)
  }

  const validate = () => {
    const errs = {}
    if (!data.fullName?.trim()) {
      errs.fullName = 'Full name is required.'
    } else if (data.fullName.trim().length < 2) {
      errs.fullName = 'Please enter at least 2 characters.'
    }

    if (!data.university?.trim()) {
      errs.university = 'University or college name is required.'
    }

    if (!data.programme) {
      errs.programme = 'Please select your programme / degree.'
    }

    if (!data.department?.trim()) {
      errs.department = 'Department name is required.'
    }

    if (!data.currentYear) {
      errs.currentYear = 'Please select your current year.'
    }

    if (!data.currentSemester) {
      errs.currentSemester = 'Please select your current semester.'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validate()) {
      onNext()
    }
  }

  const currentPreset = AVATAR_PRESETS.find((p) => p.id === data.avatarKey) || AVATAR_PRESETS[0]

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {/* ── Avatar / Profile Picture Section ────────────────── */}
      <div className="p-4 sm:p-5 md:p-6 rounded-[8px] border-2 border-[#111111] bg-white shadow-[2px_2px_0px_#111111]">
        <label
          className="block text-[#111111] font-bold text-sm mb-3"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          Profile Picture / Avatar <span className="text-gray-500 font-normal text-xs">(Choose a preset or upload)</span>
        </label>

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Active Preview */}
          <div className="relative shrink-0">
            {data.avatarUrl ? (
              <img
                src={data.avatarUrl}
                alt="Profile Avatar"
                className="w-20 h-20 rounded-[8px] border-2 border-[#111111] object-cover shadow-[2px_2px_0px_#111111]"
              />
            ) : (
              <div
                className="w-20 h-20 rounded-[8px] border-2 border-[#111111] flex items-center justify-center font-black text-3xl shadow-[2px_2px_0px_#111111]"
                style={{
                  background: currentPreset.bg,
                  color: currentPreset.text,
                  fontFamily: '"Space Grotesk", sans-serif',
                }}
              >
                {getInitial()}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 p-1.5 rounded-[4px] bg-white border border-[#111111] text-[#111111] shadow-[1px_1px_0px_#111111] hover:bg-[#c6f135] transition-colors cursor-pointer"
              title="Upload photo"
              aria-label="Upload custom avatar image"
            >
              <Camera size={14} />
            </button>
          </div>

          {/* Preset Buttons & File Upload */}
          <div className="flex-1 w-full text-center sm:text-left">
            <p className="text-xs text-gray-600 mb-2 font-medium">Select a color scheme or custom photo:</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-3">
              {AVATAR_PRESETS.map((preset) => {
                const isSelected = !data.avatarUrl && data.avatarKey === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleAvatarSelect(preset.id)}
                    className={`
                      px-3 py-1.5 rounded-[4px] border-2 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer
                      ${
                        isSelected
                          ? 'border-[#111111] shadow-[2px_2px_0px_#111111]'
                          : 'border-neutral-300 hover:border-[#111111] bg-white text-gray-700'
                      }
                    `}
                    style={{
                      background: isSelected ? preset.bg : '#ffffff',
                      color: isSelected ? preset.text : '#111111',
                      fontFamily: '"Space Grotesk", sans-serif',
                    }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                      style={{ background: preset.bg }}
                    />
                    <span>{preset.label}</span>
                    {isSelected && <Check size={12} strokeWidth={3} />}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                id="avatar-file-input"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#111111] bg-[#faf4e1] text-[#111111] text-xs font-bold shadow-[1px_1px_0px_#111111] hover:bg-[#c6f135] transition-colors cursor-pointer"
              >
                <Upload size={13} />
                <span>Upload Custom Photo</span>
              </button>
              {data.avatarUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ ...data, avatarUrl: null, avatarKey: 'avatar-blue' })}
                  className="text-xs text-red-600 hover:underline font-semibold"
                >
                  Reset to preset
                </button>
              )}
            </div>
            {errors.avatar && (
              <p className="mt-2 text-xs text-red-600 font-medium flex items-center justify-center sm:justify-start gap-1">
                <AlertCircle size={12} /> {errors.avatar}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Basic Info Grid ─────────────────────────────────── */}
      <div className="p-4 sm:p-5 md:p-6 rounded-[8px] border-2 border-[#111111] bg-white shadow-[2px_2px_0px_#111111]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* Full Name */}
          <div>
            <label
              htmlFor="onboarding-fullname"
              className="block text-[#111111] font-bold text-sm mb-1.5"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              id="onboarding-fullname"
              type="text"
              value={data.fullName || ''}
              onChange={(e) => {
                onChange({ ...data, fullName: e.target.value })
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: null }))
              }}
              placeholder="e.g. Arjun Thakkar"
              className={`w-full h-[46px] px-3.5 bg-white text-[#111111] placeholder-gray-400 border rounded-[6px] outline-none text-sm transition-all box-border ${
                errors.fullName
                  ? 'border-red-500 ring-2 ring-red-100'
                  : 'border-[#111111] focus:ring-2 focus:ring-[#c6f135] shadow-[2px_2px_0px_#111111]'
              }`}
              style={{ fontFamily: '"DM Sans", sans-serif' }}
            />
            {errors.fullName && <p className="mt-1 text-xs text-red-600 font-medium">{errors.fullName}</p>}
          </div>

          {/* University / College Name */}
          <div>
            <label
              htmlFor="onboarding-university"
              className="block text-[#111111] font-bold text-sm mb-1.5"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              University / College Name <span className="text-red-500">*</span>
            </label>
            <input
              id="onboarding-university"
              type="text"
              value={data.university || ''}
              onChange={(e) => {
                onChange({ ...data, university: e.target.value })
                if (errors.university) setErrors((prev) => ({ ...prev, university: null }))
              }}
              placeholder="e.g. Apex Institute of Science & Technology"
              className={`w-full h-[46px] px-3.5 bg-white text-[#111111] placeholder-gray-400 border rounded-[6px] outline-none text-sm transition-all box-border ${
                errors.university
                  ? 'border-red-500 ring-2 ring-red-100'
                  : 'border-[#111111] focus:ring-2 focus:ring-[#c6f135] shadow-[2px_2px_0px_#111111]'
              }`}
              style={{ fontFamily: '"DM Sans", sans-serif' }}
            />
            {errors.university && <p className="mt-1 text-xs text-red-600 font-medium">{errors.university}</p>}
          </div>

        {/* Programme / Stream */}
        <div>
          <label
            htmlFor="onboarding-programme"
            className="block text-[#111111] font-bold text-sm mb-1.5"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Programme / Degree <span className="text-red-500">*</span>
          </label>
          <select
            id="onboarding-programme"
            value={data.programme || ''}
            onChange={(e) => {
              onChange({ ...data, programme: e.target.value })
              if (errors.programme) setErrors((prev) => ({ ...prev, programme: null }))
            }}
            className={`w-full h-[46px] px-3 bg-white text-[#111111] border rounded-[6px] outline-none text-sm transition-all box-border cursor-pointer ${
              errors.programme
                ? 'border-red-500 ring-2 ring-red-100'
                : 'border-[#111111] focus:ring-2 focus:ring-[#c6f135] shadow-[2px_2px_0px_#111111]'
            }`}
            style={{ fontFamily: '"DM Sans", sans-serif' }}
          >
            <option value="">Select Programme...</option>
            {PROGRAMMES.map((prog) => (
              <option key={prog} value={prog}>
                {prog}
              </option>
            ))}
          </select>
          {errors.programme && <p className="mt-1 text-xs text-red-600 font-medium">{errors.programme}</p>}
        </div>

        {/* Department */}
        <div>
          <label
            htmlFor="onboarding-department"
            className="block text-[#111111] font-bold text-sm mb-1.5"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Department <span className="text-red-500">*</span>
          </label>
          <input
            id="onboarding-department"
            list="department-suggestions"
            type="text"
            value={data.department || ''}
            onChange={(e) => {
              onChange({ ...data, department: e.target.value })
              if (errors.department) setErrors((prev) => ({ ...prev, department: null }))
            }}
            placeholder="e.g. Computer Science & Engineering"
            className={`w-full h-[46px] px-3.5 bg-white text-[#111111] placeholder-gray-400 border rounded-[6px] outline-none text-sm transition-all box-border ${
              errors.department
                ? 'border-red-500 ring-2 ring-red-100'
                : 'border-[#111111] focus:ring-2 focus:ring-[#c6f135] shadow-[2px_2px_0px_#111111]'
            }`}
            style={{ fontFamily: '"DM Sans", sans-serif' }}
          />
          <datalist id="department-suggestions">
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept} />
            ))}
          </datalist>
          {errors.department && <p className="mt-1 text-xs text-red-600 font-medium">{errors.department}</p>}
        </div>

        {/* Current Year */}
        <div>
          <label
            htmlFor="onboarding-year"
            className="block text-[#111111] font-bold text-sm mb-1.5"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Current Year <span className="text-red-500">*</span>
          </label>
          <select
            id="onboarding-year"
            value={data.currentYear || ''}
            onChange={(e) => {
              onChange({ ...data, currentYear: e.target.value })
              if (errors.currentYear) setErrors((prev) => ({ ...prev, currentYear: null }))
            }}
            className={`w-full h-[46px] px-3 bg-white text-[#111111] border rounded-[6px] outline-none text-sm transition-all box-border cursor-pointer ${
              errors.currentYear
                ? 'border-red-500 ring-2 ring-red-100'
                : 'border-[#111111] focus:ring-2 focus:ring-[#c6f135] shadow-[2px_2px_0px_#111111]'
            }`}
            style={{ fontFamily: '"DM Sans", sans-serif' }}
          >
            <option value="">Select Academic Year...</option>
            {YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
          {errors.currentYear && <p className="mt-1 text-xs text-red-600 font-medium">{errors.currentYear}</p>}
        </div>

        {/* Current Semester */}
        <div>
          <label
            htmlFor="onboarding-semester"
            className="block text-[#111111] font-bold text-sm mb-1.5"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Current Semester <span className="text-red-500">*</span>
          </label>
          <select
            id="onboarding-semester"
            value={data.currentSemester || ''}
            onChange={(e) => {
              onChange({ ...data, currentSemester: e.target.value })
              if (errors.currentSemester) setErrors((prev) => ({ ...prev, currentSemester: null }))
            }}
            className={`w-full h-[46px] px-3 bg-white text-[#111111] border rounded-[6px] outline-none text-sm transition-all box-border cursor-pointer ${
              errors.currentSemester
                ? 'border-red-500 ring-2 ring-red-100'
                : 'border-[#111111] focus:ring-2 focus:ring-[#c6f135] shadow-[2px_2px_0px_#111111]'
            }`}
            style={{ fontFamily: '"DM Sans", sans-serif' }}
          >
            <option value="">Select Semester...</option>
            {SEMESTERS.map((sem) => (
              <option key={sem} value={sem}>
                {sem}
              </option>
            ))}
          </select>
          {errors.currentSemester && <p className="mt-1 text-xs text-red-600 font-medium">{errors.currentSemester}</p>}
        </div>
      </div>
    </div>

      {/* ── Navigation Actions ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-4 border-t-2 border-[#111111]">
        <button
          type="submit"
          className="w-full sm:w-auto px-6 h-[46px] rounded-[6px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] font-bold text-sm shadow-[3px_3px_0px_#111111] hover:shadow-[4px_4px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer inline-flex items-center justify-center gap-2"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          <span>Continue to Academic Info</span>
          <span>→</span>
        </button>
      </div>
    </form>
  )
}

export default PersonalInfoStep
