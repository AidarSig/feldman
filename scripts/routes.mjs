import fs from 'node:fs'
import { join } from 'node:path'
import data from '../src/generated/content.json' with { type: 'json' }
const html = fs.readFileSync('dist/index.html', 'utf8')
for (const { path, title } of data.routes) {
  const file = join(
    'dist',
    path.endsWith('.html') ? path : path + '/index.html',
  )
  fs.mkdirSync(join(file, '..'), { recursive: true })
  fs.writeFileSync(
    file,
    html.replace(/<title>.*?<\/title>/, '<title>' + title + '</title>'),
  )
}
