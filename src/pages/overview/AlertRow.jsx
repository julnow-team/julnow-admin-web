import { Flag, Shield } from 'lucide-react'
import AlertCard from '../../components/AlertCard'
import CardStatus from '../../components/CardStatus'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import { formatNumber } from '../../lib/format'

export default function AlertRow({ listings }) {
  const { t } = useI18n()
  const { can } = useAuth()
  const data = listings.data

  if (!data) {
    return (
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <CardStatus title={t('overview.newListings')} sources={[listings]} className="min-h-30" />
        <CardStatus title={t('overview.openCases')} sources={[listings]} className="min-h-30" />
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <AlertCard
        tone="info"
        icon={Flag}
        label={t('overview.newListings')}
        title={t('overview.flaggedToday', { count: formatNumber(data.submissions.flagged) })}
        note={t('overview.flaggedNote', { total: formatNumber(data.submissions.submitted) })}
        to="/listings"
      />
      <AlertCard
        tone="danger"
        icon={Shield}
        label={t('overview.openCases')}
        title={t('overview.openCasesCount', { count: formatNumber(data.casesFromSystem) })}
        note={t('overview.openCasesNote')}
        to={can('REPORTS_MANAGE') ? '/reports' : undefined}
      />
    </div>
  )
}
