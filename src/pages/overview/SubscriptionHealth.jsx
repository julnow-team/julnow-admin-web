import Card from '../../components/Card'
import CardHeader from '../../components/CardHeader'
import CardStatus from '../../components/CardStatus'
import ProgressRow from '../../components/ProgressRow'
import StatTile from '../../components/StatTile'
import { useI18n } from '../../lib/i18n'
import { formatMonth, formatNumber } from '../../lib/format'

const PLAN_TONES = { PRO: 'series-1', STARTER: 'series-2', TRIAL: 'series-3' }

export default function SubscriptionHealth({ auth }) {
  const { t } = useI18n()

  if (!auth.data) return <CardStatus title={t('overview.subscriptionHealth')} sources={[auth]} />

  const { asOf, subscriptionHealth: health } = auth.data
  const totalSubscriptions = health.plans.reduce((sum, plan) => sum + plan.count, 0)

  function planLabel(plan) {
    if (plan.code === 'TRIAL') return t('overview.plan.trial')
    return t('overview.plan.paid', { name: t(`overview.plan.${plan.code}`), price: plan.price })
  }

  return (
    <Card className="flex flex-col gap-4 p-5">
      <CardHeader title={t('overview.subscriptionHealth')} subtitle={formatMonth(asOf, t)} />

      {health.plans.map((plan) => {
        // No share when there are no plans at all
        const percent = totalSubscriptions ? (plan.count / totalSubscriptions) * 100 : null
        return (
          <ProgressRow
            key={plan.code}
            label={planLabel(plan)}
            value={formatNumber(plan.count)}
            percent={percent}
            fill={percent ?? 0}
            tone={PLAN_TONES[plan.code]}
          />
        )
      })}

      <div className="flex gap-3">
        <StatTile label={t('overview.trialsEnding')} value={formatNumber(health.trialsEndingNext7Days)} />
      </div>
    </Card>
  )
}
