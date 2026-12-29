import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Plus, ArrowUpRight } from 'lucide-react'
import { action, t, copy, list, prose, url, hook } from './content'
import { Modal } from './Modal'

const groups = ['Все услуги', 'Консультации', 'Диагностика', 'Экспресс-помощь']
const rows = [
  [7, 0, 2, 1, 0, 1],
  [7, 3, 5, 4, 1, 1],
  [7, 7, 9, 8, 2, 1],
  [8, 3, 4, 5, 0, 2],
  [52, 0, 1, 0, 0, 3],
]
function Ledger() {
  const [group, select] = useState(0)
  const [open, setOpen] = useState(-1)
  const reduce = useReducedMotion()
  return (
    <section id="konsult" className="wrap band ledger">
      <div className="folio mono">
        <b>03</b> / Практика
      </div>
      <div className="ledgerIntro">
        <div>
          <h2>{t(5, 3)}</h2>
          <p>
            {t(5)} {t(5, 1)}
          </p>
        </div>
        <div>
          <p>{t(5, 2)}</p>
          <p>
            <strong>{t(5, 5)}</strong> {t(5, 4)}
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
        {groups.map((label, i) => (
          <button
            key={i}
            aria-pressed={group === i}
            onClick={() => {
              select(i)
              setOpen(-1)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {rows.map(([b, name, price, button, link, cat], i) => (
        <article
          key={i}
          hidden={group !== 0 && group !== cat}
          className="entry"
        >
          <div>
            <span className="mono">[ 0{i + 1} ]</span>
            <h3>
              <button
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                {t(b, name)}
                <Plus size={19} />
              </button>
            </h3>
            <div className="price">
              {i === 1 || i === 2 ? <del>{t(b, price + 1)}</del> : null}
              {t(b, price)}
            </div>
            {action(i === 4 ? 12 : b, button, link, 'btn outline')}
          </div>
          <AnimatePresence>
            {open === i && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                transition={{ duration: reduce ? 0 : 0.24 }}
              >
                <div className="read">
                  {i < 3 ? (
                    <>
                      <p>
                        {t(5)} {t(5, 1)}
                      </p>
                      {prose(45, 0, 1)}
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
  const [reader, show] = useState<number | null>(null)
  const { hash } = useLocation()
  const reduce = useReducedMotion()
  useEffect(() => {
    for (const i of [0, 1]) {
      const record = 46 + i * 2
      if (hash === hook(record)) {
        select(i)
        show(record + Number(matchMedia('(max-width:760px)').matches))
      }
    }
  }, [hash])
  function track(i: number, phone = false) {
    const b = 46 + i * 2 + Number(phone)
    return (
      <article className={'trackColumn side' + i} key={i}>
        <div className="trackTitle">
          <span aria-hidden="true">0{i + 1}</span>
          <h3>{t(10, 9 * i)}</h3>
        </div>
        <div className="trackItems">
          {list(10, i * 9 + 1, i * 9 + 9)}
          {list(b, 9)}
        </div>
        <a
          className="trackMore"
          href={hook(b)}
          onClick={(e) => {
            e.preventDefault()
            show(b)
          }}
        >
          {t(10, 18 + i)}
          <ArrowUpRight size={20} />
        </a>
      </article>
    )
  }
  return (
    <section className="wrap band directory" id="popup:infoblock">
      <div className="folio mono">
        05 / <a href={url(10, 0)}>{t(9, 1)}</a>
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
              <span className="mono">0{i + 1}</span>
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
      {reader !== null && (
        <Modal kind="reader" label={copy[reader][0]} close={() => show(null)}>
          <h2>{t(reader)}</h2>
          {list(reader, 1)}
        </Modal>
      )}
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
                <span className="expressName">
                  <span className="mono" aria-hidden="true" />
                  {text.slice(0, split)}
                </span>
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
          <div className="mono folio">04 / Диагностика</div>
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
