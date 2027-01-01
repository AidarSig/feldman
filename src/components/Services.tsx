import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  Minus,
  Plus,
  List,
  MessagesSquare,
  ClipboardList,
  Clock,
} from 'lucide-react'
import { A, action, t, copy, list, prose, url, hook } from './content'
import './tracks.css'

const groups = [List, MessagesSquare, ClipboardList, Clock]
const labels = ['Все услуги', copy[5][3], copy[8][3], copy[52][0]]
const rows = [
  [7, 0, 2, t(7, 1), url(7, 0), 1],
  [7, 3, 5, t(7, 4), url(7, 1), 1],
  [7, 7, 9, t(7, 8), url(7, 2), 1],
  [8, 3, 4, t(8, 5), url(8, 0), 2],
  [52, 0, 1, t(7, 1), url(12, 0), 3],
] as const
function Ledger() {
  const [group, select] = useState(0)
  const [open, setOpen] = useState(-1)
  const reduce = useReducedMotion()
  return (
    <section id="konsult" className="wrap band ledger">
      <div className="ledgerIntro">
        <div>
          <h2>{t(5, 3)}</h2>
          <p>
            {t(5)}
            <br />
            {t(5, 1)}
          </p>
        </div>
        <div>
          <p>{t(5, 2)}</p>
          <p>
            {t(5, 4)}
            <strong>{t(5, 5)}</strong>
          </p>
          <p>
            <strong>{t(5, 6)}</strong> {t(5, 7)}
          </p>
        </div>
      </div>
      <div
        id="con_sult"
        role="group"
        aria-label="Категории услуг"
        className="filters"
      >
        {groups.map((Icon, i) => (
          <button
            key={i}
            aria-pressed={group === i}
            aria-label={labels[i]}
            onClick={() => {
              select(i)
              setOpen(-1)
            }}
          >
            <Icon size={20} />
          </button>
        ))}
      </div>
      {rows.map(([b, name, price, button, link, cat], i) => (
        <article
          key={i}
          hidden={group !== 0 && group !== cat}
          className="entry"
        >
          <div className="entryRow">
            <h3>
              <button
                type="button"
                aria-controls={open === i ? 'service-' + i : undefined}
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                <span className="entryToggle" aria-hidden="true">
                  {open === i ? <Minus /> : <Plus />}
                </span>
                {t(b, name)}
              </button>
            </h3>
            <div className="price">{t(b, price)}</div>
            <A to={link} className="btn outline">
              {button}
              <ArrowUpRight size={18} />
            </A>
          </div>
          <AnimatePresence>
            {open === i && (
              <motion.div
                id={'service-' + i}
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                transition={{
                  duration: reduce ? 0 : 0.24,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="read">
                  {i < 3 ? (
                    <>
                      <p>
                        {t(5)}
                        <br />
                        {t(5, 1)}
                      </p>
                    </>
                  ) : i === 3 ? (
                    prose(8, 0, 3)
                  ) : (
                    prose(12, 1)
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </article>
      ))}
    </section>
  )
}

function Tracks() {
  const [selected, select] = useState(0)
  const [expanded, setExpanded] = useState([false, false])
  const { hash, key } = useLocation()
  const reduce = useReducedMotion()
  useEffect(() => {
    const index = [hook(46), hook(48)].indexOf(hash)
    if (index < 0) return
    select(index)
    setExpanded([index === 0, index === 1])
    document.getElementById('popup:infoblock')?.scrollIntoView()
  }, [hash, key])
  function track(i: number, phone = false) {
    const b = 46 + i * 2 + Number(phone)
    const open = expanded[i]
    const id = 'topics-' + b
    const start = i * 9 + 1
    return (
      <article className={'trackColumn side' + i} key={i}>
        <div className="trackTitle">
          <h3>{t(10, i * 9)}</h3>
        </div>
        <div className="trackItems" id={id}>
          {list(10, start, start + (open ? 8 : 4))}
          {open && list(b, 9)}
        </div>
        <button
          type="button"
          className="trackMore"
          aria-controls={id}
          aria-expanded={open}
          onClick={(event) => {
            const target = event.currentTarget.closest(
              phone ? '.mobile' : 'article',
            )!
            setExpanded((values) =>
              values.map((value, j) => (i === j ? !value : value)),
            )
            if (open)
              requestAnimationFrame(() => {
                if (target.getBoundingClientRect().top < (phone ? 80 : 0))
                  target.scrollIntoView({ block: 'start' })
              })
          }}
        >
          {open ? 'Свернуть' : t(10, 18 + i)}
          <Plus size={20} aria-hidden />
        </button>
      </article>
    )
  }
  return (
    <section className="wrap band directory" id="popup:infoblock">
      <div className="folio mono">
        <a href={url(10, 0)}>{t(9, 1)}</a>
      </div>
      <h2>{t(9)}</h2>
      <div className="trackPair">
        {track(0)}
        {track(1)}
      </div>
      <div className="mobile">
        <div className="trackTabs" role="group" aria-label={copy[9][1]}>
          {[0, 1].map((i) => (
            <button
              key={i}
              aria-pressed={i === selected}
              onClick={() => select(i)}
            >
              {t(10, i * 9)}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selected}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.16 }}
          >
            {track(selected, true)}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

function Express() {
  return (
    <section className="expressStrip ink" id="express">
      <div className="wrap">
        <h2>
          {t(12, 1, (text) => {
            const split = text.lastIndexOf(' ') + 1
            return (
              <>
                <span className="expressName">{text.slice(0, split)}</span>
                <strong>{text.slice(split)}</strong>
              </>
            )
          })}
        </h2>
        {action(12, 0, 0, 'btn amber')}
      </div>
    </section>
  )
}
export function Services() {
  return (
    <>
      <Ledger />
      <section id="diagnostic" className="wrap band split diagnose">
        <div className="stick">
          <h2>{t(8, 3)}</h2>
          <div className="price">{t(8, 4)}</div>
          {action(8, 5, 0)}
        </div>
        <div className="read">{prose(8, 0, 3)}</div>
      </section>
      <Tracks />
      <Express />
    </>
  )
}
