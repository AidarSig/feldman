import { chromium, expect } from '@playwright/test'
import fs from 'node:fs/promises'
import sharp from 'sharp'

const pass = process.argv[2] || 'pass2'
const dir = 'qa/' + pass
const raw = JSON.parse(
  await fs.readFile('input/scraped/raw-content.json', 'utf8'),
).home.blocks[1].parts.filter((x) => x.text?.trim())
const browser = await chromium.launch()
try {
  await Promise.all(
    [
      [1440, 900],
      [1920, 1080],
      [390, 844],
    ].map(async ([width, height]) => {
      const mobile = width === 390
      const page = await browser.newPage({
        viewport: { width, height },
        isMobile: mobile,
        hasTouch: mobile,
      })
      const errors = []
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      page.on('pageerror', (e) => errors.push(String(e)))
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push([r.status(), r.url()])
      })
      page.on('requestfailed', (r) => errors.push([r.url(), r.failure()]))
      await page.goto('http://127.0.0.1:4173/feldman/', {
        waitUntil: 'networkidle',
      })
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = 'eager'
            return img.decode()
          }),
        )
      })
      const cover = page.locator('.cover')
      const parts = await cover
        .locator('[data-copy]')
        .evaluateAll((nodes) =>
          nodes.map((el) => [el.dataset.copy, el.textContent]),
        )
      expect(parts.length).toBe(15)
      for (const [key, value] of parts)
        expect(value).toBe(raw[Number(key.split('.')[1])].text)
      const source = await cover.locator('.subject').getAttribute('src')
      await expect(
        cover.locator('.projection[aria-hidden="true"][alt=""]'),
      ).toHaveCount(2)
      for (const img of await cover.locator('.projection').all())
        await expect(img).toHaveAttribute('src', source)
      const name = 'hero-' + width
      const snap = await page.screenshot({ path: dir + '/' + name + '.png' })
      const wide = await page.evaluate(
        () => document.documentElement.scrollWidth,
      )
      expect(wide).toBe(width)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      expect((await page.screenshot()).equals(snap)).toBeTruthy()
      if (width !== 1920) {
        const label = mobile ? 'mobile-390' : 'desktop-1440'
        const full = await page.screenshot({
          fullPage: true,
          path: 'temp/screenshots/' + label + '.png',
        })
        await fs.writeFile(
          'temp/screenshots/pass-' + pass.at(-1) + '/' + label + '.png',
          full,
        )
        const bounds = await cover.boundingBox()
        const start = Math.ceil(bounds.height)
        const { height: h } = await sharp(full).metadata()
        const region = { top: start, left: 0, width, height: h - start }
        const tail = (img) => sharp(img).extract(region).raw().toBuffer()
        const ref = 'temp/hero-baseline/full-' + label + '.png'
        if (await fs.stat(ref).catch(() => false))
          expect((await tail(full)).equals(await tail(ref))).toBeTruthy()
      }
      await page.locator('.buttons .white').click()
      await expect(page.locator('.booking')).toBeVisible()
      await page.keyboard.press('Escape')
      await page.locator('.hamb').click()
      await expect(page.locator('.contentsDialog')).toBeVisible()
      await page.keyboard.press('Escape')
      console.log({ width, height, wide, copy: parts.length, errors })
      expect(errors).toEqual([])
      await page.close()
    }),
  )
} finally {
  await browser.close()
}
