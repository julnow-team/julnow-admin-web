import { useI18n } from '../lib/i18n'
import Badge from './Badge'
import Empty from './Empty'

const BILLING_TONES = { PAID: 'success', UNPAID: 'neutral', PAST_DUE: 'warning', FAILED: 'danger' }

// A user with a plan but no invoice yet (a trial) is "not billed"
export default function BillingBadge({ billing, hasPlan }) {
  const { t } = useI18n()
  if (!billing) return hasPlan ? <span className="text-muted">{t('users.billing.none')}</span> : <Empty />
  return (
    <Badge tone={BILLING_TONES[billing]} dot>
      {t(`users.billing.${billing}`)}
    </Badge>
  )
}
