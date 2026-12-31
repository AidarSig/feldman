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
  List,
} from 'lucide-react'
import type { Block, Page } from '../data/site'
import { A, LegalLinks, Photo } from './content'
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
  'corporate_clients.1': [9, 10, 11, 12, 13, 7, 8, 1, 2, 3, 4, 5, 6, 0],
  'corporate_clients.2': [1, 0, 2, 3],
  'corporate_clients.3': [0, 2, 1, 5, 4, 3, 10, 6, 7, 8, 9],
  'corporate_clients.4': [1, 2, 0, 7, 8, 10, 12, 11, 13, 17, 16, 15],
  'cours_e.1': [18, 0],
  'courses.1': [0, 2, 1],
}
// A price row keeps current and historical amounts next to its own action.
type Offer = {
  name: number
  extra?: number
  current: number
  previous?: number
  action: number
}
const packages: Offer[] = [
  { name: 0, current: 2, action: 1 },
  { name: 3, current: 5, previous: 6, action: 4 },
  { name: 7, current: 9, previous: 10, action: 8 },
]
const courses: Offer[] = [
  { name: 0, extra: 3, current: 2, action: 1 },
  { name: 9, extra: 10, current: 12, previous: 13, action: 11 },
  { name: 4, extra: 5, current: 6, previous: 7, action: 8 },
]
const intensive: Offer[] = [
  { name: 0, current: 8, previous: 2, action: 1 },
  { name: 3, extra: 4, current: 6, previous: 7, action: 5 },
]

function indexBlock(block: Block, b: number) {
  const text = block.parts.flatMap((p) =>
    p.text && /\S/u.test(p.text) ? [p.text] : [],
  )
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
    if (!/\S/u.test(text)) {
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
        // The archived method description has one inline link after two lines of prose.
        href:
          element &&
          block.type === '396' &&
          (block.id !== 'rec534298381' || tag === 'a')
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

function useMobileLayout() {
  const query = '(max-width: 760px)'
  const [mobile, setMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  )
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMobile(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return mobile
}

// Tilda publishes the desktop and phone blocks side by side, with the
// same hook. Only one variant should own an anchor on a given screen.
function published(records: RecordBlock[], mobile: boolean) {
  const bio = records.find((r) => r.links.includes('#open'))
  const targets = new Set(records.flatMap((r) => r.links))
  return records.filter((r) => {
    if (bio && r.b >= bio.b && r.b <= bio.b + 6)
      return mobile ? r.b >= bio.b + 3 : r.b < bio.b + 3
    if (r.type !== '390') return true
    if (!r.hook || !targets.has(r.hook)) return false
    const variants = records.filter((other) => other.hook === r.hook)
    return r === variants[mobile ? variants.length - 1 : 0]
  })
}

// Keep the printed address in the agreement even when its destination is local.
function documentLine(text: string) {
  return text
    .split(
      /(https?:\/\/f-p\.su\/(?:privacy)?|f-p\.su|Согласием на обработку персональных данных|paul\.feldman@bk\.ru)/u,
    )
    .map((part, i) => {
      if (i % 2 === 0) return part
      if (part.includes('@'))
        return (
          <a key={i} href={'mailto:' + part}>
            {part}
          </a>
        )
      const to = part.endsWith('/privacy')
        ? '/privacy'
        : part.startsWith('Согласием')
          ? '/agreement'
          : '/'
      return (
        <Link key={i} to={to}>
          {part}
        </Link>
      )
    })
}

function LegalDocument({
  record,
  slug,
  mobile,
}: {
  record: RecordBlock
  slug: string
  mobile: boolean
}) {
  const isHeading = (text: string) =>
    slug !== 'agreement' && /^\d+\.\s/u.test(text)
  const sections = record.text.flatMap((text, i) =>
    isHeading(text) ? [i] : [],
  )
  const toc = (
    <nav aria-label="Разделы документа">
      {sections.map((i) => (
        <Link key={i} to={'#section-' + i}>
          {record.text[i]}
        </Link>
      ))}
    </nav>
  )
  return (
    <div className={'wrap legalBody ' + slug}>
      {sections.length > 0 && (
        <aside>
          {mobile ? (
            <details>
              <summary>
                <List size={20} />
                Содержание
                <Plus size={20} />
              </summary>
              {toc}
            </details>
          ) : (
            toc
          )}
        </aside>
      )}
      <article>
        {record.text.map((line, i) => {
          if (!i) return null
          if (isHeading(line))
            return (
              <h2 key={i} id={'section-' + i}>
                {record.label(i)}
              </h2>
            )
          return (
            <p key={i} className={line.startsWith('— ') ? 'clause' : undefined}>
              <span data-copy={record.b + '.' + i}>{documentLine(line)}</span>
            </p>
          )
        })}
      </article>
    </div>
  )
}

export function InternalPage({ page }: { page: Page }) {
  const { hash, key } = useLocation()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const [cookie, showCookie] = useState(
    () => localStorage.getItem('cookie') !== 'ok',
  )
  const mobile = useMobileLayout()
  const records = published(page.blocks.slice(1).map(indexBlock), mobile)
  const slug = new URL(page.url).pathname.slice(1)
  const first = records.find((r) => r.text.length)!
  const title = titles[slug] ?? 0
  const legal = first.type === '106'
  const footer = records.find((r) => r.type === '981')
  const menus = records.filter((r) => r.type === '450')
  const forms = records.filter((r) => r.type === '702')
  const bill = records.find((r) => r.type === '782')
  const anchors = records.filter((r) => r.type === '215')
  const legacy = anchors.length === legacyAnchors.length
  let fragment = hash
  try {
    fragment = decodeURI(hash)
  } catch {
    // Invalid escapes in a pasted fragment must not break the page.
  }
  const form = forms.find((r) => r.hook === fragment)
  const closing = () =>
    navigate('/' + slug, { replace: true, state: { keepScroll: true } })
  useEffect(() => {
    setMenu(false)
    if (!fragment) return
    const target = document.getElementById(fragment.slice(1))
    if (target instanceof HTMLDetailsElement) target.open = true
    target?.scrollIntoView()
  }, [fragment, key, mobile])
  function link(href: string, children: ReactNode, className = '') {
    let local = href.replace(/^##/, '#')
    if (slug === 'corporate_clients') {
      if (local === '#popup:myformexpress') local = '#popup:myformTestCorp'
    }
    if (slug === 'cours_e' && local === '#rec798187268')
      local = '/podrobnee#rec798187268'
    if (slug === 'page114859546.html' && local === '#rec1054329181')
      local = '#playvideo'
    if (
      local.startsWith('#') &&
      (local === '#open' ||
        local === '#open1' ||
        (legacy && legacyAnchors.includes(local.slice(1))) ||
        records.some((r) => r.hook === local || '#' + r.id === local))
    )
      return (
        <Link to={local} data-source={href} className={className}>
          {children}
        </Link>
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
        ? r.parts.filter((p) => p.tag === 'a' && p.text && /\S/u.test(p.text))
            .length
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
    if (type === '702' || type === '390') return null
    if (type === '331' && hook === '#playvideo')
      return (
        <section key={id} id="playvideo" className="sourceSection">
          <video
            controls
            playsInline
            preload="none"
            poster={import.meta.env.BASE_URL + 'images/poster.webp'}
            src={import.meta.env.BASE_URL + 'rutube.mp4'}
          />
        </section>
      )
    if (legacy && type === '215')
      return <div key={id} id={legacyAnchors[anchors.indexOf(r)]} />
    if (!text.length) return null
    let rows = paragraphs(r)
    if (legacy && b === 1)
      rows = rows.filter((row) => text[row.i] !== 'отношений')
    if (slug === 'page114859546.html' && b === 0)
      rows = rows.filter((row) => row.i !== 12)
    if (legacy && r.links.includes('#open')) rows = [...rows.slice(1), rows[0]]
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
    if (slug === 'corporate_clients') {
      // A hard line break in a single Zero Block element does not start a new offer.
      const groups: Record<number, number[][]> = {
        1: [
          [7, 8],
          [11, 12],
        ],
        3: [[10, 11]],
        4: [
          [2, 3, 4, 5, 6],
          [8, 9],
          [13, 14],
        ],
      }
      for (const [head, ...rest] of groups[b] ?? []) {
        const firstLine = rows.find((row) => row.i === head)!
        for (const idx of rest) {
          const continuation = rows.find((row) => row.i === idx)!
          firstLine.items.push(<br key={'br' + idx} />, ...continuation.items)
        }
        rows = rows.filter((row) => !rest.includes(row.i))
      }
    }
    const offers =
      slug === 'cours_e' && b === 2
        ? intensive
        : (slug === 'courses' && b === 3) || (slug === 'podrobnee' && b === 4)
          ? courses
          : text.length === 11 && text[0] === '1 консультация'
            ? packages
            : undefined
    if (offers)
      return (
        <section key={id} id={id} className="sourceOffers">
          {offers.map(({ name, extra, current, previous, action }) => (
            <div className="sourceOffer" key={name}>
              <div>
                <h2>{label(name)}</h2>
                {extra !== undefined && <p>{label(extra)}</p>}
              </div>
              <div className="price">
                {label(current)}
                {previous !== undefined && <del>{label(previous)}</del>}
              </div>
              {link(
                rows.find((row) => row.i === action)!.href!,
                label(action),
                'btn outline',
              )}
            </div>
          ))}
        </section>
      )
    if (order)
      rows = [
        ...order.flatMap((i) => rows.filter((row) => row.i === i)),
        ...rows.filter((row) => !order.includes(row.i)),
      ]
    function renderRow(row: Row, detail = false): ReactNode {
      const more =
        !detail &&
        row.href &&
        records.find((other) => other.type === '390' && other.hook === row.href)
      if (more) {
        const [heading, ...body] = paragraphs(more)
        return (
          <details key={row.i} className="sourceFold" id={more.hook!.slice(1)}>
            <summary>
              <span>{row.items}</span>
              <Plus size={22} />
            </summary>
            <div>
              <h3>{heading.items}</h3>
              {body.map((item) => renderRow(item, true))}
            </div>
          </details>
        )
      }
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
        !detail &&
        ((legacy &&
          [
            'Обо мне ',
            'Отзывы',
            'СТАТЬИ',
            'Диплом Специалиста',
            'Дипломированный специалист',
            'Курс по психологии отношений',
          ].includes(text[row.i])) ||
          (['podrobnee', 'courses', 'old'].includes(slug) &&
            text[row.i] === 'Отзывы') ||
          (slug === 'corporate_clients' &&
            ((b === 1 && [7, 9].includes(row.i)) ||
              (b === 2 && row.i === 1) ||
              (b === 3 && [0, 5, 10].includes(row.i)) ||
              (b === 4 && [1, 8, 13].includes(row.i)))) ||
          (slug === 'cours_e' && b === 1 && row.i === 18))
      )
        return <h2 key={row.i}>{content}</h2>
      const reviewer =
        !detail &&
        ((slug === 'courses' &&
          b === 10 &&
          [0, 2, 5, 8, 10, 12].includes(row.i)) ||
          (slug === 'podrobnee' &&
            b === 12 &&
            [0, 3, 5, 8, 10, 12].includes(row.i)))
      return (
        <p key={row.i} className={reviewer ? 'sourceReviewer' : undefined}>
          {content}
        </p>
      )
    }
    const bio = records.find(
      (other) =>
        other.b === b - (mobile ? 2 : 1) &&
        other.links.includes(mobile ? '#open1' : '#open'),
    )
    if (bio)
      return (
        <section
          key={id}
          id={mobile ? 'open1' : 'open'}
          className="sourceSection"
        >
          {rows.map((row) => renderRow(row))}
        </section>
      )
    const links = [...new Set(r.links)].filter(
      (l) =>
        !rows.some((row) => row.href === l) &&
        !l.startsWith('https://dl.dropbox.com/') &&
        !l.includes('daylapy.tilda.ws') &&
        l !== '#popup:infoblock' &&
        l !== 'http://f-p.su',
    )
    const portrait =
      r === first && (legacy || slug === 'old' || slug === 'spasibo')
    return (
      <section
        key={id}
        id={id}
        className={
          'sourceSection' +
          (portrait
            ? ' withPortrait'
            : r === first &&
                [
                  'corporate_clients',
                  'podrobnee',
                  'courses',
                  'cours_e',
                ].includes(slug)
              ? ' sourceIntro'
              : '')
        }
      >
        {portrait && (
          <Photo n={slug === 'old' ? 76 : 28} alt="Павел Фельдман" />
        )}
        {legacy && text[0] === 'Диплом Специалиста' && (
          <Photo n={88} alt={text[0]} />
        )}
        <div>
          {rows
            .filter((row) => r !== first || row.i !== title)
            .map((row) => renderRow(row))}
          {icons(links)}
        </div>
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
            <LegalLinks />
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
        {legal ? (
          <LegalDocument record={first} slug={slug} mobile={mobile} />
        ) : (
          <div className="wrap sourceBody">{records.map(section)}</div>
        )}
      </main>
      <footer className="ink">
        <div className="wrap">
          {footer && navigation(footer)}
          {!footer?.links.includes('/privacy') && <LegalLinks />}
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
                        (q) =>
                          q.element === p.element &&
                          q.text &&
                          /\S/u.test(q.text),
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
