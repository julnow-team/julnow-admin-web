import { Link } from 'react-router-dom'
import Card from '../../components/Card'
import CardHeader from '../../components/CardHeader'
import { codeText } from '../../lib/billing'
import { formatDateTime, formatMoney } from '../../lib/format'
import { useI18n } from '../../lib/i18n'

// Payments, invoices and admin actions, newest first
export default function EventList({ events }) {
  const { t } = useI18n()

  // Each event type has its own fields, show the ones it has
  function details(event) {
    return [
      event.amount != null && formatMoney(event.amount),
      event.failureCode && codeText(t, 'billing.failure', event.failureCode, 'billing.failure.other'),
      event.adminName,
      event.reason,
    ]
      .filter(Boolean)
      .join(' · ')
  }

  return (
    <Card className="flex flex-col gap-2 p-5">
      <CardHeader title={t('subscription.events')} />
      {events.length === 0 && <p className="text-sm text-muted">{t('subscription.noEvents')}</p>}
      <ul className="divide-y divide-line">
        {events.map((event, index) => (
          <li key={`${event.type}-${event.at}-${index}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-ink">{codeText(t, 'billing.event', event.type, 'billing.event.other')}</p>
              <p className="text-caption break-words text-muted">{details(event)}</p>
            </div>
            {event.invoiceId && (
              <Link to={`/subscriptions/payments/${event.invoiceId}`} className="text-caption text-primary">
                {t('billing.invoiceNumber', { id: event.invoiceId })}
              </Link>
            )}
            <p className="text-caption whitespace-nowrap text-muted">{formatDateTime(event.at)}</p>
          </li>
        ))}
      </ul>
    </Card>
  )
}
