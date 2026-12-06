/**
 * UMSImportStep.jsx — Step 3 of Student Onboarding
 *
 * PROTOTYPE DEMONSTRATION ONLY:
 *  - Simulated academic import from University Management System (UMS)
 *  - Does NOT connect to or scrape any real university server
 *  - Does NOT ask for actual UMS passwords or confidential credentials
 *  - Provides realistic simulated data for student convenience
 *  - Allows students to review and edit imported details before continuing
 */

import { useState } from 'react'
import { Sparkles, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react'
import { SAMPLE_STUDENT_PROFILE } from '../../../data/mockStudentProfile'

export function UMSImportStep({ data, onChange, onNext, onBack }) {
  const [isImporting, setIsImporting] = useState(false)
  const [importStepMsg, setImportStepMsg] = useState('')
  const [importComplete, setImportComplete] = useState(!!data.umsImported)
  const [editMode, setEditMode] = useState(false)

  const handleSimulateUMSImport = () => {
    setIsImporting(true)
    setImportStepMsg('Connecting to campus University Management System (Simulated)...')

    setTimeout(() => {
      setImportStepMsg('Verifying student registration CS2024087 in Semester 5 database...')

      setTimeout(() => {
        setImportStepMsg('Syncing 5 enrolled courses, section CSE-3A, and attendance record...')

        setTimeout(() => {
          // Merge imported academic details while preserving any custom avatar or full name if edited
          onChange({
            ...data,
            fullName: data.fullName || SAMPLE_STUDENT_PROFILE.fullName,
            university: SAMPLE_STUDENT_PROFILE.university,
            programme: SAMPLE_STUDENT_PROFILE.programme,
            department: SAMPLE_STUDENT_PROFILE.department,
            currentYear: SAMPLE_STUDENT_PROFILE.currentYear,
            currentSemester: SAMPLE_STUDENT_PROFILE.currentSemester,
            regNumber: SAMPLE_STUDENT_PROFILE.regNumber,
            batch: SAMPLE_STUDENT_PROFILE.batch,
            section: SAMPLE_STUDENT_PROFILE.section,
            cgpa: SAMPLE_STUDENT_PROFILE.cgpa,
            attendance: SAMPLE_STUDENT_PROFILE.attendance,
            enrolledSubjects: SAMPLE_STUDENT_PROFILE.enrolledSubjects,
            umsImported: true,
            umsImportedAt: new Date().toLocaleDateString(),
          })

          setIsImporting(false)
          setImportComplete(true)
        }, 600)
      }, 600)
    }, 600)
  }

  const handleSkipOrKeep = () => {
    onNext()
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ── Strict Demonstration Disclaimer ─────────────────── */}
      <div className="p-4 rounded-[6px] border-2 border-amber-400 bg-amber-50/80 text-amber-950 shadow-[2px_2px_0px_#d97706] flex items-start gap-3">
        <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed">
          <p className="font-bold text-sm text-amber-900 mb-0.5">Prototype Simulation Notice</p>
          <p>
            This feature demonstrates one-click academic sync with a University Management System (UMS).
            No real credentials or live campus databases are accessed. Fictional sample data is loaded for demonstration.
          </p>
        </div>
      </div>

      {/* ── Main UMS Card ───────────────────────────────────── */}
      <div className="p-4 sm:p-6 md:p-8 rounded-[8px] border-2 border-[#111111] bg-white shadow-[3px_3px_0px_#111111] flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-neutral-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[6px] bg-[#0055cc] border-2 border-[#111111] flex items-center justify-center text-white shadow-[2px_2px_0px_#111111]">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#111111]" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
                Import from UMS (Demonstration)
              </h3>
              <p className="text-xs text-gray-500 font-mono">
                Apex University Management System · Student Portal Integration
              </p>
            </div>
          </div>

          <span className="text-[11px] font-bold px-2.5 py-1 rounded-[4px] border border-[#0055cc] bg-[#0055cc]/10 text-[#0055cc] font-mono self-start sm:self-auto">
            SIMULATION MODE
          </span>
        </div>

        {/* Action Button & Sync Progress */}
        {!importComplete ? (
          <div className="flex flex-col items-center justify-center p-6 bg-[#faf4e1] rounded-[8px] border-2 border-dashed border-[#111111] text-center">
            {isImporting ? (
              <div className="flex flex-col items-center gap-3">
                <RefreshCw size={26} className="text-[#111111] animate-spin" />
                <p className="font-bold text-sm text-[#111111]" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
                  {importStepMsg}
                </p>
                <div className="w-48 h-2 bg-neutral-200 rounded-full overflow-hidden border border-[#111111]">
                  <div className="h-full bg-[#c6f135] animate-pulse w-3/4" />
                </div>
              </div>
            ) : (
              <>
                <p className="font-bold text-sm text-[#111111] mb-1" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
                  Quickly auto-fill your profile using simulated UMS records
                </p>
                <p className="text-xs text-gray-600 max-w-md mb-5" style={{ fontFamily: '"DM Sans", sans-serif' }}>
                  Simulates importing official roll number, enrolled semester courses, batch, and academic records with one click.
                </p>
                <button
                  type="button"
                  onClick={handleSimulateUMSImport}
                  className="px-6 h-[46px] rounded-[6px] border-2 border-[#111111] bg-[#0055cc] text-white font-bold text-sm shadow-[3px_3px_0px_#111111] hover:shadow-[4px_4px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer inline-flex items-center gap-2"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  <Sparkles size={16} />
                  <span>Import from UMS</span>
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Sync Confirmation Banner */}
            <div className="p-3.5 rounded-[6px] border border-emerald-600 bg-emerald-50 text-emerald-900 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={18} className="text-emerald-700 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-emerald-900">
                    Academic details successfully imported from UMS (Simulation)
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    Registration No: <span className="font-mono font-bold">{data.regNumber || 'CS2024087'}</span> · 5 subjects linked
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSimulateUMSImport}
                className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                <RefreshCw size={11} /> Re-sync
              </button>
            </div>

            {/* Editable / Review Grid of Imported Data */}
            <div className="p-4 rounded-[6px] border border-[#111111] bg-neutral-50/70">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#111111] uppercase tracking-wider font-mono">
                  Imported Academic Details {editMode ? '(Editing)' : '(Ready for Review)'}
                </span>
                <button
                  type="button"
                  onClick={() => setEditMode(!editMode)}
                  className="text-xs font-bold text-[#0055cc] hover:underline cursor-pointer"
                >
                  {editMode ? 'Done Editing' : 'Edit details before saving'}
                </button>
              </div>

              {editMode ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#111111] mb-1">Registration Number</label>
                    <input
                      type="text"
                      value={data.regNumber || ''}
                      onChange={(e) => onChange({ ...data, regNumber: e.target.value })}
                      className="w-full h-8 px-2.5 bg-white border border-[#111111] rounded-[4px] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#111111] mb-1">Class / Section</label>
                    <input
                      type="text"
                      value={data.section || ''}
                      onChange={(e) => onChange({ ...data, section: e.target.value })}
                      className="w-full h-8 px-2.5 bg-white border border-[#111111] rounded-[4px]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#111111] mb-1">Batch</label>
                    <input
                      type="text"
                      value={data.batch || ''}
                      onChange={(e) => onChange({ ...data, batch: e.target.value })}
                      className="w-full h-8 px-2.5 bg-white border border-[#111111] rounded-[4px]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#111111] mb-1">Semester</label>
                    <input
                      type="text"
                      value={data.currentSemester || ''}
                      onChange={(e) => onChange({ ...data, currentSemester: e.target.value })}
                      className="w-full h-8 px-2.5 bg-white border border-[#111111] rounded-[4px]"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-2.5 bg-white rounded-[4px] border border-neutral-300">
                    <span className="text-[10px] text-gray-500 block font-mono">REGISTRATION NO.</span>
                    <span className="font-mono font-bold text-sm text-[#0055cc]">{data.regNumber || 'CS2024087'}</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-[4px] border border-neutral-300">
                    <span className="text-[10px] text-gray-500 block font-mono">SECTION</span>
                    <span className="font-bold text-sm text-[#111111]">{data.section || 'CSE-3A'}</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-[4px] border border-neutral-300">
                    <span className="text-[10px] text-gray-500 block font-mono">BATCH</span>
                    <span className="font-bold text-sm text-[#111111]">{data.batch || '2024–2028'}</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-[4px] border border-neutral-300">
                    <span className="text-[10px] text-gray-500 block font-mono">CGPA (DEMO)</span>
                    <span className="font-bold text-sm text-emerald-700">{data.cgpa || '8.74'}</span>
                  </div>
                </div>
              )}

              {/* Enrolled Courses preview */}
              <div className="mt-3 pt-3 border-t border-neutral-200">
                <span className="text-[11px] font-bold text-gray-600 block mb-2 font-mono">
                  Imported Courses ({data.enrolledSubjects?.length || 0}):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {data.enrolledSubjects?.map((sub) => (
                    <span
                      key={sub.code}
                      className="px-2 py-0.5 rounded-[3px] bg-white border border-neutral-300 text-[11px] font-medium text-gray-800"
                    >
                      <strong className="font-mono text-[#0055cc] mr-1">{sub.code}:</strong> {sub.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Navigation Actions ──────────────────────────────── */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t-2 border-[#111111]">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-5 h-[46px] rounded-[6px] border-2 border-[#111111] bg-white text-[#111111] font-bold text-sm shadow-[2px_2px_0px_#111111] hover:bg-neutral-100 transition-all cursor-pointer text-center"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          ← Back to Academic Info
        </button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {!importComplete && (
            <button
              type="button"
              onClick={handleSkipOrKeep}
              className="w-full sm:w-auto px-4 h-[46px] rounded-[6px] border border-neutral-300 bg-white text-gray-700 font-bold text-xs hover:border-[#111111] transition-all cursor-pointer text-center"
            >
              Skip UMS Import
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            className="w-full sm:w-auto px-6 h-[46px] rounded-[6px] border-2 border-[#111111] bg-[#c6f135] text-[#111111] font-bold text-sm shadow-[3px_3px_0px_#111111] hover:shadow-[4px_4px_0px_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer inline-flex items-center justify-center gap-2"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            <span>Proceed to Review Profile</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default UMSImportStep
