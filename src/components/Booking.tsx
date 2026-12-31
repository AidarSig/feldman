import { useState, type FormEvent } from 'react'
import { Modal } from './Modal'
import { blocks, copy, t, A } from './content'
import { ArrowUpRight, CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

function phone(value: string) {
  const d = value.replace(/\D/g, '').replace(/^[78]/, '').slice(0, 10)
  if (!d) return ''
  return (
    '+7 (' +
    d.slice(0, 3) +
    (d.length > 3 ? ') ' + d.slice(3, 6) : '') +
    (d.length > 6 ? '-' + d.slice(6, 8) : '') +
    (d.length > 8 ? '-' + d.slice(8) : '')
  )
}
const endpoint =
  import.meta.env.VITE_BOOKING_URL ||
  (typeof document !== 'undefined' &&
    document.querySelector<HTMLMetaElement>('meta[name=booking-url]')?.content)
interface BookingProps {
  b: number
  close: () => void
  original?: string
  record?: {
    id: string
    text: readonly string[]
    links: readonly string[]
    hook?: string
  }
  payment?: ReactNode
  heading?: string
  placeholder?: string
}
export function Booking({
  b,
  close,
  original = 'https://f-p.su/',
  record = blocks[b],
  payment,
  placeholder,
  heading,
}: BookingProps) {
  const values = record.text
  const offset = values.findIndex((value) => value.startsWith('Спасибо!'))
  const paid = offset > 0
  const label = (index: number) => (
    <span data-copy={b + '.' + index}>{values[index]}</span>
  )
  const c = (i: number) => label(offset + i)
  const messenger = values.indexOf('Telegram') - offset
  const consent = messenger + 4
  const send = values.findIndex((value) => value.startsWith('Отправить'))
  const [state, set] = useState<'ready' | 'pending' | 'error' | 'done'>('ready')
  const title = paid ? values[0] : (heading ?? copy[0][11])
  const order = record.links.filter((l) => l.startsWith('#order:')).at(-1)
  const originalForm = original + record.hook
  const legal = (i: number, j: number) => (
    <A to={record.links.at(i)!}>{c(consent + j)}</A>
  )
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!endpoint || state === 'pending') return
    const data = new FormData(e.currentTarget)
    data.set('formid', record.id.replace('rec', 'form'))
    set('pending')
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: data,
        signal: AbortSignal.timeout(15000),
      })
      if (!res.ok || (await res.json()).success !== true) throw Error()
      set('done')
    } catch {
      set('error')
    }
  }
  return (
    <Modal close={close} label={title} kind="booking">
      <h2>
        {endpoint ? (
          paid ? (
            label(0)
          ) : (
            title
          )
        ) : (
          <a href={originalForm} target="_blank" rel="noopener noreferrer">
            {paid ? label(0) : title}
            <ArrowUpRight size={24} />
          </a>
        )}
      </h2>
      {paid && <div className="price">{label(1)}</div>}
      {state === 'done' ? (
        <div role="status">
          <p>{c(0)}</p>
          {order ? (
            <a className="btn" data-source={order} href={original + order}>
              {payment ??
                (original === 'https://f-p.su/' ? (
                  t(64)
                ) : (
                  <ArrowUpRight aria-label={order} />
                ))}
            </a>
          ) : (
            record.links.includes('/spasibo') && (
              <A to="/spasibo">
                <ArrowUpRight aria-label={title} />
              </A>
            )
          )}
        </div>
      ) : (
        <form onSubmit={submit}>
          <label>
            {c(1)}
            <input
              disabled={!endpoint}
              name="Name"
              autoComplete="name"
              required
              pattern=".*\S.*"
            />
          </label>
          <label>
            {c(2)}
            <input
              disabled={!endpoint}
              name="Возраст"
              type="number"
              min="1"
              max="120"
            />
          </label>
          <label>
            {c(3)}
            <input
              disabled={!endpoint}
              name="Phone"
              type="tel"
              autoComplete="tel"
              required
              placeholder={
                placeholder ??
                (original === 'https://f-p.su/' ? '+1(000)000-0000' : undefined)
              }
              minLength={18}
              onChange={(e) => (e.target.value = phone(e.target.value))}
            />
          </label>
          <fieldset disabled={!endpoint}>
            {messenger === 5 && <legend>{c(4)}</legend>}
            {[messenger, messenger + 1, messenger + 2].map((i) => (
              <label key={i}>
                <input
                  type="radio"
                  name="Radio"
                  value={values[offset + i]}
                  required
                />
                {c(i)}
              </label>
            ))}
          </fieldset>
          <label>
            {c(messenger + 3)}
            <textarea
              disabled={!endpoint}
              rows={3}
              name="Краткое описание проблемы"
            />
          </label>
          <label className="consent">
            <input
              disabled={!endpoint}
              type="checkbox"
              name="Checkbox"
              required
            />
            <span>
              {send - offset > consent + 1 ? (
                <>
                  {c(consent)}
                  {legal(-3, 1)}
                  {c(consent + 2)}
                  {legal(-2, 3)}
                  {c(consent + 4)}
                  {legal(-1, 5)}
                </>
              ) : (
                <span data-copy={b + '.' + (offset + consent)}>
                  {values[offset + consent]
                    .split(
                      /(обработку персональных данных|политикой конфиденциальности)/u,
                    )
                    .map((part, i) =>
                      i === 1 || i === 3 ? (
                        <A key={i} to={i === 1 ? '/agreement' : '/privacy'}>
                          {part}
                        </A>
                      ) : (
                        part
                      ),
                    )}
                </span>
              )}
            </span>
          </label>
          {state === 'error' && (
            <p role="alert">
              <CircleAlert aria-label="Заявка не отправлена. Попробуйте ещё раз." />
            </p>
          )}
          {endpoint ? (
            <button
              type="submit"
              className="btn"
              disabled={state === 'pending'}
            >
              {label(send)}
            </button>
          ) : (
            <a
              href={originalForm}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              {label(send)}
              <ArrowUpRight size={18} />
            </a>
          )}
          {values[send + 1] && <p>{label(send + 1)}</p>}
        </form>
      )}
    </Modal>
  )
}
