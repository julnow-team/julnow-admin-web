import Card from '../../components/Card'
import CardHeader from '../../components/CardHeader'
import Empty from '../../components/Empty'
import InvoiceBadge from '../../components/InvoiceBadge'
import Table from '../../components/Table'
import { cardText, codeText } from '../../lib/billing'
import { formatDateTime, formatMoney } from '../../lib/format'
import { useI18n } from '../../lib/i18n'

// Every charge of one invoice, newest first
export default function AttemptsTable({ payments }) {
  const { t } = useI18n()

  const columns = [
    { key: 'date', header: t('invoice.col.date'), width: 150, render: (payment) => formatDateTime(payment.createdAt) },
    {
      key: 'method',
      header: t('billing.col.method'),
      width: 140,
      render: (payment) => (payment.last4 ? cardText(t, payment) : <Empty />),
    },
    { key: 'amount', header: t('billing.col.amount'), width: 100, render: (payment) => formatMoney(payment.amount) },
    {
      key: 'response',
      header: t('invoice.col.response'),
      render: (payment) => (
        <>
          {payment.failureCode ? (
            <p>{codeText(t, 'billing.failure', payment.failureCode, 'billing.failure.other')}</p>
          ) : (
            <Empty />
          )}
          <p className="text-caption text-muted">{payment.reference}</p>
        </>
      ),
    },
    { key: 'result', header: t('invoice.col.result'), width: 130, render: (payment) => <InvoiceBadge status={payment.status} /> },
  ]

  return (
    <Card className="overflow-hidden">
      <div className="px-5 pt-4">
        <CardHeader title={t('invoice.attempts')} />
      </div>
      <Table columns={columns} rows={payments} empty={{ title: t('invoice.noPayments'), description: '' }} />
    </Card>
  )
}
