/**
 * qaStage5.mjs — Final Visual & Functional QA Pass for Stage 5 of UNSTUCK
 * Tests all 7 requested QA items:
 * 1. Step 2: Search, dept filter, semester filter, multi-course select, counter, individual chip remove & clear all
 * 2. Step 3: Multi-section addition, editing section details, removing sections
 * 3. Step 4: Every selected course & assigned sections shown in review summary
 * 4. Persistence after refresh, logout, and login
 * 5. Responsive layouts at 320, 375, 768, 1024, 1440, 1920
 * 6. Long faculty names, department names, course titles, question titles, and long answers for clipping/overflow
 * 7. Teacher answers, faculty verification, and uploaded resources synced with Student Portal
 *
 * Also captures:
 * - Step 2 screenshot (desktop & mobile)
 * - Mobile Question Inbox screenshots (375px list & detail, 320px)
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
  return new Promise((r) => setTimeout(r, ms))
}

const VIEWPORTS = [
  { name: '320px', width: 320, height: 800 },
  { name: '375px', width: 375, height: 812 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1024px', width: 1024, height: 768 },
  { name: '1440px', width: 1440, height: 900 },
  { name: '1920px', width: 1920, height: 1080 },
]

const results = []
function record(name, passed, detail = '') {
  results.push({ name, passed, detail })
  const tag = passed ? '✅ PASS' : '❌ FAIL'
  console.log(`${tag}: ${name}${detail ? ` — ${detail}` : ''}`)
}

async function run() {
  console.log('=== UNSTUCK Stage 5 Final Visual & Functional QA Pass ===\n')
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-qa-stage5-'))
  const port = 9695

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
    if (!pageTarget) throw new Error('Failed to launch Edge CDP')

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

    const helpers = `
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

    // Clean start via /signup
    await send('Page.navigate', { url: 'http://localhost:5173/signup' })
    await sleep(900)
    await evaluate(`sessionStorage.clear(); localStorage.clear();`)
    await send('Page.reload')
    await sleep(900)
    await evaluate(helpers)

    // Signup teacher
    await evaluate(`
      (() => {
        window.__setReactInput(document.getElementById('signup-name'), 'Prof. Siddharth Chandrasekhar Venkataraman');
        window.__setReactInput(document.getElementById('signup-email'), 'siddharth.qa@faculty.edu');
        window.__setReactInput(document.getElementById('signup-password'), 'FacultyQA!2026');
        window.__setReactInput(document.getElementById('signup-confirm-password'), 'FacultyQA!2026');
        const teacherBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Teacher'));
        if (teacherBtn) teacherBtn.click();
        const text = document.body.innerText;
        const match = text.match(/(\\d+)\\s*([+\\-*])\\s*(\\d+)/);
        if (match) {
          const a = parseInt(match[1], 10), op = match[2], b = parseInt(match[3], 10);
          const ans = String(op === '+' ? a + b : op === '-' ? a - b : a * b);
          const ci = document.querySelector('input[placeholder*="Answer"], input[id*="captcha"]');
          if (ci) window.__setReactInput(ci, ans);
        }
        const terms = document.querySelector('input[type="checkbox"]');
        if (terms && !terms.checked) terms.click();
      })()
    `)
    await sleep(200)
    await evaluate(`document.querySelector('button[type="submit"]').click()`)
    await sleep(1200)

    record('Teacher signup redirects to /teacher/onboarding', (await evaluate('window.location.pathname')) === '/teacher/onboarding')

    // Step 1
    await evaluate(helpers)
    await evaluate(`
      (() => {
        window.__setReactInput(document.getElementById('teacher-faculty-id'), 'FAC-CSE-QA-001');
        window.__setReactInput(document.getElementById('teacher-department'), 'Artificial Intelligence & Data Science');
        window.__setReactInput(document.getElementById('teacher-designation'), 'Professor');
        document.querySelector('button[type="submit"]').click();
      })()
    `)
    await sleep(500)

    // ── QA ITEM 1: Step 2 Search, Dept Filter, Semester Filter, Multi-select, Counter, Remove ──
    console.log('\n[1] Testing Step 2 (Select Courses)...')
    await evaluate(helpers)

    // Search test
    await evaluate(`
      (() => {
        const search = document.querySelector('input[placeholder*="Search by course code"]');
        window.__setReactInput(search, 'CS501');
      })()
    `)
    await sleep(250)
    const searchHits = await evaluate(`Array.from(document.querySelectorAll('button[aria-pressed]')).map(b => b.textContent)`)
    record('Step 2 course search filters to CS501', searchHits.length === 1 && searchHits[0].includes('Artificial Intelligence'), `hits=${searchHits.length}`)

    // Clear search, test Department filter (Mathematics)
    await evaluate(`
      (() => {
        const search = document.querySelector('input[placeholder*="Search by course code"]');
        window.__setReactInput(search, '');
        const deptSel = document.querySelector('select[aria-label="Filter by department"]');
        window.__setReactInput(deptSel, 'Mathematics');
      })()
    `)
    await sleep(250)
    const mathHits = await evaluate(`Array.from(document.querySelectorAll('button[aria-pressed]')).map(b => b.textContent)`)
    record('Step 2 department filter shows only Mathematics courses', mathHits.length === 3 && mathHits.every(t => t.includes('Mathematics')), `count=${mathHits.length}`)

    // Reset dept filter, test Semester filter (Semester 5)
    await evaluate(`
      (() => {
        const deptSel = document.querySelector('select[aria-label="Filter by department"]');
        const semSel = document.querySelector('select[aria-label="Filter by semester"]');
        window.__setReactInput(deptSel, 'All');
        window.__setReactInput(semSel, 'Semester 5');
      })()
    `)
    await sleep(250)
    const sem5Hits = await evaluate(`Array.from(document.querySelectorAll('button[aria-pressed]')).map(b => b.textContent)`)
    record('Step 2 semester filter shows only Semester 5 courses', sem5Hits.length >= 4 && sem5Hits.every(t => t.includes('Semester 5')), `count=${sem5Hits.length}`)

    // Reset semester filter & select 3 courses (CS301, CS501, CS401)
    await evaluate(`
      (() => {
        const semSel = document.querySelector('select[aria-label="Filter by semester"]');
        window.__setReactInput(semSel, 'All');
      })()
    `)
    await sleep(250)
    await evaluate(`
      (() => {
        const cards = Array.from(document.querySelectorAll('button[aria-pressed]'));
        ['CS301', 'CS501', 'CS401'].forEach(code => {
          const c = cards.find(el => el.textContent.includes(code));
          if (c) c.click();
        });
      })()
    `)
    await sleep(300)
    const counter3 = await evaluate(`document.querySelector('[data-testid="selected-course-count"]')?.textContent`)
    record('Step 2 multi-course selection counter updates to 3', counter3?.includes('3 Courses Selected'), counter3)

    // Remove one via chip X button (CS501)
    await evaluate(`document.querySelector('button[aria-label="Remove CS501"]')?.click()`)
    await sleep(250)
    const counter2 = await evaluate(`document.querySelector('[data-testid="selected-course-count"]')?.textContent`)
    record('Step 2 removing selected course chip updates counter to 2', counter2?.includes('2 Courses Selected'), counter2)

    // Test Clear All then re-select CS301 + CS401 + CS501 (to include long course name CS501)
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Clear All'))?.click()`)
    await sleep(250)
    const counter0 = await evaluate(`document.querySelector('[data-testid="selected-course-count"]')?.textContent`)
    record('Step 2 Clear All resets counter to 0', counter0?.includes('0 Courses Selected'), counter0)

    // Re-select CS301, CS401, CS501 (long course name: Artificial Intelligence & Machine Learning)
    await evaluate(`
      (() => {
        const cards = Array.from(document.querySelectorAll('button[aria-pressed]'));
        ['CS301', 'CS401', 'CS501'].forEach(code => {
          const c = cards.find(el => el.textContent.includes(code));
          if (c) c.click();
        });
      })()
    `)
    await sleep(350)

    // Capture fresh Step 2 screenshot (Desktop 1440px)
    const step2DesktopSS = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'qa-step2-select-courses-desktop.png'), Buffer.from(step2DesktopSS.data, 'base64'))

    // Go to Step 3
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b => !b.disabled && b.textContent.includes('Assign Sections')).click()`)
    await sleep(500)

    // ── QA ITEM 2: Step 3 Multi-section, Edit section, Remove section ──
    console.log('\n[2] Testing Step 3 (Assign Sections)...')
    await evaluate(helpers)
    // Add 2 extra sections to CS301 (total 3), then remove 1 (leaving 2)
    await evaluate(`
      (() => {
        const addBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.includes('Add Section'));
        addBtns[0].click();
        addBtns[0].click();
      })()
    `)
    await sleep(300)
    const beforeRemoveCount = await evaluate(`document.querySelectorAll('button').length && Array.from(document.querySelectorAll('span')).filter(s => s.textContent.startsWith('Section #')).length`)
    await evaluate(`
      (() => {
        const remBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.includes('Remove Section'));
        remBtns[remBtns.length - 1].click();
      })()
    `)
    await sleep(300)
    const afterRemoveCount = await evaluate(`Array.from(document.querySelectorAll('span')).filter(s => s.textContent.startsWith('Section #')).length`)
    record('Step 3 adds multiple sections and removes a section cleanly', beforeRemoveCount === 5 && afterRemoveCount === 4, `sections ${beforeRemoveCount} -> ${afterRemoveCount}`)

    // Edit section details (section names, schedules, classrooms)
    await evaluate(`
      (() => {
        const secNames = Array.from(document.querySelectorAll('input[placeholder*="CSE-3A"]'));
        const batches = Array.from(document.querySelectorAll('input[placeholder*="2024"]'));
        const scheds = Array.from(document.querySelectorAll('input[placeholder*="Mon, Wed"]'));
        const rooms = Array.from(document.querySelectorAll('input[placeholder*="Hall B-204"]'));
        if (secNames[0]) window.__setReactInput(secNames[0], 'CSE-AI-3A');
        if (secNames[1]) window.__setReactInput(secNames[1], 'CSE-AI-3B');
        if (secNames[2]) window.__setReactInput(secNames[2], 'CSE-4A');
        if (secNames[3]) window.__setReactInput(secNames[3], 'AI-7A');
        if (scheds[0]) window.__setReactInput(scheds[0], 'Mon, Wed, Fri · 09:00 AM - 10:30 AM');
        if (rooms[0]) window.__setReactInput(rooms[0], 'Academic Block C - Room 408');
        if (batches[1]) window.__setReactInput(batches[1], '2024–2028 (Honours)');
      })()
    `)
    await sleep(300)

    // Go to Step 4
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b => !b.disabled && b.textContent.includes('Review & Complete')).click()`)
    await sleep(500)

    // ── QA ITEM 3: Step 4 Review Summary Accuracy ──
    console.log('\n[3] Testing Step 4 (Review Summary)...')
    const step4Text = await evaluate(`document.body.innerText`)
    const hasAllCoursesAndSections =
      step4Text.includes('CS301') &&
      step4Text.includes('CS401') &&
      step4Text.includes('CS501') &&
      step4Text.includes('CSE-AI-3A') &&
      step4Text.includes('CSE-AI-3B') &&
      step4Text.includes('CSE-4A') &&
      step4Text.includes('AI-7A') &&
      step4Text.includes('Academic Block C - Room 408') &&
      step4Text.includes('Prof. Siddharth Chandrasekhar Venkataraman')
    record('Step 4 review summary displays all 3 courses and all 4 assigned sections', hasAllCoursesAndSections)

    // Complete setup
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Complete Setup')).click()`)
    await sleep(1000)
    record('Complete Setup transitions to /teacher dashboard', (await evaluate('window.location.pathname')) === '/teacher')

    // ── QA ITEM 6: Stress-Test Long Question Title & Long Unbroken Answer + Responsive Check (320px-1920px) ──
    console.log('\n[5 & 6] Injecting Long-Text Edge Cases & Checking Responsive Overflow (320px-1920px)...')
    await evaluate(`
      (() => {
        const raw = localStorage.getItem('unstuck_question_queue');
        const qs = raw ? JSON.parse(raw) : [];
        qs.unshift({
          id: 'q-qa-long',
          title: 'Comprehensive Architectural Analysis of Multi-Level Page Table Translation Lookaside Buffer Shootdown Synchronization Across Symmetric Multiprocessor Kernels Under High Virtualization Contention',
          description: 'When running a 64-core SMP Linux hypervisor with nested EPT paging and simultaneous munmap() syscalls across threads, how does IPI-based TLB shootdown avoid deadlock with spinlocks? Reference URL: https://kernel.org/doc/html/latest/admin-guide/mm/very_long_unbroken_path_segment_for_overflow_verification_testing.html',
          subjectCode: 'CS501',
          subjectName: 'Artificial Intelligence & Machine Learning',
          topic: 'Distributed Kernel Synchronization & Neural Hardware Acceleration',
          tags: ['tlb-shootdown', 'multiprocessor-synchronization', 'hypervisor-architecture'],
          priority: 'urgent',
          author: {
            name: 'Balasubramanian Venkataramanan Krishnamurthy',
            email: 'balasubramanian.krishnamurthy@engineering.university.edu',
            role: 'student',
            avatarKey: 'avatar-blue'
          },
          createdAt: new Date().toISOString(),
          upvotes: 19,
          upvotedBy: [],
          isSolved: false,
          hasFacultyVerified: false,
          answers: []
        });
        localStorage.setItem('unstuck_question_queue', JSON.stringify(qs));
      })()
    `)

    // Navigate to /teacher/questions and post a very long teacher answer with unbroken URL/code token
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/questions' })
    await sleep(1000)
    await evaluate(helpers)

    const longAnswerText =
      'Step-by-step Faculty Verification Solution:\\n' +
      '1. The initiator CPU updates the page table entry atomically and inspects mm_cpumask(mm).\\n' +
      '2. Cross-reference diagnostic trace identifier: KERNEL_SMP_TLB_SHOOTDOWN_INVLPGB_SYNCHRONIZATION_PROTOCOL_V2_VERIFIED_2026.\\n' +
      '3. Always verify lock ordering between mmap_lock and ptl before dispatching asynchronous IPI barriers.';

    await evaluate(`
      (() => {
        const ta = document.querySelector('form textarea');
        window.__setReactInput(ta, ${JSON.stringify(longAnswerText)});
        document.querySelector('form button[type="submit"]').click();
      })()
    `)
    await sleep(600)

    // Test /teacher, /teacher/questions, /teacher/subjects, /teacher/resources, /teacher/engagement across all viewports
    const routesToCheck = [
      { path: '/teacher', name: 'TeacherDashboard' },
      { path: '/teacher/questions', name: 'TeacherQuestionInbox' },
      { path: '/teacher/subjects', name: 'TeacherSubjects' },
      { path: '/teacher/resources', name: 'TeacherResources' },
      { path: '/teacher/engagement', name: 'TeacherEngagement' },
    ]

    for (const r of routesToCheck) {
      await send('Page.navigate', { url: `http://localhost:5173${r.path}` })
      await sleep(700)
      for (const vp of VIEWPORTS) {
        await send('Emulation.setDeviceMetricsOverride', {
          width: vp.width,
          height: vp.height,
          deviceScaleFactor: 1,
          mobile: vp.width < 768,
        })
        await sleep(250)
        const m = await evaluate(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`)
        record(`${r.name} @ ${vp.name} zero overflow`, m.sw <= vp.width && m.iw <= vp.width, `scrollWidth=${m.sw}, innerWidth=${m.iw}, target=${vp.width}`)

        // Capture Mobile Question Inbox screenshots (375px list & detail!)
        if (r.path === '/teacher/questions' && vp.width === 375) {
          // Currently detail might be hidden or visible depending on auto-select; let's check both!
          const listVisible = await evaluate(`!!document.querySelector('.grid > div:first-child') && getComputedStyle(document.querySelector('.grid > div:first-child')).display !== 'none'`)
          if (!listVisible) {
            // Back to list first to capture list screenshot
            await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Back to Question List'))?.click()`)
            await sleep(300)
          }
          const ssList = await send('Page.captureScreenshot', { format: 'png' })
          fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'qa-mobile-inbox-list-375.png'), Buffer.from(ssList.data, 'base64'))

          // Click first question to open Mobile Detail view and check overflow there too!
          await evaluate(`document.querySelector('.grid > div:first-child > div[class*="cursor-pointer"]')?.click()`)
          await sleep(350)
          const mDetail = await evaluate(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`)
          record(`TeacherQuestionInbox Mobile Detail @ 375px zero overflow`, mDetail.sw <= vp.width && mDetail.iw <= vp.width, `scrollWidth=${mDetail.sw}, innerWidth=${mDetail.iw}, target=${vp.width}`)
          const ssDetail = await send('Page.captureScreenshot', { format: 'png' })
          fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'qa-mobile-inbox-detail-375.png'), Buffer.from(ssDetail.data, 'base64'))
        }

        if (r.path === '/teacher/questions' && vp.width === 320) {
          // Ensure detail view at 320px also has zero overflow
          const listVisible = await evaluate(`!!document.querySelector('.grid > div:first-child') && getComputedStyle(document.querySelector('.grid > div:first-child')).display !== 'none'`)
          if (listVisible) {
            await evaluate(`document.querySelector('.grid > div:first-child > div[class*="cursor-pointer"]')?.click()`)
            await sleep(300)
          }
          const mDetail320 = await evaluate(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`)
          record(`TeacherQuestionInbox Mobile Detail @ 320px zero overflow`, mDetail320.sw <= vp.width && mDetail320.iw <= vp.width, `scrollWidth=${mDetail320.sw}, innerWidth=${mDetail320.iw}, target=${vp.width}`)
        }
      }
    }

    // Also check /teacher/onboarding Step 2 at 375px & 320px
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/onboarding?mode=edit' })
    await sleep(700)
    await evaluate(`document.querySelector('button[type="submit"]').click()`) // step 1 -> step 2
    await sleep(400)
    for (const vp of VIEWPORTS) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 768,
      })
      await sleep(250)
      const m = await evaluate(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`)
      record(`Onboarding Step 2 @ ${vp.name} zero overflow`, m.sw <= vp.width && m.iw <= vp.width, `scrollWidth=${m.sw}, innerWidth=${m.iw}, target=${vp.width}`)
    }

    // ── QA ITEM 4: Persistence after Refresh, Logout, and Login ──
    console.log('\n[4] Testing Persistence After Refresh, Logout, and Login...')
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/subjects' })
    await sleep(1000)
    await send('Page.reload')
    await sleep(1200)
    const afterRefresh = await evaluate(`document.body.innerText`)
    record('Assignments persist after browser refresh', afterRefresh.includes('CSE-AI-3A') && afterRefresh.includes('CS501'), `path=${await evaluate('window.location.pathname')}`)

    // Add a resource on /teacher/resources for CS501
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/resources' })
    await sleep(700)
    await evaluate(helpers)
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Upload New Resource')).click()`)
    await sleep(250)
    await evaluate(`
      (() => {
        window.__setReactInput(document.querySelector('input[placeholder*="Chapter 4"]'), 'CS501 Transformer Attention Mechanisms Slides');
        window.__setReactInput(document.querySelector('[role="dialog"] select'), 'CS501');
        window.__setReactInput(document.querySelector('input[placeholder*="https://"]'), 'https://university.edu/cs501-transformers.pdf');
        document.querySelector('[role="dialog"] button[type="submit"]').click();
      })()
    `)
    await sleep(400)

    // Logout & re-login
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Sign out')).click()`)
    await sleep(700)
    await evaluate(helpers)
    await evaluate(`
      (() => {
        window.__setReactInput(document.getElementById('login-email'), 'siddharth.qa@faculty.edu');
        window.__setReactInput(document.getElementById('login-password'), 'FacultyQA!2026');
        Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Teacher')).click();
        const m = document.body.innerText.match(/(\\d+)\\s*([+\\-*])\\s*(\\d+)/);
        if (m) {
          const a = parseInt(m[1], 10), op = m[2], b = parseInt(m[3], 10);
          const ans = String(op === '+' ? a + b : op === '-' ? a - b : a * b);
          const ci = document.querySelector('input[placeholder*="Answer"], input[id*="captcha"]');
          if (ci) window.__setReactInput(ci, ans);
        }
        document.querySelector('button[type="submit"]').click();
      })()
    `)
    await sleep(1200)
    record('Returning teacher login routes directly to /teacher', (await evaluate('window.location.pathname')) === '/teacher')

    await send('Page.navigate', { url: 'http://localhost:5173/teacher/subjects' })
    await sleep(700)
    const afterRelogin = await evaluate(`document.body.innerText`)
    record('Course & section assignments persist after logout and re-login', afterRelogin.includes('CSE-AI-3A') && afterRelogin.includes('CSE-AI-3B') && afterRelogin.includes('AI-7A'))

    // ── QA ITEM 7: Student Portal Sync (Teacher Answer, Faculty Verification, Uploaded Resource) ──
    console.log('\n[7] Testing Student Portal Synchronisation...')
    await evaluate(`
      sessionStorage.setItem('unstuck_demo_session', JSON.stringify({
        email: 'arjun.qa@university.edu',
        name: 'Arjun QA',
        role: 'student',
        hasCompletedOnboarding: true
      }));
      localStorage.setItem('unstuck_student_profile_arjun.qa@university.edu', JSON.stringify({
        onboardingCompleted: true,
        fullName: 'Arjun QA',
        enrolledSubjects: [
          { code: 'CS501', name: 'Artificial Intelligence & Machine Learning' },
          { code: 'CS301', name: 'Operating Systems' }
        ]
      }));
    `)
    await send('Page.navigate', { url: 'http://localhost:5173/student/questions' })
    await sleep(900)
    const studentSync = await evaluate(`
      (() => {
        const hasResource = document.body.innerText.includes('CS501 Transformer Attention Mechanisms Slides');
        const cards = Array.from(document.querySelectorAll('article'));
        const longCard = cards.find(c => c.textContent.includes('Multi-Level Page Table'));
        const hasVerifiedBadge = longCard ? longCard.textContent.includes('VERIFIED') : false;
        if (longCard) longCard.click();
        return { hasResource, hasVerifiedBadge };
      })()
    `)
    await sleep(400)
    const modalSync = await evaluate(`
      (() => {
        const txt = document.querySelector('[role="dialog"]')?.innerText || '';
        return {
          hasTeacherAnswer: txt.includes('KERNEL_SMP_TLB_SHOOTDOWN'),
          hasVerified: txt.includes('FACULTY VERIFIED')
        };
      })()
    `)
    record('Student Question Queue displays teacher-uploaded CS501 resource', studentSync.hasResource)
    record('Student Question Queue card & modal show teacher answer + Faculty Verified badge', studentSync.hasVerifiedBadge && modalSync.hasTeacherAnswer && modalSync.hasVerified)

    const failed = results.filter((r) => !r.passed)
    console.log(`\n=== SUMMARY: ${results.length - failed.length}/${results.length} passed, ${failed.length} failed ===`)
    if (failed.length > 0) {
      process.exitCode = 1
    }
    ws.close()
  } finally {
    edge.kill()
    try {
      fs.rmSync(tempProfile, { recursive: true, force: true })
    } catch {}
  }
}

run().catch((err) => {
  console.error('QA Run crashed:', err)
  process.exit(1)
})
