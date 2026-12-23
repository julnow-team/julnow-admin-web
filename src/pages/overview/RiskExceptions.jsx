import { Link } from 'react-router-dom'
import { Calendar, Car, House } from 'lucide-react'
import Badge from '../../components/Badge'
import Card from '../../components/Card'
import CardHeader from '../../components/CardHeader'
import CardStatus from '../../components/CardStatus'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import { formatNumber } from '../../lib/format'

const CATEGORIES = {
  RENTAL: { icon: House, tile: 'bg-rental-subtle', color: 'text-rental' },
  STAY: { icon: Calendar, tile: 'bg-stay-subtle', color: 'text-stay' },
  TRAVEL: { icon: Car, tile: 'bg-travel-subtle', color: 'text-travel' },
}

const LEVEL_TONES = { HIGH: 'danger', MEDIUM: 'warning' }

function RiskRow({ item }) {
  const { t } = useI18n()
  const { can } = useAuth()
  // A link to the reports only when the admin can open them
  const canOpen = can('REPORTS_MANAGE')
  const Row = canOpen ? Link : 'div'
  const { icon: Icon, tile, color } = CATEGORIES[item.categoryCode]
  // High risk listings get a red icon, the others keep the category colour
  const iconColor = item.level === 'HIGH' ? 'text-danger' : color

  const reasons = item.flags.map((flag) => t(`overview.reason.${flag.type}`, { percent: flag.percentAboveAverage }))

  return (
    <Row
      to={canOpen ? '/reports' : undefined}
      className={`flex min-h-16 items-center gap-3 rounded-md p-3 ${
        canOpen ? 'hover:bg-hover focus-visible:outline-2 focus-visible:outline-primary' : ''
      }`}
    >
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-md ${tile} ${iconColor}`}>
        <Icon size={18} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm text-ink">{item.title}</span>
        <span className="text-caption text-muted">{[...reasons, `#${item.code}`].join(' · ')}</span>
      </span>
      <Badge tone={LEVEL_TONES[item.level]}>{t(`overview.risk.${item.level}`)}</Badge>
    </Row>
  )
}

export default function RiskExceptions({ listings }) {
  const { t } = useI18n()
  const { can } = useAuth()

  if (!listings.data) return <CardStatus title={t('overview.riskExceptions')} sources={[listings]} />

  const { casesFromSystem, riskExceptions } = listings.data

  return (
    <Card className="flex flex-col gap-4 p-5">
      <CardHeader
        title={t('overview.riskExceptions')}
        badge={t('overview.openBadge', { count: formatNumber(casesFromSystem) })}
        actionLabel={can('REPORTS_MANAGE') ? t('overview.viewAll') : undefined}
        actionTo="/reports"
      />

      {riskExceptions.length === 0 && <p className="text-sm text-muted">{t('table.empty')}</p>}
      {riskExceptions.map((item) => (
        <RiskRow key={item.listingId} item={item} />
      ))}
    </Card>
  )
}
