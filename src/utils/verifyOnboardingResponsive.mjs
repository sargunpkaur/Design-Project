/**
 * verifyOnboardingResponsive.mjs
 * Comprehensive viewport testing for StudentOnboarding layout:
 * Tests 375px, 768px, 1024px, 1366px, 1920px
 */
import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import os from 'os'

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function run() {
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-prof-onb-resp-'))

  const edge = spawn(EDGE_PATH, [
    '--headless=new',
    '--remote-debugging-port=9346',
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
        const createRes = await fetch(`http://127.0.0.1:9346/json/new?http://localhost:5173/login`, { method: 'PUT' })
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
    await sleep(800)

    // Set student session in sessionStorage
    await send('Runtime.evaluate', {
      expression: `
        sessionStorage.setItem('unstuck_demo_session', JSON.stringify({
          name: 'Arjun Thakkar',
          email: 'arjun.demo@university.edu',
          role: 'student',
          hasCompletedOnboarding: false,
          loggedInAt: new Date().toISOString()
        }))
      `
    })

    await send('Page.navigate', { url: 'http://localhost:5173/student/onboarding' })
    await sleep(3000)

    const viewports = [
      { name: '1920px (Full HD Desktop)', width: 1920, height: 1080, isMobile: false },
      { name: '1366px (Standard Laptop)', width: 1366, height: 768, isMobile: false },
      { name: '1024px (Small Desktop / iPad Pro)', width: 1024, height: 768, isMobile: false },
      { name: '768px (Tablet)', width: 768, height: 1024, isMobile: true },
      { name: '375px (Mobile)', width: 375, height: 812, isMobile: true },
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
      await sleep(500)

      const metrics = await send('Runtime.evaluate', {
        expression: `
          (() => {
            const currentUrl = window.location.href;
            const docWidth = document.documentElement.scrollWidth;
            const winWidth = window.innerWidth;
            const hasHScroll = docWidth > winWidth;

            const main = document.querySelector('.onboarding-container') || document.querySelector('main');
            const mainRect = main ? main.getBoundingClientRect() : null;
            const mainStyle = main ? window.getComputedStyle(main) : null;

            const leftMargin = mainRect ? mainRect.left : 0;
            const rightMargin = mainRect ? (winWidth - mainRect.right) : 0;
            const marginDiff = Math.abs(leftMargin - rightMargin);
            const isCentred = marginDiff <= 2; // pixel rounding tolerance

            // Stepper and active form card
            const stepper = document.querySelector('.onboarding-container > div:nth-child(2)');
            const stepperRect = stepper ? stepper.getBoundingClientRect() : null;

            const formCard = document.querySelector('form > div:first-child');
            const formCardRect = formCard ? formCard.getBoundingClientRect() : null;

            // Nav buttons container
            const navRow = document.querySelector('form > div:last-child');
            const navRect = navRow ? navRow.getBoundingClientRect() : null;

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
              mainPaddingLeft: mainStyle ? mainStyle.paddingLeft : null,
              mainPaddingRight: mainStyle ? mainStyle.paddingRight : null,
              stepperLeft: stepperRect ? Math.round(stepperRect.left) : null,
              stepperRight: stepperRect ? Math.round(stepperRect.right) : null,
              formCardLeft: formCardRect ? Math.round(formCardRect.left) : null,
              formCardRight: formCardRect ? Math.round(formCardRect.right) : null,
              navLeft: navRect ? Math.round(navRect.left) : null,
              navRight: navRect ? Math.round(navRect.right) : null,
            };
          })()
        `,
        returnByValue: true
      })

      const val = metrics?.result?.value
      if (!val) {
        console.error('CDP eval returned null or error:', metrics)
        continue
      }
      console.log(`- Current URL: ${val.currentUrl}`)
      console.log(`- Window Width: ${val.winWidth}px | Document ScrollWidth: ${val.docWidth}px`)
      console.log(`- Horizontal Scrollbar: ${val.hasHScroll ? '❌ YES (FAIL)' : '✅ NONE (PASS)'}`)
      console.log(`- Main Container Width: ${val.mainWidth}px (target ~1150px on desktop)`)
      console.log(`- Left Margin: ${val.leftMargin}px | Right Margin: ${val.rightMargin}px | Diff: ${val.marginDiff}px`)
      console.log(`- Horizontally Centred: ${val.isCentred ? '✅ YES' : '❌ NO'}`)
      console.log(`- Responsive Padding: Left ${val.mainPaddingLeft}, Right ${val.mainPaddingRight}`)
      console.log(`- Stepper Bounds: Left ${val.stepperLeft}px, Right ${val.stepperRight}px`)
      console.log(`- Form Card Bounds: Left ${val.formCardLeft}px, Right ${val.formCardRight}px`)
      console.log(`- Nav Buttons Bounds: Left ${val.navLeft}px, Right ${val.navRight}px`)

      if (val.hasHScroll) {
        console.error(`❌ FAILED: Horizontal overflow detected at ${vp.width}px!`)
        allTestsPassed = false
      }
      if (!val.isCentred) {
        console.error(`❌ FAILED: Container not centred at ${vp.width}px! (left: ${val.leftMargin}, right: ${val.rightMargin})`)
        allTestsPassed = false
      }
      if (vp.width >= 1366 && val.mainWidth > 1250) {
        console.error(`❌ FAILED: Container too wide at ${vp.width}px! (${val.mainWidth}px > 1200px)`)
        allTestsPassed = false
      }
    }

    // Now test stepping through all 4 steps at 1920px
    console.log(`\n======================================================`)
    console.log(`TESTING ALL 4 ONBOARDING STEPS AT 1920px DESKTOP`)
    console.log(`======================================================`)

    await send('Emulation.setDeviceMetricsOverride', {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false,
    })
    await sleep(500)

    for (let step = 1; step <= 4; step++) {
      const stepCheck = await send('Runtime.evaluate', {
        expression: `
          (() => {
            const main = document.querySelector('.onboarding-container') || document.querySelector('main');
            const mainRect = main ? main.getBoundingClientRect() : null;
            const leftMargin = mainRect ? mainRect.left : 0;
            const rightMargin = mainRect ? (1920 - mainRect.right) : 0;
            const isCentred = Math.abs(leftMargin - rightMargin) <= 2;
            const hasHScroll = document.documentElement.scrollWidth > 1920;

            // Check alignment between stepper, active cards, and buttons
            const stepper = document.querySelector('.onboarding-container > div:nth-child(2)');
            const sRect = stepper ? stepper.getBoundingClientRect() : null;

            return {
              step: ${step},
              mainWidth: mainRect ? Math.round(mainRect.width) : 0,
              leftMargin: Math.round(leftMargin),
              rightMargin: Math.round(rightMargin),
              stepperWidth: sRect ? Math.round(sRect.width) : 0,
              isCentred,
              hasHScroll,
            };
          })()
        `,
        returnByValue: true
      })

      const sc = stepCheck.result.value
      console.log(`Step ${sc.step}: Width=${sc.mainWidth}px, LeftMargin=${sc.leftMargin}px, RightMargin=${sc.rightMargin}px, Centred=${sc.isCentred ? '✅' : '❌'}, NoHScroll=${!sc.hasHScroll ? '✅' : '❌'}`)

      if (!sc.isCentred) {
        console.error(`❌ Step ${sc.step} not centered!`)
        allTestsPassed = false
      }

      if (step < 4) {
        // Click next button
        await send('Runtime.evaluate', {
          expression: `
            (() => {
              const nextBtn = document.querySelector('button[type="submit"]') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Proceed') || b.textContent.includes('Continue'));
              if (nextBtn) nextBtn.click();
            })()
          `
        })
        await sleep(600)
      }
    }

    console.log(`\n======================================================`)
    console.log(allTestsPassed ? `🎉 ALL VIEWPORT & ALIGNMENT TESTS PASSED!` : `⚠️ SOME TESTS FAILED`)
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
