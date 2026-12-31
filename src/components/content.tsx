import { Link } from 'react-router-dom'
import { Plus, ArrowUpRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import home from '../generated/content.json'
const { media } = home

export const blocks = home.blocks
export const copy = blocks.map((b) => b.text)
export const url = (b: number, i: number) => blocks[b].links[i]
export const hook = (b: number) => blocks[b].hook!
export function t(b: number, i = 0, format?: (text: string) => ReactNode) {
  const str = copy[b][i]
  return <span data-copy={b + '.' + i}>{format ? format(str) : str}</span>
}
export function range(b: number, start = 0, end = copy[b].length) {
  return copy[b].slice(start, end).map((_, i) => start + i)
}
export function prose(b: number, start = 0, end?: number) {
  return range(b, start, end).map((i) => <p key={i}>{t(b, i)}</p>)
}
export function list(b: number, start = 0, end?: number) {
  return (
    <ul className="ruled">
      {range(b, start, end).map((i) => (
        <li key={i}>{t(b, i)}</li>
      ))}
    </ul>
  )
}
export function A({
  to,
  children,
  className = '',
  label,
}: {
  to: string
  children: ReactNode
  className?: string
  label?: string
}) {
  const path = to
    .replace(/^https?:\/\/(?:www\.)?f-p\.su(?=\/|$)\/?/i, '/')
    .replace(/^https?:\/\/project6603890\.tilda\.ws\/?$/, '/')
    .replace(
      /^https?:\/\/(?:daylapy\.tilda\.ws\/page32099841|project6603890\.tilda\.ws\/page33049738)\.html$/,
      '/courses',
    )
  const props = { 'data-source': to, 'aria-label': label, className, children }
  if (path.startsWith('/') || path.startsWith('#'))
    return <Link {...props} to={path.startsWith('#') ? '/' + path : path} />
  return <a {...props} href={to} target="_blank" rel="noopener noreferrer" />
}
export function action(b: number, i: number, l: number, style = 'btn') {
  return (
    <A to={url(b, l)} className={style}>
      {t(b, i)}
      <ArrowUpRight size={18} />
    </A>
  )
}
export function Fold({
  title,
  expandedTitle,
  children,
  id,
}: {
  title: ReactNode
  expandedTitle?: string
  children: ReactNode
  id?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <details
      id={id}
      className="fold"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary data-disclosure={id}>
        {open && expandedTitle ? expandedTitle : title}
        <Plus size={21} />
      </summary>
      <div>{children}</div>
    </details>
  )
}
export const asset = (name: string) => import.meta.env.BASE_URL + name
export const img = (n: number | string) =>
  asset('images/' + n + ([64, 65, 66].includes(Number(n)) ? '.svg' : '.webp'))
export function Photo({
  n,
  alt,
  wide = false,
  priority = n === 28,
  sizes,
}: {
  n: number | string
  alt: string
  wide?: boolean
  priority?: boolean
  sizes?: string
}) {
  const m = media.find((m) =>
    n === 'poster' ? m.kind === 'poster' : parseInt(m.file) === n,
  )!
  const responsive = m.kind !== 'logo' && m.width > 560
  return (
    <img
      src={img(n)}
      alt={alt}
      width={m.width}
      height={m.height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      srcSet={
        responsive
          ? img(n + '-sm') +
            ' 560w, ' +
            img(n) +
            ' ' +
            Math.min(m.width, n === 18 ? 1120 : 1920) +
            'w'
          : undefined
      }
      sizes={
        responsive
          ? (sizes ?? '(max-width: 760px) 100vw, ' + (wide ? '100vw' : '50vw'))
          : undefined
      }
    />
  )
}

export function LegalLinks() {
  return (
    <nav className="legalLinks" aria-label="Документы">
      {[7, 8, 9].map((i) => (
        <A key={i} to={url(40, i)}>
          {copy[40][i]}
        </A>
      ))}
    </nav>
  )
}
