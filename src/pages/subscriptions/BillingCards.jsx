import { Link } from 'react-router-dom'
import Card from '../../components/Card'
import CardHeader from '../../components/CardHeader'
import InfoRow from '../../components/InfoRow'
import InvoiceBadge from '../../components/InvoiceBadge'
import { cardText, codeText, planName } from '../../lib/billing'
import { formatDate, formatMoney } from '../../lib/format'
import { useI18n } from '../../lib/i18n'

// What the owner pays, and the invoice that still waits for money
export default function BillingCards({ subscription }) {
  const { t } = useI18n()
  const { owner, price, status, endsAt, cancelAtPeriodEnd, defaultCard, late, openInvoice } = subscription
  // Only a paid plan that keeps running has a next renewal
  const renews = status === 'ACTIVE' && !cancelAtPeriodEnd && owner.status !== 'SUSPENDED'

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="flex flex-col gap-2 p-5">
        <CardHeader title={t('subscription.billing')} />
        <dl className="divide-y divide-line">
          <InfoRow label={t('billing.col.amount')}>{t('billing.perMonth', { amount: formatMoney(price) })}</InfoRow>
          <InfoRow label={t('subscription.defaultCard')}>{cardText(t, defaultCard)}</InfoRow>
          <InfoRow label={t('subscription.nextRenewal')}>{renews ? formatDate(endsAt) : '—'}</InfoRow>
          {late?.lastFailureCode && (
            <InfoRow label={t('subscription.lastFailure')}>
              <span className="text-danger">{codeText(t, 'billing.failure', late.lastFailureCode, 'billing.failure.other')}</span>
            </InfoRow>
          )}
        </dl>
      </Card>

      <Card className="flex flex-col gap-2 p-5">
        <CardHeader title={t('subscription.openInvoice')} />
        {openInvoice ? (
          <dl className="divide-y divide-line">
            <InfoRow label={t('billing.col.invoice')}>
              <Link to={`/subscriptions/payments/${openInvoice.id}`} className="text-primary">
                #{openInvoice.id}
              </Link>
            </InfoRow>
            <InfoRow label={t('billing.col.plan')}>{planName(t, openInvoice.planCode)}</InfoRow>
            <InfoRow label={t('billing.col.amount')}>{formatMoney(openInvoice.amount)}</InfoRow>
            <InfoRow label={t('billing.period')}>
              {`${formatDate(openInvoice.periodStart)} – ${formatDate(openInvoice.periodEnd)}`}
            </InfoRow>
            <InfoRow label={t('billing.col.status')}>
              <InvoiceBadge status={openInvoice.status} />
            </InfoRow>
          </dl>
        ) : (
          <p className="text-sm text-muted">{t('subscription.noOpenInvoice')}</p>
        )}
      </Card>
    </div>
  )
}
