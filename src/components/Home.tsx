import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Services } from './Services'
import { Reviews } from './Reviews'
import { ArrowUpRight, ArrowLeft, ArrowRight, Play, Expand } from 'lucide-react'
import {
  A,
  action,
  t,
  list,
  prose,
  url,
  hook,
  asset,
  img,
  Photo,
  Fold,
  blocks,
} from './content'
import { Modal } from './Modal'

function folio(n: string, s: ReactNode) {
  return (
    <div className="mono folio">
      <b>{n}</b> / {s}
    </div>
  )
}

function Cover() {
  const portrait = asset('images/cover.png')
  const coverRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    const cover = coverRef.current!
    const heading = headingRef.current!
    const text = heading.querySelector<HTMLElement>('[data-copy]')!
    let disposed = false

    const fit = () => {
      if (disposed || heading.getBoundingClientRect().width === 0) return
      const measuredWidth = text.getBoundingClientRect().width
      if (measuredWidth === 0) return
      const currentSize = parseFloat(getComputedStyle(heading).fontSize)
      const fittedSize =
        (currentSize * heading.getBoundingClientRect().width * 0.995) /
        measuredWidth
      cover.style.setProperty('--mast', fittedSize + 'px')
    }

    const observer = new ResizeObserver(fit)
    observer.observe(heading)
    fit()
    void document.fonts.ready.then(fit)
    document.fonts.addEventListener('loadingdone', fit)
    return () => {
      disposed = true
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', fit)
    }
  }, [])
  return (
    <section className="cover ink" ref={coverRef}>
      <img
        className="coverTexture"
        src={asset('images/hero-logo-bg.webp')}
        width="1480"
        height="949"
        alt=""
      />
      <div className="coverArt">
        <div className="studioBeams" aria-hidden="true" />
        <h1 ref={headingRef}>{t(0)}</h1>
        {['left', 'right'].map((side) => (
          <img
            key={side}
            className={`portrait projection ${side}`}
            src={portrait}
            width="764"
            height="1064"
            aria-hidden="true"
            draggable={false}
            alt=""
          />
        ))}
        <img
          className="portrait subject"
          src={portrait}
          width="764"
          height="1064"
          alt="Павел Фельдман в полосатом пиджаке"
          fetchPriority="high"
        />
        <div className="studioBeams foreground" aria-hidden="true" />
      </div>
      <div className="coverLines">
        <ul className="roles">
          {[9, 8, 1, 7, 2, 3, 4, 5, 6].map((i) => (
            <li key={i}>{t(0, i)}</li>
          ))}
        </ul>
        <ul className="facts">
          {[12, 13, 14].map((i) => (
            <li key={i}>{t(0, i)}</li>
          ))}
        </ul>
        <div className="buttons">
          {action(0, 11, 1, 'btn white')}
          {action(0, 10, 0, 'btn amber')}
        </div>
      </div>
    </section>
  )
}
function Method() {
  return (
    <>
      <section id="method" className="method">
        <div className="wrap">
          {folio('01', 'Метод')}
          <h2>{t(1)}</h2>
        </div>
        <div className="methodSpread">
          <div className="methodPortrait">
            <Photo n={32} alt="Павел с очками в руках" />
          </div>
          <div className="methodEdge ink">
            <div className="wrap mono">
              {t(14)} / {t(14, 1)}
            </div>
          </div>
          <div className="read">
            {prose(45, 0, 2)}
            <Fold title={t(45, 2)} id={hook(45).slice(1)}>
              {list(45, 3)}
            </Fold>
          </div>
        </div>
      </section>
      <section className="teaser" id="intensive">
        <div className="wrap feature">
          <Photo n={31} alt="Павел в кресле во время записи" />
          <div>
            <div className="mono">{t(2)}</div>
            <h2>{t(2, 4)}</h2>
            <p>{t(2, 1)}</p>
            {action(2, 3, 0)}
            <a
              className="archive"
              href={url(2, 1)}
              title="Исходный файл удалён из Dropbox"
              target="_blank"
              rel="noopener noreferrer"
            >
              Архив видео / {t(2, 2)} ↗
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
function Cinema() {
  const [play, setPlay] = useState(false)
  return (
    <section className="ink cinema" id="rec1054329181">
      <div className="wrap">
        <div className="filmNote">
          {folio('02', <a href={url(17, 0)}>Видеозал</a>)}
          <h2>{t(0)}</h2>
          <p>{t(0, 8)}</p>
          <span className="mono">02:09</span>
        </div>
        <div id="playvideo" className="screen">
          {play ? (
            <video
              autoPlay
              controls
              playsInline
              preload="auto"
              src={asset('rutube.mp4')}
              poster={img('poster')}
            />
          ) : (
            <button aria-label="Смотреть видео" onClick={() => setPlay(true)}>
              <Photo n="poster" alt="" wide />
              <span>
                <Play fill="currentColor" />
              </span>
            </button>
          )}
        </div>
        <div className="between">
          <a
            className="mono"
            href={blocks[15].videos[0] || blocks[16].videos[0]}
            target="_blank"
            rel="noopener noreferrer"
          >
            Rutube ↗
          </a>
          {action(0, 11, 1, 'btn outline')}
        </div>
      </div>
    </section>
  )
}
function About() {
  return (
    <>
      <section className="wrap band split" id="obomne">
        <figure className="stick aboutPic">
          <Photo n={40} alt="Павел за чтением" />
          <figcaption>
            {t(14)} / {t(14, 1)}
          </figcaption>
          <div className="contacts">
            <A to={url(14, 0)}>Telegram ↗</A>
            <A to={url(14, 1)}>WhatsApp ↗</A>
          </div>
        </figure>
        <div className="read">
          {folio('06', 'Автор')}
          <h2>{t(14, 2)}</h2>
          {prose(14, 3)}
          <Fold title={t(50)} id={hook(50).slice(1)}>
            <p>{t(0, 15)}</p>
            {prose(50, 1)}
          </Fold>
        </div>
      </section>
      <section id="experience">
        <div className="wrap band split experience">
          <h2>{t(18)}</h2>
          {list(18, 1)}
        </div>
      </section>
      <Education />
      <section id="rec1874899641" className="shade">
        <div className="wrap split profile">
          <div>
            <h2>
              {t(21, 0, (str) => (
                <>
                  {str.split(' ')[0]} <wbr />
                  {str.split(' ')[1]}
                </>
              ))}
            </h2>
            {action(22, 0, 0, 'inlineLink')}
          </div>
          <A to={url(22, 0)}>
            <Photo n={58} alt="Профиль Павла на psy-chat.ru" />
          </A>
        </div>
      </section>
    </>
  )
}
function Education() {
  const [i, set] = useState(0),
    [open, show] = useState(false)
  const touch = useRef(0)
  const change = (d: number) => set((v) => (v + d + 11) % 11)
  const arrows = (
    <div className="controls">
      <button aria-label="Предыдущий документ" onClick={() => change(-1)}>
        <ArrowLeft />
      </button>
      <span className="mono" aria-live="polite">
        {i + 1} / 11
      </span>
      <button aria-label="Следующий документ" onClick={() => change(1)}>
        <ArrowRight />
      </button>
    </div>
  )
  const scan = (
    <div
      className="scan"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const d = touch.current - e.changedTouches[0].clientX
        if (Math.abs(d) > 55) change(Math.sign(d))
      }}
    >
      <Photo n={47 + i} alt={'Документ об образовании ' + (i + 1)} wide />
    </div>
  )
  return (
    <section id="education" className="wrap band education">
      {folio('07', 'Документы')}
      <h2>{t(19)}</h2>
      <div className="split">
        <button
          className="zoom"
          aria-label="Увеличить документ"
          onClick={() => show(true)}
        >
          {scan}
          <Expand />
        </button>
        <div>
          {arrows}
          <div className="thumbs">
            {Array.from({ length: 11 }, (_, n) => (
              <button key={n} aria-pressed={i === n} onClick={() => set(n)}>
                <Photo n={47 + n} alt={'Документ ' + (n + 1)} />
              </button>
            ))}
          </div>
        </div>
      </div>
      {open && (
        <Modal label="Документы" kind="gallery ink" close={() => show(false)}>
          <div
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') change(1)
              if (e.key === 'ArrowLeft') change(-1)
            }}
          >
            {scan}
            {arrows}
          </div>
        </Modal>
      )}
    </section>
  )
}
function Courses() {
  return (
    <section id="cours_e">
      <div className="wrap course">
        <div className="band">
          {folio('08', 'Курсы')}
          <h2>
            <A to={url(24, 0)}>{t(24)}</A>
          </h2>
          <div className="courseText">
            <div className="read">
              {prose(24, 1, 3)}
              <p>
                {t(24, 3)} <strong>{t(24, 4)}</strong>
              </p>
            </div>
            {action(24, 5, 1)}
          </div>
        </div>
        <div className="courseImage">
          <Photo n={83} alt="Портрет Павла Фельдмана" />
        </div>
      </div>
      <div className="syllabus">
        <div className="wrap band split program">
          <div className="stick">
            <h2>
              <A to={url(25, 0)}>{t(25)}</A>
            </h2>
            {action(25, 4, 1, 'btn')}
          </div>
          <div className="read">
            {prose(25, 1, 4)}
            <Fold title={t(25, 5)} id={hook(51).slice(1)}>
              <h3>{t(51)}</h3>
              {prose(51, 1, 7)}
              {list(51, 7)}
            </Fold>
          </div>
        </div>
      </div>
    </section>
  )
}
function Press() {
  return (
    <>
      <section id="articles" className="shade">
        <div className="wrap band press">
          {folio('10', 'Публикации')}
          <h2>{t(37)}</h2>
          <div>
            {blocks[37].links.map((link, i) => (
              <A key={link} to={link}>
                <Photo n={62 + i} alt={new URL(link).hostname} />
                <ArrowUpRight size={17} />
              </A>
            ))}
          </div>
        </div>
      </section>
      <section id="clients" className="wrap clients">
        <h2>{t(38)}</h2>
        {['Hello!', 'Vogue', 'GQ Russia', 'Альфа Банк', 'МТС', 'Газпром'].map(
          (alt, i) => (
            <Photo key={alt} alt={alt} n={69 + i} />
          ),
        )}
      </section>
    </>
  )
}
export function Home() {
  return (
    <main>
      <Cover />
      <Method />
      <Cinema />
      <Services />
      <About />
      <Courses />
      <Reviews />
      <Press />
    </main>
  )
}
