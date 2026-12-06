/**
 * verifyStudentPortalResponsive.mjs
 * Comprehensive viewport testing for StudentPortalPlaceholder layout:
 * Tests 320px, 375px, 390px, 430px, 768px, 1024px, 1280px, 1440px, 1920px
 * Captures screenshots and verifies zero horizontal scroll and centered container.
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

async function run() {
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-prof-portal-resp-'))

  const edge = spawn(EDGE_PATH, [
    '--headless=new',
    '--remote-debugging-port=9348',
    `--user-data-dir=${tempProfile}`,
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--window-size=1920,1080',
    'about:blank'
  ])

  try {
    let pageTarget = null
    for (let i = 0; i < 30; i++) {
      await sleep(200)
      try {
        const createRes = await fetch(`http://127.0.0.1:9348/json/new?http://localhost:5173/login`, { method: 'PUT' })
        pageTarget = await createRes.json()
        if (pageTarget && pageTarget.webSocketDebuggerUrl) break
      } catch {}
    }

    if (!pageTarget) throw new Error('Cannot connect to Edge CDP')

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
    await sleep(600)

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
            programme: 'B.Tech (Computer Science)',
            currentSemester: 'Semester 5',
            onboardingCompleted: true,
            enrolledSubjects: [
              { code: 'CS201', name: 'Data Structures' },
              { code: 'CS301', name: 'Operating Systems' },
              { code: 'CS302', name: 'Database Management Systems' }
            ]
          }));
        })()
      `
    })

    await send('Page.navigate', { url: 'http://localhost:5173/student' })
    await sleep(2500)

    const viewports = [
      { name: '320px (Small Mobile)', width: 320, height: 640, isMobile: true, capture: true },
      { name: '375px (iPhone SE)', width: 375, height: 667, isMobile: true, capture: true },
      { name: '390px (iPhone 12/13/14)', width: 390, height: 844, isMobile: true, capture: false },
      { name: '430px (iPhone Pro Max)', width: 430, height: 932, isMobile: true, capture: false },
      { name: '768px (iPad / Tablet)', width: 768, height: 1024, isMobile: true, capture: true },
      { name: '1024px (Small Desktop / iPad Pro)', width: 1024, height: 768, isMobile: false, capture: true },
      { name: '1280px (Standard Desktop)', width: 1280, height: 800, isMobile: false, capture: false },
      { name: '1440px (Wide Desktop)', width: 1440, height: 900, isMobile: false, capture: true },
      { name: '1920px (Full HD Desktop)', width: 1920, height: 1080, isMobile: false, capture: true },
    ]

    let allTestsPassed = true

    for (const vp of viewports) {
      console.log(`\n======================================================`)
      console.log(`TESTING VIEWPORT: ${vp.name} (${vp.width}x${vp.height})`)
      console.log(`======================================================`)

      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.isMobile,
      })
      await sleep(600)

      const metrics = await send('Runtime.evaluate', {
        expression: `
          (() => {
            const currentUrl = window.location.href;
            const docWidth = document.documentElement.scrollWidth;
            const winWidth = window.innerWidth;
            const hasHScroll = docWidth > winWidth;

            const main = document.querySelector('.student-portal-container') || document.querySelector('main');
            const mainRect = main ? main.getBoundingClientRect() : null;
            const mainStyle = main ? window.getComputedStyle(main) : null;

            const leftMargin = mainRect ? mainRect.left : 0;
            const rightMargin = mainRect ? (winWidth - mainRect.right) : 0;
            const marginDiff = Math.abs(leftMargin - rightMargin);
            const isCentred = marginDiff <= 2;

            // Header checks
            const header = document.querySelector('header');
            const headerRect = header ? header.getBoundingClientRect() : null;
            const profileBtn = header ? header.querySelector('a[href="/student/profile"]') : null;
            const logoutBtn = header ? header.querySelector('button') : null;

            // Banner
            const banner = document.querySelector('main > div:nth-child(2)');
            const bannerRect = banner ? banner.getBoundingClientRect() : null;

            // Feature cards
            const cardsGrid = document.querySelector('main > div:nth-child(3)');
            const cards = cardsGrid ? Array.from(cardsGrid.querySelectorAll('a')) : [];
            const cardRects = cards.map(c => c.getBoundingClientRect());
            const cardHeights = cardRects.map(r => Math.round(r.height));
            const cardWidths = cardRects.map(r => Math.round(r.width));

            // Bottom Nav
            const bottomNav = document.querySelector('main > div:nth-child(4)');
            const bottomNavRect = bottomNav ? bottomNav.getBoundingClientRect() : null;

            return {
              currentUrl,
              winWidth,
              docWidth,
              hasHScroll,
              mainWidth: mainRect ? Math.round(mainRect.width) : 0,
              leftMargin: Math.round(leftMargin),
              rightMargin: Math.round(rightMargin),
              marginDiff: Math.round(marginDiff),
              isCentred,
              paddingLeft: mainStyle ? mainStyle.paddingLeft : null,
              paddingRight: mainStyle ? mainStyle.paddingRight : null,
              headerHeight: headerRect ? Math.round(headerRect.height) : 0,
              profileBtnVisible: !!profileBtn && profileBtn.offsetParent !== null,
              logoutBtnVisible: !!logoutBtn && logoutBtn.offsetParent !== null,
              bannerWidth: bannerRect ? Math.round(bannerRect.width) : 0,
              bannerLeft: bannerRect ? Math.round(bannerRect.left) : 0,
              cardsCount: cards.length,
              cardHeights,
              cardWidths,
              bottomNavTop: bottomNavRect ? Math.round(bottomNavRect.top) : 0,
            };
          })()
        `,
        returnByValue: true
      })

      const val = metrics.result.value
      console.log(`- Current URL: ${val.currentUrl}`)
      console.log(`- Window Width: ${val.winWidth}px | Document ScrollWidth: ${val.docWidth}px`)
      console.log(`- Horizontal Scrollbar: ${val.hasHScroll ? '❌ YES (FAIL)' : '✅ NONE (PASS)'}`)
      console.log(`- Container Width: ${val.mainWidth}px (max 1200px)`)
      console.log(`- Left Margin: ${val.leftMargin}px | Right Margin: ${val.rightMargin}px | Diff: ${val.marginDiff}px`)
      console.log(`- Horizontally Centred: ${val.isCentred ? '✅ YES' : '❌ NO'}`)
      console.log(`- Responsive Padding: Left ${val.paddingLeft}, Right ${val.paddingRight}`)
      console.log(`- Header Controls: Profile Visible=${val.profileBtnVisible ? '✅' : '❌'}, Logout Visible=${val.logoutBtnVisible ? '✅' : '❌'}`)
      console.log(`- Profile Banner Width: ${val.bannerWidth}px (Full container width)`)
      console.log(`- Feature Cards: ${val.cardsCount} cards | Widths: [${val.cardWidths.join(', ')}]px | Heights: [${val.cardHeights.join(', ')}]px`)

      if (val.hasHScroll) {
        console.error(`❌ FAILED: Horizontal overflow at ${vp.width}px!`)
        allTestsPassed = false
      }
      if (!val.isCentred) {
        console.error(`❌ FAILED: Container not centred at ${vp.width}px!`)
        allTestsPassed = false
      }
      if (vp.width >= 1280 && val.mainWidth > 1202) {
        console.error(`❌ FAILED: Container exceeded max-width 1200px at ${vp.width}px! (${val.mainWidth}px)`)
        allTestsPassed = false
      }

      // Capture screenshot if flagged
      if (vp.capture) {
        const filename = `student_portal_${vp.width}px.png`
        const ss = await send('Page.captureScreenshot', { format: 'png' })
        if (ss && ss.data) {
          const outPath = path.join(SCREENSHOTS_DIR, filename)
          fs.writeFileSync(outPath, Buffer.from(ss.data, 'base64'))
          console.log(`📸 Screenshot saved: ${filename}`)
        }
      }
    }

    console.log(`\n======================================================`)
    console.log(allTestsPassed ? `🎉 ALL 9 VIEWPORTS & LAYOUT AUDITS PASSED!` : `⚠️ SOME VIEWPORT AUDITS FAILED`)
    console.log(`======================================================\n`)

  } catch (err) {
    console.error('Test error:', err)
  } finally {
    edge.kill()
    try { fs.rmSync(tempProfile, { recursive: true, force: true }) } catch {}
    process.exit(0)
  }
}

run()
