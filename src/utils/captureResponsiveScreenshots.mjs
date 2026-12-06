/**
 * captureResponsiveScreenshots.mjs
 * Captures screenshots across multiple viewport widths for responsive testing.
 */
import { execSync, spawn } from 'child_process'
import { mkdtempSync, existsSync } from 'fs'
import { tmpdir } from 'os'
import { join, resolve } from 'path'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const BASE = 'http://localhost:5173'

const SCREENSHOTS_DIR = resolve(process.cwd(), 'src', 'utils')

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

// Use simpler approach: Puppeteer-free pure headless screenshots
async function simpleCapture(route, filename, width, height = 900) {
  const tempDir = mkdtempSync(join(tmpdir(), 'edge-simple-'))
  const outPath = join(SCREENSHOTS_DIR, filename)

  try {
    execSync(
      `"${EDGE}" --headless=new --disable-gpu --no-sandbox --screenshot="${outPath}" --window-size=${width},${height} "${BASE}${route}"`,
      { timeout: 10000, stdio: 'ignore' }
    )
    return existsSync(outPath)
  } catch {
    // Try alternate approach
    const browser = spawn(EDGE, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      `--screenshot=${outPath}`,
      `--window-size=${width},${height}`,
      BASE + route
    ], { stdio: 'ignore' })
    await sleep(4000)
    browser.kill()
    return existsSync(outPath)
  } finally {
    // cleanup temp
    try { execSync(`rmdir /s /q "${tempDir}"`, { stdio: 'ignore' }) } catch {}
  }
}

const captures = [
  { route: '/', filename: 'screenshot_landing_1440.png', width: 1440, height: 900 },
  { route: '/', filename: 'screenshot_landing_375.png', width: 375, height: 812 },
  { route: '/login', filename: 'screenshot_login_375.png', width: 375, height: 812 },
  { route: '/login', filename: 'screenshot_login_768.png', width: 768, height: 1024 },
  { route: '/signup', filename: 'screenshot_signup_375.png', width: 375, height: 812 },
]

console.log('Starting responsive screenshot capture...')
console.log(`Base URL: ${BASE}`)
console.log(`Screenshots saved to: ${SCREENSHOTS_DIR}`)

for (const { route, filename, width, height } of captures) {
  console.log(`\nCapturing ${filename} (${width}x${height})...`)
  const ok = await simpleCapture(route, filename, width, height)
  console.log(ok ? `✅ Saved: ${filename}` : `⚠️  Could not save: ${filename}`)
}

console.log('\nDone.')
