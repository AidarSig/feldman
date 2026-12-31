import { Fragment, type ReactNode } from 'react'
import { ArrowUpRight, House, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Photo } from './content'
import type { RecordBlock } from './InternalPage'
import './corporate.css'

// Each group is one Zero Block element, with its original manual line breaks.
function lines(record: RecordBlock, ...indices: number[]) {
  return indices.map((i, j) => (
    <Fragment key={i}>
      {j > 0 && <br />}
      {record.label(i)}
    </Fragment>
  ))
}

function outcomes(record: RecordBlock, start: number, end: number) {
  return (
    <ul className="companyOutcomes">
      {record.text.slice(start, end).map((_, i) => (
        <li key={i}>{record.label(start + i)}</li>
      ))}
    </ul>
  )
}

const packages = [
  { title: [1], contents: [2, 3, 4, 5, 6], amount: 0, order: 7 },
  { title: [8, 9], contents: [10], amount: 12, order: 11 },
  { title: [13, 14], contents: [17], amount: 16, order: 15 },
]

export function CorporatePage({
  records,
  contacts,
}: {
  records: RecordBlock[]
  contacts: ReactNode
}) {
  const [intro, work, format, rates, offers] = records
  const details = records.find((r) => r.type === '390')!
  // All corporate rates use the single form available on this route.
  const booking = records.find((r) => r.type === '702')!.hook!
  function rate(index: number, sessions?: number) {
    return (
      <div className="companyRate">
        {sessions !== undefined && <p>{rates.label(sessions)}</p>}
        <Link className="sourceAction" to={booking}>
          {rates.label(index)}
          <ArrowUpRight size={22} aria-hidden />
        </Link>
      </div>
    )
  }
  return (
    <div className="corporate">
      <header className="companyCover ink" id={intro.id}>
        <div className="wrap">
          <Link to="/" aria-label="Главная">
            <House />
          </Link>
          <h1>{intro.label(5)}</h1>
          <div className="companyPortrait">
            <Photo
              n={31}
              priority
              sizes="(max-width: 760px) 100vw, 75vw"
              alt="Павел Фельдман в кресле во время записи"
            />
          </div>
          <p>{intro.label(0)}</p>
        </div>
      </header>
      <div className="companyIntro wrap">
        <div>
          <p>{intro.label(1)}</p>
          <p>{intro.label(2)}</p>
          <p>{intro.label(3)}</p>
        </div>
        <div>
          <p>{intro.label(4)}</p>
          {contacts}
        </div>
      </div>
      <section id={work.id} className="companyWork wrap">
        <div>
          <h2>{work.label(9)}</h2>
          <p>{work.label(10)}</p>
          <p>{lines(work, 11, 12)}</p>
          <p>{work.label(13)}</p>
        </div>
        <div className="companyIllustration">
          <Photo
            n={18}
            sizes="(max-width: 760px) 100vw, (max-width: 1440px) 40vw, 550px"
            alt="Два собеседника сидят друг напротив друга"
          />
        </div>
        <div className="companyResults">
          <h2>{lines(work, 7, 8)}</h2>
          {outcomes(work, 1, 7)}
          <details className="sourceFold" id={details.hook!.slice(1)}>
            <summary>
              {work.label(0)}
              <Plus size={22} aria-hidden />
            </summary>
            <div>
              <h3>{details.label(0)}</h3>
              <p>
                <strong>{details.label(1)}</strong>
              </p>
              {outcomes(details, 2, details.text.length)}
            </div>
          </details>
        </div>
      </section>
      <section id={format.id} className="companyFormat">
        <div className="wrap">
          <div>
            <h2>{format.label(1)}</h2>
            <p>{format.label(0)}</p>
            <ul>
              <li>{format.label(2)}</li>
              <li>{format.label(3)}</li>
            </ul>
          </div>
          <Photo
            n={21}
            alt="Зрительный зал со стороны сцены"
            sizes="(max-width: 760px) 100vw, (max-width: 1440px) 52vw, 710px"
          />
        </div>
      </section>
      <section id={rates.id} className="companyRates wrap">
        <div>
          <h2>{rates.label(0)}</h2>
          {rate(2)}
          {rate(1)}
        </div>
        <div>
          <h2>{rates.label(5)}</h2>
          {rate(4)}
          {rate(3)}
        </div>
        <div>
          <h2>{lines(rates, 10, 11)}</h2>
          {rate(7, 6)}
          {rate(9, 8)}
        </div>
      </section>
      <section id={offers.id} className="companyPackages wrap">
        {packages.map(({ title, contents, amount, order }) => (
          <div key={order}>
            <h2>{lines(offers, ...title)}</h2>
            <p>{lines(offers, ...contents)}</p>
            <div className="companyOrder">
              <strong>{offers.label(amount)}</strong>
              <Link to={booking} className="btn amber">
                {offers.label(order)}
                <ArrowUpRight size={18} aria-hidden />
              </Link>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
