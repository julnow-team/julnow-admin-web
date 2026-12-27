import Card from '../../components/Card'
import CardHeader from '../../components/CardHeader'
import SubscriptionBadge from '../../components/SubscriptionBadge'
import { planName, renewalText } from '../../lib/billing'
import { formatDate, formatMoney } from '../../lib/format'
import { useI18n } from '../../lib/i18n'

// Current plan and status
export default function SummaryCards({ subscription }) {
  const { t } = useI18n()
  const { planCode, price, startedAt, nextPlanCode, late } = subscription

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="flex flex-col gap-2 p-5">
        <CardHeader title={t('subscription.currentPlan')} />
        <p className="text-metric font-bold text-ink">{`${planName(t, planCode)} · ${formatMoney(price)}`}</p>
        <p className="text-caption text-muted">{t('subscription.started', { date: formatDate(startedAt) })}</p>
        {nextPlanCode && (
          <p className="text-caption text-ink-soft">{t('subscription.nextPlan', { plan: planName(t, nextPlanCode) })}</p>
        )}
      </Card>

      <Card className="flex flex-col gap-2 p-5">
        <CardHeader title={t('billing.col.status')} />
        <div>
          <SubscriptionBadge subscription={subscription} />
        </div>
        <p className="text-sm text-ink">{renewalText(t, subscription)}</p>
        {late && (
          <p className="text-caption text-muted">{t('subscription.daysCharged', { count: late.daysCharged })}</p>
        )}
        {late?.extendedDays > 0 && (
          <p className="text-caption text-muted">{t('subscription.extendedDays', { count: late.extendedDays })}</p>
        )}
      </Card>
    </div>
  )
}
