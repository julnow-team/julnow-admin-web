import Badge from '../../components/Badge'
import Empty from '../../components/Empty'
import Tag from '../../components/Tag'
import { lateText, planName } from '../../lib/billing'
import { formatDate } from '../../lib/format'
import { useI18n } from '../../lib/i18n'

const STATUS_TONES = { ACTIVE: 'success', SUSPENDED: 'danger' }
const PLAN_STATUS_TONES = { TRIALING: 'info', ACTIVE: 'success', PAST_DUE: 'warning', CANCELLED: 'neutral', EXPIRED: 'danger' }

export function StatusBadge({ status }) {
  const { t } = useI18n()
  return (
    <Badge tone={STATUS_TONES[status]} dot>
      {t(`users.status.${status}`)}
    </Badge>
  )
}

// The small line under the plan: when it ends, renews, or how long a late owner has left
function planLine(plan, t) {
  if (plan.status === 'PAST_DUE') return lateText(t, plan.graceUntil)
  // A cancelled plan does not renew, it ends
  const status = plan.cancelAtPeriodEnd ? 'CANCELLED' : plan.status
  return t(`users.planLine.${status}`, { date: formatDate(plan.endsAt) })
}

export function PlanCell({ plan }) {
  const { t } = useI18n()
  if (!plan) return <Empty />
  // Plan and status have the same name for a trial, so one is enough
  const sameText = plan.code === 'TRIAL' && plan.status === 'TRIALING'
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-1">
        <Tag>{planName(t, plan.code, plan.name)}</Tag>
        {!sameText && <Badge tone={PLAN_STATUS_TONES[plan.status]}>{t(`users.planStatus.${plan.status}`)}</Badge>}
      </div>
      <p className="text-caption text-muted">{planLine(plan, t)}</p>
    </div>
  )
}
