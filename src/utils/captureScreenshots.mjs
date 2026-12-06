import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import os from 'os'

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function captureOne(url, outputPath, width, height) {
  console.log(`\n========================================`)
  console.log(`Capturing ${url} (${width}x${height})...`)
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-prof-'))

  const edge = spawn(EDGE_PATH, [
    '--headless=new',
    '--remote-debugging-port=9333',
    `--user-data-dir=${tempProfile}`,
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    `--window-size=${width},${height}`,
    'about:blank'
  ])

  try {
    // Wait for CDP
    let pageTarget = null
    for (let i = 0; i < 30; i++) {
      await sleep(200)
      try {
        const createRes = await fetch(`http://127.0.0.1:9333/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })
        pageTarget = await createRes.json()
        if (pageTarget && pageTarget.webSocketDebuggerUrl) break
      } catch {
        // Retry
      }
    }

    if (!pageTarget || !pageTarget.webSocketDebuggerUrl) {
      throw new Error('Failed to create page target via CDP')
    }

    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => {
      ws.onopen = resolve
      ws.onerror = reject
    })

    let msgId = 1
    const send = (method, params = {}) => {
      return new Promise((resolve) => {
        const id = msgId++
        const handler = (event) => {
          const res = JSON.parse(event.data)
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
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 600,
    })

    await sleep(2000) // wait for render

    // Measure computed spacing
    const evalResult = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const main = document.querySelector('main');
          const card = main ? main.querySelector('div') : null;
          const innerWrapper = card ? card.querySelector('.auth-card-content') : null;
          const input = document.querySelector('input');

          if (!card || !innerWrapper) return { error: 'Card or innerWrapper not found' };

          const cardRect = card.getBoundingClientRect();
          const cardComputed = window.getComputedStyle(card);
          const innerComputed = window.getComputedStyle(innerWrapper);
          const inputRect = input ? input.getBoundingClientRect() : null;

          return {
            viewportWidth: window.innerWidth,
            cardWidth: Math.round(cardRect.width),
            cardLeft: Math.round(cardRect.left),
            cardRight: Math.round(cardRect.right),
            cardBorderLeft: cardComputed.borderLeftWidth,
            cardBorderRight: cardComputed.borderRightWidth,
            innerPaddingLeft: innerComputed.paddingLeft,
            innerPaddingRight: innerComputed.paddingRight,
            innerPaddingTop: innerComputed.paddingTop,
            innerPaddingBottom: innerComputed.paddingBottom,
            inputWidth: inputRect ? Math.round(inputRect.width) : null,
            visibleLeftGap: inputRect ? Math.round(inputRect.left - cardRect.left) : null,
            visibleRightGap: inputRect ? Math.round(cardRect.right - inputRect.right) : null,
          };
        })()
      `,
      returnByValue: true
    })

    console.log('DOM Measurements:', JSON.stringify(evalResult.result.value, null, 2))

    const result = await send('Page.captureScreenshot', { format: 'png' })
    if (result && result.data) {
      fs.writeFileSync(outputPath, Buffer.from(result.data, 'base64'))
      console.log(`✅ Success: ${outputPath} (${fs.statSync(outputPath).size} bytes)`)
    } else {
      throw new Error('Capture failed: No data')
    }

    ws.close()
  } finally {
    edge.kill()
    await sleep(400)
    try {
      fs.rmSync(tempProfile, { recursive: true, force: true })
    } catch {}
  }
}

async function run() {
  await captureOne('http://localhost:5173/login', 'screenshot_login_1440.png', 1440, 900)
  await captureOne('http://localhost:5173/signup', 'screenshot_signup_1440.png', 1440, 1000)
  await captureOne('http://localhost:5173/login', 'screenshot_login_390.png', 390, 844)
  await captureOne('http://localhost:5173/signup', 'screenshot_signup_390.png', 390, 950)
  console.log('\nALL SCREENSHOTS CAPTURED AND MEASURED SUCCESSFULLY!')
}

run().catch(err => {
  console.error('Error during capture:', err)
  process.exit(1)
})
