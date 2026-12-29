import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
export function Modal({
  children,
  close,
  label,
  kind = '',
  menu = false,
}: {
  children: ReactNode
  close: () => void
  label: string
  kind?: string
  menu?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      aria-label={label}
      ref={ref}
      className={kind}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <button className="dismiss" aria-label="Закрыть" onClick={close}>
          {menu ? (
            <>
              <i />
              <i />
              <i />
            </>
          ) : (
            <X />
          )}
        </button>
        {children}
      </div>
    </dialog>
  )
}
