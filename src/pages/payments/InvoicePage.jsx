import { CalendarDays, DollarSign, RefreshCw } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getInvoice } from '../../api/billing'
import Breadcrumb from '../../components/Breadcrumb'
import Card from '../../components/Card'
import CardHeader from '../../components/CardHeader'
import DetailStatus from '../../components/DetailStatus'
import InfoRow from '../../components/InfoRow'
import InvoiceBadge from '../../components/InvoiceBadge'
import KpiCard from '../../components/KpiCard'
import PageHeader from '../../components/PageHeader'
import UserCell from '../../components/UserCell'
import { planName } from '../../lib/billing'
import { useAuth } from '../../lib/auth'
import { formatDate, formatDateTime, formatMoney, formatNumber } from '../../lib/format'
import { useI18n } from '../../lib/i18n'
import { useApi } from '../../lib/useApi'
import AttemptsTable from './AttemptsTable'

export default function InvoicePage() {
  const { t } = useI18n()
  const { can } = useAuth()
  const { id } = useParams()
  const request = useApi(getInvoice, { id })
  const invoice = request.data

  if (!invoice) {
    return (
      <>
        <PageHeader title={t('billing.col.invoice')} />
        <DetailStatus
          request={request}
          notFoundTitle={t('invoice.notFound')}
          backTo="/subscriptions/payments"
          backLabel={t('payments.title')}
        />
      </>
    )
  }

  const plan = planName(t, invoice.planCode)

  return (
    <>
      <Breadcrumb items={[{ label: t('payments.title'), to: '/subscriptions/payments' }, { label: `#${invoice.id}` }]} />
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {t('billing.invoiceNumber', { id: invoice.id })}
            <span className="font-normal">
              <InvoiceBadge status={invoice.status} />
            </span>
          </span>
        }
        subtitle={`${plan} · ${t('invoice.created', { date: formatDateTime(invoice.createdAt) })}`}
      />

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <KpiCard label={t('billing.col.amount')} value={formatMoney(invoice.amount)} icon={DollarSign} note={plan} />
          <KpiCard
            label={t('invoice.attempts')}
            value={formatNumber(invoice.payments.length)}
            icon={RefreshCw}
            note={t('subscription.daysCharged', { count: invoice.attemptCount })}
          />
          <KpiCard
            label={t('billing.period')}
            value={`${formatDate(invoice.periodStart)} – ${formatDate(invoice.periodEnd)}`}
            icon={CalendarDays}
            note={invoice.paidAt && t('invoice.paidAt', { date: formatDateTime(invoice.paidAt) })}
          />
        </div>

        <Card className="flex flex-col gap-3 p-5">
          <CardHeader title={t('invoice.owner')} />
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <UserCell user={invoice.owner} />
            {can('USERS_VIEW') && (
              <Link to={`/users?q=${encodeURIComponent(invoice.owner.email)}`} className="text-primary">
                {t('listings.owner.view')}
              </Link>
            )}
          </div>
          <dl className="border-t border-line">
            <InfoRow label={t('invoice.subscription')}>
              <Link to={`/subscriptions/${invoice.subscriptionId}`} className="text-primary">
                #{invoice.subscriptionId}
              </Link>
            </InfoRow>
          </dl>
        </Card>

        <AttemptsTable payments={invoice.payments} />

        {can('SETTINGS_MANAGE') && (
          <Card className="flex flex-col gap-3 p-5">
            <CardHeader title={t('invoice.moreActions')} />
            <Link to="/settings/audit" className="self-center text-sm text-primary">
              {t('invoice.openAuditLog')}
            </Link>
          </Card>
        )}
      </div>
    </>
  )
}
