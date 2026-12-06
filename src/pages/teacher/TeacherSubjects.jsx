/**
 * TeacherSubjects.jsx — Subject & Teaching Assignment Management (/teacher/subjects)
 * Displays only the teacher's assigned courses from onboarding/settings.
 * Supports full "Manage Teaching Assignments":
 *  - Add another course from COURSE_CATALOG
 *  - Remove a course (with confirmation modal)
 *  - Add or remove class sections (with confirmation modal)
 *  - Edit schedules, batch, academic year, and classroom/lab details
 */
import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { COURSE_CATALOG } from '../../data/subjectList'
import { getStoredQuestions } from '../../data/mockQuestions'
import {
  BookOpen,
  MessageSquare,
  HelpCircle,
  ArrowRight,
  Sparkles,
  Plus,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  AlertTriangle,
  Search,
  Settings,
} from 'lucide-react'

export default function TeacherSubjects() {
  const { teacherProfile, saveTeacherProfile } = useAuth()

  const assignedCourses = useMemo(() => {
    return teacherProfile?.assignedCourses || []
  }, [teacherProfile])

  const questions = useMemo(() => {
    try {
      return getStoredQuestions()
    } catch {
      return []
    }
  }, [])

  // Enrich assigned courses with live question counts
  const enrichedCourses = useMemo(() => {
    return assignedCourses.map((course) => {
      const subQuestions = questions.filter((q) => q.subjectCode === course.code)
      const unanswered = subQuestions.filter((q) => (q.answers?.length || 0) === 0).length
      const verified = subQuestions.filter(
        (q) => q.hasFacultyVerified || q.answers?.some((a) => a.isFacultyVerified)
      ).length
      const totalStudents = (course.sections || []).reduce(
        (acc, sec) => acc + (sec.enrolledStudents || 60),
        0
      )

      return {
        ...course,
        totalQuestions: subQuestions.length,
        unansweredCount: unanswered,
        verifiedCount: verified,
        totalStudents,
      }
    })
  }, [assignedCourses, questions])

  // Modals state
  const [addCourseModalOpen, setAddCourseModalOpen] = useState(false)
  const [courseSearch, setCourseSearch] = useState('')
  const [selectedNewCourseCode, setSelectedNewCourseCode] = useState('')
  const [newSectionForm, setNewSectionForm] = useState({
    academicYear: '2026–2027',
    sectionName: 'CSE-3A',
    batch: '2024–2028',
    schedule: '',
    classroom: '',
  })

  // Edit/Add section modal state: { mode: 'add' | 'edit', courseCode, sectionId? }
  const [sectionModal, setSectionModal] = useState(null)
  const [sectionForm, setSectionForm] = useState({
    academicYear: '',
    sectionName: '',
    batch: '',
    schedule: '',
    classroom: '',
  })

  // Confirmation modal state: { type: 'course' | 'section', courseCode, courseName, sectionId?, sectionName? }
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3500)
  }

  // Courses in catalogue not yet assigned
  const availableCourses = useMemo(() => {
    const assignedSet = new Set(assignedCourses.map((c) => c.code))
    const q = courseSearch.trim().toLowerCase()
    return COURSE_CATALOG.filter((c) => {
      if (assignedSet.has(c.code)) return false
      if (!q) return true
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q)
      )
    })
  }, [assignedCourses, courseSearch])

  // Open Add Course modal
  const openAddCourseModal = () => {
    setCourseSearch('')
    setErrorMessage('')
    const firstAvail = COURSE_CATALOG.find(
      (c) => !assignedCourses.some((ac) => ac.code === c.code)
    )
    setSelectedNewCourseCode(firstAvail?.code || '')
    setNewSectionForm({
      academicYear: `2026–2027 · ${firstAvail?.semester || 'Semester 5'}`,
      sectionName: 'Section A',
      batch: '2024–2028',
      schedule: '',
      classroom: '',
    })
    setAddCourseModalOpen(true)
  }

  const handleAddCourseSubmit = (e) => {
    e.preventDefault()
    const catalogCourse = COURSE_CATALOG.find((c) => c.code === selectedNewCourseCode)
    if (!catalogCourse) {
      setErrorMessage('Please select a valid course from the catalogue.')
      return
    }
    if (!newSectionForm.sectionName.trim() || !newSectionForm.batch.trim()) {
      setErrorMessage('Section name and batch are required.')
      return
    }

    const newAssigned = {
      code: catalogCourse.code,
      name: catalogCourse.name,
      department: catalogCourse.department,
      semester: catalogCourse.semester || 'Semester 5',
      programme: catalogCourse.programme || 'B.Tech (Bachelor of Technology)',
      credits: catalogCourse.credits || 3,
      sections: [
        {
          id: `sec-${catalogCourse.code}-${Date.now()}`,
          academicYear: newSectionForm.academicYear.trim() || `2026–2027 · ${catalogCourse.semester}`,
          sectionName: newSectionForm.sectionName.trim(),
          batch: newSectionForm.batch.trim(),
          schedule: newSectionForm.schedule.trim(),
          classroom: newSectionForm.classroom.trim(),
          enrolledStudents: 60,
        },
      ],
    }

    saveTeacherProfile({
      ...teacherProfile,
      assignedCourses: [...assignedCourses, newAssigned],
    })
    setAddCourseModalOpen(false)
    showToast(`Added ${catalogCourse.code} — ${catalogCourse.name} to your teaching load.`)
  }

  // Open Add or Edit Section modal
  const openAddSectionModal = (course) => {
    setErrorMessage('')
    setSectionModal({ mode: 'add', courseCode: course.code, courseName: course.name })
    setSectionForm({
      academicYear: `2026–2027 · ${course.semester || 'Semester 5'}`,
      sectionName: '',
      batch: '2024–2028',
      schedule: '',
      classroom: '',
    })
  }

  const openEditSectionModal = (course, sec) => {
    setErrorMessage('')
    setSectionModal({
      mode: 'edit',
      courseCode: course.code,
      courseName: course.name,
      sectionId: sec.id,
    })
    setSectionForm({
      academicYear: sec.academicYear || '',
      sectionName: sec.sectionName || '',
      batch: sec.batch || '',
      schedule: sec.schedule || '',
      classroom: sec.classroom || '',
    })
  }

  const handleSaveSection = (e) => {
    e.preventDefault()
    if (!sectionForm.sectionName.trim() || !sectionForm.batch.trim() || !sectionForm.academicYear.trim()) {
      setErrorMessage('Academic year, section name, and batch are required.')
      return
    }

    const updatedCourses = assignedCourses.map((c) => {
      if (c.code !== sectionModal.courseCode) return c
      const currentSections = c.sections || []
      if (sectionModal.mode === 'add') {
        return {
          ...c,
          sections: [
            ...currentSections,
            {
              id: `sec-${c.code}-${Date.now()}`,
              academicYear: sectionForm.academicYear.trim(),
              sectionName: sectionForm.sectionName.trim(),
              batch: sectionForm.batch.trim(),
              schedule: sectionForm.schedule.trim(),
              classroom: sectionForm.classroom.trim(),
              enrolledStudents: 60,
            },
          ],
        }
      }
      return {
        ...c,
        sections: currentSections.map((s) =>
          s.id === sectionModal.sectionId
            ? {
                ...s,
                academicYear: sectionForm.academicYear.trim(),
                sectionName: sectionForm.sectionName.trim(),
                batch: sectionForm.batch.trim(),
                schedule: sectionForm.schedule.trim(),
                classroom: sectionForm.classroom.trim(),
              }
            : s
        ),
      }
    })

    saveTeacherProfile({
      ...teacherProfile,
      assignedCourses: updatedCourses,
    })
    setSectionModal(null)
    showToast(
      sectionModal.mode === 'add'
        ? `Added new section to ${sectionModal.courseCode}.`
        : `Updated section details for ${sectionModal.courseCode}.`
    )
  }

  // Confirmed deletion handler
  const handleConfirmDelete = () => {
    if (!confirmDelete) return

    if (confirmDelete.type === 'course') {
      if (assignedCourses.length <= 1) {
        setErrorMessage('You must keep at least one assigned course. Add another course before removing this one.')
        setConfirmDelete(null)
        return
      }
      const remaining = assignedCourses.filter((c) => c.code !== confirmDelete.courseCode)
      saveTeacherProfile({
        ...teacherProfile,
        assignedCourses: remaining,
      })
      showToast(`Removed ${confirmDelete.courseCode} from your teaching assignments.`)
    } else if (confirmDelete.type === 'section') {
      const updated = assignedCourses.map((c) => {
        if (c.code !== confirmDelete.courseCode) return c
        return {
          ...c,
          sections: (c.sections || []).filter((s) => s.id !== confirmDelete.sectionId),
        }
      })
      saveTeacherProfile({
        ...teacherProfile,
        assignedCourses: updated,
      })
      showToast(`Removed section ${confirmDelete.sectionName} from ${confirmDelete.courseCode}.`)
    }
    setConfirmDelete(null)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-[8px] border border-black/10 bg-[#22252a] text-white font-medium text-xs sm:text-sm shadow-lg">
          <CheckCircle2 size={16} className="text-[#b8d8b0]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── Page Header ────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-black/10">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1
              className="text-2xl sm:text-3xl font-bold text-[#2c2c2c] tracking-tight"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              My Subjects & Teaching Assignments
            </h1>
            <span
              className="text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-full shrink-0"
              style={{ background: '#a8cce4', color: '#1e3a5f' }}
            >
              {enrichedCourses.length} {enrichedCourses.length === 1 ? 'Course' : 'Courses'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600">
            Manage your assigned courses, sections, schedules, and classrooms. Question Inbox and Resources update automatically.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <button
            type="button"
            onClick={openAddCourseModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#22252a] text-white text-xs font-semibold hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Course</span>
          </button>

          <Link
            to="/teacher/onboarding?mode=edit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] border border-neutral-300 bg-white text-[#2c2c2c] text-xs font-semibold hover:bg-neutral-50 transition-colors"
          >
            <Settings size={14} />
            <span>Setup Wizard</span>
          </Link>
        </div>
      </div>

      {/* Inline safeguard error banner */}
      {errorMessage && !addCourseModalOpen && !sectionModal && (
        <div className="p-3.5 rounded-[8px] bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertTriangle size={15} /> {errorMessage}
          </span>
          <button onClick={() => setErrorMessage('')} className="p-1 hover:text-red-900">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── Subject Cards Grid ─────────────────────────────────── */}
      {enrichedCourses.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-neutral-300 bg-white p-12 text-center">
          <BookOpen size={36} className="mx-auto mb-3 text-neutral-400" />
          <h2 className="text-base font-bold text-[#2c2c2c]">No courses assigned yet</h2>
          <p className="text-xs text-neutral-500 mt-1 mb-4">
            Add a course from the university catalogue to start managing sections and answering student doubts.
          </p>
          <button
            type="button"
            onClick={openAddCourseModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#22252a] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Your First Course</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {enrichedCourses.map((course) => (
            <div
              key={course.code}
              className="rounded-[12px] border border-black/10 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5 hover:border-black/20 transition-all min-w-0"
            >
              <div>
                {/* Header Badge Row */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono px-2.5 py-1 rounded bg-[#22252a] text-[#b8d8b0]">
                      {course.code}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#faf9f6] border border-neutral-200 text-neutral-600">
                      {course.semester}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setConfirmDelete({
                        type: 'course',
                        courseCode: course.code,
                        courseName: course.name,
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors cursor-pointer"
                    title="Remove course assignment"
                  >
                    <Trash2 size={13} />
                    <span>Remove</span>
                  </button>
                </div>

                {/* Subject Title */}
                <h2
                  className="text-lg sm:text-xl font-bold text-[#2c2c2c] tracking-tight mb-1"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  {course.name}
                </h2>
                <p className="text-xs text-neutral-500 mb-4">
                  {course.department} · {course.programme}
                </p>

                {/* Sections List */}
                <div className="flex flex-col gap-2.5 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold uppercase text-neutral-500">
                      Assigned Classes / Sections ({course.sections?.length || 0})
                    </span>
                    <button
                      type="button"
                      onClick={() => openAddSectionModal(course)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e3a5f] hover:underline cursor-pointer"
                    >
                      <Plus size={12} />
                      <span>Add Section</span>
                    </button>
                  </div>

                  {(course.sections || []).map((sec) => (
                    <div
                      key={sec.id}
                      className="p-3 rounded-[8px] bg-[#faf9f6] border border-neutral-200 text-xs flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-bold text-[#2c2c2c]">
                          <span>{sec.sectionName}</span>
                          <span className="font-mono text-[10px] font-normal text-neutral-500">
                            · Batch {sec.batch}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditSectionModal(course, sec)}
                            className="p-1 rounded text-neutral-500 hover:text-[#2c2c2c] hover:bg-white cursor-pointer"
                            title="Edit section schedule & classroom"
                          >
                            <Edit2 size={12} />
                          </button>

                          {(course.sections?.length || 0) > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  type: 'section',
                                  courseCode: course.code,
                                  courseName: course.name,
                                  sectionId: sec.id,
                                  sectionName: sec.sectionName,
                                })
                              }
                              className="p-1 rounded text-red-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                              title="Remove section"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="text-[11px] text-neutral-600 flex flex-wrap items-center gap-x-2">
                        <span>{sec.academicYear}</span>
                        {sec.schedule && (
                          <>
                            <span>·</span>
                            <span>{sec.schedule}</span>
                          </>
                        )}
                        {sec.classroom && (
                          <>
                            <span>·</span>
                            <span className="font-mono">{sec.classroom}</span>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Question Activity Pills */}
                <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#faf9f6] border border-neutral-200 text-neutral-700">
                    <MessageSquare size={13} />
                    <span>{course.totalQuestions} Questions</span>
                  </div>

                  <div
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold border ${
                      course.unansweredCount > 0
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-[#faf9f6] text-neutral-500 border-neutral-200'
                    }`}
                  >
                    <HelpCircle size={13} />
                    <span>{course.unansweredCount} Unanswered</span>
                  </div>

                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#dcfce7] text-[#166534] border border-[#bbf7d0]">
                    <Sparkles size={13} />
                    <span>{course.verifiedCount} Verified</span>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-3">
                <span className="text-[11px] text-neutral-400 font-mono">
                  ~{course.totalStudents} students (demo estimate)
                </span>

                <Link
                  to={`/teacher/questions?subject=${course.code}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1e3a5f] hover:underline"
                >
                  <span>Open Subject Queue</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal: Add Course Assignment ──────────────────────── */}
      {addCourseModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setAddCourseModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-lg rounded-[12px] border border-black/10 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-200">
              <h2
                className="text-lg font-bold text-[#2c2c2c]"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                Add Course to Teaching Load
              </h2>
              <button
                type="button"
                onClick={() => setAddCourseModalOpen(false)}
                className="p-1 rounded-full text-neutral-400 hover:text-neutral-700"
              >
                <X size={18} />
              </button>
            </div>

            {errorMessage && (
              <p className="mb-3 text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded border border-red-200">
                {errorMessage}
              </p>
            )}

            <form onSubmit={handleAddCourseSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                  Filter Course Catalogue
                </label>
                <div className="relative mb-2">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    placeholder="Search code or course name..."
                    className="w-full pl-8 pr-3 py-2 rounded-[6px] border border-neutral-300 text-xs"
                  />
                </div>

                <select
                  value={selectedNewCourseCode}
                  onChange={(e) => {
                    const code = e.target.value
                    setSelectedNewCourseCode(code)
                    const found = COURSE_CATALOG.find((c) => c.code === code)
                    if (found) {
                      setNewSectionForm((prev) => ({
                        ...prev,
                        academicYear: `2026–2027 · ${found.semester || 'Semester 5'}`,
                      }))
                    }
                  }}
                  className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs sm:text-sm text-[#2c2c2c]"
                  required
                >
                  {availableCourses.length === 0 ? (
                    <option value="">No remaining courses available</option>
                  ) : (
                    availableCourses.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} · {c.name} ({c.semester})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                    Class / Section *
                  </label>
                  <input
                    type="text"
                    required
                    value={newSectionForm.sectionName}
                    onChange={(e) =>
                      setNewSectionForm({ ...newSectionForm, sectionName: e.target.value })
                    }
                    placeholder="e.g. CSE-3A"
                    className="w-full p-2 rounded-[6px] border border-neutral-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                    Batch / Cohort *
                  </label>
                  <input
                    type="text"
                    required
                    value={newSectionForm.batch}
                    onChange={(e) =>
                      setNewSectionForm({ ...newSectionForm, batch: e.target.value })
                    }
                    placeholder="e.g. 2024–2028"
                    className="w-full p-2 rounded-[6px] border border-neutral-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                  Academic Year / Semester *
                </label>
                <input
                  type="text"
                  required
                  value={newSectionForm.academicYear}
                  onChange={(e) =>
                    setNewSectionForm({ ...newSectionForm, academicYear: e.target.value })
                  }
                  className="w-full p-2 rounded-[6px] border border-neutral-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold font-mono text-neutral-500 mb-1 uppercase">
                    Schedule (Optional)
                  </label>
                  <input
                    type="text"
                    value={newSectionForm.schedule}
                    onChange={(e) =>
                      setNewSectionForm({ ...newSectionForm, schedule: e.target.value })
                    }
                    placeholder="Mon, Wed · 10:00 AM"
                    className="w-full p-2 rounded-[6px] border border-neutral-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold font-mono text-neutral-500 mb-1 uppercase">
                    Classroom / Lab (Optional)
                  </label>
                  <input
                    type="text"
                    value={newSectionForm.classroom}
                    onChange={(e) =>
                      setNewSectionForm({ ...newSectionForm, classroom: e.target.value })
                    }
                    placeholder="Hall B-204"
                    className="w-full p-2 rounded-[6px] border border-neutral-300 text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddCourseModalOpen(false)}
                  className="px-4 py-2 rounded-[6px] text-xs font-medium text-neutral-600 hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedNewCourseCode}
                  className="px-4 py-2 rounded-[6px] bg-[#22252a] text-white text-xs font-semibold hover:bg-neutral-800 disabled:opacity-50"
                >
                  Add Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Add or Edit Section ────────────────────────── */}
      {sectionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setSectionModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-[12px] border border-black/10 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-200">
              <h2
                className="text-lg font-bold text-[#2c2c2c]"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                {sectionModal.mode === 'add'
                  ? `Add Section · ${sectionModal.courseCode}`
                  : `Edit Section · ${sectionModal.courseCode}`}
              </h2>
              <button
                type="button"
                onClick={() => setSectionModal(null)}
                className="p-1 rounded-full text-neutral-400 hover:text-neutral-700"
              >
                <X size={18} />
              </button>
            </div>

            {errorMessage && (
              <p className="mb-3 text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded border border-red-200">
                {errorMessage}
              </p>
            )}

            <form onSubmit={handleSaveSection} className="flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                  Academic Year / Semester *
                </label>
                <input
                  type="text"
                  required
                  value={sectionForm.academicYear}
                  onChange={(e) =>
                    setSectionForm({ ...sectionForm, academicYear: e.target.value })
                  }
                  className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                    Class / Section *
                  </label>
                  <input
                    type="text"
                    required
                    value={sectionForm.sectionName}
                    onChange={(e) =>
                      setSectionForm({ ...sectionForm, sectionName: e.target.value })
                    }
                    placeholder="CSE-3B"
                    className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                    Batch / Cohort *
                  </label>
                  <input
                    type="text"
                    required
                    value={sectionForm.batch}
                    onChange={(e) =>
                      setSectionForm({ ...sectionForm, batch: e.target.value })
                    }
                    placeholder="2024–2028"
                    className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold font-mono text-neutral-500 mb-1 uppercase">
                  Teaching Schedule (Optional)
                </label>
                <input
                  type="text"
                  value={sectionForm.schedule}
                  onChange={(e) =>
                    setSectionForm({ ...sectionForm, schedule: e.target.value })
                  }
                  placeholder="Tue, Thu · 11:30 AM - 1:00 PM"
                  className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold font-mono text-neutral-500 mb-1 uppercase">
                  Classroom / Lab (Optional)
                </label>
                <input
                  type="text"
                  value={sectionForm.classroom}
                  onChange={(e) =>
                    setSectionForm({ ...sectionForm, classroom: e.target.value })
                  }
                  placeholder="Lab CS-03"
                  className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-neutral-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSectionModal(null)}
                  className="px-4 py-2 rounded-[6px] text-xs font-medium text-neutral-600 hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[6px] bg-[#22252a] text-white text-xs font-semibold hover:bg-neutral-800"
                >
                  {sectionModal.mode === 'add' ? 'Add Section' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Delete Confirmation ────────────────────────── */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setConfirmDelete(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-[12px] border border-black/10 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3
                  className="text-base font-bold text-[#2c2c2c]"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  Confirm Removal
                </h3>
                <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                  {confirmDelete.type === 'course'
                    ? `Are you sure you want to remove ${confirmDelete.courseCode} (${confirmDelete.courseName}) from your teaching assignments? Questions for this course will no longer appear in your Question Inbox.`
                    : `Are you sure you want to remove section "${confirmDelete.sectionName}" from ${confirmDelete.courseCode}?`}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-[6px] text-xs font-medium text-neutral-600 hover:bg-neutral-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-[6px] bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
              >
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
