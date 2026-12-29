import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { pages, loadPage, type Route } from '../src/data/site'

test('Chromium matches every record and embedded form message', async ({page}) => {
  await page.context().setOffline(true)
  for (const route of Object.keys(pages) as Route[]) {
    const source = readFileSync('input/scraped/html/' + (route.slice(1) || 'home.html'), 'utf8')
    const records = await page.evaluate(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      function texts(root: Node): string[] {
        if (root.nodeType === Node.TEXT_NODE) return [root.nodeValue!]
        if (['SCRIPT','STYLE'].includes(root.nodeName)) return []
        const message = root instanceof Element && root.getAttribute('data-success-message')
        const result: string[] = []
        if (message) {
          const template = doc.createElement('template')
          template.innerHTML = message
          result.push(...texts(template.content))
        }
        return result.concat(Array.from(root.childNodes).flatMap(texts))
      }
      return Array.from(doc.querySelectorAll('[data-record-type]'), el => ({
        id: el.id, text: texts(el)
      }))
    }, source)
    const data = await loadPage(route)
    expect(data.blocks.slice(1).map(b=>({
      id: b.id, text: b.parts.flatMap(p=>p.text===undefined?[]:[p.text])
    })), route).toEqual(records)
  }
})
