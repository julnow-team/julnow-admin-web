import Avatar from '../../components/Avatar'
import BillingBadge from '../../components/BillingBadge'
import Button from '../../components/Button'
import Drawer from '../../components/Drawer'
import InfoRow from '../../components/InfoRow'
import TrustBadge from '../../components/TrustBadge'
import { formatDate } from '../../lib/format'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import { PlanCell, StatusBadge } from './UserCells'

// Details of one user. It shows what the list already has, there is no detail endpoint yet.
// user is null while the drawer is closed.
export default function UserDrawer({ user, onClose, onStatus }) {
  const { t } = useI18n()
  const { can } = useAuth()
  const suspended = user?.status === 'SUSPENDED'

  // Admins are not suspended from this screen
  const footer =
    user && user.role !== 'ADMIN' && can('USERS_MANAGE') ? (
      <div className="flex justify-end">
        <Button
          variant={suspended ? 'secondary' : 'danger'}
          onClick={() => onStatus(user, suspended ? 'ACTIVE' : 'SUSPENDED')}
        >
          {t(suspended ? 'users.reactivate' : 'users.suspend')}
        </Button>
      </div>
    ) : null

  return (
    <Drawer
      open={user !== null}
      onClose={onClose}
      title={user?.fullName}
      badge={user && <StatusBadge status={user.status} />}
      footer={footer}
    >
      {user && (
        <>
          <div className="mb-4 flex items-center gap-3">
            <Avatar src={user.avatarUrl} size={48} />
            <div className="min-w-0">
              <p className="text-sm break-words text-ink">{user.email}</p>
              <p className="text-caption text-muted">{t(`users.role.${user.role}`)}</p>
            </div>
          </div>

          <dl className="divide-y divide-line border-y border-line">
            <InfoRow label={t('users.detail.phone')}>{user.phone ?? <span className="text-muted">—</span>}</InfoRow>
            <InfoRow label={t('users.col.trust')}>
              <TrustBadge trust={user.trust} />
            </InfoRow>
            <InfoRow label={t('users.col.plan')}>
              <PlanCell plan={user.plan} />
            </InfoRow>
            <InfoRow label={t('users.col.billing')}>
              <BillingBadge billing={user.billing} hasPlan={user.plan !== null} />
            </InfoRow>
            <InfoRow label={t('users.col.joined')}>{formatDate(user.createdAt)}</InfoRow>
            <InfoRow label={t('users.detail.lastLogin')}>
              {user.lastLoginAt ? formatDate(user.lastLoginAt) : t('users.detail.never')}
            </InfoRow>
          </dl>
        </>
      )}
    </Drawer>
  )
}
