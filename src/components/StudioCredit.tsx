import { useEffect, useId } from 'react'
import '@fontsource/jetbrains-mono/latin-400.css'
import styles from './StudioCredit.module.css'

export interface StudioCreditProps {
  project: string
  theme?: 'dark' | 'light'
  className?: string
}

let logged = false

export function StudioCredit({ project, theme = 'dark', className = '' }: StudioCreditProps) {
  const tooltipId = useId()
  const href = `https://axoloti.ru/?utm_source=client_site&utm_medium=footer&utm_campaign=${encodeURIComponent(project)}`

  useEffect(() => {
    if (logged) return
    logged = true
    console.log(
      '%c AXOLOTI.RU %c %s',
      'background:#18181B;color:#E65342;font:bold 12px monospace;padding:4px 6px;border-radius:2px',
      '',
      href,
    )
  }, [href])

  return (
    <a
      className={`${styles.credit} inline-flex items-center gap-2 px-3 py-1.5 ${className}`}
      data-theme={theme}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Сайт разработан в студии axoloti.ru"
      aria-describedby={tooltipId}
    >
      <span className={styles.dot} aria-hidden="true" />
      DESIGN BY AXOLOTI.RU
      <span className={styles.arrow} aria-hidden="true">↗</span>
      <span id={tooltipId} role="tooltip" className={styles.tooltip}>
        Спроектировали и собрали в axoloti.ru — веб-дизайн и ИИ-интеграции
      </span>
    </a>
  )
}
