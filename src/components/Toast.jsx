import { useEffect, useRef } from 'react'
import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import IconButton from './IconButton'

// A short message at the bottom right. It is a popover, so the browser puts it above an open drawer or dialog.
// tone is "success" or "danger". Show it with useToast() (src/lib/toast.jsx), not directly.
export default function Toast({ message, tone = 'success', onClose }) {
  const { t } = useI18n()
  const ref = useRef(null)

  useEffect(() => {
    ref.current?.showPopover()
  }, [])

  return (
    <div
      ref={ref}
      popover="manual"
      role="status"
      className="top-auto right-6 bottom-6 left-auto m-0 flex max-w-sm items-center gap-3 overflow-visible rounded-lg border border-line bg-surface py-3 pr-2 pl-4 text-sm text-ink shadow-popover"
    >
      {tone === 'danger' ? (
        <CircleAlert size={20} className="shrink-0 text-danger" />
      ) : (
        <CircleCheck size={20} className="shrink-0 text-success" />
      )}
      <p className="min-w-0 flex-1">{message}</p>
      <IconButton icon={X} size="sm" iconSize={16} label={t('common.close')} onClick={onClose} />
    </div>
  )
}
