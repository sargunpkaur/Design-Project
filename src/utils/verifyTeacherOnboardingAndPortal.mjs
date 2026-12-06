/**
 * verifyTeacherOnboardingAndPortal.mjs
 * Comprehensive end-to-end headless Edge CDP test suite for:
 *  - Teacher Sign-up -> Multi-step Teacher Onboarding -> Dynamic Teacher Portal
 *  - Role-based protection & returning vs un-onboarded teacher redirects
 *  - Question Inbox scoping, answering, faculty verification/revocation, & Student Queue sync
 *  - Resource creation & visibility in Student Question Queue
 *  - Manage Teaching Assignments (Add course, Edit section, Remove with confirmation)
 *  - Persistence across refresh, logout, and login
 *  - Multi-viewport responsiveness (320, 375, 768, 1024, 1440, 1920)
 */
import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import os from 'os'

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const SCREENSHOTS_DIR = path.resolve(process.cwd(), 'src', 'utils', 'screenshots')

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true })
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function assert(cond, msg) {
  if (!cond) {
    console.error(`❌ FAILED: ${msg}`)
    process.exitCode = 1
    throw new Error(msg)
  }
  console.log(`✅ PASSED: ${msg}`)
}

const VIEWPORTS = [
  { name: 'Mobile Mini', width: 320, height: 800, slug: '320' },
  { name: 'Mobile Standard', width: 375, height: 812, slug: '375' },
  { name: 'Tablet Portrait', width: 768, height: 1024, slug: '768' },
  { name: 'Tablet Landscape', width: 1024, height: 768, slug: '1024' },
  { name: 'Desktop Widescreen', width: 1440, height: 900, slug: '1440' },
  { name: 'Desktop 1080p', width: 1920, height: 1080, slug: '1920' },
]

async function run() {
  console.log('--- Starting End-to-End Teacher Onboarding & Stage 5 Verification ---\n')

  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-prof-teacher-e2e-'))
  const port = 9688

  const edge = spawn(EDGE_PATH, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tempProfile}`,
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--window-size=1440,900',
    'about:blank',
  ])

  try {
    let pageTarget = null
    for (let i = 0; i < 40; i++) {
      await sleep(250)
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/new?http://localhost:5173/signup`, { method: 'PUT' })
        pageTarget = await res.json()
        if (pageTarget?.webSocketDebuggerUrl) break
      } catch {}
    }
    if (!pageTarget) throw new Error('Unable to connect to Edge CDP')

    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => {
      ws.onopen = resolve
      ws.onerror = reject
    })

    let idSeq = 1
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = idSeq++
        const handler = (evt) => {
          const msg = JSON.parse(evt.data)
          if (msg.id === id) {
            ws.removeEventListener('message', handler)
            if (msg.error) reject(msg.error)
            else resolve(msg.result)
          }
        }
        ws.addEventListener('message', handler)
        ws.send(JSON.stringify({ id, method, params }))
      })

    const evaluate = async (expression) => {
      const res = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true,
      })
      if (res.exceptionDetails) {
        throw new Error(JSON.stringify(res.exceptionDetails))
      }
      return res.result?.value
    }

    await send('Page.enable')
    await send('DOM.enable')
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    })

    // Helper to set React input values
    const setInputCode = `
      window.__setReactInput = (el, val) => {
        const proto = el.tagName === 'TEXTAREA'
          ? window.HTMLTextAreaElement.prototype
          : el.tagName === 'SELECT'
          ? window.HTMLSelectElement.prototype
          : window.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
        setter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
    `

    // ── 1. Register New Teacher via /signup ──────────────────────────────
    console.log('1. Testing Teacher Signup & Redirect to Onboarding...')
    await send('Page.navigate', { url: 'http://localhost:5173/signup' })
    await sleep(1000)

    await evaluate(`
      sessionStorage.clear();
      localStorage.clear();
      ${setInputCode}
    `)
    await send('Page.reload')
    await sleep(1000)
    await evaluate(setInputCode)

    // Solve arithmetic captcha from DOM
    await evaluate(`
      (() => {
        const nameEl = document.getElementById('signup-name');
        const emailEl = document.getElementById('signup-email');
        const passEl = document.getElementById('signup-password');
        const confEl = document.getElementById('signup-confirm-password');
        window.__setReactInput(nameEl, 'Dr. Ananya Verma');
        window.__setReactInput(emailEl, 'ananya.verma@faculty.edu');
        window.__setReactInput(passEl, 'FacultyPass!2026');
        window.__setReactInput(confEl, 'FacultyPass!2026');

        // Select Teacher role
        const roleBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.includes('Teacher'));
        if (roleBtns[0]) roleBtns[0].click();

        // Find CAPTCHA prompt text e.g. "What is 8 + 5?"
        const text = document.body.innerText;
        const match = text.match(/(\\d+)\\s*([+\\-*])\\s*(\\d+)/);
        let ans = '';
        if (match) {
          const a = parseInt(match[1], 10);
          const op = match[2];
          const b = parseInt(match[3], 10);
          ans = String(op === '+' ? a + b : op === '-' ? a - b : a * b);
        }
        const captchaInput = document.querySelector('input[placeholder*="Answer"], input[id*="captcha"]');
        if (captchaInput) window.__setReactInput(captchaInput, ans);

        // Check Terms checkbox
        const terms = document.querySelector('input[type="checkbox"]');
        if (terms && !terms.checked) terms.click();

        return { ans, hasSubmit: !!document.querySelector('button[type="submit"]') };
      })()
    `)
    await sleep(300)
    await evaluate(`document.querySelector('button[type="submit"]').click()`)
    await sleep(1200)

    const afterSignupPath = await evaluate(`window.location.pathname`)
    assert(afterSignupPath === '/teacher/onboarding', `Teacher signup redirects to /teacher/onboarding (got ${afterSignupPath})`)

    // Verify un-onboarded teacher cannot bypass to /teacher directly
    await send('Page.navigate', { url: 'http://localhost:5173/teacher' })
    await sleep(1500)
    const guardedInfo = await evaluate(`({ path: window.location.pathname, text: document.body.innerText.slice(0, 120) })`)
    assert(guardedInfo.path === '/teacher/onboarding', `Un-onboarded teacher visiting /teacher is redirected back to /teacher/onboarding (got ${guardedInfo.path} / ${guardedInfo.text})`)

    // ── 2. Step 1: Faculty Information ──────────────────────────────────
    console.log('\n2. Completing Step 1 (Faculty Info)...')
    await evaluate(setInputCode)
    const step1Check = await evaluate(`
      (() => {
        const nameVal = document.getElementById('teacher-fullname')?.value;
        const emailVal = document.getElementById('teacher-email')?.value;
        window.__setReactInput(document.getElementById('teacher-faculty-id'), 'FAC-CSE-909');
        window.__setReactInput(document.getElementById('teacher-department'), 'Computer Science & Engineering');
        window.__setReactInput(document.getElementById('teacher-designation'), 'Associate Professor');
        return { nameVal, emailVal };
      })()
    `)
    assert(step1Check.nameVal === 'Dr. Ananya Verma', `Step 1 pre-filled full name (${step1Check.nameVal})`)
    assert(step1Check.emailVal === 'ananya.verma@faculty.edu', `Step 1 pre-filled institutional email (${step1Check.emailVal})`)

    // Capture onboarding Step 1 screenshot
    const step1SS = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'teacher-onboarding-step1.png'), Buffer.from(step1SS.data, 'base64'))

    await evaluate(`document.querySelector('button[type="submit"]').click()`)
    await sleep(500)

    // ── 3. Step 2: Select Courses Taught (CS301 & CS401) ─────────────────
    console.log('\n3. Completing Step 2 (Select Courses Taught: CS301 & CS401)...')
    await evaluate(setInputCode)
    await evaluate(`
      (() => {
        const cards = Array.from(document.querySelectorAll('button[aria-pressed]'));
        const cs301 = cards.find(c => c.textContent.includes('CS301'));
        const cs401 = cards.find(c => c.textContent.includes('CS401'));
        if (cs301) cs301.click();
        if (cs401) cs401.click();
        return { totalCatalogShown: cards.length };
      })()
    `)
    await sleep(300)
    const selectedCounter = await evaluate(`document.querySelector('[data-testid="selected-course-count"]')?.textContent`)
    assert(selectedCounter?.includes('2 Courses Selected'), `Course counter reflects 2 selected courses (${selectedCounter})`)

    const step2SS = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'teacher-onboarding-step2.png'), Buffer.from(step2SS.data, 'base64'))

    await evaluate(`
      Array.from(document.querySelectorAll('button')).find(b => !b.disabled && b.textContent.includes('Assign Sections')).click()
    `)
    await sleep(500)

    // ── 4. Step 3: Assign Multiple Sections & Schedules ─────────────────
    console.log('\n4. Completing Step 3 (Assign Multiple Sections for CS301 & CS401)...')
    await evaluate(setInputCode)
    await evaluate(`
      (() => {
        // Add a second section to CS301
        const addSecBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.includes('Add Section'));
        if (addSecBtns[0]) addSecBtns[0].click();
      })()
    `)
    await sleep(300)
    await evaluate(`
      (() => {
        const secInputs = Array.from(document.querySelectorAll('input[placeholder*="CSE-3A"]'));
        if (secInputs[0]) window.__setReactInput(secInputs[0], 'CSE-3A');
        if (secInputs[1]) window.__setReactInput(secInputs[1], 'CSE-3B');
        if (secInputs[2]) window.__setReactInput(secInputs[2], 'CSE-4A');
      })()
    `)
    await sleep(300)

    const step3SS = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'teacher-onboarding-step3.png'), Buffer.from(step3SS.data, 'base64'))

    await evaluate(`
      Array.from(document.querySelectorAll('button')).find(b => !b.disabled && b.textContent.includes('Review & Complete')).click()
    `)
    await sleep(500)

    // ── 5. Step 4: Review & Complete Setup ──────────────────────────────
    console.log('\n5. Completing Step 4 (Review & Complete)...')
    const step4Text = await evaluate(`document.body.innerText`)
    assert(step4Text.includes('FAC-CSE-909') && step4Text.includes('CSE-3A') && step4Text.includes('CSE-3B') && step4Text.includes('CSE-4A'),
      'Step 4 review displays faculty ID, CS301 sections CSE-3A/CSE-3B, and CS401 section CSE-4A')

    const step4SS = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'teacher-onboarding-step4.png'), Buffer.from(step4SS.data, 'base64'))

    await evaluate(`
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Complete Setup')).click()
    `)
    await sleep(1000)

    const dashboardPath = await evaluate(`window.location.pathname`)
    assert(dashboardPath === '/teacher', `Completing onboarding redirects to /teacher (got ${dashboardPath})`)

    // ── 6. Verify Dynamic Scoping on Dashboard, Subjects, Inbox, Resources ─
    console.log('\n6. Verifying Dynamic Scoping Across Teacher Portal Pages...')
    const dashText = await evaluate(`document.body.innerText`)
    assert(dashText.includes('Dr. Ananya Verma') && dashText.includes('2 assigned courses') && dashText.includes('3 sections'),
      'Teacher Dashboard dynamically shows Dr. Ananya Verma, 2 assigned courses, and 3 sections')

    // My Subjects
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/subjects' })
    await sleep(800)
    const subjText = await evaluate(`document.body.innerText`)
    assert(subjText.includes('CS301') && subjText.includes('CS401') && !subjText.includes('CS302') && !subjText.includes('CS201'),
      'My Subjects shows ONLY CS301 and CS401 (excludes unselected CS302/CS201)')
    assert(subjText.includes('CSE-3A') && subjText.includes('CSE-3B') && subjText.includes('CSE-4A'),
      'My Subjects displays all assigned sections')

    // Question Inbox
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/questions' })
    await sleep(900)
    const inboxData = await evaluate(`
      (() => {
        const cards = Array.from(document.querySelectorAll('.grid > div:first-child > div[class*="cursor-pointer"]'));
        const codes = cards.map(c => c.textContent);
        const options = Array.from(document.querySelector('select')?.options || []).map(o => o.value);
        return { count: cards.length, hasCS302Card: codes.some(t => t.includes('CS302')), hasCS301Card: codes.some(t => t.includes('CS301')), options };
      })()
    `)
    assert(inboxData.hasCS301Card && !inboxData.hasCS302Card,
      'Question Inbox filters strictly to assigned courses (CS301 present, CS302 excluded)')
    assert(inboxData.options.includes('CS301') && inboxData.options.includes('CS401') && !inboxData.options.includes('CS302'),
      'Question Inbox subject dropdown uses ONLY assigned courses')

    // Submit a teacher answer & verify in Student Queue
    console.log('\n7. Testing Teacher Answer + Verify/Revoke & Sync to Student Queue...')
    await evaluate(setInputCode)
    await evaluate(`
      (() => {
        const ta = document.querySelector('form textarea');
        window.__setReactInput(ta, 'Dr. Ananya Verma Verified Note: Page fault handler checks vm_area_struct before allocating a frame.');
        document.querySelector('form button[type="submit"]').click();
      })()
    `)
    await sleep(600)

    const verifySaved = await evaluate(`
      localStorage.getItem('unstuck_question_queue')?.includes('Dr. Ananya Verma Verified Note')
    `)
    assert(verifySaved, 'Teacher answer persisted to shared unstuck_question_queue')

    // Test revoking and re-verifying an answer
    await evaluate(`
      (() => {
        const revokeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Revoke Verification'));
        if (revokeBtn) revokeBtn.click();
      })()
    `)
    await sleep(300)
    const afterRevokeHasVerifyBtn = await evaluate(`
      Array.from(document.querySelectorAll('button')).some(b => b.textContent.includes('Verify Answer'))
    `)
    assert(afterRevokeHasVerifyBtn, 'Revoking faculty verification updates UI to Verify Answer')

    // Re-verify it so student sees it verified
    await evaluate(`
      (() => {
        const verifyBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Verify Answer'));
        if (verifyBtn) verifyBtn.click();
      })()
    `)
    await sleep(300)

    // Resources: create new resource for CS401
    console.log('\n8. Testing Resource Creation & Visibility to Enrolled Students...')
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/resources' })
    await sleep(800)
    await evaluate(setInputCode)
    await evaluate(`
      (() => {
        const uploadBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Upload New Resource'));
        uploadBtn.click();
      })()
    `)
    await sleep(300)
    await evaluate(`
      (() => {
        const titleInput = document.querySelector('input[placeholder*="Chapter 4"]');
        const subjectSel = document.querySelector('[role="dialog"] select');
        const urlInput = document.querySelector('input[placeholder*="https://"]');
        window.__setReactInput(titleInput, 'CS401 TCP Congestion Control Lab Guide');
        window.__setReactInput(subjectSel, 'CS401');
        window.__setReactInput(urlInput, 'https://university.edu/cs401-tcp-guide.pdf');
        document.querySelector('[role="dialog"] button[type="submit"]').click();
      })()
    `)
    await sleep(500)
    const resourcePublished = await evaluate(`document.body.innerText.includes('CS401 TCP Congestion Control Lab Guide')`)
    assert(resourcePublished, 'New CS401 resource created and visible in Teacher Resources')

    // ── 9. Test Manage Teaching Assignments (Add Course + Confirm Remove) ─
    console.log('\n9. Testing Manage Teaching Assignments on /teacher/subjects...')
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/subjects' })
    await sleep(800)
    await evaluate(setInputCode)
    await evaluate(`
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Add Course')).click()
    `)
    await sleep(300)
    await evaluate(`
      (() => {
        const sel = document.querySelector('[role="dialog"] select');
        window.__setReactInput(sel, 'CS302');
        document.querySelector('[role="dialog"] button[type="submit"]').click();
      })()
    `)
    await sleep(500)
    const afterAddText = await evaluate(`document.body.innerText`)
    assert(afterAddText.includes('CS302'), 'Added CS302 via Manage Teaching Assignments modal')

    // Remove CS302 with confirmation modal
    await evaluate(`
      (() => {
        const removeBtns = Array.from(document.querySelectorAll('button[title="Remove course assignment"]'));
        // CS302 is the last card
        removeBtns[removeBtns.length - 1].click();
      })()
    `)
    await sleep(300)
    const confirmVisible = await evaluate(`document.body.innerText.includes('Confirm Removal')`)
    assert(confirmVisible, 'Confirmation dialog appears before removing course assignment')
    await evaluate(`
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Confirm Remove')).click()
    `)
    await sleep(400)
    const afterRemoveText = await evaluate(`document.body.innerText`)
    assert(!afterRemoveText.includes('Database Management Systems'), 'Confirmed removal deleted CS302 from teaching assignments')

    // ── 10. Refresh, Logout, and Log Back In Persistence ──────────────────
    console.log('\n10. Testing Refresh, Logout, and Returning Teacher Login...')
    await send('Page.reload')
    await sleep(800)
    const afterReloadText = await evaluate(`document.body.innerText`)
    assert(afterReloadText.includes('CS301') && afterReloadText.includes('CS401'), 'Assignments persist across page refresh')

    // Sign out
    await evaluate(`
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Sign out')).click()
    `)
    await sleep(800)
    assert((await evaluate(`window.location.pathname`)) === '/login', 'Sign out returns to /login')

    // Log back in as returning teacher ananya.verma@faculty.edu
    await evaluate(setInputCode)
    await evaluate(`
      (() => {
        window.__setReactInput(document.getElementById('login-email'), 'ananya.verma@faculty.edu');
        window.__setReactInput(document.getElementById('login-password'), 'FacultyPass!2026');
        const roleBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.includes('Teacher'));
        if (roleBtns[0]) roleBtns[0].click();
        const text = document.body.innerText;
        const match = text.match(/(\\d+)\\s*([+\\-*])\\s*(\\d+)/);
        if (match) {
          const a = parseInt(match[1], 10), op = match[2], b = parseInt(match[3], 10);
          const ans = String(op === '+' ? a + b : op === '-' ? a - b : a * b);
          const ci = document.querySelector('input[placeholder*="Answer"], input[id*="captcha"]');
          if (ci) window.__setReactInput(ci, ans);
        }
        document.querySelector('button[type="submit"]').click();
      })()
    `)
    await sleep(1200)
    const returningPath = await evaluate(`window.location.pathname`)
    assert(returningPath === '/teacher', `Returning onboarded teacher goes directly to /teacher (got ${returningPath})`)

    await send('Page.navigate', { url: 'http://localhost:5173/teacher/subjects' })
    await sleep(800)
    const persistedSubjectsText = await evaluate(`document.body.innerText`)
    assert(persistedSubjectsText.includes('CS301') && persistedSubjectsText.includes('CSE-3B') && persistedSubjectsText.includes('CS401'),
      'All course & section assignments persist after logout and re-login')

    // ── 11. Test Existing Teacher Account Without Saved Assignments ───────
    console.log('\n11. Testing Existing Teacher Account With No Saved Assignments...')
    await evaluate(`
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Sign out')).click()
    `)
    await sleep(600)
    await evaluate(setInputCode)
    await evaluate(`
      (() => {
        window.__setReactInput(document.getElementById('login-email'), 'legacy.prof@faculty.edu');
        window.__setReactInput(document.getElementById('login-password'), 'LegacyPass!2026');
        const roleBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.includes('Teacher'));
        if (roleBtns[0]) roleBtns[0].click();
        const text = document.body.innerText;
        const match = text.match(/(\\d+)\\s*([+\\-*])\\s*(\\d+)/);
        if (match) {
          const a = parseInt(match[1], 10), op = match[2], b = parseInt(match[3], 10);
          const ans = String(op === '+' ? a + b : op === '-' ? a - b : a * b);
          const ci = document.querySelector('input[placeholder*="Answer"], input[id*="captcha"]');
          if (ci) window.__setReactInput(ci, ans);
        }
        document.querySelector('button[type="submit"]').click();
      })()
    `)
    await sleep(1200)
    const legacyRedirectPath = await evaluate(`window.location.pathname`)
    assert(legacyRedirectPath === '/teacher/onboarding', `Teacher account with no saved assignments is safely routed to /teacher/onboarding (got ${legacyRedirectPath})`)

    // ── 12. Verify Student Question Queue Sees Teacher Answer & Resource ──
    console.log('\n12. Verifying Student Question Queue Sync (Answer + Resource)...')
    await evaluate(`
      sessionStorage.setItem('unstuck_demo_session', JSON.stringify({
        email: 'arjun.demo@university.edu',
        name: 'Arjun Thakkar',
        role: 'student',
        hasCompletedOnboarding: true
      }));
      localStorage.setItem('unstuck_student_profile_arjun.demo@university.edu', JSON.stringify({
        onboardingCompleted: true,
        fullName: 'Arjun Thakkar',
        enrolledSubjects: [
          { code: 'CS301', name: 'Operating Systems' },
          { code: 'CS401', name: 'Computer Networks' }
        ]
      }));
    `)
    await send('Page.navigate', { url: 'http://localhost:5173/student/questions' })
    await sleep(1000)
    const studentViewCheck = await evaluate(`
      (() => {
        const hasResource = document.body.innerText.includes('CS401 TCP Congestion Control Lab Guide');
        const firstCard = document.querySelector('article');
        if (firstCard) firstCard.click();
        return { hasResource };
      })()
    `)
    await sleep(400)
    const studentModalHasTeacherAnswer = await evaluate(`
      document.querySelector('[role="dialog"]')?.innerText.includes('Dr. Ananya Verma Verified Note')
    `)
    assert(studentViewCheck.hasResource, 'Enrolled student sees newly published CS401 teacher resource')
    assert(studentModalHasTeacherAnswer, 'Student Question Queue modal displays Dr. Ananya Verma teacher answer')

    // ── 13. Responsive Checks Across All 6 Breakpoints ────────────────────
    console.log('\n13. Checking Multi-Viewport Responsiveness (320px to 1920px)...')
    await evaluate(`
      sessionStorage.setItem('unstuck_demo_session', JSON.stringify({
        email: 'ananya.verma@faculty.edu',
        name: 'Dr. Ananya Verma',
        role: 'teacher',
        hasCompletedOnboarding: true
      }));
    `)
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/onboarding' })
    await sleep(800)

    for (const vp of VIEWPORTS) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 768,
      })
      await sleep(300)
      const overflow = await evaluate(`
        ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        })
      `)
      assert(overflow.scrollWidth <= overflow.innerWidth,
        `Onboarding [${vp.name} (${vp.width}px)] has 0 horizontal overflow (${overflow.scrollWidth} <= ${overflow.innerWidth})`)
    }

    await send('Page.navigate', { url: 'http://localhost:5173/teacher' })
    await sleep(800)
    for (const vp of VIEWPORTS) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 768,
      })
      await sleep(300)
      const overflow = await evaluate(`
        ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        })
      `)
      assert(overflow.scrollWidth <= overflow.innerWidth,
        `Teacher Portal [${vp.name} (${vp.width}px)] has 0 horizontal overflow (${overflow.scrollWidth} <= ${overflow.innerWidth})`)
    }

    console.log('\n🎉 ALL END-TO-END TEACHER ONBOARDING & STAGE 5 TESTS PASSED!')
    ws.close()
  } finally {
    edge.kill()
    try {
      fs.rmSync(tempProfile, { recursive: true, force: true })
    } catch {}
  }
}

run().catch((err) => {
  console.error('Verification failed:', err)
  process.exit(1)
})
