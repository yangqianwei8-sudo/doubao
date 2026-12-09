// 逐屏截图基线：node scripts/snap.mjs
// 需要：npm i -D playwright && npx playwright install chromium
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const SRC = resolve('采购管理-高保真原型.html')   // 原型路径，按实际位置调整
const OUT = resolve('assets/ref')
const VIEWS = Array.from({ length: 19 }, (_, i) => 'v-' + String(i + 1).padStart(2, '0'))

mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 967, height: 883 }, deviceScaleFactor: 2 })
await page.goto('file://' + SRC)

// 与验收同口径：1440 布局 + zoom 0.62，可在 967 视口看到完整页面
await page.evaluate(() => {
  const app = document.querySelector('.app')
  app.style.width = '1440px'
  app.style.height = '1300px'
  document.querySelector('.content').style.height = '1244px'
  document.documentElement.style.zoom = '0.62'
})

for (const id of VIEWS) {
  await page.click(`.nav-item[data-view="${id}"]`)
  const tabs = await page.locator(`#${id} .tabgroup >> nth=0 >> .tab`).count()
  const n = Math.max(tabs, 1)
  for (let i = 0; i < n; i++) {
    if (tabs) await page.locator(`#${id} .tabgroup >> nth=0 >> .tab`).nth(i).click()
    await page.evaluate(() => { const h = document.getElementById('viewHost'); if (h) h.scrollTop = 0 })
    await page.waitForTimeout(120)
    await page.screenshot({ path: `${OUT}/${id}-t${i + 1}.png`, fullPage: false })
  }
}

await browser.close()
console.log('ref shots ->', OUT)