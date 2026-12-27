import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import Card from '../../components/Card'
import TrustBadge from '../../components/TrustBadge'
import { useAuth } from '../../lib/auth'
import { formatDate } from '../../lib/format'
import { useI18n } from '../../lib/i18n'

export default function OwnerCard({ owner }) {
  const { t } = useI18n()
  const { can } = useAuth()
  const line = [owner.email, owner.phone, t('subscription.ownerSince', { date: formatDate(owner.memberSince) })]

  return (
    <Card className="flex flex-wrap items-center gap-4 p-5">
      <Avatar size={48} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-base break-words text-ink">{owner.fullName}</p>
          <TrustBadge trust={owner.trust} />
        </div>
        <p className="text-sm break-words text-ink-soft">{line.filter(Boolean).join(' · ')}</p>
      </div>
      {can('USERS_VIEW') && (
        <Button variant="link" size="sm" to={`/users?q=${encodeURIComponent(owner.email)}`}>
          {t('listings.owner.view')}
        </Button>
      )}
    </Card>
  )
}
