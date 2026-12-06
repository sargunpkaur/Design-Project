/**
 * CourseSelectionStep.jsx — Step 2 of Teacher Onboarding
 * Searchable, filterable university course catalogue powered by COURSE_CATALOG.
 * Allows selecting multiple courses taught with live selection counter and clear-all action.
 */
import { useState, useMemo } from 'react'
import {
  Search,
  Check,
  X,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  AlertCircle,
  Filter,
  Trash2,
} from 'lucide-react'
import { COURSE_CATALOG, SEMESTERS } from '../../../data/subjectList'

export function CourseSelectionStep({ data, onChange, onNext, onBack }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDept, setSelectedDept] = useState('All')
  const [selectedSemester, setSelectedSemester] = useState('All')
  const [error, setError] = useState('')

  const assignedCourses = data.assignedCourses || []

  // Extract unique departments from COURSE_CATALOG
  const departments = useMemo(() => {
    const set = new Set(COURSE_CATALOG.map((c) => c.department))
    return ['All', ...Array.from(set)]
  }, [])

  // Extract available semesters from COURSE_CATALOG (or full SEMESTERS list)
  const semesters = useMemo(() => {
    const present = new Set(COURSE_CATALOG.map((c) => c.semester).filter(Boolean))
    return ['All', ...SEMESTERS.filter((s) => present.has(s))]
  }, [])

  // Filter catalogue
  const filteredCourses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return COURSE_CATALOG.filter((course) => {
      const matchDept = selectedDept === 'All' || course.department === selectedDept
      const matchSem = selectedSemester === 'All' || course.semester === selectedSemester
      const matchSearch =
        !q ||
        course.code.toLowerCase().includes(q) ||
        course.name.toLowerCase().includes(q) ||
        course.department.toLowerCase().includes(q) ||
        (course.programme || '').toLowerCase().includes(q)
      return matchDept && matchSem && matchSearch
    })
  }, [searchTerm, selectedDept, selectedSemester])

  const isSelected = (code) => assignedCourses.some((c) => c.code === code)

  const toggleCourse = (course) => {
    setError('')
    onChange((prev) => {
      const current = prev.assignedCourses || []
      const exists = current.some((c) => c.code === course.code)
      if (exists) {
        return {
          ...prev,
          assignedCourses: current.filter((c) => c.code !== course.code),
        }
      }
      const newCourse = {
        code: course.code,
        name: course.name,
        department: course.department,
        semester: course.semester || 'Semester 5',
        programme: course.programme || 'B.Tech (Bachelor of Technology)',
        credits: course.credits || 3,
        sections: [
          {
            id: `sec-${course.code}-${Date.now()}`,
            academicYear: `2026–2027 · ${course.semester || 'Semester 5'}`,
            sectionName: 'Section A',
            batch: '2024–2028',
            schedule: '',
            classroom: '',
            enrolledStudents: 60,
          },
        ],
      }
      return {
        ...prev,
        assignedCourses: [...current, newCourse],
      }
    })
  }

  const removeCourse = (code) => {
    onChange((prev) => ({
      ...prev,
      assignedCourses: (prev.assignedCourses || []).filter((c) => c.code !== code),
    }))
  }

  const clearAll = () => {
    onChange((prev) => ({
      ...prev,
      assignedCourses: [],
    }))
  }

  const handleContinue = () => {
    if (assignedCourses.length === 0) {
      setError('Please select at least one course that you teach to continue.')
      return
    }
    onNext()
  }

  return (
    <div className="rounded-[12px] border border-black/10 bg-white p-5 sm:p-8 shadow-xs flex flex-col gap-6">
      {/* Header */}
      <div className="border-b border-neutral-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-full"
              style={{ background: '#a8cce4', color: '#1e3a5f' }}
            >
              Step 2 of 4
            </span>
            <span className="text-xs font-mono text-neutral-400">Course Catalogue</span>
          </div>
          <h2
            className="text-xl sm:text-2xl font-bold text-[#2c2c2c] tracking-tight"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Select Courses Taught
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1">
            Choose all subjects you are instructing this term. Your Question Inbox, Subjects, and Resources will sync to these channels.
          </p>
        </div>

        {/* Selected Counter Pill */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="px-3.5 py-2 rounded-[8px] border border-black/10 flex items-center gap-2 font-mono text-xs font-bold"
            style={{ background: assignedCourses.length > 0 ? '#b8d8b0' : '#faf9f6', color: '#1c3821' }}
          >
            <BookOpen size={14} />
            <span data-testid="selected-course-count">
              {assignedCourses.length} {assignedCourses.length === 1 ? 'Course' : 'Courses'} Selected
            </span>
          </div>

          {assignedCourses.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-[8px] border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Trash2 size={13} />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Selected Chips Summary */}
      {assignedCourses.length > 0 && (
        <div className="p-3.5 rounded-[8px] bg-[#faf9f6] border border-neutral-200 flex flex-col gap-2">
          <span className="text-[11px] font-mono font-bold uppercase text-neutral-500">
            Selected Teaching Channels:
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            {assignedCourses.map((c) => (
              <span
                key={c.code}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#22252a] text-white text-xs font-medium max-w-full"
              >
                <span className="font-mono font-bold text-[#b8d8b0] shrink-0">{c.code}</span>
                <span className="truncate">{c.name}</span>
                <button
                  type="button"
                  onClick={() => removeCourse(c.code)}
                  className="ml-1 text-white/60 hover:text-white cursor-pointer shrink-0"
                  aria-label={`Remove ${c.code}`}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filters Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search box */}
        <div className="md:col-span-6 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by course code or name (e.g. CS301, Operating Systems)..."
            className="w-full pl-9 pr-8 py-2.5 rounded-[8px] border border-neutral-300 bg-[#faf9f6] text-xs sm:text-sm text-[#2c2c2c] placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#a8cce4]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Department filter */}
        <div className="md:col-span-3">
          <select
            aria-label="Filter by department"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full py-2.5 px-3 rounded-[8px] border border-neutral-300 bg-white text-xs sm:text-sm text-[#2c2c2c] focus:outline-none focus:ring-2 focus:ring-[#a8cce4] cursor-pointer"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All Departments' : dept}
              </option>
            ))}
          </select>
        </div>

        {/* Semester filter */}
        <div className="md:col-span-3">
          <select
            aria-label="Filter by semester"
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="w-full py-2.5 px-3 rounded-[8px] border border-neutral-300 bg-white text-xs sm:text-sm text-[#2c2c2c] focus:outline-none focus:ring-2 focus:ring-[#a8cce4] cursor-pointer"
          >
            {semesters.map((sem) => (
              <option key={sem} value={sem}>
                {sem === 'All' ? 'All Semesters' : sem}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Cards Grid */}
      {filteredCourses.length === 0 ? (
        <div className="p-10 rounded-[10px] border border-dashed border-neutral-300 bg-[#faf9f6] text-center">
          <Filter size={28} className="mx-auto mb-2 text-neutral-400" />
          <p className="text-sm font-semibold text-[#2c2c2c]">No matching courses found</p>
          <p className="text-xs text-neutral-500 mt-1">
            Try clearing your search term or switching department/semester filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[420px] overflow-y-auto pr-1">
          {filteredCourses.map((course) => {
            const active = isSelected(course.code)
            return (
              <button
                key={course.code}
                type="button"
                onClick={() => toggleCourse(course)}
                aria-pressed={active}
                className={`p-4 rounded-[10px] border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  active
                    ? 'bg-[#f0fdf4] border-[#1c3821] ring-1 ring-[#1c3821] shadow-xs'
                    : 'bg-[#faf9f6] border-neutral-200 hover:bg-white hover:border-neutral-300'
                }`}
              >
                {/* Checkbox visual */}
                <div
                  className={`w-5 h-5 rounded-[4px] border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    active
                      ? 'bg-[#22252a] border-[#22252a] text-[#b8d8b0]'
                      : 'bg-white border-neutral-300'
                  }`}
                >
                  {active && <Check size={13} strokeWidth={3} />}
                </div>

                {/* Course metadata */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#22252a] text-[#b8d8b0]">
                      {course.code}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white border border-neutral-200 text-neutral-600">
                      {course.semester}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-[#2c2c2c] leading-snug mb-1">
                    {course.name}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-neutral-500">
                    <span>{course.department}</span>
                    <span>·</span>
                    <span className="truncate">{course.programme}</span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Validation Error */}
      {error && (
        <div className="p-3 rounded-[8px] bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="pt-4 border-t border-neutral-100 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] border border-neutral-300 bg-white text-[#2c2c2c] text-xs sm:text-sm font-semibold hover:bg-neutral-50 transition-colors cursor-pointer"
        >
          <ArrowLeft size={15} />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={handleContinue}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#22252a] text-white text-xs sm:text-sm font-semibold hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs"
        >
          <span>Assign Sections ({assignedCourses.length})</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  )
}

export default CourseSelectionStep
