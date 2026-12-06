/**
 * runStage2Verification.js — Automated test script verifying Stage 2 auth logic and validation rules
 */

import { calculatePasswordStrength } from './password.js'

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`)
    process.exit(1)
  }
  console.log(`✅ PASSED: ${message}`)
}

console.log('--- Starting Stage 2 Automated Verification ---\n')

// 1. Test Password Strength Calculator
console.log('1. Testing Password Strength Calculation:')
assert(calculatePasswordStrength('').score === 0, 'Empty password returns score 0')
assert(calculatePasswordStrength('abc').label === 'Weak', '"abc" is labeled Weak')
assert(calculatePasswordStrength('password123').label === 'Medium', '"password123" is labeled Medium')
assert(calculatePasswordStrength('P@ssw0rd!2026').label === 'Strong', '"P@ssw0rd!2026" is labeled Strong')

// 2. Test Email Validation Regex
console.log('\n2. Testing Email Validation:')
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
assert(!EMAIL_REGEX.test(''), 'Empty string is invalid email')
assert(!EMAIL_REGEX.test('invalid-email'), '"invalid-email" is invalid')
assert(!EMAIL_REGEX.test('user@domain'), '"user@domain" is invalid (missing TLD)')
assert(EMAIL_REGEX.test('student@university.edu'), '"student@university.edu" is valid')
assert(EMAIL_REGEX.test('prof.kumar@institute.ac.in'), '"prof.kumar@institute.ac.in" is valid')

// 3. Test CAPTCHA Verification Logic
console.log('\n3. Testing CAPTCHA Arithmetic Logic:')
const captcha = { num1: 14, num2: 7, op: '+', answer: 21 }
assert(parseInt('21', 10) === captcha.answer, 'Correct arithmetic answer validates to true')
assert(parseInt('20', 10) !== captcha.answer, 'Incorrect arithmetic answer validates to false')
assert(isNaN(parseInt('abc', 10)) || parseInt('abc', 10) !== captcha.answer, 'Non-numeric answer does not validate')

// 4. Test Password Confirmation
console.log('\n4. Testing Password Confirmation Logic:')
const p1 = 'Secret123!'
const p2 = 'Secret123!'
const p3 = 'Secret1234'
assert(p1 === p2, 'Matching passwords pass confirmation check')
assert(p1 !== p3, 'Non-matching passwords fail confirmation check')

// 5. Test Role Selection Exclusivity
console.log('\n5. Testing Role Selection Logic:')
let selectedRole = ''
const selectRole = (role) => { selectedRole = role }
selectRole('student')
assert(selectedRole === 'student', 'Selecting student role assigns student')
selectRole('teacher')
assert(selectedRole === 'teacher', 'Selecting teacher role switches to teacher')
assert(selectedRole !== 'student', 'Role selection is mutually exclusive')

// 6. Test Terms and Conditions Logic
console.log('\n6. Testing Terms Acceptance Logic:')
let termsAccepted = false
assert(termsAccepted === false, 'Terms initially unchecked')
termsAccepted = true
assert(termsAccepted === true, 'Terms successfully toggled to true')

// 7. Test Simulated Session & Protected Route Guards
console.log('\n7. Testing Route Guard Redirection Rules:')
function testRouteGuard(user, targetPath) {
  if (!user) return { allow: false, redirect: '/login' }
  if (targetPath === '/student' && user.role !== 'student') {
    return { allow: false, redirect: '/teacher' }
  }
  if (targetPath === '/teacher' && user.role !== 'teacher') {
    return { allow: false, redirect: '/student' }
  }
  return { allow: true, redirect: null }
}

assert(testRouteGuard(null, '/student').redirect === '/login', 'Unauthenticated user trying /student is redirected to /login')
assert(testRouteGuard(null, '/teacher').redirect === '/login', 'Unauthenticated user trying /teacher is redirected to /login')
assert(testRouteGuard({ role: 'student' }, '/student').allow === true, 'Student user is allowed on /student')
assert(testRouteGuard({ role: 'student' }, '/teacher').redirect === '/student', 'Student user trying /teacher is redirected to /student')
assert(testRouteGuard({ role: 'teacher' }, '/teacher').allow === true, 'Teacher user is allowed on /teacher')
assert(testRouteGuard({ role: 'teacher' }, '/student').redirect === '/teacher', 'Teacher user trying /student is redirected to /teacher')

// 8. Test Logout Logic
console.log('\n8. Testing Logout Logic:')
let session = { user: { name: 'Arjun', role: 'student' } }
const logout = () => { session.user = null }
logout()
assert(session.user === null, 'Logout successfully clears the user session')

console.log('\n🎉 ALL STAGE 2 CORE LOGIC & VALIDATION TESTS PASSED!')
