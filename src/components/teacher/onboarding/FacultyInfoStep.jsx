/**
 * FacultyInfoStep.jsx — Step 1 of Teacher Onboarding
 * Collects faculty identity, institutional email, employee ID, department, and designation.
 */
import { useState } from 'react'
import { User, Mail, BadgeCheck, Building2, Award, ArrowRight, AlertCircle } from 'lucide-react'
import { DEPARTMENTS, TEACHER_DESIGNATIONS } from '../../../data/subjectList'

export function FacultyInfoStep({ data, onChange, onNext }) {
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!data.fullName?.trim() || data.fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name (at least 2 characters).'
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!data.email?.trim() || !emailRegex.test(data.email.trim())) {
      errs.email = 'Please enter a valid institutional email address.'
    }
    if (!data.facultyId?.trim()) {
      errs.facultyId = 'Faculty / Employee ID is required (e.g. FAC-CS-204).'
    }
    if (!data.department?.trim()) {
      errs.department = 'Please select your academic department.'
    }
    if (!data.designation?.trim()) {
      errs.designation = 'Please select your academic designation.'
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

  const updateField = (field, value) => {
    onChange({ ...data, [field]: value })
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }))
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[12px] border border-black/10 bg-white p-5 sm:p-8 shadow-xs flex flex-col gap-6"
    >
      <div className="border-b border-neutral-100 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-full"
            style={{ background: '#fde98e', color: '#2c2c2c' }}
          >
            Step 1 of 4
          </span>
          <span className="text-xs font-mono text-neutral-400">Faculty Identity</span>
        </div>
        <h2
          className="text-xl sm:text-2xl font-bold text-[#2c2c2c] tracking-tight"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          Faculty Information
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 mt-1">
          Confirm your academic profile details so students can identify verified answers and office hours.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        {/* Full Name */}
        <div className="flex flex-col">
          <label
            htmlFor="teacher-fullname"
            className="text-xs font-bold font-mono text-neutral-700 uppercase mb-1.5 flex items-center gap-1.5"
          >
            <User size={13} className="text-neutral-500" />
            <span>Full Name <span className="text-red-500">*</span></span>
          </label>
          <input
            id="teacher-fullname"
            type="text"
            value={data.fullName || ''}
            onChange={(e) => updateField('fullName', e.target.value)}
            placeholder="e.g. Prof. Ramesh Kumar"
            className={`w-full p-2.5 sm:p-3 rounded-[8px] border text-sm text-[#2c2c2c] focus:outline-none focus:ring-2 ${
              errors.fullName
                ? 'border-red-400 focus:ring-red-200 bg-red-50/30'
                : 'border-neutral-300 focus:ring-[#a8cce4] bg-[#faf9f6] focus:bg-white'
            }`}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.fullName}
            </p>
          )}
        </div>

        {/* Institutional Email */}
        <div className="flex flex-col">
          <label
            htmlFor="teacher-email"
            className="text-xs font-bold font-mono text-neutral-700 uppercase mb-1.5 flex items-center gap-1.5"
          >
            <Mail size={13} className="text-neutral-500" />
            <span>Institutional Email <span className="text-red-500">*</span></span>
          </label>
          <input
            id="teacher-email"
            type="email"
            value={data.email || ''}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="ramesh.kumar@university.edu"
            className={`w-full p-2.5 sm:p-3 rounded-[8px] border text-sm text-[#2c2c2c] font-mono focus:outline-none focus:ring-2 ${
              errors.email
                ? 'border-red-400 focus:ring-red-200 bg-red-50/30'
                : 'border-neutral-300 focus:ring-[#a8cce4] bg-[#faf9f6] focus:bg-white'
            }`}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.email}
            </p>
          )}
        </div>

        {/* Faculty / Employee ID */}
        <div className="flex flex-col">
          <label
            htmlFor="teacher-faculty-id"
            className="text-xs font-bold font-mono text-neutral-700 uppercase mb-1.5 flex items-center gap-1.5"
          >
            <BadgeCheck size={13} className="text-neutral-500" />
            <span>Faculty ID / Employee ID <span className="text-red-500">*</span></span>
          </label>
          <input
            id="teacher-faculty-id"
            type="text"
            value={data.facultyId || ''}
            onChange={(e) => updateField('facultyId', e.target.value)}
            placeholder="e.g. FAC-CS-204"
            className={`w-full p-2.5 sm:p-3 rounded-[8px] border text-sm text-[#2c2c2c] font-mono focus:outline-none focus:ring-2 ${
              errors.facultyId
                ? 'border-red-400 focus:ring-red-200 bg-red-50/30'
                : 'border-neutral-300 focus:ring-[#a8cce4] bg-[#faf9f6] focus:bg-white'
            }`}
          />
          {errors.facultyId && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.facultyId}
            </p>
          )}
        </div>

        {/* Department */}
        <div className="flex flex-col">
          <label
            htmlFor="teacher-department"
            className="text-xs font-bold font-mono text-neutral-700 uppercase mb-1.5 flex items-center gap-1.5"
          >
            <Building2 size={13} className="text-neutral-500" />
            <span>Department <span className="text-red-500">*</span></span>
          </label>
          <select
            id="teacher-department"
            value={data.department || ''}
            onChange={(e) => updateField('department', e.target.value)}
            className={`w-full p-2.5 sm:p-3 rounded-[8px] border text-sm text-[#2c2c2c] focus:outline-none focus:ring-2 cursor-pointer ${
              errors.department
                ? 'border-red-400 focus:ring-red-200 bg-red-50/30'
                : 'border-neutral-300 focus:ring-[#a8cce4] bg-[#faf9f6] focus:bg-white'
            }`}
          >
            <option value="">Select department...</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          {errors.department && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.department}
            </p>
          )}
        </div>

        {/* Academic Designation */}
        <div className="flex flex-col sm:col-span-2">
          <label
            htmlFor="teacher-designation"
            className="text-xs font-bold font-mono text-neutral-700 uppercase mb-1.5 flex items-center gap-1.5"
          >
            <Award size={13} className="text-neutral-500" />
            <span>Academic Designation <span className="text-red-500">*</span></span>
          </label>
          <select
            id="teacher-designation"
            value={data.designation || ''}
            onChange={(e) => updateField('designation', e.target.value)}
            className={`w-full p-2.5 sm:p-3 rounded-[8px] border text-sm text-[#2c2c2c] focus:outline-none focus:ring-2 cursor-pointer ${
              errors.designation
                ? 'border-red-400 focus:ring-red-200 bg-red-50/30'
                : 'border-neutral-300 focus:ring-[#a8cce4] bg-[#faf9f6] focus:bg-white'
            }`}
          >
            <option value="">Select academic designation...</option>
            {TEACHER_DESIGNATIONS.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
          {errors.designation && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.designation}
            </p>
          )}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="pt-4 border-t border-neutral-100 flex items-center justify-between gap-4">
        <span className="text-xs text-neutral-400 font-mono">
          All fields marked * are required
        </span>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#22252a] text-white text-xs sm:text-sm font-semibold hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs"
        >
          <span>Continue to Course Selection</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </form>
  )
}

export default FacultyInfoStep
