import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { copy, t, prose, hook } from './content'
import { Modal } from './Modal'

function reviewIndex() {
  const result: { start: number; full?: number }[] = []
  let record = 30
  for (let start = 0; start < copy[28].length;) {
    const more = copy[28][start + 2] === copy[28][2]
    result.push({ start, full: more ? record++ : undefined })
    start += more ? 3 : 2
  }
  return result
}
const reviews = reviewIndex()
const total = reviews.length
export function Reviews() {
  const [index, setIndex] = useState(0)
  const [open, show] = useState(false)
  const { hash } = useLocation()
  const reduce = useReducedMotion()
  const gesture = useRef([0, 0])
  const number = String(index + 1).padStart(2, '0')
  const { start, full } = reviews[index]
  const change = (step: number) => setIndex((n) => (n + step + total) % total)
  useEffect(() => {
    const target = reviews.findIndex((r) => r.full && hash === hook(r.full))
    if (target >= 0) {
      setIndex(target)
      show(true)
    }
  }, [hash])
  return (
    <section
      id="otzivi"
      className="reviews ink"
      aria-label={copy[27][0]}
      onKeyDown={(e) => {
        if (open) return
        if (e.key === 'ArrowRight') change(1)
        if (e.key === 'ArrowLeft') change(-1)
      }}
    >
      <div className="wrap">
        <div className="reviewHead">
          <h2>{t(27)}</h2>
          <div className="turn">
            <span className="mono">
              {number} / {total}
            </span>
            <button aria-label="Предыдущий отзыв" onClick={() => change(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Следующий отзыв" onClick={() => change(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
        <div className="track">
          <motion.div
            initial={false}
            animate={{ scaleX: (index + 1) / total }}
            transition={{ duration: reduce ? 0 : 0.2 }}
          />
        </div>
        <div
          className="showcase"
          aria-live="polite"
          onTouchStart={(e) => {
            gesture.current = [e.touches[0].clientX, e.touches[0].clientY]
          }}
          onTouchEnd={(e) => {
            const touch = e.changedTouches[0],
              dx = gesture.current[0] - touch.clientX
            if (
              Math.abs(dx) > 50 &&
              Math.abs(dx) > Math.abs(gesture.current[1] - touch.clientY) * 1.5
            )
              change(Math.sign(dx))
          }}
        >
          <div className="issue" aria-hidden="true">
            {number}
            <span>/ {total}</span>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure
              key={index}
              data-review={index}
              initial={{ opacity: 0, x: reduce ? 0 : 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
            >
              <blockquote
                className={copy[28][start + 1].length > 380 ? 'longQuote' : ''}
              >
                {t(28, start + 1)}
              </blockquote>
              <figcaption>
                {t(28, start)}
                {full && (
                  <a
                    href={hook(full)}
                    onClick={(e) => {
                      e.preventDefault()
                      show(true)
                    }}
                  >
                    {t(28, start + 2)} <ArrowUpRight size={16} />
                  </a>
                )}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
      </div>
      {open && full && (
        <Modal label={copy[full][0]} kind="reader" close={() => show(false)}>
          <div className="mono folio">
            09 / {t(27)} / {number}
          </div>
          <h2>{t(full)}</h2>
          <div className="read">{prose(full, 1)}</div>
        </Modal>
      )}
    </section>
  )
}
