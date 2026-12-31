import fs from 'node:fs'
import media from '../src/data/media.json' with { type: 'json' }
import raw from '../src/data/home.json' with { type: 'json' }
import map from '../input/scraped/sitemap.json' with { type: 'json' }

// Ship only the fields used for display. Keep the archived strings untouched.
const blocks = raw.blocks.slice(1).map(({ id, links, videos, parts }) => ({
  id,
  links,
  videos,
  hook: parts.find((p) => p.attrs?.['data-tooltip-hook'])?.attrs[
    'data-tooltip-hook'
  ],
  text: parts.flatMap((p) => (p.text && /\S/u.test(p.text) ? [p.text] : [])),
}))
// Preserve the original record and fragment numbers for the copy audit.
// Only the published projection is filtered. Never edit the raw snapshot.
for (const b of [1, 45])
  blocks[b] = { id: blocks[b].id, links: [], videos: [], text: [] }
blocks[0].text.pop() // off-canvas search heading, already in the metadata
blocks[2].text[2] = '' // isolated word outside the teaser
blocks[2].links = blocks[2].links.slice(0, 1)
blocks[2].videos = []
blocks[50].text[0] = '' // disclosure labels belong to the interface
const routes = map.pages.slice(1).map(({ url }) => {
  const path = new URL(url).pathname
  const page = JSON.parse(fs.readFileSync('src/data' + path + '.json'))
  return {
    path,
    title: page.blocks[0].parts.find((p) => p.tag === 'title').text,
  }
})
fs.mkdirSync('src/generated', { recursive: true })
fs.writeFileSync(
  'src/generated/content.json',
  JSON.stringify({
    blocks,
    routes,
    media: media.map(({ file, width, height, kind }) => ({
      file,
      width,
      height,
      kind,
    })),
  }),
)
