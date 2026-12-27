import { TriangleAlert } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { getSubscription } from '../../api/billing'
import Badge from '../../components/Badge'
import Breadcrumb from '../../components/Breadcrumb'
import Button from '../../components/Button'
import DetailStatus from '../../components/DetailStatus'
import PageHeader from '../../components/PageHeader'
import { lateText } from '../../lib/billing'
import { formatDateTime } from '../../lib/format'
import { useI18n } from '../../lib/i18n'
import { useApi } from '../../lib/useApi'
import BillingCards from './BillingCards'
import EventList from './EventList'
import OwnerCard from './OwnerCard'
import SummaryCards from './SummaryCards'

export default function SubscriptionPage() {
  const { t } = useI18n()
  const { id } = useParams()
  const request = useApi(getSubscription, { id })
  const subscription = request.data

  if (!subscription) {
    return (
      <>
        <PageHeader title={t('subscription.title')} />
        <DetailStatus
          request={request}
          notFoundTitle={t('subscription.notFound')}
          backTo="/subscriptions"
          backLabel={t('subscriptions.title')}
        />
      </>
    )
  }

  const paymentsLink = `/subscriptions/payments?q=${encodeURIComponent(subscription.owner.email)}`

  return (
    <>
      <Breadcrumb items={[{ label: t('subscriptions.title'), to: '/subscriptions' }, { label: `#${subscription.id}` }]} />
      <PageHeader
        title={t('subscription.title')}
        actions={
          <Button variant="secondary" to={paymentsLink}>
            {t('payments.title')}
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <OwnerCard owner={subscription.owner} />

        {subscription.status === 'PAST_DUE' && subscription.owner.status !== 'SUSPENDED' && (
          <div className="flex flex-wrap items-center gap-3 rounded-md bg-warning-subtle p-3 text-sm text-warning">
            <TriangleAlert size={20} className="shrink-0" />
            <p className="min-w-0 flex-1">{t('subscription.lateBanner', { date: formatDateTime(subscription.graceUntil) })}</p>
            <Badge tone="neutral">{lateText(t, subscription.graceUntil)}</Badge>
          </div>
        )}

        <SummaryCards subscription={subscription} />
        <BillingCards subscription={subscription} />
        <EventList events={subscription.events} />
      </div>
    </>
  )
}
