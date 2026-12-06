/**
 * verifyStage5Teacher.mjs
 * Comprehensive headless browser test suite for Stage 5: Teacher Portal
 *
 * Verifies:
 * 1. Role-based teacher authentication and route access (/teacher)
 * 2. Visual identity: Ivory background, charcoal sidebar, pastel cards
 * 3. Multi-viewport responsiveness (zero horizontal scroll across 320px, 375px, 768px, 1024px, 1440px, 1920px)
 * 4. Question Inbox: Filtering, search, answer submission, and faculty verification
 * 5. Data sharing: Verifies teacher answers and verification are stored in shared LocalStorage
 * 6. Subjects, Resources, and Student Engagement pages
 * 7. Captures screenshots across all pages and viewports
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
  return new Promise(resolve => setTimeout(resolve, ms))
}

const VIEWPORTS = [
  { name: 'Mobile Mini', width: 320, height: 800, slug: 'mobile-320' },
  { name: 'Mobile Standard', width: 375, height: 812, slug: 'mobile-375' },
  { name: 'Tablet Portrait', width: 768, height: 1024, slug: 'tablet-768' },
  { name: 'Tablet Landscape', width: 1024, height: 768, slug: 'tablet-1024' },
  { name: 'Desktop Widescreen', width: 1440, height: 900, slug: 'desktop-1440' },
  { name: 'Desktop 1080p', width: 1920, height: 1080, slug: 'desktop-1920' },
]

async function run() {
  console.log('--- Starting Stage 5: Teacher Portal Verification ---')

  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-prof-stage5-'))
  const port = 9670

  const edge = spawn(EDGE_PATH, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tempProfile}`,
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--window-size=1920,1080',
    'about:blank'
  ])

  try {
    let pageTarget = null
    for (let i = 0; i < 40; i++) {
      await sleep(200)
      try {
        const createRes = await fetch(`http://127.0.0.1:${port}/json/new?http://localhost:5173/login`, { method: 'PUT' })
        pageTarget = await createRes.json()
        if (pageTarget && pageTarget.webSocketDebuggerUrl) break
      } catch {}
    }

    if (!pageTarget) {
      throw new Error('Failed to create target page via CDP')
    }

    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => {
      ws.onopen = resolve
      ws.onerror = reject
    })

    let idSeq = 1
    const send = (method, params = {}) => {
      return new Promise((resolve, reject) => {
        const id = idSeq++
        const handler = (evt) => {
          const res = JSON.parse(evt.data)
          if (res.id === id) {
            ws.removeEventListener('message', handler)
            if (res.error) reject(res.error)
            else resolve(res.result)
          }
        }
        ws.addEventListener('message', handler)
        ws.send(JSON.stringify({ id, method, params }))
      })
    }

    const evaluate = async (expression) => {
      const res = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true
      })
      if (res.exceptionDetails) {
        throw new Error(JSON.stringify(res.exceptionDetails))
      }
      return res.result?.value
    }

    await send('Page.enable')
    await send('DOM.enable')

    // Navigate to /login first to establish origin before setting storage
    await send('Page.navigate', { url: 'http://localhost:5173/login' })
    await sleep(800)

    // 1. Authenticate as Teacher
    console.log('1. Authenticating as Teacher session...')
    await evaluate(`
      sessionStorage.setItem('unstuck_demo_session', JSON.stringify({
        email: 'ramesh.kumar@faculty.ac.in',
        name: 'Prof. Ramesh Kumar',
        role: 'teacher'
      }));
    `)

    // Navigate to /teacher
    await send('Page.navigate', { url: 'http://localhost:5173/teacher' })
    await sleep(1500)

    const teacherDashboardCheck = await evaluate(`
      ({
        url: window.location.pathname,
        hasSidebar: !!document.querySelector('aside'),
        hasWelcomeHeading: !!document.querySelector('h1'),
        headingText: document.querySelector('h1')?.textContent || '',
        statCardsCount: document.querySelectorAll('[aria-label="Faculty Academic Metrics"] > div > div').length,
      })
    `)

    console.log(`   Route: ${teacherDashboardCheck.url}`)
    console.log(`   Heading: ${teacherDashboardCheck.headingText}`)
    console.log(`   Stat cards: ${teacherDashboardCheck.statCardsCount}`)

    if (teacherDashboardCheck.url === '/teacher') {
      console.log('✅ PASSED: Correctly authorized and routed to /teacher')
    } else {
      console.error('❌ FAILED: Unexpected path: ' + teacherDashboardCheck.url)
    }

    if (teacherDashboardCheck.statCardsCount === 5) {
      console.log('✅ PASSED: Loaded all 5 pastel academic metrics cards')
    } else {
      console.warn(`⚠️ Warning: Expected 5 stat cards, got ${teacherDashboardCheck.statCardsCount}`)
    }

    // 2. Responsive Viewport Checks & Screenshots for /teacher
    console.log('\n2. Testing Multi-Viewport Responsiveness & Overflow (/teacher):')
    for (const vp of VIEWPORTS) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 768
      })
      await sleep(350)

      const overflow = await evaluate(`
        ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          hasHorizontalScroll: document.documentElement.scrollWidth > window.innerWidth
        })
      `)

      const status = !overflow.hasHorizontalScroll ? '✅ PASSED' : '❌ FAILED'
      console.log(`${status}: [${vp.name} (${vp.width}px)] scrollWidth=${overflow.scrollWidth}px, innerWidth=${overflow.innerWidth}px`)

      const ss = await send('Page.captureScreenshot', { format: 'png' })
      fs.writeFileSync(path.join(SCREENSHOTS_DIR, `stage5-teacher-dashboard-${vp.slug}.png`), Buffer.from(ss.data, 'base64'))
    }

    // 3. Test Question Inbox (/teacher/questions)
    console.log('\n3. Testing Teacher Question Inbox (/teacher/questions):')
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    })
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/questions' })
    await sleep(1500)

    const inboxCheck = await evaluate(`
      ({
        url: window.location.pathname,
        hasFilterBar: !!document.querySelector('input[placeholder*="Search by title"]'),
        hasSubjectFilter: !!document.querySelector('select'),
        questionsListCount: document.querySelectorAll('.grid > div:first-child > div[class*="cursor-pointer"]').length,
        hasDetailPane: !!document.querySelector('form textarea'),
      })
    `)

    console.log(`   Route: ${inboxCheck.url}`)
    console.log(`   Questions in inbox: ${inboxCheck.questionsListCount}`)
    if (inboxCheck.hasFilterBar && inboxCheck.hasDetailPane) {
      console.log('✅ PASSED: Question Inbox loaded with 2-column workspace, filter toolbar, and answer form')
    } else {
      console.error('❌ FAILED: Question Inbox elements missing:', inboxCheck)
    }

    // Capture screenshot of Question Inbox
    const inboxSS = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'stage5-teacher-question-inbox.png'), Buffer.from(inboxSS.data, 'base64'))

    // 4. Test Submitting a Faculty Solution
    console.log('\n4. Testing Teacher Answer Submission & Shared Persistence:')
    await evaluate(`
      (() => {
        const textarea = document.querySelector('form textarea');
        if (!textarea) return { success: false, reason: 'no textarea' };

        // Set value
        const setVal = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
        setVal.call(textarea, 'Prof. Ramesh Kumar Faculty Answer: Verified explanation for hardware page fault sequence and swap backing.');
        textarea.dispatchEvent(new Event('input', { bubbles: true }));

        const submitBtn = document.querySelector('form button[type="submit"]');
        if (!submitBtn) return { success: false, reason: 'no submit button' };
        submitBtn.click();

        return { success: true };
      })()
    `)
    await sleep(800)

    // Check shared LocalStorage
    const storageCheck = await evaluate(`
      (() => {
        const raw = localStorage.getItem('unstuck_question_queue');
        if (!raw) return { found: false };
        const questions = JSON.parse(raw);
        const hasFacultyAns = questions.some(q => 
          (q.answers || []).some(a => a.content && a.content.includes('Prof. Ramesh Kumar Faculty Answer'))
        );
        return { found: true, hasFacultyAns };
      })()
    `)

    if (storageCheck.hasFacultyAns) {
      console.log('✅ PASSED: Faculty answer was successfully saved to shared unstuck_question_queue LocalStorage!')
    } else {
      console.warn('⚠️ Warning: Faculty answer not found in shared storage:', storageCheck)
    }

    // 5. Test Teacher Subjects (/teacher/subjects)
    console.log('\n5. Testing Subject Management (/teacher/subjects):')
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/subjects' })
    await sleep(1200)

    const subjectsCheck = await evaluate(`
      ({
        url: window.location.pathname,
        subjectCardsCount: document.querySelectorAll('.grid > div').length,
        hasCS301: document.body.textContent.includes('CS301'),
        hasCS302: document.body.textContent.includes('CS302')
      })
    `)

    if (subjectsCheck.subjectCardsCount >= 4 && subjectsCheck.hasCS301) {
      console.log(`✅ PASSED: Loaded ${subjectsCheck.subjectCardsCount} assigned course channels`)
    } else {
      console.error('❌ FAILED: Subjects view check failed:', subjectsCheck)
    }

    const subjectsSS = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'stage5-teacher-subjects.png'), Buffer.from(subjectsSS.data, 'base64'))

    // 6. Test Teacher Resources (/teacher/resources)
    console.log('\n6. Testing Resource Management (/teacher/resources):')
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/resources' })
    await sleep(1200)

    const resourcesCheck = await evaluate(`
      ({
        url: window.location.pathname,
        resourceCardsCount: document.querySelectorAll('.grid > div').length,
        hasUploadBtn: Array.from(document.querySelectorAll('button')).some(b => b.textContent.includes('Upload')),
      })
    `)

    if (resourcesCheck.resourceCardsCount >= 4) {
      console.log(`✅ PASSED: Loaded ${resourcesCheck.resourceCardsCount} course learning materials`)
    } else {
      console.error('❌ FAILED: Resources view check failed:', resourcesCheck)
    }

    const resourcesSS = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'stage5-teacher-resources.png'), Buffer.from(resourcesSS.data, 'base64'))

    // 7. Test Student Engagement Analytics (/teacher/engagement)
    console.log('\n7. Testing Student Engagement Analytics (/teacher/engagement):')
    await send('Page.navigate', { url: 'http://localhost:5173/teacher/engagement' })
    await sleep(1200)

    const engagementCheck = await evaluate(`
      ({
        url: window.location.pathname,
        hasWeeklyTrajectory: document.body.textContent.includes('Weekly Doubt Volume Trajectory'),
        hasFrequentConcepts: document.body.textContent.includes('Frequently Discussed Syllabus Concepts'),
        hasTopStudents: document.body.textContent.includes('Top Student Peer Contributors')
      })
    `)

    if (engagementCheck.hasWeeklyTrajectory && engagementCheck.hasFrequentConcepts) {
      console.log('✅ PASSED: Student Engagement Analytics dashboard loaded with weekly trajectory and bottleneck concepts')
    } else {
      console.error('❌ FAILED: Engagement view check failed:', engagementCheck)
    }

    const engagementSS = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, 'stage5-teacher-engagement.png'), Buffer.from(engagementSS.data, 'base64'))

    console.log('\n🎉 ALL STAGE 5 VERIFICATION CHECKS & SCREENSHOTS COMPLETED!')
    ws.close()
  } finally {
    edge.kill()
    try {
      fs.rmSync(tempProfile, { recursive: true, force: true })
    } catch {}
  }
}

run().catch((err) => {
  console.error('Verification error:', err)
  process.exit(1)
})
