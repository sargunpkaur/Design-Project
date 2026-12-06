/**
 * SectionAssignmentStep.jsx — Step 3 of Teacher Onboarding
 * Allows configuring academic year/semester, class/section, batch/cohort,
 * optional schedule and classroom/lab for each selected course.
 * Supports multiple sections per course.
 */
import { useState } from 'react'
import {
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'

export function SectionAssignmentStep({ data, onChange, onNext, onBack }) {
  const [errors, setErrors] = useState({})
  const assignedCourses = data.assignedCourses || []

  const updateSectionField = (courseCode, sectionId, field, value) => {
    onChange((prev) => ({
      ...prev,
      assignedCourses: (prev.assignedCourses || []).map((course) => {
        if (course.code !== courseCode) return course
        return {
          ...course,
          sections: (course.sections || []).map((sec) =>
            sec.id === sectionId ? { ...sec, [field]: value } : sec
          ),
        }
      }),
    }))

    const errKey = `${courseCode}_${sectionId}_${field}`
    if (errors[errKey]) {
      setErrors((prev) => ({ ...prev, [errKey]: null }))
    }
  }

  const handleAddSection = (courseCode) => {
    onChange((prev) => ({
      ...prev,
      assignedCourses: (prev.assignedCourses || []).map((course) => {
        if (course.code !== courseCode) return course
        const existing = course.sections || []
        const nextLetter = String.fromCharCode(65 + existing.length) // A, B, C...
        return {
          ...course,
          sections: [
            ...existing,
            {
              id: `sec-${course.code}-${Date.now()}-${existing.length}`,
              academicYear: `2026–2027 · ${course.semester || 'Semester 5'}`,
              sectionName: `Section ${nextLetter}`,
              batch: existing[0]?.batch || '2024–2028',
              schedule: '',
              classroom: '',
              enrolledStudents: 60,
            },
          ],
        }
      }),
    }))
  }

  const handleRemoveSection = (courseCode, sectionId) => {
    onChange((prev) => ({
      ...prev,
      assignedCourses: (prev.assignedCourses || []).map((course) => {
        if (course.code !== courseCode) return course
        const remaining = (course.sections || []).filter((s) => s.id !== sectionId)
        return {
          ...course,
          sections: remaining,
        }
      }),
    }))
  }

  const validateAndNext = () => {
    const newErrors = {}
    let valid = true

    assignedCourses.forEach((course) => {
      if (!course.sections || course.sections.length === 0) {
        newErrors[`${course.code}_empty`] = `At least one section must be assigned for ${course.code}.`
        valid = false
      } else {
        course.sections.forEach((sec) => {
          if (!sec.academicYear?.trim()) {
            newErrors[`${course.code}_${sec.id}_academicYear`] = 'Academic year / semester is required.'
            valid = false
          }
          if (!sec.sectionName?.trim()) {
            newErrors[`${course.code}_${sec.id}_sectionName`] = 'Class / section name is required (e.g. CSE-3A).'
            valid = false
          }
          if (!sec.batch?.trim()) {
            newErrors[`${course.code}_${sec.id}_batch`] = 'Batch / cohort is required (e.g. 2024–2028).'
            valid = false
          }
        })
      }
    })

    setErrors(newErrors)
    if (valid) {
      onNext()
    }
  }

  return (
    <div className="rounded-[12px] border border-black/10 bg-white p-5 sm:p-8 shadow-xs flex flex-col gap-6">
      <div className="border-b border-neutral-100 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-full"
            style={{ background: '#f7c5d0', color: '#2c2c2c' }}
          >
            Step 3 of 4
          </span>
          <span className="text-xs font-mono text-neutral-400">Classes & Sections</span>
        </div>
        <h2
          className="text-xl sm:text-2xl font-bold text-[#2c2c2c] tracking-tight"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          Assign Classes & Sections
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 mt-1">
          Specify the sections, cohorts, and optional schedules/classrooms for each selected course. You can assign multiple sections per course.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {assignedCourses.map((course) => (
          <div
            key={course.code}
            className="rounded-[10px] border border-neutral-200 bg-[#faf9f6] p-4 sm:p-5 flex flex-col gap-4"
          >
            {/* Course header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-200">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#22252a] text-[#b8d8b0]">
                  {course.code}
                </span>
                <h3 className="font-bold text-base text-[#2c2c2c]">{course.name}</h3>
                <span className="text-xs text-neutral-500">
                  ({course.department} · {course.semester})
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleAddSection(course.code)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-white border border-neutral-300 hover:border-neutral-400 text-xs font-semibold text-[#2c2c2c] transition-colors cursor-pointer shrink-0"
              >
                <Plus size={13} />
                <span>Add Section</span>
              </button>
            </div>

            {errors[`${course.code}_empty`] && (
              <p className="text-xs text-red-600 font-semibold flex items-center gap-1">
                <AlertCircle size={13} /> {errors[`${course.code}_empty`]}
              </p>
            )}

            {/* Sections list */}
            <div className="flex flex-col gap-3">
              {(course.sections || []).map((sec, idx) => (
                <div
                  key={sec.id}
                  className="p-4 rounded-[8px] bg-white border border-neutral-200 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-neutral-500 uppercase">
                      Section #{idx + 1}
                    </span>

                    {(course.sections?.length || 0) > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSection(course.code, sec.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 size={13} />
                        <span>Remove Section</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* Academic Year / Semester */}
                    <div>
                      <label className="block text-[11px] font-bold font-mono text-neutral-600 uppercase mb-1">
                        Academic Year / Semester *
                      </label>
                      <input
                        type="text"
                        value={sec.academicYear || ''}
                        onChange={(e) =>
                          updateSectionField(course.code, sec.id, 'academicYear', e.target.value)
                        }
                        placeholder="e.g. 2026–2027 · Semester 5"
                        className={`w-full p-2 rounded-[6px] border text-xs text-[#2c2c2c] focus:outline-none focus:ring-1 ${
                          errors[`${course.code}_${sec.id}_academicYear`]
                            ? 'border-red-400 focus:ring-red-300'
                            : 'border-neutral-300 focus:ring-[#a8cce4]'
                        }`}
                      />
                      {errors[`${course.code}_${sec.id}_academicYear`] && (
                        <p className="mt-1 text-[11px] text-red-600">
                          {errors[`${course.code}_${sec.id}_academicYear`]}
                        </p>
                      )}
                    </div>

                    {/* Class or Section */}
                    <div>
                      <label className="block text-[11px] font-bold font-mono text-neutral-600 uppercase mb-1">
                        Class / Section *
                      </label>
                      <input
                        type="text"
                        value={sec.sectionName || ''}
                        onChange={(e) =>
                          updateSectionField(course.code, sec.id, 'sectionName', e.target.value)
                        }
                        placeholder="e.g. CSE-3A"
                        className={`w-full p-2 rounded-[6px] border text-xs text-[#2c2c2c] focus:outline-none focus:ring-1 ${
                          errors[`${course.code}_${sec.id}_sectionName`]
                            ? 'border-red-400 focus:ring-red-300'
                            : 'border-neutral-300 focus:ring-[#a8cce4]'
                        }`}
                      />
                      {errors[`${course.code}_${sec.id}_sectionName`] && (
                        <p className="mt-1 text-[11px] text-red-600">
                          {errors[`${course.code}_${sec.id}_sectionName`]}
                        </p>
                      )}
                    </div>

                    {/* Batch / Cohort */}
                    <div>
                      <label className="block text-[11px] font-bold font-mono text-neutral-600 uppercase mb-1">
                        Batch / Cohort *
                      </label>
                      <input
                        type="text"
                        value={sec.batch || ''}
                        onChange={(e) =>
                          updateSectionField(course.code, sec.id, 'batch', e.target.value)
                        }
                        placeholder="e.g. 2024–2028"
                        className={`w-full p-2 rounded-[6px] border text-xs text-[#2c2c2c] focus:outline-none focus:ring-1 ${
                          errors[`${course.code}_${sec.id}_batch`]
                            ? 'border-red-400 focus:ring-red-300'
                            : 'border-neutral-300 focus:ring-[#a8cce4]'
                        }`}
                      />
                      {errors[`${course.code}_${sec.id}_batch`] && (
                        <p className="mt-1 text-[11px] text-red-600">
                          {errors[`${course.code}_${sec.id}_batch`]}
                        </p>
                      )}
                    </div>

                    {/* Teaching Schedule (optional) */}
                    <div className="sm:col-span-1 lg:col-span-2">
                      <label className="block text-[11px] font-bold font-mono text-neutral-500 uppercase mb-1">
                        Teaching Schedule (Optional)
                      </label>
                      <input
                        type="text"
                        value={sec.schedule || ''}
                        onChange={(e) =>
                          updateSectionField(course.code, sec.id, 'schedule', e.target.value)
                        }
                        placeholder="e.g. Mon, Wed, Fri · 10:00 AM - 11:30 AM"
                        className="w-full p-2 rounded-[6px] border border-neutral-300 text-xs text-[#2c2c2c] focus:outline-none focus:ring-1 focus:ring-[#a8cce4]"
                      />
                    </div>

                    {/* Classroom / Lab (optional) */}
                    <div>
                      <label className="block text-[11px] font-bold font-mono text-neutral-500 uppercase mb-1">
                        Classroom / Lab (Optional)
                      </label>
                      <input
                        type="text"
                        value={sec.classroom || ''}
                        onChange={(e) =>
                          updateSectionField(course.code, sec.id, 'classroom', e.target.value)
                        }
                        placeholder="e.g. Hall B-204"
                        className="w-full p-2 rounded-[6px] border border-neutral-300 text-xs text-[#2c2c2c] focus:outline-none focus:ring-1 focus:ring-[#a8cce4]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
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
          onClick={validateAndNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#22252a] text-white text-xs sm:text-sm font-semibold hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs"
        >
          <span>Review & Complete</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  )
}

export default SectionAssignmentStep
