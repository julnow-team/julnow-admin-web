import { codeText } from '../lib/billing'
import { useI18n } from '../lib/i18n'
import Badge from './Badge'

const TONES = { PAID: 'success', PENDING: 'warning', FAILED: 'danger', REFUNDED: 'neutral', SUCCEEDED: 'success' }

// The status of an invoice (PENDING, PAID, FAILED) or of one payment (SUCCEEDED, FAILED)
export default function InvoiceBadge({ status }) {
  const { t } = useI18n()
  return (
    <Badge tone={TONES[status]} dot>
      {codeText(t, 'billing.invoiceStatus', status)}
    </Badge>
  )
}
