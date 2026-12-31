import ffmpeg from '@ffmpeg-installer/ffmpeg'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
import fs from 'node:fs/promises'
import media from '../src/data/media.json' with { type: 'json' }
await fs.mkdir('public/images', { recursive: true })
for (const m of media) {
  const n = parseInt(m.file),
    src = 'input/scraped/media/' + m.file
  if (n === 14) {
    await sharp(src)
      .webp({ lossless: true, effort: 6 })
      .toFile('public/images/hero-logo-bg.webp')
  }
  if (n === 28) await fs.copyFile(src, 'public/images/cover.png')
  if (m.kind === 'video') {
    execFileSync(ffmpeg.path, [
      '-loglevel',
      'error',
      '-y',
      '-i',
      src,
      '-c',
      'copy',
      '-movflags',
      '+faststart',
      'public/rutube.mp4',
    ])
    continue
  }
  if (
    m.kind === 'poster' ||
    [18, 21, 28, 31, 32, 40, 58].includes(n) ||
    m.kind === 'education' ||
    m.kind === 'logo' ||
    m.kind === 'portrait'
  ) {
    const name = m.kind === 'poster' ? 'poster' : n
    if (m.file.endsWith('.svg')) {
      await fs.copyFile(src, 'public/images/' + name + '.svg')
      continue
    }
    const img = sharp(src).rotate()
    const w = Math.min(
      n === 18
        ? 1120
        : m.kind === 'poster'
          ? 1920
          : m.kind === 'logo'
            ? 520
            : 1800,
      m.width,
    )
    for (const size of new Set([w, Math.min(w, 560)]))
      await img
        .clone()
        .resize(size)
        .webp({
          quality:
            n === 18 ? 80 : n === 21 ? 82 : m.kind === 'portrait' ? 94 : 89,
        })
        .toFile('public/images/' + name + (size === w ? '' : '-sm') + '.webp')
  }
}
await sharp(
  'input/scraped/media/' + media.find((m) => m.file.startsWith('31-')).file,
)
  .resize(1200, 630)
  .jpeg({ quality: 90 })
  .toFile('public/images/share.jpg')
