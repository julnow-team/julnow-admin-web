import { useState } from 'react'
import { CircleAlert } from 'lucide-react'
import { moderateListing } from '../../api/listings'
import ConfirmDialog from '../../components/ConfirmDialog'
import Notice from '../../components/Notice'
import Textarea from '../../components/Textarea'
import { useI18n } from '../../lib/i18n'
import { needsReason } from './listingActions'
import { isStale, listingErrorText } from './listingText'

// Asks before a listing is approved with flags, sent back, rejected or paused. The reason goes to the owner.
// change = { listing, action }, or null when the dialog is closed.
// onDone runs after the server said yes. onStale runs when the listing already changed (someone else was faster).
export default function ModerateDialog({ change, onClose, onDone, onStale }) {
  const { t } = useI18n()
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const action = change?.action
  const listing = change?.listing
  const askReason = action ? needsReason(action) : false

  // The next time the dialog opens it starts clean
  function clear() {
    setReason('')
    setError(null)
  }

  function handleClose() {
    clear()
    onClose()
  }

  async function handleConfirm() {
    // The server also checks this (REASON_REQUIRED), we save the call
    if (askReason && !reason.trim()) {
      setError({ code: 'REASON_REQUIRED' })
      return
    }

    setLoading(true)
    setError(null)
    try {
      await moderateListing(listing.id, { action, reason: askReason ? reason.trim() : undefined })
      clear()
      onDone(listing, action)
    } catch (problem) {
      setError(problem)
      if (isStale(problem)) onStale()
    } finally {
      setLoading(false)
    }
  }

  const reasonMissing = error?.code === 'REASON_REQUIRED'

  return (
    <ConfirmDialog
      open={change !== null}
      onClose={handleClose}
      tone={action === 'REJECT' ? 'danger' : 'primary'}
      title={action && t(`listings.dialog.${action}`)}
      confirmLabel={action && t(`listings.do.${action}`)}
      onConfirm={handleConfirm}
      loading={loading}
      message={
        listing && (
          <div className="flex flex-col gap-3">
            <p className="text-xs tracking-[0.01em] text-muted">
              {listing.code} · {listing.title}
            </p>
            <p>{t(`listings.dialogMessage.${action}`, { count: listing.flags.length })}</p>

            {askReason && (
              <label className="flex flex-col gap-1.5 text-xs tracking-[0.01em] text-ink-soft">
                {t('listings.reasonLabel')}
                <Textarea
                  autoFocus
                  maxLength={500}
                  value={reason}
                  invalid={reasonMissing}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder={t(`listings.reasonPlaceholder.${action}`)}
                />
              </label>
            )}

            {error && (
              <Notice tone="danger" icon={CircleAlert}>
                {listingErrorText(error, t)}
              </Notice>
            )}
          </div>
        )
      }
    />
  )
}
