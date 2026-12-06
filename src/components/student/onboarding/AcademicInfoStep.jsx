/**
 * AcademicInfoStep.jsx — Step 2 of Student Onboarding
 *
 * Fields:
 *  - University registration number (optional)
 *  - Batch / Graduation year
 *  - Class / Section
 *  - Subjects enrolled (searchable dropdown, selectable cards, custom subject addition)
 */

import { useState, useMemo } from 'react'
import { Search, Plus, X, Check, BookOpen, AlertCircle } from 'lucide-react'
import { COURSE_CATALOG } from '../../../data/subjectList'

export function AcademicInfoStep({ data, onChange, onNext, onBack }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDept, setSelectedDept] = useState('All')
  const [showAddCustom, setShowAddCustom] = useState(false)
  const [customCode, setCustomCode] = useState('')
  const [customName, setCustomName] = useState('')
  const [customFaculty, setCustomFaculty] = useState('')
  const [errors, setErrors] = useState({})

  const enrolled = data.enrolledSubjects || []

  // Unique departments for filter
  const departments = useMemo(() => {
    const set = new Set(COURSE_CATALOG.map((c) => c.department))
    return ['All', ...Array.from(set)]
  }, [])

  // Filtered courses based on search & department
  const filteredCourses = useMemo(() => {
    return COURSE_CATALOG.filter((course) => {
      const matchesDept = selectedDept === 'All' || course.department === selectedDept
      const q = searchTerm.toLowerCase().trim()
      const matchesSearch =
        !q ||
        course.code.toLowerCase().includes(q) ||
        course.name.toLowerCase().includes(q) ||
        course.faculty.toLowerCase().includes(q)
      return matchesDept && matchesSearch
    })
  }, [searchTerm, selectedDept])

  const isEnrolled = (code) => enrolled.some((s) => s.code === code)

  const toggleSubject = (course) => {
    if (isEnrolled(course.code)) {
      onChange({
        ...data,
        enrolledSubjects: enrolled.filter((s) => s.code !== course.code),
      })
    } else {
      onChange({
        ...data,
        enrolledSubjects: [
          ...enrolled,
          {
            code: course.code,
            name: course.name,
            department: course.department,
            faculty: course.faculty,
          },
        ],
      })
      if (errors.subjects) setErrors((prev) => ({ ...prev, subjects: null }))
    }
  }

  const handleRemoveSubject = (code) => {
    onChange({
      ...data,
      enrolledSubjects: enrolled.filter((s) => s.code !== code),
    })
  }

  const handleAddCustomSubject = (e) => {
    e.preventDefault()
    if (!customCode.trim() || !customName.trim()) {
      setErrors((prev) => ({ ...prev, customSubject: 'Both course code and subject name are required.' }))
      return
    }

    const newCode = customCode.trim().toUpperCase()
    if (isEnrolled(newCode)) {
      setErrors((prev) => ({ ...prev, customSubject: 'Subject with this code is already enrolled.' }))
      return
    }

    onChange({
      ...data,
      enrolledSubjects: [
        ...enrolled,
        {
          code: newCode,
          name: customName.trim(),
          department: data.department || 'Custom',
          faculty: customFaculty.trim() || 'Faculty Advisor',
        },
      ],
    })

    setCustomCode('')
    setCustomName('')
    setCustomFaculty('')
    setShowAddCustom(false)
    setErrors((prev) => ({ ...prev, subjects: null, customSubject: null }))
  }

  const validate = () => {
    const errs = {}
    if (!data.batch?.trim()) {
      errs.batch = 'Batch / graduation year is required (e.g. 2024–2028).'
    }

    if (!data.section?.trim()) {
      errs.section = 'Class / section is required (e.g. Section B or CSE-3A).'
    }

    if (!enrolled || enrolled.length === 0) {
      errs.subjects = 'Please select at least one enrolled subject for this semester.'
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

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {/* ── Batch, Section, Registration Row ────────────────── */}
      <div className="p-4 sm:p-5 md:p-6 rounded-[8px] border-2 border-[#111111] bg-white shadow-[2px_2px_0px_#111111]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Registration Number (Optional) */}
          <div>
            <label
              htmlFor="onboarding-regnumber"
              className="block text-[#111111] font-bold text-sm mb-1.5"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              University Reg. No.{' '}
              <span className="text-gray-500 font-normal text-xs">(Optional)</span>
            </label>
            <input
              id="onboarding-regnumber"
              type="text"
              value={data.regNumber || ''}
              onChange={(e) => onChange({ ...data, regNumber: e.target.value })}
              placeholder="e.g. CS2024087"
              className="w-full h-[46px] px-3.5 bg-white text-[#111111] placeholder-gray-400 border-2 border-[#111111] rounded-[6px] outline-none text-sm transition-all box-border shadow-[2px_2px_0px_#111111] focus:ring-2 focus:ring-[#c6f135]"
              style={{ fontFamily: '"DM Mono", monospace' }}
            />
          </div>

          {/* Batch / Graduation Year */}
          <div>
            <label
              htmlFor="onboarding-batch"
              className="block text-[#111111] font-bold text-sm mb-1.5"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Batch / Years <span className="text-red-500">*</span>
            </label>
            <input
              id="onboarding-batch"
              type="text"
              value={data.batch || ''}
              onChange={(e) => {
                onChange({ ...data, batch: e.target.value })
                if (errors.batch) setErrors((prev) => ({ ...prev, batch: null }))
              }}
              placeholder="e.g. 2024–2028"
              className={`w-full h-[46px] px-3.5 bg-white text-[#111111] placeholder-gray-400 border rounded-[6px] outline-none text-sm transition-all box-border ${
                errors.batch
                  ? 'border-red-500 ring-2 ring-red-100'
                  : 'border-2 border-[#111111] shadow-[2px_2px_0px_#111111] focus:ring-2 focus:ring-[#c6f135]'
              }`}
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            />
            {errors.batch && <p className="mt-1 text-xs text-red-600 font-medium">{errors.batch}</p>}
          </div>

          {/* Class / Section */}
          <div>
            <label
              htmlFor="onboarding-section"
              className="block text-[#111111] font-bold text-sm mb-1.5"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Class / Section <span className="text-red-500">*</span>
            </label>
            <input
              id="onboarding-section"
              type="text"
              value={data.section || ''}
              onChange={(e) => {
                onChange({ ...data, section: e.target.value })
                if (errors.section) setErrors((prev) => ({ ...prev, section: null }))
              }}
              placeholder="e.g. CSE-3A or Section B"
              className={`w-full h-[46px] px-3.5 bg-white text-[#111111] placeholder-gray-400 border rounded-[6px] outline-none text-sm transition-all box-border ${
                errors.section
                  ? 'border-red-500 ring-2 ring-red-100'
                  : 'border-2 border-[#111111] shadow-[2px_2px_0px_#111111] focus:ring-2 focus:ring-[#c6f135]'
              }`}
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            />
            {errors.section && <p className="mt-1 text-xs text-red-600 font-medium">{errors.section}</p>}
          </div>
        </div>
      </div>

      {/* ── Subjects Enrolled Section ────────────────────────── */}
      <div className="p-4 sm:p-5 md:p-6 rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3
              className="text-base font-bold text-[#111111] flex items-center gap-2"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              <BookOpen size={18} className="text-[#111111]" />
              <span>Enrolled Subjects</span>
              <span className="text-xs px-2 py-0.5 rounded-[4px] bg-[#c6f135] border border-[#111111] font-mono font-bold">
                {enrolled.length} Selected
              </span>
            </h3>
            <p className="text-xs text-gray-600 mt-0.5" style={{ fontFamily: '"DM Sans", sans-serif' }}>
              Select the courses you are studying this semester to unlock their doubt queues.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddCustom(!showAddCustom)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#111111] bg-[#faf4e1] text-[#111111] text-xs font-bold shadow-[1px_1px_0px_#111111] hover:bg-[#c6f135] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus size={13} />
            <span>{showAddCustom ? 'Cancel Custom Course' : '+ Add Custom Course'}</span>
          </button>
        </div>

        {/* Selected Subjects Badges List */}
        {enrolled.length > 0 ? (
          <div className="flex flex-wrap gap-2 p-3 bg-[#faf4e1] rounded-[6px] border border-[#111111]">
            {enrolled.map((sub) => (
              <span
                key={sub.code}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-white border border-[#111111] text-xs font-bold text-[#111111] shadow-[1px_1px_0px_#111111]"
              >
                <span className="font-mono text-[#0055cc]">{sub.code}:</span>
                <span>{sub.name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSubject(sub.code)}
                  className="hover:text-red-600 p-0.5 rounded-full hover:bg-neutral-100 transition-colors ml-0.5 cursor-pointer"
                  title="Remove subject"
                >
                  <X size={12} strokeWidth={2.5} />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <div className="p-3 bg-amber-50 rounded-[6px] border border-amber-300 text-amber-900 text-xs flex items-center gap-2">
            <AlertCircle size={14} className="shrink-0" />
            <span>No subjects selected yet. Browse below or search to enroll.</span>
          </div>
        )}

        {errors.subjects && (
          <p className="text-xs text-red-600 font-semibold flex items-center gap-1">
            <AlertCircle size={13} /> {errors.subjects}
          </p>
        )}

        {/* Custom Subject Form Modal / Drawer */}
        {showAddCustom && (
          <div className="p-4 rounded-[6px] border-2 border-dashed border-[#111111] bg-neutral-50 flex flex-col gap-3">
            <h4 className="text-xs font-bold text-[#111111] uppercase tracking-wider font-mono">
              Add Non-Catalog Subject
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Code (e.g. CS504)"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                className="h-[38px] px-3 bg-white text-xs border border-[#111111] rounded-[4px] font-mono outline-none"
              />
              <input
                type="text"
                placeholder="Subject Name (e.g. Distributed Systems)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="h-[38px] px-3 bg-white text-xs border border-[#111111] rounded-[4px] outline-none"
              />
              <input
                type="text"
                placeholder="Instructor Name (Optional)"
                value={customFaculty}
                onChange={(e) => setCustomFaculty(e.target.value)}
                className="h-[38px] px-3 bg-white text-xs border border-[#111111] rounded-[4px] outline-none"
              />
            </div>
            {errors.customSubject && (
              <p className="text-xs text-red-600 font-medium">{errors.customSubject}</p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddCustom(false)}
                className="px-3 py-1 text-xs font-bold text-gray-600 hover:text-black cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddCustomSubject}
                className="px-4 py-1.5 rounded-[4px] bg-[#111111] text-[#c6f135] text-xs font-bold cursor-pointer hover:opacity-90"
              >
                Save Subject
              </button>
            </div>
          </div>
        )}

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by subject code (CS301), title, or professor..."
              className="w-full h-[40px] pl-9 pr-8 bg-neutral-50 text-xs border border-neutral-300 rounded-[5px] outline-none focus:border-[#111111] focus:bg-white transition-all box-border"
              style={{ fontFamily: '"DM Sans", sans-serif' }}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-black cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Department Filter Pills */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-[11px]">
            {departments.slice(0, 4).map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-2.5 py-1 rounded-[4px] whitespace-nowrap font-bold transition-all cursor-pointer border ${
                  selectedDept === dept
                    ? 'bg-[#111111] text-[#c6f135] border-[#111111]'
                    : 'bg-white text-gray-700 border-neutral-200 hover:border-gray-400'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[260px] sm:max-h-[320px] overflow-y-auto pr-1">
          {filteredCourses.map((course) => {
            const selected = isEnrolled(course.code)
            return (
              <button
                key={course.code}
                type="button"
                onClick={() => toggleSubject(course)}
                className={`
                  text-left p-3 rounded-[6px] border transition-all cursor-pointer flex items-start justify-between gap-2 box-border
                  ${
                    selected
                      ? 'border-2 border-[#111111] bg-[#c6f135]/25 shadow-[2px_2px_0px_#111111]'
                      : 'border-neutral-200 bg-white hover:border-[#111111] hover:bg-neutral-50'
                  }
                `}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className="font-mono text-xs font-black px-1.5 py-0.5 rounded-[3px] bg-[#111111] text-[#c6f135]"
                    >
                      {course.code}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      {course.credits} Credits
                    </span>
                  </div>
                  <p className="font-bold text-xs text-[#111111] truncate">{course.name}</p>
                  <p className="text-[11px] text-gray-500 truncate mt-0.5">{course.faculty}</p>
                </div>

                <div
                  className={`w-5 h-5 rounded-[4px] border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    selected
                      ? 'bg-[#111111] border-[#111111] text-[#c6f135]'
                      : 'border-neutral-300 bg-white text-transparent'
                  }`}
                >
                  <Check size={12} strokeWidth={3} />
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Navigation Actions ──────────────────────────────── */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t-2 border-[#111111]">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-5 h-[46px] rounded-[6px] border-2 border-[#111111] bg-white text-[#111111] font-bold text-sm shadow-[2px_2px_0px_#111111] hover:bg-neutral-100 transition-all cursor-pointer text-center"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          ← Back to Personal Info
        </button>

        <button
          type="submit"
          className="w-full sm:w-auto px-6 h-[46px] rounded-[6px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] font-bold text-sm shadow-[3px_3px_0px_#111111] hover:shadow-[4px_4px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer inline-flex items-center justify-center gap-2"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          <span>Continue to UMS Import</span>
          <span>→</span>
        </button>
      </div>
    </form>
  )
}

export default AcademicInfoStep
