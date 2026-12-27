import { codeText, lateText, subscriptionState } from '../lib/billing'
import { useI18n } from '../lib/i18n'
import Badge from './Badge'

export default function SubscriptionBadge({ subscription }) {
  const { t } = useI18n()
  const { code, tone } = subscriptionState(subscription)

  return (
    <Badge tone={tone} dot>
      {code === 'PAST_DUE' ? lateText(t, subscription.graceUntil) : codeText(t, 'billing.state', code)}
    </Badge>
  )
}
