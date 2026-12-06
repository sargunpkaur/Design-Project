/**
 * TeacherSettings.jsx — Faculty Profile & Course Settings (/teacher/settings)
 * Reads & persists faculty identity, department, designation, and teaching assignments via AuthContext.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { DEPARTMENTS, TEACHER_DESIGNATIONS } from '../../data/subjectList'
import {
  User,
  Bell,
  Save,
  CheckCircle2,
  BookOpen,
  ArrowRight,
} from 'lucide-react'

export default function TeacherSettings() {
  const { user, teacherProfile, saveTeacherProfile } = useAuth()

  const [profile, setProfile] = useState({
    fullName: teacherProfile?.fullName || user?.name || '',
    email: teacherProfile?.email || user?.email || '',
    facultyId: teacherProfile?.facultyId || '',
    department: teacherProfile?.department || 'Computer Science & Engineering',
    designation: teacherProfile?.designation || 'Assistant Professor',
    officeRoom: teacherProfile?.officeRoom || 'Faculty Block B, Room 314',
    officeHours: teacherProfile?.officeHours || 'Mon, Wed, Fri · 2:00 PM - 4:00 PM',
  })

  const [notifications, setNotifications] = useState({
    emailUrgent: teacherProfile?.notifications?.emailUrgent ?? true,
    weeklyDigest: teacherProfile?.notifications?.weeklyDigest ?? true,
  })

  const [savedMessage, setSavedMessage] = useState('')

  const handleSave = (e) => {
    e.preventDefault()
    saveTeacherProfile({
      ...teacherProfile,
      ...profile,
      notifications,
    })
    setSavedMessage('Faculty profile, office hours, and preferences saved.')
    setTimeout(() => setSavedMessage(''), 3500)
  }

  const assignedCount = teacherProfile?.assignedCourses?.length || 0

  return (
    <div className="max-w-4xl flex flex-col gap-6">
      {/* ── Page Header ────────────────────────────────────────── */}
      <div className="pb-4 border-b border-black/10">
        <h1
          className="text-2xl sm:text-3xl font-bold text-[#2c2c2c] tracking-tight mb-1"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          Faculty Profile & Office Settings
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600">
          Manage your faculty identity, teaching assignments, office hours, and alert preferences.
        </p>
      </div>

      {savedMessage && (
        <div className="p-3.5 rounded-[8px] bg-[#dcfce7] border border-[#86efac] text-[#166534] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{savedMessage}</span>
        </div>
      )}

      {/* ── Manage Teaching Assignments Card ───────────────────── */}
      <div className="rounded-[12px] border border-black/10 bg-[#faf9f6] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-[8px] bg-[#a8cce4] text-[#1e3a5f] flex items-center justify-center shrink-0">
            <BookOpen size={18} />
          </div>
          <div>
            <h2
              className="font-bold text-sm sm:text-base text-[#2c2c2c]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Manage Teaching Assignments
            </h2>
            <p className="text-xs text-neutral-600 mt-0.5">
              You currently have <strong>{assignedCount} assigned {assignedCount === 1 ? 'course' : 'courses'}</strong>. Add courses, edit sections, or update schedules.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/teacher/subjects"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#22252a] text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
          >
            <span>Manage Courses & Sections</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-6">
        {/* ── 1. Profile Information ─────────────────────────────── */}
        <div className="rounded-[12px] border border-black/10 bg-white p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-2 border-b border-neutral-100">
            <User size={16} className="text-[#88afcb]" />
            <h2
              className="font-bold text-base text-[#2c2c2c]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Academic Instructor Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                Faculty Full Name
              </label>
              <input
                type="text"
                required
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs sm:text-sm text-[#2c2c2c] focus:outline-none focus:ring-1 focus:ring-neutral-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                Institutional Email
              </label>
              <input
                type="email"
                disabled
                value={profile.email}
                className="w-full p-2.5 rounded-[6px] border border-neutral-200 bg-neutral-100 text-xs sm:text-sm text-neutral-500 font-mono cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                Faculty / Employee ID
              </label>
              <input
                type="text"
                required
                value={profile.facultyId}
                onChange={(e) => setProfile({ ...profile, facultyId: e.target.value })}
                className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs sm:text-sm text-[#2c2c2c] font-mono focus:outline-none focus:ring-1 focus:ring-neutral-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                Department
              </label>
              <select
                value={profile.department}
                onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs sm:text-sm text-[#2c2c2c] focus:outline-none focus:ring-1 focus:ring-neutral-400"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                Academic Designation
              </label>
              <select
                value={profile.designation}
                onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs sm:text-sm text-[#2c2c2c] focus:outline-none focus:ring-1 focus:ring-neutral-400"
              >
                {TEACHER_DESIGNATIONS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                Office Location
              </label>
              <input
                type="text"
                value={profile.officeRoom}
                onChange={(e) => setProfile({ ...profile, officeRoom: e.target.value })}
                className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs sm:text-sm text-[#2c2c2c] focus:outline-none focus:ring-1 focus:ring-neutral-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold font-mono text-neutral-700 mb-1 uppercase">
                Office Hours Schedule
              </label>
              <input
                type="text"
                value={profile.officeHours}
                onChange={(e) => setProfile({ ...profile, officeHours: e.target.value })}
                className="w-full p-2.5 rounded-[6px] border border-neutral-300 text-xs sm:text-sm text-[#2c2c2c] focus:outline-none focus:ring-1 focus:ring-neutral-400"
              />
            </div>
          </div>
        </div>

        {/* ── 2. Notification Preferences ───────────────────────── */}
        <div className="rounded-[12px] border border-black/10 bg-white p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-2 border-b border-neutral-100">
            <Bell size={16} className="text-[#f7c5d0]" />
            <h2
              className="font-bold text-base text-[#2c2c2c]"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Doubt Alert Preferences
            </h2>
          </div>

          <div className="flex flex-col gap-3">
            <label className="flex items-center justify-between p-3 rounded-[8px] bg-[#faf9f6] border border-neutral-200 cursor-pointer">
              <div>
                <span className="font-semibold text-xs text-[#2c2c2c] block">
                  Urgent Student Doubt Alerts
                </span>
                <span className="text-[11px] text-neutral-500">
                  Notify immediately when a student tags a question as urgent.
                </span>
              </div>
              <input
                type="checkbox"
                checked={notifications.emailUrgent}
                onChange={(e) =>
                  setNotifications({ ...notifications, emailUrgent: e.target.checked })
                }
                className="rounded border-neutral-300 text-[#22252a] focus:ring-neutral-400"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-[8px] bg-[#faf9f6] border border-neutral-200 cursor-pointer">
              <div>
                <span className="font-semibold text-xs text-[#2c2c2c] block">
                  Weekly Academic Digest
                </span>
                <span className="text-[11px] text-neutral-500">
                  Summary of answered questions, unresolved inquiries, and student participation.
                </span>
              </div>
              <input
                type="checkbox"
                checked={notifications.weeklyDigest}
                onChange={(e) =>
                  setNotifications({ ...notifications, weeklyDigest: e.target.checked })
                }
                className="rounded border-neutral-300 text-[#22252a] focus:ring-neutral-400"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#22252a] text-white text-xs sm:text-sm font-semibold hover:bg-neutral-800 transition-colors cursor-pointer shadow-xs"
          >
            <Save size={15} />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  )
}
