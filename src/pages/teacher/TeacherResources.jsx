/**
 * TeacherResources.jsx — Academic Learning Resources Management (/teacher/resources)
 * Dynamically associates resources with the teacher's assigned courses.
 * Supports URLs and simulated attachments, viewing, editing, and deleting.
 */
import { useState, useMemo } from 'react'
import { useAuth } from '../../context/useAuth'
import {
  getStoredTeacherResources,
  persistTeacherResources,
} from '../../data/mockTeacherData'
import {
  FolderOpen,
  Plus,
  FileText,
  Video,
  Link2,
  FileCode,
  Download,
  Trash2,
  Edit2,
  CheckCircle2,
  X,
  Filter,
  Paperclip,
} from 'lucide-react'

export default function TeacherResources() {
  const { user, teacherProfile } = useAuth()

  const subjects = useMemo(() => {
    return teacherProfile?.assignedCourses || []
  }, [teacherProfile])

  const assignedCodes = useMemo(() => {
    return new Set(subjects.map((s) => s.code))
  }, [subjects])

  const [resources, setResources] = useState(() => getStoredTeacherResources())
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingResource, setEditingResource] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    subjectCode: subjects[0]?.code || '',
    type: 'pdf',
    description: '',
    url: '',
    attachmentName: '',
    fileSize: '2.4 MB',
  })

  // Toast
  const [toastMessage, setToastMessage] = useState('')
  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3500)
  }

  // Only show resources associated with the teacher's assigned courses
  const scopedResources = useMemo(() => {
    return resources.filter((res) => assignedCodes.has(res.subjectCode))
  }, [resources, assignedCodes])

  const filteredResources = useMemo(() => {
    return scopedResources.filter((res) => {
      if (subjectFilter !== 'all' && res.subjectCode !== subjectFilter) return false
      if (typeFilter !== 'all' && res.type !== typeFilter) return false
      return true
    })
  }, [scopedResources, subjectFilter, typeFilter])

  const handleOpenAddModal = () => {
    setEditingResource(null)
    setFormData({
      title: '',
      subjectCode: subjects[0]?.code || '',
      type: 'pdf',
      description: '',
      url: '',
      attachmentName: '',
      fileSize: '2.4 MB',
    })
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (res) => {
    setEditingResource(res)
    setFormData({
      title: res.title,
      subjectCode: res.subjectCode,
      type: res.type,
      description: res.description,
      url: res.url || '',
      attachmentName: res.attachmentName || '',
      fileSize: res.fileSize || '2.4 MB',
    })
    setIsModalOpen(true)
  }

  const handleSimulatedFilePick = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const sizeKb = Math.max(1, Math.round(file.size / 1024))
    const formattedSize = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`
    setFormData((prev) => ({
      ...prev,
      attachmentName: file.name,
      fileSize: formattedSize,
      url: prev.url || `https://university.edu/courseware/${prev.subjectCode?.toLowerCase()}/${encodeURIComponent(file.name)}`,
    }))
  }

  const handleSaveResource = (e) => {
    e.preventDefault()
    if (!formData.title.trim() || !formData.subjectCode) return

    const matchedSubject = subjects.find((s) => s.code === formData.subjectCode)
    const subjectName = matchedSubject ? matchedSubject.name : 'Course Subject'

    let updatedList
    if (editingResource) {
      updatedList = resources.map((r) => {
        if (r.id === editingResource.id) {
          return {
            ...r,
            ...formData,
            subjectName,
            updatedAt: new Date().toISOString(),
          }
        }
        return r
      })
      showToast('Resource updated successfully.')
    } else {
      const newRes = {
        id: `res-${Date.now()}`,
        ...formData,
        subjectName,
        createdAt: new Date().toISOString(),
        downloads: 0,
        authorName: teacherProfile?.fullName || user?.name || 'Faculty Instructor',
        authorEmail: user?.email,
      }
      updatedList = [newRes, ...resources]
      showToast('New academic resource published for enrolled students.')
    }

    setResources(updatedList)
    persistTeacherResources(updatedList)
    setIsModalOpen(false)
  }

  const handleDeleteResource = (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this resource? Enrolled students will no longer be able to access it.'
    )
    if (!confirmDelete) return

    const updatedList = resources.filter((r) => r.id !== id)
    setResources(updatedList)
    persistTeacherResources(updatedList)
    showToast('Resource removed.')
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'video':
        return <Video size={16} className="text-purple-600" />
      case 'link':
        return <Link2 size={16} className="text-blue-600" />
      case 'notes':
        return <FileCode size={16} className="text-amber-600" />
      case 'pdf':
      default:
        return <FileText size={16} className="text-red-600" />
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-[8px] border border-black/10 bg-[#22252a] text-white font-medium text-xs sm:text-sm shadow-lg">
          <CheckCircle2 size={16} className="text-[#b8d8b0]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── Page Header ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1
              className="text-2xl sm:text-3xl font-bold text-[#2c2c2c] tracking-tight"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Course Resources & Learning Materials
            </h1>
            <span
              className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-full"
              style={{ background: '#fde98e', color: '#2c2c2c' }}
            >
              {scopedResources.length} Published
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600">
            Share slides, reference notes, videos, and external links directly with students enrolled in your assigned courses.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          disabled={subjects.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#22252a] text-white text-xs font-semibold hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer shadow-xs disabled:opacity-50"
        >
          <Plus size={14} />
          <span>Upload New Resource</span>
        </button>
      </div>

      {/* ── Filters Bar ────────────────────────────────────────── */}
      <div className="rounded-[10px] border border-black/10 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto min-w-0">
          <span className="text-xs font-mono font-bold text-neutral-400 uppercase flex items-center gap-1">
            <Filter size={12} />
            Filters:
          </span>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full sm:w-auto max-w-full min-w-0 text-xs font-medium border border-neutral-200 rounded-[6px] px-2.5 py-1.5 bg-white text-neutral-700 focus:outline-none cursor-pointer"
          >
            <option value="all">All Assigned Courses</option>
            {subjects.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} · {s.name}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full sm:w-auto max-w-full min-w-0 text-xs font-medium border border-neutral-200 rounded-[6px] px-2.5 py-1.5 bg-white text-neutral-700 focus:outline-none cursor-pointer"
          >
            <option value="all">All Material Types</option>
            <option value="pdf">PDF Documents</option>
            <option value="video">Video Walkthroughs</option>
            <option value="notes">Notes & Cheatsheets</option>
            <option value="link">Web Links</option>
          </select>
        </div>

        <span className="text-xs text-neutral-400 font-mono">
          Showing {filteredResources.length} of {scopedResources.length}
        </span>
      </div>

      {/* ── Resources List ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredResources.length === 0 ? (
          <div className="md:col-span-2 rounded-[12px] border border-dashed border-neutral-300 bg-white p-10 text-center text-neutral-500">
            <FolderOpen size={36} className="mx-auto mb-2 text-neutral-400" />
            <p className="text-sm font-semibold">No resources found for your selected courses</p>
            <p className="text-xs text-neutral-400 mt-1 mb-4">
              Publish a PDF, video, notes, or external reference link for students enrolled in your courses.
            </p>
            <button
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#22252a] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus size={14} />
              <span>Add First Resource</span>
            </button>
          </div>
        ) : (
          filteredResources.map((res) => (
            <div
              key={res.id}
              className="rounded-[10px] border border-black/10 bg-white p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-black/20 transition-all min-w-0"
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-[#22252a] text-[#b8d8b0] shrink-0">
                      {res.subjectCode}
                    </span>
                    <span className="text-xs text-neutral-500 font-medium truncate">
                      {res.subjectName}
                    </span>
                  </div>

                  <span className="text-[10px] font-bold font-mono uppercase px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 border border-neutral-200 flex items-center gap-1">
                    {getTypeIcon(res.type)}
                    <span>{res.type}</span>
                  </span>
                </div>

                <h3 className="font-bold text-sm sm:text-base text-[#2c2c2c] leading-snug mb-2">
                  {res.title}
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed mb-3">
                  {res.description}
                </p>

                {res.attachmentName && (
                  <div className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#faf9f6] border border-neutral-200 text-[11px] font-mono text-neutral-700">
                    <Paperclip size={12} />
                    <span>{res.attachmentName}</span>
                  </div>
                )}

                <div className="flex items-center gap-3 text-[11px] text-neutral-400 font-mono flex-wrap">
                  <span>Size: {res.fileSize || 'Link'}</span>
                  <span>·</span>
                  <span>{res.downloads || 0} student accesses</span>
                  <span>·</span>
                  <span>{new Date(res.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                <a
                  href={res.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e3a5f] hover:underline"
                >
                  <Download size={13} />
                  <span>Access Resource</span>
                </a>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(res)}
                    className="p-1.5 rounded text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer"
                    title="Edit resource"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    onClick={() => handleDeleteResource(res.id)}
                    className="p-1.5 rounded text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Delete resource"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Add / Edit Resource Modal ──────────────────────────── */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setIsModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-lg rounded-[12px] border border-black/10 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
            style={{ fontFamily: '"DM Sans", sans-serif' }}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-200">
              <h2
                className="text-lg font-bold text-[#2c2c2c]"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                {editingResource ? 'Edit Course Resource' : 'Upload Learning Material'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-full text-neutral-400 hover:text-neutral-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveResource} className="flex flex-col gap-4 text-left">
              <div>
                <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                  Resource Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 4 Virtual Memory Handout"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs sm:text-sm text-[#2c2c2c] focus:outline-none focus:ring-1 focus:ring-neutral-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                    Assigned Course *
                  </label>
                  <select
                    value={formData.subjectCode}
                    onChange={(e) =>
                      setFormData({ ...formData, subjectCode: e.target.value })
                    }
                    className="w-full p-2 rounded-[6px] border border-neutral-300 text-xs text-[#2c2c2c] focus:outline-none"
                    required
                  >
                    {subjects.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} · {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                    Material Type *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full p-2 rounded-[6px] border border-neutral-300 text-xs text-[#2c2c2c] focus:outline-none"
                  >
                    <option value="pdf">PDF Document</option>
                    <option value="video">Video Walkthrough</option>
                    <option value="notes">Notes / Cheatsheet</option>
                    <option value="link">Web Link</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                  Description / Topic Coverage
                </label>
                <textarea
                  rows={3}
                  placeholder="Provide syllabus overview, chapter references, and target examination topics..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs sm:text-sm text-[#2c2c2c] focus:outline-none focus:ring-1 focus:ring-neutral-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                  Resource URL
                </label>
                <input
                  type="text"
                  placeholder="https://university.edu/courseware/notes.pdf"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs text-[#2c2c2c] focus:outline-none focus:ring-1 focus:ring-neutral-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                  Simulated File Attachment (Prototype)
                </label>
                <div className="flex items-center gap-3 p-2.5 rounded-[6px] border border-dashed border-neutral-300 bg-[#faf9f6]">
                  <input
                    type="file"
                    onChange={handleSimulatedFilePick}
                    className="text-xs text-neutral-600 file:mr-3 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[#22252a] file:text-white cursor-pointer"
                  />
                  {formData.attachmentName && (
                    <span className="text-[11px] font-mono text-neutral-600 truncate">
                      {formData.attachmentName} ({formData.fileSize})
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-[6px] text-xs font-medium text-neutral-600 hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[6px] bg-[#22252a] text-white text-xs font-semibold hover:bg-neutral-800"
                >
                  {editingResource ? 'Update Material' : 'Publish Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
