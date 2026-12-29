import { useState, type FormEvent } from 'react'
import { Modal } from './Modal'
import { blocks, copy, hook, t, url } from './content'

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
  document.querySelector<HTMLMetaElement>('meta[name=booking-url]')?.content
export function Booking({ b, close }: { b: number; close: () => void }) {
  const paid = b !== 63,
    offset = paid ? 2 : 0
  const c = (i: number) => t(b, offset + i)
  const [state, set] = useState<'ready' | 'pending' | 'error' | 'done'>('ready')
  const title = paid ? copy[b][0] : copy[0][11]
  const order = paid ? url(b, 1) : null
  const original = 'https://f-p.su/'
  const legal = (i: number, j: number) => (
    <a
      href={original.slice(0, -1) + blocks[b].links.at(i)}
      target="_blank"
      rel="noopener noreferrer"
    >
      {c(j)}
    </a>
  )
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!endpoint || state === 'pending') return
    const data = new FormData(e.currentTarget)
    data.set('formid', blocks[b].id.replace('rec', 'form'))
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
      <h2>{paid ? t(b) : t(0, 11)}</h2>
      {paid && <div className="price">{t(b, 1)}</div>}
      {state === 'done' ? (
        <div role="status">
          <p>{c(0)}</p>
          {order ? (
            <a className="btn" data-source={order} href={original + order}>
              {t(64)}
            </a>
          ) : (
            <a data-source={url(b, 0)} href={original.slice(0, -1) + url(b, 0)}>
              Продолжить
            </a>
          )}
        </div>
      ) : (
        <form onSubmit={submit}>
          {!endpoint && (
            <aside>
              Запись доступна на действующем сайте. Здесь можно посмотреть форму
              без отправки данных.
              <a
                href={original + hook(b)}
                className="btn amber"
                target="_blank"
                rel="noopener noreferrer"
              >
                Записаться на f-p.su ↗
              </a>
            </aside>
          )}
          <label>
            {c(1)}
            <input name="Name" autoComplete="name" required pattern=".*\S.*" />
          </label>
          <label>
            {c(2)}
            <input name="Возраст" type="number" min="1" max="120" />
          </label>
          <label>
            {c(3)}
            <input
              name="Phone"
              type="tel"
              autoComplete="tel"
              required
              placeholder="+7 (___) ___-__-__"
              minLength={18}
              onChange={(e) => (e.target.value = phone(e.target.value))}
            />
          </label>
          <fieldset>
            <legend>{c(4)}</legend>
            {[5, 6, 7].map((i) => (
              <label key={i}>
                <input
                  type="radio"
                  name="Radio"
                  value={copy[b][offset + i]}
                  required
                />
                {c(i)}
              </label>
            ))}
          </fieldset>
          <label>
            {c(8)}
            <textarea rows={3} name="Краткое описание проблемы" />
          </label>
          <label className="consent">
            <input type="checkbox" name="Checkbox" required />
            <span>
              {c(9)}
              {legal(-3, 10)}
              {c(11)}
              {legal(-2, 12)}
              {c(13)}
              {legal(-1, 14)}
            </span>
          </label>
          {state === 'error' && (
            <p role="alert">Заявка не отправлена. Попробуйте ещё раз.</p>
          )}
          <button
            type="submit"
            className="btn"
            disabled={!endpoint || state === 'pending'}
          >
            {c(15)}
          </button>
        </form>
      )}
    </Modal>
  )
}
