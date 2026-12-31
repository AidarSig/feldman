import { visibleCopy } from './visible-copy.mjs'
// Run with --live to refresh the independent snapshot. Never updates source data.
import fs from 'node:fs'
import { parse, parseFragment } from 'parse5'
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const dir = 'temp/verbatim/'
const dest = 'temp/screenshots/' + (process.argv[2] || 'pass-2')
const base = process.env.QA_URL || 'http://127.0.0.1:4173/feldman/'
const raw = JSON.parse(fs.readFileSync('input/scraped/raw-content.json'))
fs.mkdirSync(dir + 'html', { recursive: true })
fs.mkdirSync(dest, { recursive: true })
if (process.argv.includes('--live')) {
  async function download(url, file) {
    const res = await fetch(url)
    assert(res.ok, url)
    const body = await res.text()
    fs.writeFileSync(dir + file, body)
    return body
  }
  const sitemap = await download('https://f-p.su/sitemap.xml', 'sitemap.xml')
  for (const [, url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
    const slug = new URL(url).pathname.slice(1) || 'home'
    assert(Object.hasOwn(raw, slug), 'Missing route ' + slug)
    await download(url, 'html/' + (slug === 'home' ? 'home.html' : slug))
  }
}
function walk(n, fn) {
  if (['script', 'style'].includes(n.tagName)) return
  fn(n)
  for (const c of n.childNodes || []) walk(c, fn)
}
const live = {}
for (const [key, v] of Object.entries(raw)) {
  const html = parse(
    fs.readFileSync(
      dir + 'html/' + (key === 'home' ? 'home.html' : key),
      'utf8',
    ),
  )
  const records = []
  walk(html, (n) => {
    if (n.attrs?.some((a) => a.name === 'data-record-type')) records.push(n)
  })
  live[key] = records.map((n) => {
    const text = []
    function visit(node) {
      if (node.nodeName === '#text') text.push(node.value)
      for (const a of node.attrs || [])
        if (a.name === 'data-success-message')
          walk(parseFragment(a.value), visit)
    }
    walk(n, visit)
    return text
  })
  assert.deepEqual(
    live[key],
    v.blocks
      .slice(1)
      .map((b) =>
        b.parts.flatMap((p) => (p.text === undefined ? [] : [p.text])),
      ),
    key,
  )
}
fs.writeFileSync(dir + 'live.json', JSON.stringify(live, null, 2))
const browser = await chromium.launch()
const results = {}
try {
  await Promise.all(
    [390, 1440].map(async (width) => {
      const p = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 1000 },
        hasTouch: width === 390,
        isMobile: width === 390,
        reducedMotion: 'reduce',
      })
      p.setDefaultTimeout(6000)
      const errors = []
      p.on('pageerror', (e) => errors.push(String(e)))
      p.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push([r.status(), r.url()])
      })
      await p.route('**/*', async (r) => {
        if (r.request().method() === 'POST')
          return r.fulfill({ json: { success: true } })
        if (r.request().resourceType() !== 'document') return r.continue()
        const res = await r.fetch()
        await r.fulfill({
          response: res,
          body: (await res.text()).replace(
            'name="booking-url" content=""',
            'name="booking-url" content="/booking-test"',
          ),
        })
      })
      async function menuLinks() {
        await p.locator('.hamb').click()
        await p.waitForSelector('dialog.contentsDialog[open]')
        const links = await p
          .locator('.contentsDialog a:visible')
          .evaluateAll((nodes) =>
            nodes.map((a) => [a.textContent, a.getAttribute('href')]),
          )
        await p.keyboard.press('Escape')
        await p.waitForSelector('dialog', { state: 'detached' })
        return links
      }
      await p.goto(base)
      const sharedMenu = await menuLinks()
      assert(sharedMenu.length > 0)
      for (const [slug, records] of Object.entries(live)) {
        if (slug === 'home') continue // scripts/qa.mjs handles the interactive home page.
        const expected = new Map()
        const seen = new Set(),
          mismatches = new Set()
        records.forEach((xs, b) =>
          xs
            .filter((x) => x.trim())
            .forEach((value, i) => expected.set(b + '.' + i, value)),
        )
        // Every route uses the home menu. Compare its visible links separately.
        raw[slug].blocks.slice(1).forEach((record, b) => {
          if (record.type === '450')
            for (const id of expected.keys())
              if (id.startsWith(b + '.')) expected.delete(id)
        })
        // Zero Blocks outside the artboard and unlinked popups on archive copies.
        const archive = /^page(114859546|58751395|58758929)\.html$/.test(slug)
        if (archive) {
          expected.delete('1.2')
          if (slug === 'page114859546.html') expected.delete('0.12')
          raw[slug].blocks.slice(1).forEach((r, b) => {
            if (r.type !== '390') return
            const hook = r.parts.find((p) => p.attrs?.['data-tooltip-hook'])
              ?.attrs['data-tooltip-hook']
            if (['#popup:infoblock2', '#popup:infoblock69'].includes(hook)) {
              for (const key of expected.keys())
                if (key.startsWith(b + '.')) expected.delete(key)
            }
          })
        }
        const words = new Set([
          ...expected.values(),
          'Содержание',
          ...live.home[40].filter((x) => /\S/u.test(x)).slice(7),
        ])
        async function inspect() {
          const { parts, overflow, unmarked } = await p.evaluate(visibleCopy)
          for (const value of unmarked)
            if (!words.has(value)) mismatches.add('extra ' + value)
          if (overflow) errors.push(slug + ' overflow')
          for (const [id, value] of parts) {
            seen.add(id)
            if (expected.get(id) !== value) mismatches.add(id)
          }
        }
        const initial = await p.goto(base + slug)
        assert.equal(initial.status(), 200, slug)
        await p.waitForSelector('main h1')
        const reload = await p.reload()
        assert.equal(reload.status(), 200, slug)
        await p.waitForSelector('main h1')
        await p.evaluate(async () => {
          await document.fonts.ready
          for (
            let y = 0;
            y < document.body.scrollHeight;
            y += innerHeight * 0.85
          ) {
            scrollTo(0, y)
            await new Promise((resolve) => requestAnimationFrame(resolve))
          }
          await Promise.all([...document.images].map((image) => image.decode()))
          scrollTo(0, 0)
        })
        await p.screenshot({
          path: dest + '/' + slug + '-' + width + '.png',
          fullPage: true,
        })
        await p.evaluate(() =>
          document
            .querySelectorAll('details')
            .forEach((el) => (el.open = true)),
        )
        await inspect()
        if (archive || slug === 'old') {
          await p.setViewportSize({
            width: width === 390 ? 1440 : 390,
            height: 844,
          })
          await p.waitForSelector(
            width === 390 ? '#open, #rec534298380' : '#open1, #rec534298380',
          )
          await p.evaluate(() =>
            document.querySelectorAll('details').forEach((el) => {
              el.open = true
            }),
          )
          await inspect()
          await p.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
        }
        assert.deepEqual(await menuLinks(), sharedMenu, slug)
        for (const b of raw[slug].blocks.filter((b) => b.type === '702')) {
          const hook = b.parts.find((p) => p.attrs?.['data-tooltip-hook'])
            .attrs['data-tooltip-hook']
          const trigger = p.locator('a[data-source="' + hook + '"]').first()
          if (!(await trigger.count())) await p.locator('.hamb').click()
          await p
            .locator('a[data-source="' + hook + '"]:visible')
            .first()
            .click()
          const form = p.locator('dialog form')
          await form.waitFor()
          const placeholder =
            b.parts.find((p) => p.attrs?.placeholder)?.attrs?.placeholder ??
            null
          assert.equal(
            await form.locator('[name=Phone]').getAttribute('placeholder'),
            placeholder,
          )

          await inspect()
          await form.locator('[name=Name]').fill('Тест')
          await form.locator('[name=Phone]').fill('79000000000')
          await form.locator('[type=radio]').first().check()
          await form.locator('[type=checkbox]').check()
          await form.locator('button').click()
          await expect(p.locator('dialog [role=status]')).toBeVisible()
          await inspect()
          await p.keyboard.press('Escape')
          await p.waitForSelector('dialog', { state: 'detached' })
        }
        const missing = [...expected.keys()].filter((k) => !seen.has(k))
        const report = {
          expected: expected.size,
          seen: seen.size,
          missing,
          mismatches: [...mismatches],
          errors: errors.splice(0),
        }
        results[slug + '-' + width] = report
        if (missing.length || mismatches.size || report.errors.length) {
          console.log(slug, width, report)
          process.exitCode = 1
        } else console.log(slug, width, seen.size)
      }
      await p.close()
    }),
  )
} finally {
  fs.writeFileSync(dest + '/internal.json', JSON.stringify(results, null, 2))
  await browser.close()
}
