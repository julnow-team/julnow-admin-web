import { useI18n } from '../lib/i18n'
import Badge from './Badge'
import Empty from './Empty'

const TRUST_TONES = { VERIFIED: 'success', FLAGGED: 'danger', UNVERIFIED: 'neutral' }

export default function TrustBadge({ trust }) {
  const { t } = useI18n()
  if (!trust) return <Empty />
  return (
    <Badge tone={TRUST_TONES[trust]} dot>
      {t(`users.trust.${trust}`)}
    </Badge>
  )
}
