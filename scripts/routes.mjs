import fs from 'node:fs'
import { join } from 'node:path'
import data from '../src/generated/content.json' with { type: 'json' }

const html = fs.readFileSync('dist/index.html', 'utf8')
const homeTitle = html.match(/<title>(.*?)<\/title>/)[1]
const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
const template = html.replace(
  '<title>',
  '<meta name="home-title" content="' + escape(homeTitle) + '">\n    <title>',
)
fs.writeFileSync('dist/404.html', template)

for (const { path, title } of data.routes) {
  const file = join(
    'dist',
    path.endsWith('.html') ? path : path + '/index.html',
  )
  const { meta } = JSON.parse(fs.readFileSync('src/data' + path + '.json'))
  const original = (name) =>
    meta.find((m) => (m.property || m.name) === name)?.content
  const description =
    original('description') || original('og:description') || title
  const page = template
    .replace(
      /<title>.*?<\/title>/,
      () => '<title>' + escape(title) + '</title>',
    )
    .replace(
      /<meta (name|property)="(description|og:description|og:title|og:image)" content="[^"]*">/g,
      (tag, attribute, name) => {
        const value =
          original(name) ||
          (name === 'og:title'
            ? title
            : name === 'og:image'
              ? null
              : description)
        return value
          ? '<meta ' +
              attribute +
              '="' +
              name +
              '" content="' +
              escape(value) +
              '">'
          : tag
      },
    )
  fs.mkdirSync(join(file, '..'), { recursive: true })
  fs.writeFileSync(file, page)
}
