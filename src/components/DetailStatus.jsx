import { Search } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import Button from './Button'
import Card from './Card'
import PageStatus from './PageStatus'
import TableState from './TableState'

// Shown instead of a detail page: loading, error with retry, or "not found" with a way back.
// request is the result of useApi.
export default function DetailStatus({ request, notFoundTitle, backTo, backLabel }) {
  const { t } = useI18n()
  const error = request.loading ? null : request.error

  // 400 is an id in the address that can't exist
  if (error?.status === 404 || error?.status === 400) {
    return (
      <Card>
        <TableState
          icon={Search}
          title={notFoundTitle}
          description={t('billing.notFoundHint')}
          actions={<Button to={backTo}>{backLabel}</Button>}
        />
      </Card>
    )
  }

  return <PageStatus error={error} onRetry={request.reload} />
}
