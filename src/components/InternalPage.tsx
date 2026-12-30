import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUp,
  ArrowUpRight,
  House,
  Plus,
  Send,
  Phone,
  MessageCircle,
  Camera,
  Link2,
} from 'lucide-react'
import type { Block, Page } from '../data/site'
import { A } from './content'
import { Booking } from './Booking'
import { Modal } from './Modal'
import { StudioCredit } from './StudioCredit'
import './internal.css'

const legacyAnchors = [
  'konsult',
  'con_sult',
  'obomne',
  'cours_e',
  'otzivi',
  'articles',
]
const titles: Record<string, number> = {
  corporate_clients: 5,
  courses: 3,
  podrobnee: 3,
  cours_e: 3,
  spasibo: 1,
  old: 19,
}
// Zero Block stores absolutely positioned elements in paint order.
const readingOrder: Record<string, number[]> = {
  'old.0': [10, 16, 4, 6, 5, 8, 7, 9, 1, 0, 3, 2, 20, 21],
  'corporate_clients.1': [9, 10, 13, 7, 1, 0],
  'corporate_clients.2': [1, 0, 2, 3],
  'corporate_clients.3': [0, 2, 1, 5, 4, 3, 10, 6, 7, 8, 9],
  'corporate_clients.4': [1, 2, 0, 7, 8, 10, 12, 11, 13, 17, 16, 15],
  'cours_e.1': [18, 0],
  'cours_e.2': [0, 2, 8, 1, 3, 4, 7, 6, 5],
  'courses.1': [0, 2, 1],
  'courses.3': [0, 3, 2, 1, 9, 10, 12, 13, 11, 4, 5, 6, 7, 8],
}
function indexBlock(block: Block, b: number) {
  const text = block.parts.flatMap((p) => (p.text?.trim() ? [p.text] : []))
  const hook = block.parts.find((p) => p.attrs?.['data-tooltip-hook'])?.attrs?.[
    'data-tooltip-hook'
  ]
  const label = (i: number) => <span data-copy={b + '.' + i}>{text[i]}</span>
  return { ...block, b, text, hook, label }
}
type RecordBlock = ReturnType<typeof indexBlock>
type Row = {
  i: number
  items: ReactNode[]
  list: boolean
  bold: boolean
  href?: string
  element: string
}
function paragraphs(block: RecordBlock) {
  const rows: Row[] = []
  let line: Row | undefined,
    index = 0,
    list = false,
    href: string | undefined
  for (const { text, attrs, element, tag } of block.parts) {
    if (attrs?.href) href = attrs.href
    if (text === undefined) {
      if (['br', 'li', 'p'].includes(tag)) {
        line = undefined
        list = tag === 'li'
      }
      continue
    }
    if (!text.trim()) {
      if (line && line.element === element) line.items.push(text)
      continue
    }
    const i = index++
    if (
      !line ||
      element !== line.element ||
      tag === 'li' ||
      (block.type === '390' && i === (block.text[0] === 'А' ? 2 : 1))
    ) {
      line = {
        i,
        items: [],
        element,
        list: list || tag === 'li',
        bold: tag === 'strong',
        href: element
          ? block.parts.find((p) => p.element === element && p.attrs?.href)
              ?.attrs?.href
          : undefined,
      }
      rows.push(line)
      list = false
    }
    const item = block.label(i)
    line.items.push(
      <span key={i}>
        {tag === 'a' && href && !line.href ? (
          <A to={href}>{item}</A>
        ) : tag === 'strong' ? (
          <strong>{item}</strong>
        ) : (
          item
        )}
      </span>,
    )
  }
  return rows
}

export function InternalPage({ page }: { page: Page }) {
  const { hash, key } = useLocation()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const [cookie, showCookie] = useState(
    () => localStorage.getItem('cookie') !== 'ok',
  )
  const records = page.blocks.slice(1).map(indexBlock)
  const slug = new URL(page.url).pathname.slice(1)
  const first = records.find((r) => r.text.length)!
  const title = titles[slug] ?? 0
  const menus = records.filter((r) => r.type === '450')
  const forms = records.filter((r) => r.type === '702')
  const bill = records.find((r) => r.type === '782')
  const anchors = records.filter((r) => r.type === '215')
  const legacy = anchors.length === legacyAnchors.length
  const form = forms.find((r) => r.hook === decodeURI(hash))
  const closing = () =>
    navigate('/' + slug, { replace: true, state: { keepScroll: true } })
  useEffect(() => {
    setMenu(false)
    if (!hash) return
    const target = document.getElementById(decodeURI(hash.slice(1)))
    if (target instanceof HTMLDetailsElement) target.open = true
    target?.scrollIntoView()
  }, [hash, key])
  function link(href: string, children: ReactNode, className = '') {
    const local = href.replace(/^##/, '#')
    if (
      local.startsWith('#') &&
      ((legacy && legacyAnchors.includes(local.slice(1))) ||
        records.some((r) => r.hook === local || '#' + r.id === local))
    )
      return (
        <Link to={local} data-source={href} className={className}>
          {children}
        </Link>
      )
    if (local.startsWith('#open'))
      return (
        <a href={page.url + local} className={className}>
          {children}
        </a>
      )
    return (
      <A to={local} className={className}>
        {children}
      </A>
    )
  }
  function icons(urls: readonly string[]) {
    return (
      urls.length > 0 && (
        <div className="sourceLinks">
          {urls.map((href, i) => {
            const Icon = href.includes('t.me/')
              ? Send
              : href.includes('instagram.com')
                ? Camera
                : href.includes('wa.me')
                  ? MessageCircle
                  : href.includes('vb.me') || href.startsWith('tel:')
                    ? Phone
                    : href.includes('vk.me')
                      ? Link2
                      : ArrowUpRight
            return (
              <span key={i}>
                {link(
                  href,
                  <>
                    <Icon aria-label={href} size={19} />
                    {href.startsWith('tel:') && href.slice(4)}
                  </>,
                )}
              </span>
            )
          })}
        </div>
      )
    )
  }
  function navigation(r: RecordBlock) {
    const split =
      r.type === '450'
        ? r.parts.filter((p) => p.tag === 'a' && p.text?.trim()).length
        : r.text.length
    return (
      <nav className="sourceNav">
        {r.text.map((_, i) => (
          <div key={i}>
            {link(
              i < split
                ? r.links[i]
                : r.links[i - r.text.length + r.links.length],
              r.label(i),
            )}
          </div>
        ))}
        {icons(r.links.slice(split, r.links.length - r.text.length + split))}
      </nav>
    )
  }
  function section(r: RecordBlock) {
    const { b, hook, type, id, label, text } = r
    if (type === '450' || type === '981' || type === '886' || type === '782')
      return null
    if (type === '702') {
      if (!hook || records.some((other) => other.links.includes(hook)))
        return null
      return (
        <div key={id} className="sourceSection">
          {link(
            hook,
            label(
              text[0].startsWith('Спасибо!')
                ? text.findIndex((v) => v.startsWith('Отправить'))
                : 0,
            ),
            'btn',
          )}
        </div>
      )
    }
    if (legacy && type === '215')
      return <div key={id} id={legacyAnchors[anchors.indexOf(r)]} />
    if (!text.length)
      return (
        <div key={id} id={id}>
          {icons(r.links)}
        </div>
      )
    let rows = paragraphs(r)
    const order =
      readingOrder[slug + '.' + b] ??
      (slug === 'podrobnee' ? readingOrder['courses.' + (b - 1)] : undefined)
    if (slug === 'old' && b === 0) {
      for (const [marker, idx] of [
        [4, 6],
        [5, 8],
        [7, 9],
        [1, 0],
        [3, 2],
      ]) {
        const left = rows.find((row) => row.i === marker)!
        const right = rows.find((row) => row.i === idx)!
        left.items.push(' ', ...right.items)
        rows = rows.filter((row) => row !== right)
      }
    }
    if (order)
      rows = [
        ...order.flatMap((i) => rows.filter((row) => row.i === i)),
        ...rows.filter((row) => !order.includes(row.i)),
      ]
    function renderRow(row: Row) {
      const content = row.href
        ? link(row.href, row.items, 'sourceAction')
        : row.items
      if (row.list)
        return (
          <ul key={row.i}>
            <li>{content}</li>
          </ul>
        )
      if (
        (row.bold && type === '106') ||
        (slug === 'corporate_clients' &&
          ((b === 1 && [7, 9].includes(row.i)) ||
            (b === 2 && row.i === 1) ||
            (b === 3 && [0, 5, 10].includes(row.i)) ||
            (b === 4 && [1, 8, 13].includes(row.i)))) ||
        (slug === 'cours_e' && b === 1 && row.i === 18) ||
        ((slug === 'courses' || slug === 'podrobnee') &&
          text.length === 14 &&
          text[0] === '1 Блок' &&
          [0, 4, 9].includes(row.i))
      )
        return <h2 key={row.i}>{content}</h2>
      return <p key={row.i}>{content}</p>
    }
    if (type === '390' && hook) {
      const duplicate = records.find((other) => other.hook === hook) !== r
      return (
        <details
          key={id}
          className="sourceFold"
          id={duplicate ? id : hook.slice(1)}
        >
          <summary>
            {rows[0].items}
            <Plus size={22} />
          </summary>
          {rows.slice(1).map(renderRow)}
        </details>
      )
    }
    const links = r.links.filter((l) => !rows.some((row) => row.href === l))
    return (
      <section key={id} id={id} className="sourceSection">
        {rows.filter((row) => r !== first || row.i !== title).map(renderRow)}
        {icons(links)}
      </section>
    )
  }
  return (
    <>
      {menus.length > 0 && (
        <button
          className="hamb solid"
          aria-label="Меню"
          aria-expanded={menu}
          onClick={() => setMenu(true)}
        >
          <i />
          <i />
          <i />
        </button>
      )}
      {menu && (
        <Modal
          label="Меню"
          menu
          kind="contentsDialog ink"
          close={() => setMenu(false)}
        >
          <div
            className="wrap sourceMenu"
            onClick={(e) => {
              if ((e.target as Element).closest('a')) setMenu(false)
            }}
          >
            {menus.map((r, i) => (
              <div
                key={r.id}
                className={menus.length === 1 ? '' : i ? 'mobile' : 'desktop'}
              >
                {navigation(r)}
              </div>
            ))}
          </div>
        </Modal>
      )}
      <main className="sourcePage">
        <div className="ink">
          <div className="wrap">
            <Link to="/" aria-label="Главная">
              <House />
            </Link>
            <h1>{first.label(title)}</h1>
          </div>
        </div>
        <div className="wrap sourceBody">{records.map(section)}</div>
      </main>
      <footer className="ink">
        <div className="wrap">
          {records
            .filter((r) => r.type === '981')
            .map((r) => (
              <div key={r.id}>{navigation(r)}</div>
            ))}
          {cookie &&
            records
              .filter((r) => r.type === '886')
              .map((r) => (
                <div key={r.id} className="cookies">
                  <p>
                    {r.label(0)}
                    {link(r.links[0], r.label(1))}
                    {r.label(2)}
                  </p>
                  <button
                    className="smallbtn"
                    onClick={() => {
                      localStorage.setItem('cookie', 'ok')
                      showCookie(false)
                    }}
                  >
                    {r.label(3)}
                  </button>
                </div>
              ))}
          <div className="tech">
            <a href="#">
              <ArrowUp aria-label="Наверх" />
            </a>
            <StudioCredit project="feldman" theme="dark" />
          </div>
        </div>
      </footer>
      {form && (
        <Booking
          key={form.id}
          b={form.b}
          record={form}
          original={page.url}
          heading={
            records
              .flatMap((r) =>
                r.parts
                  .filter((p) => p.attrs?.href === form.hook && p.element)
                  .map(
                    (p) =>
                      r.parts.find(
                        (q) => q.element === p.element && q.text?.trim(),
                      )?.text,
                  ),
              )
              .find(Boolean) ?? form.text.find((v) => v.startsWith('Отправить'))
          }
          close={closing}
          placeholder={
            form.parts.find((p) => p.attrs?.placeholder)?.attrs?.placeholder
          }
          payment={bill?.label(0)}
        />
      )}
    </>
  )
}
