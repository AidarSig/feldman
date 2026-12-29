import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Modal } from './Modal'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useLocation, useNavigate, Route, Routes } from 'react-router-dom'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { StudioCredit } from './StudioCredit'
import { A, action, t, url, copy, range, hook } from './content'
import data from '../generated/content.json'
const Booking = lazy(() =>
  import('./Booking').then((m) => ({ default: m.Booking })),
)
import { Home } from './Home'

function ScrollToTop() {
  const { pathname, hash, key, state } = useLocation()
  useEffect(() => {
    if (state?.keepScroll) return
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const el = document.getElementById(hash.slice(1))
    if (!el) return
    let node: HTMLElement | null = el
    while (node) {
      if (node instanceof HTMLDetailsElement) node.open = true
      node = node.parentElement
    }
    const timer = window.setTimeout(
      () => el.scrollIntoView({ block: 'start' }),
      hash.startsWith('#popup:') ? 270 : 0,
    )
    return () => clearTimeout(timer)
  }, [pathname, key, hash])
  return null
}

function contacts(b = 41) {
  return (
    <div className="contacts">
      {['Telegram', 'WhatsApp', url(b, 10).slice(4)].map((s, i) => (
        <A key={s} to={url(b, i + 8)}>
          {s}
          <ArrowUpRight size={15} />
        </A>
      ))}
    </div>
  )
}
function Contents() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const reduce = useReducedMotion()
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 64)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  function navigation(b: number) {
    const sections: [string, ReactNode][] = [
      [url(b, 0), t(b, 0)],
      ['#method', 'Метод'],
      ['#intensive', t(2, 0)],
      ['#rec1054329181', 'Видеозал'],
      [url(b, 2), t(b, 2)],
      ['#diagnostic', 'Диагностика'],
      ['#popup:infoblock', t(9, 1)],
      ['#express', 'Экспресс-помощь'],
      [url(b, 3), t(b, 3)],
      ['#experience', 'Практика'],
      ['#education', t(19)],
      [url(b, 6), t(b, 6)],
      [url(b, 1), t(b, 1)],
      [url(b, 5), t(b, 5)],
      [url(b, 4), t(b, 4)],
      ['#clients', t(38)],
      ['#contacts', 'Контакты'],
    ]
    return (
      <div className={b === 41 ? 'desktop' : 'mobile'}>
        {b === 42 && (
          <>
            <A className="btn amber" to={url(0, 1)}>
              {t(0, 11)}
              <ArrowUpRight size={18} />
            </A>
            {contacts(b)}
          </>
        )}
        <nav className="contentsList" aria-label="Разделы">
          {sections.map(([link, label], i) => (
            <A key={link} to={link}>
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
              {label}
            </A>
          ))}
        </nav>
        <div className="menuSide">
          {action(b, 8, 11, 'btn amber')}
          {action(b, 9, 12, 'inlineLink')}
          {b === 41 && contacts(b)}
          <nav aria-label="Страницы">
            <A to={url(b, 7)}>{t(b, 7)}</A>
            {data.routes
              .filter(
                (r) =>
                  !['/corporate_clients', '/old'].includes(r.path) &&
                  !r.path.endsWith('.html'),
              )
              .map((r) => (
                <A key={r.path} to={r.path}>
                  {r.title}
                </A>
              ))}
            <details>
              <summary>Архив</summary>
              {data.routes
                .filter((r) => r.path === '/old' || r.path.endsWith('.html'))
                .map((r) => (
                  <A key={r.path} to={r.path}>
                    {r.path}
                  </A>
                ))}
            </details>
          </nav>
        </div>
      </div>
    )
  }
  return (
    <>
      <button
        className={'hamb' + (scrolled ? ' solid' : '')}
        aria-label="Меню"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <i />
        <i />
        <i />
      </button>
      <AnimatePresence>
        {open && (
          <Modal
            menu
            kind="contentsDialog ink"
            label="Меню"
            close={() => setOpen(false)}
          >
            <motion.div
              className="wrap"
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reduce ? 0 : 0.32,
                ease: [0.22, 1, 0, 1],
              }}
              onClick={(e) => {
                if ((e.target as Element).closest('a')) setOpen(false)
              }}
            >
              <div className="mono contentsTitle">
                Павел Фельдман / Содержание
              </div>
              {navigation(41)}
              {navigation(42)}
            </motion.div>
          </Modal>
        )}
      </AnimatePresence>
    </>
  )
}
function Footer() {
  const [cookie, set] = useState(() => localStorage.getItem('cookie') !== 'ok')
  const links = (start: number, end: number) =>
    range(40, start, end).map((i) => (
      <A key={i} to={url(40, i)}>
        {t(40, i)}
      </A>
    ))
  return (
    <footer id="contacts" className="ink">
      <div className="wrap">
        <div className="footCols">
          <div>
            <div className="display">{t(0)}</div>
            {contacts()}
          </div>
          <nav>{links(0, 7)}</nav>
          <nav>{links(7, 10)}</nav>
        </div>
        {cookie && (
          <div className="cookies">
            <p>
              {t(65)}
              <A to={url(65, 0)}>{t(65, 1)}</A>
              {t(65, 2)}
            </p>
            <button
              className="smallbtn"
              onClick={() => {
                localStorage.setItem('cookie', 'ok')
                set(false)
              }}
            >
              {t(65, 3)}
            </button>
          </div>
        )}
        <div className="tech">
          <a href="#" className="mono">
            Наверх <ArrowUp size={16} />
          </a>
          <StudioCredit project="feldman" theme="dark" />
        </div>
      </div>
    </footer>
  )
}
const forms = [52, 55, 57, 59, 61, 63]
export function Shell() {
  const { hash } = useLocation()
  const navigate = useNavigate()
  const form = forms.find((n) => hook(n) === hash)
  return (
    <>
      <ScrollToTop />
      <Contents />
      <Routes>
        <Route path="/" element={<Home />} />
        {data.routes.map(({ path, title }) => (
          <Route
            key={path}
            path={path}
            element={
              <main className="wrap stub">
                <div className="mono">F-P.SU / {path.slice(1)}</div>
                <h1>{title}</h1>
                <a className="btn" href={'https://f-p.su' + path}>
                  Открыть на f-p.su <ArrowUpRight />
                </a>
              </main>
            }
          />
        ))}
      </Routes>
      <Footer />
      {form !== undefined && (
        <Suspense fallback={null}>
          <Booking
            key={form}
            b={form}
            close={() =>
              navigate('/', { replace: true, state: { keepScroll: true } })
            }
          />
        </Suspense>
      )}
    </>
  )
}
