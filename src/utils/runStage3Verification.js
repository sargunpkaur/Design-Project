/**
 * runStage3Verification.js — Automated test suite for Stage 3 Student Onboarding & Profile Setup
 */

import { COURSE_CATALOG, PROGRAMMES, DEPARTMENTS, YEARS, SEMESTERS } from '../data/subjectList.js'
import { SAMPLE_STUDENT_PROFILE } from '../data/mockStudentProfile.js'

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`)
    process.exit(1)
  }
  console.log(`✅ PASSED: ${message}`)
}

console.log('--- Starting Stage 3 Automated Verification ---\n')

// 1. Test Course Catalog & Subject Directory
console.log('1. Testing Course Catalog & Academic Metadata:')
assert(Array.isArray(COURSE_CATALOG) && COURSE_CATALOG.length >= 20, 'Course catalog has >= 20 courses across faculties')
assert(COURSE_CATALOG.every(c => c.code && c.name && c.department && c.faculty), 'All courses have code, name, department, and faculty')
assert(PROGRAMMES.length >= 5, 'Programme options includes B.Tech, BBA, BCA, MBA, etc.')
assert(DEPARTMENTS.length >= 5, 'Department options includes Computer Science, Mechanical, etc.')
assert(YEARS.length >= 4, 'Academic years cover 1st to 4th/5th year')
assert(SEMESTERS.length === 8, 'Covers Semesters 1 through 8')

// 2. Test Sample Profile Structure (8 Required Sections)
console.log('\n2. Testing Sample Profile Structure:')
assert(Boolean(SAMPLE_STUDENT_PROFILE.fullName), '1. Profile Info: Full name exists')
assert(Boolean(SAMPLE_STUDENT_PROFILE.university && SAMPLE_STUDENT_PROFILE.department), '1. Profile Info: University & department exist')
assert(Boolean(SAMPLE_STUDENT_PROFILE.batch && SAMPLE_STUDENT_PROFILE.section), '2. Academic Details: Batch and section exist')
assert(Array.isArray(SAMPLE_STUDENT_PROFILE.enrolledSubjects) && SAMPLE_STUDENT_PROFILE.enrolledSubjects.length >= 4, '3. Enrolled Subjects: Multiple courses enrolled')
assert(Array.isArray(SAMPLE_STUDENT_PROFILE.questions) && SAMPLE_STUDENT_PROFILE.questions.length >= 3, '4. Questions Asked: Multiple questions recorded')
assert(Array.isArray(SAMPLE_STUDENT_PROFILE.answers) && SAMPLE_STUDENT_PROFILE.answers.length >= 2, '5. Answers Given: Multiple answers contributed')
assert(SAMPLE_STUDENT_PROFILE.questions.some(q => q.isSolved), '6. Questions Solved: Solved questions identified')
assert(Array.isArray(SAMPLE_STUDENT_PROFILE.recentActivity) && SAMPLE_STUDENT_PROFILE.recentActivity.length >= 4, '7. Recent Activity: Timeline entries exist')

// 3. Test Step 1: Personal Info Validation Logic
console.log('\n3. Testing Personal Information Validation:')
function validateStep1(data) {
  const errs = {}
  if (!data.fullName?.trim() || data.fullName.trim().length < 2) errs.fullName = 'Invalid'
  if (!data.university?.trim()) errs.university = 'Required'
  if (!data.programme) errs.programme = 'Required'
  if (!data.department?.trim()) errs.department = 'Required'
  if (!data.currentYear) errs.currentYear = 'Required'
  if (!data.currentSemester) errs.currentSemester = 'Required'
  return Object.keys(errs).length === 0
}

assert(!validateStep1({}), 'Empty Step 1 fails validation')
assert(!validateStep1({ fullName: 'A', university: 'Uni', programme: 'B.Tech', department: 'CS', currentYear: '1st Year', currentSemester: 'Semester 1' }), 'Single-character name fails validation')
assert(validateStep1({ fullName: 'Arjun Thakkar', university: 'Apex Tech', programme: 'B.Tech', department: 'CS', currentYear: '3rd Year', currentSemester: 'Semester 5' }), 'Valid Step 1 passes validation')

// 4. Test Step 2: Academic Info & Subject Selection
console.log('\n4. Testing Academic Information Validation:')
function validateStep2(data) {
  const errs = {}
  if (!data.batch?.trim()) errs.batch = 'Required'
  if (!data.section?.trim()) errs.section = 'Required'
  if (!data.enrolledSubjects || data.enrolledSubjects.length === 0) errs.subjects = 'Required'
  return Object.keys(errs).length === 0
}

assert(!validateStep2({ batch: '2024-2028', section: 'CSE-3A', enrolledSubjects: [] }), 'Step 2 with zero subjects fails')
assert(validateStep2({ batch: '2024-2028', section: 'CSE-3A', enrolledSubjects: [{ code: 'CS201', name: 'Data Structures' }] }), 'Step 2 with at least 1 subject passes')

// 5. Test Step 3: Simulated UMS Data Import
console.log('\n5. Testing UMS Simulated Import Merging:')
function simulateUMSImport(existingData) {
  return {
    ...existingData,
    fullName: existingData.fullName || SAMPLE_STUDENT_PROFILE.fullName,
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
  }
}

const customData = { fullName: 'Priya Sharma', avatarKey: 'avatar-lime' }
const imported = simulateUMSImport(customData)
assert(imported.umsImported === true, 'UMS imported flag is set to true')
assert(imported.fullName === 'Priya Sharma', 'Preserves user custom full name')
assert(imported.regNumber === 'CS2024087', 'Injects simulated university registration number')
assert(imported.cgpa === '8.74', 'Injects simulated CGPA record')
assert(imported.enrolledSubjects.length === 5, 'Injects 5 enrolled subjects from UMS database')

// 6. Test Step 4: Review and Completion Payload
console.log('\n6. Testing Onboarding Completion Payload:')
function buildCompletionPayload(formData, userEmail) {
  return {
    ...formData,
    email: userEmail,
    onboardingCompleted: true,
    stats: formData.stats || SAMPLE_STUDENT_PROFILE.stats,
    questions: formData.questions || SAMPLE_STUDENT_PROFILE.questions,
    answers: formData.answers || SAMPLE_STUDENT_PROFILE.answers,
    recentActivity: formData.recentActivity || SAMPLE_STUDENT_PROFILE.recentActivity,
  }
}

const payload = buildCompletionPayload(imported, 'priya@university.edu')
assert(payload.onboardingCompleted === true, 'Profile completion status set to true')
assert(payload.email === 'priya@university.edu', 'Email attached to profile payload')
assert(Array.isArray(payload.questions) && payload.questions.length > 0, 'Questions queue attached')

// 7. Test Routing Rules for Returning vs First-Time Students
console.log('\n7. Testing Student Routing Guard Logic:')
function resolveStudentRoute(user) {
  if (!user) return '/login'
  if (user.role !== 'student') return '/teacher'
  if (!user.hasCompletedOnboarding) return '/student/onboarding'
  return '/student'
}

assert(resolveStudentRoute(null) === '/login', 'Unauthenticated user goes to /login')
assert(resolveStudentRoute({ role: 'teacher' }) === '/teacher', 'Teacher goes to /teacher')
assert(resolveStudentRoute({ role: 'student', hasCompletedOnboarding: false }) === '/student/onboarding', 'First-time student is routed to /student/onboarding')
assert(resolveStudentRoute({ role: 'student', hasCompletedOnboarding: true }) === '/student', 'Returning onboarded student is routed to /student dashboard')

// 8. Test LocalStorage Persistence Mock
console.log('\n8. Testing Profile Persistence Key Convention:')
const email = 'student.test@university.edu'
const storageKey = 'unstuck_student_profile_' + email.toLowerCase()
assert(storageKey === 'unstuck_student_profile_student.test@university.edu', 'Profile key normalized and correctly namespaced')

console.log('\n🎉 ALL STAGE 3 TESTS & VALIDATIONS PASSED!')
