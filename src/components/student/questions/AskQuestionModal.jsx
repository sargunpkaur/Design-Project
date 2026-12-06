/**
 * AskQuestionModal.jsx — Interactive modal form to post an academic doubt
 */
import { useState, useRef, useId } from 'react'
import { X, HelpCircle, AlertCircle, Paperclip, CheckCircle2 } from 'lucide-react'

export function AskQuestionModal({
  isOpen,
  onClose,
  onSubmit,
  enrolledSubjects = [],
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [subjectCode, setSubjectCode] = useState(enrolledSubjects[0]?.code || 'CS301')
  const [topic, setTopic] = useState('')
  const [tags, setTags] = useState('')
  const [priority, setPriority] = useState('normal') // 'normal' | 'urgent'
  const [attachment, setAttachment] = useState(null)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fileInputRef = useRef(null)
  const titleInputId = useId()
  const descInputId = useId()
  const subjectInputId = useId()
  const topicInputId = useId()
  const tagsInputId = useId()

  if (!isOpen) return null

  // Handle local simulated file attachment
  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setAttachment({
        name: file.name,
        size: `${Math.round(file.size / 1024)} KB`,
        type: file.type.startsWith('image/') ? 'image' : 'doc',
      })
    }
  }

  const validate = () => {
    const newErrors = {}
    if (!title.trim()) {
      newErrors.title = 'Question title is required.'
    } else if (title.trim().length < 10) {
      newErrors.title = 'Question title must be at least 10 characters long.'
    }

    if (!description.trim()) {
      newErrors.description = 'Please provide detailed context about what you have tried or where you are stuck.'
    } else if (description.trim().length < 20) {
      newErrors.description = 'Description must be at least 20 characters long.'
    }

    if (!subjectCode) {
      newErrors.subjectCode = 'Please select a subject.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)

    const selectedSubject = enrolledSubjects.find(s => s.code === subjectCode) || {
      code: subjectCode,
      name: 'Computer Science',
    }

    const tagList = tags
      .split(',')
      .map(t => t.trim().toLowerCase().replace(/[^a-z0-9_-]/g, ''))
      .filter(Boolean)

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      subjectCode: selectedSubject.code,
      subjectName: selectedSubject.name,
      topic: topic.trim() || 'General Coursework',
      tags: tagList.length > 0 ? tagList : [selectedSubject.code.toLowerCase()],
      priority,
      attachments: attachment ? [attachment] : [],
    })

    setIsSubmitting(false)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-black/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-ask-title"
    >
      <div
        className="w-full max-w-2xl my-auto rounded-[8px] border-2 border-[#111111] bg-white shadow-[6px_6px_0px_#111111] overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
        style={{ fontFamily: '"DM Sans", sans-serif' }}
      >
        {/* Top Header */}
        <div
          className="px-4 sm:px-6 py-3.5 border-b-2 border-[#111111] flex items-center justify-between gap-3 select-none"
          style={{ background: '#c6f135' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <HelpCircle size={18} className="text-[#111111] shrink-0" />
            <h2
              id="modal-ask-title"
              className="text-base sm:text-lg font-black text-[#111111] tracking-tight truncate"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Ask an Academic Doubt
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-[4px] border-2 border-[#111111] bg-white text-[#111111] font-bold text-lg flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto flex-1 flex flex-col gap-4 text-left">
          {/* Question Title */}
          <div>
            <label
              htmlFor={titleInputId}
              className="block text-xs font-bold font-mono text-[#111111] mb-1.5 uppercase tracking-wide"
            >
              Question Title <span className="text-red-600">*</span>
            </label>
            <input
              id={titleInputId}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Why does B+ tree indexing reduce disk I/O over standard B-tree?"
              className={`w-full p-2.5 sm:p-3 rounded-[4px] border-2 bg-white text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-red-500 focus:ring-red-400'
                  : 'border-[#111111] focus:ring-[#0055cc]'
              }`}
            />
            {errors.title && (
              <p className="text-xs text-red-600 font-bold font-mono mt-1">{errors.title}</p>
            )}
          </div>

          {/* Subject & Topic 2-col Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {/* Subject Select */}
            <div>
              <label
                htmlFor={subjectInputId}
                className="block text-xs font-bold font-mono text-[#111111] mb-1.5 uppercase tracking-wide"
              >
                Subject / Course <span className="text-red-600">*</span>
              </label>
              <select
                id={subjectInputId}
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                className="w-full p-2.5 sm:p-3 rounded-[4px] border-2 border-[#111111] bg-white text-sm text-[#111111] font-mono focus:outline-none focus:ring-2 focus:ring-[#0055cc]"
              >
                {enrolledSubjects.map((sub) => (
                  <option key={sub.code} value={sub.code}>
                    {sub.code} · {sub.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic or Chapter */}
            <div>
              <label
                htmlFor={topicInputId}
                className="block text-xs font-bold font-mono text-[#111111] mb-1.5 uppercase tracking-wide"
              >
                Topic or Chapter
              </label>
              <input
                id={topicInputId}
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Chapter 4 · Deadlock Avoidance"
                className="w-full p-2.5 sm:p-3 rounded-[4px] border-2 border-[#111111] bg-white text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#0055cc]"
              />
            </div>
          </div>

          {/* Detailed Description */}
          <div>
            <label
              htmlFor={descInputId}
              className="block text-xs font-bold font-mono text-[#111111] mb-1.5 uppercase tracking-wide"
            >
              Detailed Question Context & What You've Tried <span className="text-red-600">*</span>
            </label>
            <textarea
              id={descInputId}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="State the problem clearly, share any theorem, matrix values, or error message you encountered, and where you need clarification..."
              className={`w-full p-3 rounded-[4px] border-2 bg-white text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none focus:ring-2 ${
                errors.description
                  ? 'border-red-500 focus:ring-red-400'
                  : 'border-[#111111] focus:ring-[#0055cc]'
              }`}
            />
            {errors.description && (
              <p className="text-xs text-red-600 font-bold font-mono mt-1">{errors.description}</p>
            )}
          </div>

          {/* Tags & Priority Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {/* Tags */}
            <div>
              <label
                htmlFor={tagsInputId}
                className="block text-xs font-bold font-mono text-[#111111] mb-1.5 uppercase tracking-wide"
              >
                Tags (comma separated)
              </label>
              <input
                id={tagsInputId}
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g. paging, kernel, memory"
                className="w-full p-2.5 rounded-[4px] border-2 border-[#111111] bg-white text-sm text-[#111111] placeholder:text-neutral-400 font-mono focus:outline-none focus:ring-2 focus:ring-[#0055cc]"
              />
            </div>

            {/* Priority Toggle */}
            <div>
              <span className="block text-xs font-bold font-mono text-[#111111] mb-1.5 uppercase tracking-wide">
                Priority Status
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPriority('normal')}
                  className={`p-2 rounded-[4px] border-2 text-xs font-bold font-mono transition-all cursor-pointer ${
                    priority === 'normal'
                      ? 'border-[#111111] bg-[#111111] text-white shadow-[1px_1px_0px_#111111]'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Normal
                </button>
                <button
                  type="button"
                  onClick={() => setPriority('urgent')}
                  className={`p-2 rounded-[4px] border-2 text-xs font-bold font-mono transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    priority === 'urgent'
                      ? 'border-red-600 bg-red-600 text-white shadow-[1px_1px_0px_#111111]'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:bg-red-50'
                  }`}
                >
                  <AlertCircle size={12} />
                  Urgent
                </button>
              </div>
            </div>
          </div>

          {/* Optional Attachment Picker (Demo preview) */}
          <div className="pt-2 border-t border-neutral-200">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold font-mono text-neutral-700 flex items-center gap-1.5">
                <Paperclip size={13} />
                Optional Reference Attachment (Diagram, Note, or Code)
              </span>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
                accept="image/*,.pdf,.txt,.py,.c,.java"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 rounded-[3px] border border-[#111111] bg-white text-xs font-mono font-bold hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                Choose File
              </button>
            </div>

            {attachment && (
              <div className="mt-2 p-2 rounded-[3px] bg-neutral-100 border border-neutral-300 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2 truncate">
                  <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                  <span className="font-bold text-neutral-800 truncate">{attachment.name}</span>
                  <span className="text-neutral-500">({attachment.size})</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  className="text-red-600 hover:text-red-800 font-bold ml-2 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Actions Footer */}
          <div className="mt-4 pt-3 border-t-2 border-neutral-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[4px] border-2 border-neutral-400 bg-white text-neutral-700 text-xs font-bold font-mono hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-[4px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] text-xs font-black font-mono shadow-[2px_2px_0px_#111111] hover:bg-[#b8e622] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer"
            >
              Publish Question
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AskQuestionModal
