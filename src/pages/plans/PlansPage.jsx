import { getPlans } from '../../api/billing'
import Card from '../../components/Card'
import PageHeader from '../../components/PageHeader'
import PageStatus from '../../components/PageStatus'
import { planName } from '../../lib/billing'
import { formatMoney, formatNumber } from '../../lib/format'
import { useI18n } from '../../lib/i18n'
import { useApi } from '../../lib/useApi'

// Read only for now, editing a plan comes with S3b
export default function PlansPage() {
  const { t } = useI18n()
  const { data, error, reload } = useApi(getPlans)

  return (
    <>
      <PageHeader title={t('nav.plans')} subtitle={t('plans.subtitle')} />

      {!data && <PageStatus error={error} onRetry={reload} />}
      {data?.items.length === 0 && <p className="text-sm text-muted">{t('plans.empty')}</p>}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {data?.items.map((plan) => (
          <Card key={plan.code} className="flex flex-col gap-3 p-5">
            <h2 className="text-base text-ink">{planName(t, plan.code, plan.name)}</h2>
            <p className="flex items-baseline gap-1 border-b border-line pb-3">
              <span className="text-metric font-bold text-ink">{formatMoney(plan.priceMonthly)}</span>
              <span className="text-sm text-ink-soft">{t('plans.month')}</span>
            </p>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-ink-soft">
              <li>{t('plans.listingLimit', { count: plan.listingLimit })}</li>
              {plan.trialDays > 0 && <li>{t('plans.trialDays', { count: plan.trialDays })}</li>}
            </ul>
            <p className="text-caption text-muted">{t('plans.subscribers', { count: formatNumber(plan.subscribers) })}</p>
          </Card>
        ))}
      </div>
    </>
  )
}
