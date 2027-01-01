import { visibleCopy } from './visible-copy.mjs'
import { chromium, expect } from '@playwright/test'
import fs from 'node:fs'
import sharp from 'sharp'
const pass = process.argv[2] || 'pass1',
  dir = 'qa/' + pass
fs.mkdirSync(dir, { recursive: true })
fs.mkdirSync('temp', { recursive: true })
const raw = JSON.parse(
  fs.readFileSync('input/scraped/raw-content.json'),
).home.blocks.slice(1)
const url = process.env.QA_URL || 'http://127.0.0.1:4173/feldman/'
const browser = await chromium.launch({ args: ['--mute-audio'] })
try {
  await Promise.all(
    [1440, 390].map(async (width) => {
      const mobile = width === 390,
        height = mobile ? 844 : 1000,
        name = mobile ? 'mobile-390' : 'desktop-1440'
      const p = await browser.newPage({
        viewport: { width, height },
        isMobile: mobile,
        hasTouch: mobile,
      })
      p.setDefaultTimeout(4000)
      const errors = [],
        seen = new Set(),
        mismatches = new Set(),
        links = new Set()
      p.on('pageerror', (e) => errors.push(String(e)))
      p.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push([r.status(), r.url()])
      })
      p.on('requestfailed', (r) => errors.push([r.url(), r.failure()]))
      const expected = new Map()
      raw.forEach((b, i) =>
        b.parts
          .filter((x) => x.text?.trim())
          .forEach((x, j) => expected.set(i + '.' + j, x.text)),
      )
      if (fs.existsSync('temp/verbatim/live.json')) {
        const live = JSON.parse(fs.readFileSync('temp/verbatim/live.json')).home
        const fresh = new Map()
        live.forEach((xs, i) =>
          xs
            .filter((x) => x.trim())
            .forEach((value, j) => fresh.set(i + '.' + j, value)),
        )
        expect([...expected]).toEqual([...fresh])
      }
      // Compare the entire source above before excluding the unpublished projection.
      for (const id of expected.keys()) {
        if (
          id.startsWith('1.') ||
          id.startsWith('45.') ||
          // Superseded prices and repeated popup intros are no longer rendered.
          /^(46|47|48|49)\.[0-8]$/.test(id) ||
          ['0.15', '2.2', '7.6', '7.10', '50.0'].includes(id)
        )
          expected.delete(id)
      }
      const words = new Set([
        ...expected.values(),
        'Читать подробнее',
        'Свернуть',
      ])
      async function check() {
        const contents = await p.evaluate(visibleCopy)
        for (const value of contents.unmarked)
          if (!words.has(value)) mismatches.add('extra ' + value)
        if (contents.overflow) errors.push('overflow')
        for (const [id, str] of contents.parts) {
          seen.add(id)
          if (expected.get(id) !== str) mismatches.add(id)
        }
        contents.links.forEach((x) => links.add(x))
      }
      await p.goto(url, { waitUntil: 'networkidle' })
      await expect(
        p.locator('.ledger del, footer [role="tooltip"]'),
      ).toHaveCount(0)
      await expect(p.locator('.entry .price').nth(1)).toHaveText(
        expected.get('7.5'),
      )
      await expect(p.locator('.entry .price').nth(2)).toHaveText(
        expected.get('7.9'),
      )
      await expect(p.locator('.program .programArt')).toBeVisible()
      const orders = p.locator('.entry .btn')
      expect(await orders.allTextContents()).toEqual(
        Array(5).fill(expected.get('7.1')),
      )
      await expect(orders.last()).toHaveAttribute('data-source', raw[12].links[0])
      await expect(p.locator('#express .btn')).toHaveText(expected.get('12.0'))
      const lead = p.locator('.ledgerIntro p').nth(2)
      expect(await lead.textContent()).toBe(
        expected.get('5.4') + expected.get('5.5'),
      )
      for (const [first, last] of [
        ['5.0', '5.1'],
        ['14.7', '14.8'],
        ['24.3', '24.4'],
      ]) {
        const row = p
          .locator('[data-copy="' + first + '"]')
          .first()
          .locator('..')
        expect(await row.textContent()).toBe(
          expected.get(first) + expected.get(last),
        )
        await expect(row.locator('br')).toHaveCount(1)
      }
      await p.locator('.buttons .white').click()
      await expect(p.locator('.booking h2 a')).toHaveAttribute(
        'href',
        'https://f-p.su/#popup:myformTest',
      )
      await p.evaluate(() => document.fonts.ready)
      await p.screenshot({ path: dir + '/' + name + '-form.png' })
      await p.keyboard.press('Escape')
      let accept = false
      await p.route('**/booking-test', (route) =>
        route.fulfill({ json: { success: accept } }),
      )
      await p.route(url, async (route) => {
        const res = await route.fetch()
        await route.fulfill({
          response: res,
          body: (await res.text()).replace(
            'name="booking-url" content=""',
            'name="booking-url" content="/booking-test"',
          ),
        })
      })
      for (const { path } of JSON.parse(
        fs.readFileSync('src/generated/content.json'),
      ).routes) {
        await p.goto(url + path.slice(1))
        await expect(p.locator('main h1')).toBeVisible()
        if (path === '/cours_e') {
          await expect(p.locator('.programArt')).toHaveCount(2)
          await expect(p.locator('.programTopics li')).toHaveCount(17)
        }
        await p.evaluate(() => document.fonts.ready)
        if (
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          )
        )
          errors.push(path + ' overflow')
      }
      await p.goto(url)
      await p.waitForSelector('h1')
      await p.evaluate(async () => {
        await document.fonts.ready
        for (
          let i = 0;
          i < document.body.scrollHeight;
          i += innerHeight * 0.85
        ) {
          scrollTo(0, i)
          await new Promise((r) => setTimeout(r, 36))
        }
        await Promise.all(
          Array.from(document.images, (x) => {
            x.loading = 'eager'
            return x.decode()
          }),
        )
        scrollTo(0, 0)
      })
      await p.waitForTimeout(300)
      await check()
      const layout = await p.locator('.program').evaluate((program) => {
        const box = (selector) => program.querySelector(selector).getBoundingClientRect()
        return {
          action: box('.btn').top,
          details: box('summary').top,
          descriptionEnd: box('.read').bottom,
        }
      })
      if (mobile) {
        expect(layout.action).toBeGreaterThan(layout.descriptionEnd)
        expect(layout.details).toBeGreaterThan(layout.action)
      } else {
        expect(Math.abs(layout.action - layout.details)).toBeLessThanOrEqual(1)
      }
      const path = dir + '/' + name + '.png'
      await p.screenshot({ path, fullPage: true, animations: 'disabled' })
      fs.copyFileSync(path, dir + '/full-' + name + '.png')
      for (const [key, selector] of Object.entries({
        hero: '.cover',
        tracks: '.directory',
        express: '#express',
        about: '#obomne',
      })) {
        const clip = await p.locator(selector).evaluate((el) => {
          const rect = el.getBoundingClientRect()
          return {
            x: 0,
            y: Math.floor(rect.top),
            width: innerWidth,
            height: Math.ceil(rect.bottom) - Math.floor(rect.top),
          }
        })
        await p.screenshot({
          path: dir + '/' + key + '-' + width + '.png',
          clip,
          fullPage: true,
          animations: 'disabled',
        })
      }
      await expect(p.locator('main > section:nth-child(2)')).toHaveId('obomne')
      await expect(p.locator('#method, [data-copy^="45."]')).toHaveCount(0)
      await expect(
        p.getByText('Высокоэффективный метод решения проблем'),
      ).toHaveCount(0)
      const disclosure = p.locator('#obomne summary')
      await expect(disclosure).toHaveText('Читать подробнее')
      await disclosure.press('Enter')
      await expect(disclosure).toHaveText('Свернуть')
      await expect(p.locator('#obomne [data-copy="50.1"]')).toBeVisible()
      await disclosure.press('Space')
      await expect(disclosure).toHaveText('Читать подробнее')
      await expect(
        p.locator('footer a[href*="utm_campaign=feldman"]'),
      ).toBeVisible()
      if (!mobile) {
        for (const selector of ['h3', 'li', '.trackMore']) {
          const y = await p
            .locator('.trackPair .trackColumn')
            .evaluateAll(
              (columns, selector) =>
                columns.map(
                  (c) => c.querySelector(selector).getBoundingClientRect().top,
                ),
              selector,
            )
          expect(y).toHaveLength(2)
          expect(y[0]).toBe(y[1])
        }
      }
      await p.evaluate(() => scrollTo(0, 0))
      const { height: h } = await sharp(path).metadata()
      console.log(name, h, errors)
      await sharp(path)
        .resize(mobile ? 120 : 320)
        .png()
        .toFile('temp/' + name + '.png')
      await p.screenshot({ path: 'temp/top' + width + '.png' })
      if (!mobile) {
        await p.screenshot({ path: dir + '/hero-1440x900.png' })
        await p.locator('#otzivi').evaluate((el) => el.scrollIntoView())
        await p.waitForTimeout(300)
        await p.screenshot({ path: dir + '/reviews-1440x900.png' })
        await p.evaluate(() => scrollTo(0, 0))
      }
      await p.locator('.hamb').click()
      await p.waitForTimeout(420)
      await p.screenshot({ path: dir + '/' + name + '-menu.png' })
      await check()
      // A scan and its thumbnail may pick different sources at the next layout.
      async function settleImages() {
        await p.evaluate(async () => {
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          )
          await Promise.all([...document.images].map((img) => img.decode()))
        })
      }
      await p.setViewportSize({ width: mobile ? 1440 : 390, height })
      await settleImages()
      await check()
      await p.setViewportSize({ width, height })
      await settleImages()
      await p.keyboard.press('Escape')
      await p.waitForSelector('.contentsDialog', { state: 'detached' })
      await p.emulateMedia({ reducedMotion: 'reduce' })
      for (let i = 0; i < 25; i++) {
        const review = p.locator('[data-review="' + i + '"]')
        await expect(review).toBeVisible()
        await check()
        const link = review.locator('a')
        if (await link.count()) {
          await link.click()
          await expect(p.locator('.reader')).toBeVisible()
          await check()
          if (i === 0)
            await p.screenshot({ path: dir + '/' + name + '-reader.png' })
          await p.keyboard.press('Escape')
        }
        await p.locator('.turn button').last().click()
      }
      await expect(p.locator('[data-review="0"]')).toBeVisible()
      if (mobile) {
        const quote = p.locator('.showcase')
        await quote.dispatchEvent('touchstart', {
          touches: [{ identifier: 0, clientX: 260, clientY: 240 }],
        })
        await quote.dispatchEvent('touchend', {
          changedTouches: [{ identifier: 0, clientX: 42, clientY: 240 }],
        })
        await expect(p.locator('[data-review="1"]')).toBeVisible()
      }
      await p.locator('.turn button').first().press('ArrowRight')
      for (const tab of await p.locator('.filters button').all()) {
        await tab.click()
        await expect(tab).toHaveAttribute('aria-pressed', 'true')
        await p.locator('.entry:visible h3 button').first().click()
        await check()
      }
      await p.locator('.filters button').first().click()
      for (const testWidth of [width, mobile ? 1440 : 390]) {
        await p.setViewportSize({ width: testWidth, height })
        await settleImages()
        for (const i of [0, 1]) {
          const isPhone = testWidth === 390
          if (isPhone) {
            await p.locator('.trackTabs button').nth(i).click()
            await p.waitForTimeout(430)
          }
          const track = isPhone
            ? '.directory .mobile .side' + i
            : '.trackPair .side' + i
          const more = p.locator(track + ' .trackMore')
          const items = p.locator(track + ' li')
          await expect(items).toHaveCount(4)
          await expect(more).toHaveAttribute('aria-expanded', 'false')
          await check()
          await more.click()
          await expect(more).toHaveText('Свернуть')
          await expect(more).toHaveAttribute('aria-expanded', 'true')
          const original = raw[46 + i * 2 + Number(isPhone)].parts
            .map((part) => part.text?.trim())
            .filter(Boolean)
            .slice(1)
          await expect(items).toHaveText(original)
          await check()
          await more.press('Enter')
          await expect(items).toHaveCount(4)
          await expect(more).toHaveAttribute('aria-expanded', 'false')
        }
      }
      await p.setViewportSize({ width, height })
      await settleImages()
      await p.locator('.screen button').click()
      await p.waitForFunction(
        () => document.querySelector('video').currentTime > 0.3,
        null,
        { timeout: 5000 },
      )
      console.log(
        width,
        await p.locator('video').evaluate((v) => {
          v.playbackRate = 8
          return [v.error?.message, v.currentTime, v.videoWidth]
        }),
      )

      await p.waitForTimeout(300)
      for (const summary of await p.locator('main summary').all()) {
        await summary.click()
        if (!(await summary.evaluate((el) => el.parentElement.open)))
          throw Error('unopened fold')
        await check()
      }
      await p.locator('.zoom').click()
      await p.waitForFunction(() => {
        const image = document.querySelector('dialog[open] img')
        return (
          image?.complete &&
          image.naturalWidth &&
          image.currentSrc.includes('/images/47')
        )
      })
      await p.screenshot({ path: dir + '/' + name + '-gallery.png' })
      await p.locator('dialog .controls button').last().click()
      await expect(p.locator('dialog img')).toHaveAttribute(
        'alt',
        'Документ об образовании 2',
      )
      await p.waitForFunction(() => {
        const image = document.querySelector('dialog[open] img')
        return (
          image?.complete &&
          image.naturalWidth &&
          image.currentSrc.includes('/images/48')
        )
      })
      await p.keyboard.press('Escape')
      for (const n of [63, 55, 57, 59, 61, 52]) {
        const hash = raw[n].parts.find((p) => p.attrs?.['data-tooltip-hook'])
          .attrs['data-tooltip-hook']
        await p
          .locator('a[data-source="' + hash + '"]')
          .first()
          .click()
        await p.waitForSelector('dialog.booking')
        await check()
        const form = p.locator('dialog form')
        await expect(form.locator('[name=Phone]')).toHaveAttribute(
          'placeholder',
          raw[n].parts.find((p) => p.attrs?.placeholder).attrs.placeholder,
        )
        await form.locator('button').click()
        await expect(form.locator('input:invalid').first()).toBeVisible()
        await form.locator('[name=Name]').fill('Тест')
        await form.locator('[name=Phone]').fill('79000000000')
        await expect(form.locator('[name=Phone]')).toHaveValue(
          '+7 (900) 000-00-00',
        )
        await form.locator('[type=radio]').first().check()
        await form.locator('[type=checkbox]').check()
        if (n === 63) {
          await form.locator('button').click()
          await expect(form.locator('[role=alert]')).toBeVisible()
          accept = true
        }
        await form.locator('button').click()
        await expect(p.locator('dialog [role=status]')).toBeVisible()
        const payment = raw[n].parts.find((p) =>
          p.attrs?.href?.startsWith('#order:'),
        )
        if (payment)
          await expect(p.locator('dialog [role=status] a')).toHaveAttribute(
            'data-source',
            payment.attrs.href,
          )
        await check()
        await p.keyboard.press('Escape')
      }
      await p.waitForFunction(
        () => document.querySelector('video').ended,
        null,
        { timeout: 30000 },
      )
      // Existing bookmarks now expand the relevant list inline.
      for (const [i, hash] of raw[10].links.slice(1).entries()) {
        await p.goto(url + hash)
        const track =
          (mobile ? '.directory .mobile' : '.trackPair') + ' .side' + i
        await expect(p.locator(track + ' li')).toHaveCount(i ? 20 : 29)
        links.add(hash)
      }
      const report = {
        width,
        height: h,
        errors,
        expected: expected.size,
        seen: seen.size,
        mismatches: [...mismatches],
        missing: [...expected.keys()].filter((k) => !seen.has(k)),
        unseenLinks: [...new Set(raw.flatMap((b) => b.links))].filter(
          (l) =>
            !links.has(l) &&
            ![raw[2].videos[0], '#rec1054329181', '#popup:infokurse'].includes(
              l,
            ),
        ),
      }
      console.log(report)
      fs.writeFileSync(
        dir + '/' + name + '.json',
        JSON.stringify(report, null, 2),
      )
      await p.close()
      if (
        errors.length ||
        mismatches.size ||
        report.missing.length ||
        report.unseenLinks.length
      )
        process.exitCode = 1
    }),
  )
} finally {
  await browser.close()
}
