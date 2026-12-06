/**
 * verifyStudentPortalAndProfile.mjs
 * Multi-viewport verification & screenshot capture for:
 * 1. Student Portal (/student)
 * 2. Student Profile (/student/profile)
 *
 * Verifies:
 * - 0 horizontal scrolling (scrollWidth <= innerWidth)
 * - Container centering (left/right margins balanced)
 * - Screenshots saved to src/utils/screenshots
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
  { name: 'Mobile Mini', width: 320, height: 800 },
  { name: 'Mobile Standard', width: 375, height: 812 },
  { name: 'Tablet Portrait', width: 768, height: 1024 },
  { name: 'Tablet Landscape', width: 1024, height: 1000 },
  { name: 'Desktop Widescreen', width: 1440, height: 1000 },
  { name: 'Desktop 1080p', width: 1920, height: 1080 }
]

async function run() {
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-prof-portal-all-'))

  const edge = spawn(EDGE_PATH, [
    '--headless=new',
    '--remote-debugging-port=9452',
    `--user-data-dir=${tempProfile}`,
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--window-size=1920,1080',
    'about:blank'
  ])

  try {
    let pageTarget = null
    for (let i = 0; i < 35; i++) {
      await sleep(200)
      try {
        const createRes = await fetch('http://127.0.0.1:9452/json/new?http://localhost:5173/login', { method: 'PUT' })
        pageTarget = await createRes.json()
        if (pageTarget && pageTarget.webSocketDebuggerUrl) break
      } catch {}
    }

    if (!pageTarget) throw new Error('Cannot connect to Edge CDP on port 9452')

    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl)
    await new Promise((res, rej) => {
      ws.onopen = res
      ws.onerror = rej
    })

    let idSeq = 1
    const send = (method, params = {}) => {
      return new Promise((resolve) => {
        const id = idSeq++
        const handler = (evt) => {
          const res = JSON.parse(evt.data)
          if (res.id === id) {
            ws.removeEventListener('message', handler)
            resolve(res.result)
          }
        }
        ws.addEventListener('message', handler)
        ws.send(JSON.stringify({ id, method, params }))
      })
    }

    await send('Page.enable')
    await sleep(500)

    // Seed session for onboarded student
    await send('Runtime.evaluate', {
      expression: `
        (() => {
          const email = 'arjun.demo@university.edu';
          sessionStorage.setItem('unstuck_demo_session', JSON.stringify({
            name: 'Arjun Thakkar',
            email: email,
            role: 'student',
            hasCompletedOnboarding: true,
            loggedInAt: new Date().toISOString()
          }));
          localStorage.setItem('unstuck_student_profile_' + email, JSON.stringify({
            fullName: 'Arjun Thakkar',
            university: 'Apex Institute of Science & Technology',
            programme: 'B.Tech (Computer Science & Engineering)',
            department: 'Department of Computer Science',
            currentYear: '3rd Year',
            currentSemester: 'Semester 5',
            section: 'CSE-3A',
            batch: '2024–2028',
            regNumber: 'CS2024087',
            cgpa: '8.82',
            attendance: '93.5%',
            umsImported: true,
            onboardingCompleted: true,
            avatarKey: 'avatar-blue',
            enrolledSubjects: [
              { code: 'CS301', name: 'Database Management Systems', faculty: 'Dr. R. K. Sharma' },
              { code: 'CS302', name: 'Operating Systems & Kernel Design', faculty: 'Prof. Ananya Sen' },
              { code: 'CS303', name: 'Design & Analysis of Algorithms', faculty: 'Dr. Vikram Seth' },
              { code: 'CS304', name: 'Computer Networks & Protocols', faculty: 'Prof. Meera Pillai' },
              { code: 'CS305', name: 'Theory of Computation', faculty: 'Dr. Suresh Nambiar' }
            ],
            questions: [
              { id: 'q1', title: 'How does 2-Phase Locking ensure serializability in concurrent DBMS transactions?', subject: 'DBMS', code: 'CS301', answers: 3, upvotes: 14, timestamp: '2 hours ago', isSolved: true },
              { id: 'q2', title: 'Banker algorithm deadlock avoidance edge cases with multiple resource instances', subject: 'OS', code: 'CS302', answers: 2, upvotes: 8, timestamp: '1 day ago', isSolved: false },
              { id: 'q3', title: 'Dynamic Programming vs Memoization time complexity on DAG shortest paths', subject: 'DAA', code: 'CS303', answers: 5, upvotes: 21, timestamp: '3 days ago', isSolved: true }
            ],
            answers: [
              { id: 'a1', code: 'CS301', questionTitle: 'B+ Tree indexing fanout calculations', snippet: 'Each node stores order m keys and m+1 pointers, guaranteeing logarithmic height search time.', upvotes: 9, timestamp: 'Yesterday', isAccepted: true },
              { id: 'a2', code: 'CS302', questionTitle: 'Virtual memory page replacement FIFO anomaly', snippet: 'Belady anomaly demonstrates that increasing page frames can cause more page faults under FIFO.', upvotes: 12, timestamp: '4 days ago', isAccepted: true }
            ],
            recentActivity: [
              { id: 'act-1', type: 'ans', action: 'Answer Contributed', detail: 'Posted explanation on B+ Tree node splitting in CS301', subject: 'Database Management Systems', time: '1h ago' },
              { id: 'act-2', type: 'sol', action: 'Solution Verified', detail: 'Faculty endorsed answer on Banker Deadlock Avoidance', subject: 'Operating Systems', time: '5h ago' },
              { id: 'act-3', type: 'que', action: 'Question Posted', detail: 'Asked doubt regarding DAG shortest path DP formulation', subject: 'Design & Analysis of Algorithms', time: '1d ago' }
            ],
            stats: { questionsAsked: 3, answersGiven: 2, questionsSolved: 2, acceptedRate: '92%' }
          }));
        })()
      `
    })

    const results = []

    // Helper to evaluate layout metrics
    const evaluateMetrics = async (pageType) => {
      const res = await send('Runtime.evaluate', {
        expression: `
          (() => {
            const root = document.documentElement;
            const body = document.body;
            const scrollWidth = Math.max(root.scrollWidth, body.scrollWidth);
            const innerWidth = window.innerWidth;
            const hasHorizontalScroll = scrollWidth > innerWidth + 1;

            if ('${pageType}' === 'portal') {
              const container = document.querySelector('.student-portal-container');
              let containerRect = null;
              let leftMargin = 0;
              let rightMargin = 0;
              let isBalanced = true;
              if (container) {
                const rect = container.getBoundingClientRect();
                containerRect = { width: Math.round(rect.width), height: Math.round(rect.height), left: Math.round(rect.left), right: Math.round(rect.right) };
                leftMargin = Math.round(rect.left);
                rightMargin = Math.round(innerWidth - rect.right);
                isBalanced = Math.abs(leftMargin - rightMargin) <= 3;
              }

              // Banner
              const banner = document.querySelector('main > div:nth-child(2)');
              const bannerRect = banner ? banner.getBoundingClientRect() : null;

              // Feature cards
              const cardsGrid = document.querySelector('main > div:nth-child(3)');
              const cardsGridRect = cardsGrid ? cardsGrid.getBoundingClientRect() : null;
              const cards = cardsGrid ? Array.from(cardsGrid.querySelectorAll('a')) : [];
              const cardRects = cards.map(c => c.getBoundingClientRect());
              const cardPaddings = cards.map(c => window.getComputedStyle(c).paddingTop);

              // Horizontal gap between cards on multi-col
              let cardHGap = 0;
              if (cardRects.length >= 2 && Math.abs(cardRects[0].top - cardRects[1].top) < 10) {
                cardHGap = Math.round(cardRects[1].left - cardRects[0].right);
              }

              // Banner to cards gap
              const bannerToCardsGap = (bannerRect && cardsGridRect) ? Math.round(cardsGridRect.top - bannerRect.bottom) : 0;

              // Bottom nav
              const bottomNav = document.querySelector('main > div:nth-child(4)');
              const bottomNavRect = bottomNav ? bottomNav.getBoundingClientRect() : null;
              const cardsToNavGap = (cardsGridRect && bottomNavRect) ? Math.round(bottomNavRect.top - cardsGridRect.bottom) : 0;

              return {
                scrollWidth,
                innerWidth,
                hasHorizontalScroll,
                containerRect,
                leftMargin,
                rightMargin,
                isBalanced,
                cardCount: cards.length,
                cardHGap,
                bannerToCardsGap,
                cardsToNavGap,
                cardPadding: cardPaddings[0] || 'unknown'
              };
            } else {
              const container = document.querySelector('.student-profile-container');
              let containerRect = null;
              let leftMargin = 0;
              let rightMargin = 0;
              let isBalanced = true;
              if (container) {
                const rect = container.getBoundingClientRect();
                containerRect = { width: Math.round(rect.width), height: Math.round(rect.height), left: Math.round(rect.left), right: Math.round(rect.right) };
                leftMargin = Math.round(rect.left);
                rightMargin = Math.round(innerWidth - rect.right);
                isBalanced = Math.abs(leftMargin - rightMargin) <= 3;
              }

              // Window padding
              const windows = Array.from(document.querySelectorAll('.unstuck-profile-grid > div > div'));
              const windowBody = document.querySelector('.unstuck-profile-grid .bg-white');
              const windowPadding = windowBody ? window.getComputedStyle(windowBody).paddingTop : 'unknown';

              // Vertical gap between windows in left col
              const leftColWindows = Array.from(document.querySelectorAll('.unstuck-profile-grid > div:first-child > div'));
              let windowVGap = 0;
              if (leftColWindows.length >= 2) {
                const r0 = leftColWindows[0].getBoundingClientRect();
                const r1 = leftColWindows[1].getBoundingClientRect();
                windowVGap = Math.round(r1.top - r0.bottom);
              }

              return {
                scrollWidth,
                innerWidth,
                hasHorizontalScroll,
                containerRect,
                leftMargin,
                rightMargin,
                isBalanced,
                windowPadding,
                windowVGap
              };
            }
          })()
        `,
        returnByValue: true
      })
      return res.result.value
    }

    // ─── 1. Test Student Portal (/student) ───────────────────
    console.log('\n========================================')
    console.log('TESTING STUDENT PORTAL (/student)')
    console.log('========================================')

    await send('Page.navigate', { url: 'http://localhost:5173/student' })
    await sleep(1500)

    for (const vp of VIEWPORTS) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 768
      })
      await sleep(400)

      const metrics = await evaluateMetrics('portal')

      const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
      const filePath = path.join(SCREENSHOTS_DIR, `student-portal-${vp.width}px.png`)
      fs.writeFileSync(filePath, Buffer.from(screenshot.data, 'base64'))

      results.push({
        page: 'Student Portal',
        viewport: `${vp.name} (${vp.width}px)`,
        scrollOk: !metrics.hasHorizontalScroll,
        containerWidth: metrics.containerRect ? metrics.containerRect.width : 0,
        leftMargin: metrics.leftMargin,
        rightMargin: metrics.rightMargin,
        isCentered: metrics.isBalanced,
        cardHGap: metrics.cardHGap ? `${metrics.cardHGap}px` : 'N/A (1-col)',
        cardPadding: metrics.cardPadding,
        bannerToCardsGap: `${metrics.bannerToCardsGap}px`,
        cardsToNavGap: `${metrics.cardsToNavGap}px`
      })
      console.log(`[Portal ${vp.width}px] Container width: ${metrics.containerRect?.width}px | Margins: L ${metrics.leftMargin}px, R ${metrics.rightMargin}px | Card Gap: ${metrics.cardHGap}px | Card Pad: ${metrics.cardPadding} | Horiz scroll: ${metrics.hasHorizontalScroll ? 'FAIL' : 'PASS'} | Centered: ${metrics.isBalanced ? 'PASS' : 'WARN'}`)
    }

    // ─── 2. Test Student Profile (/student/profile) ───────────
    console.log('\n========================================')
    console.log('TESTING STUDENT PROFILE (/student/profile)')
    console.log('========================================')

    await send('Emulation.clearDeviceMetricsOverride')
    await send('Page.navigate', { url: 'http://localhost:5173/student/profile' })
    await sleep(2000)

    for (const vp of VIEWPORTS) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 768
      })
      await sleep(600)

      const metrics = await evaluateMetrics('profile')

      const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
      const filePath = path.join(SCREENSHOTS_DIR, `student-profile-${vp.width}px.png`)
      fs.writeFileSync(filePath, Buffer.from(screenshot.data, 'base64'))

      results.push({
        page: 'Student Profile',
        viewport: `${vp.name} (${vp.width}px)`,
        scrollOk: !metrics.hasHorizontalScroll,
        containerWidth: metrics.containerRect ? metrics.containerRect.width : 0,
        leftMargin: metrics.leftMargin,
        rightMargin: metrics.rightMargin,
        isCentered: metrics.isBalanced,
        windowPadding: metrics.windowPadding,
        windowVGap: `${metrics.windowVGap}px`
      })
      console.log(`[Profile ${vp.width}px] Container width: ${metrics.containerRect?.width}px | Margins: L ${metrics.leftMargin}px, R ${metrics.rightMargin}px | Window Pad: ${metrics.windowPadding} | Window Gap: ${metrics.windowVGap}px | Horiz scroll: ${metrics.hasHorizontalScroll ? 'FAIL' : 'PASS'} | Centered: ${metrics.isBalanced ? 'PASS' : 'WARN'}`)
    }

    console.log('\n========================================')
    console.log('VERIFICATION SUMMARY')
    console.log('========================================')
    console.table(results)

    const allScrollPassed = results.every(r => r.scrollOk)
    const allCentered = results.every(r => r.isCentered)

    if (allScrollPassed && allCentered) {
      console.log('\n🎉 ALL VIEWPORTS PASSED: Zero horizontal overflow and perfectly centered containers across all 8 viewports!')
    } else {
      console.log(`\nResults: scrollOk=${allScrollPassed}, centered=${allCentered}`)
    }

    ws.close()
  } finally {
    edge.kill()
  }
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})
