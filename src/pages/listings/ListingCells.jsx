import Avatar from '../../components/Avatar'
import Badge from '../../components/Badge'
import Tag from '../../components/Tag'
import { formatMoney } from '../../lib/format'
import { useI18n } from '../../lib/i18n'
import { flagText, subcategoryName } from './listingText'

const STATUS_TONES = {
  PENDING_REVIEW: 'warning',
  ACTIVE: 'success',
  CHANGES_REQUESTED: 'info',
  REJECTED: 'danger',
  PAUSED: 'neutral',
}
const FLAG_TONES = { DUPLICATE_PHOTOS: 'warning', PRICE_TOO_HIGH: 'warning', BANNED_PHONE: 'danger' }
const CATEGORY_TONES = { RENTAL: 'rental', STAY: 'stay', TRAVEL: 'travel' }

// The table shows at most this many flags, the rest is "+1"
const FLAGS_SHOWN = 2

export function ListingCell({ listing }) {
  return (
    <div className="min-w-0">
      <p className="line-clamp-2 text-ink">{listing.title}</p>
      <p className="truncate text-caption text-muted">
        {listing.code} · {listing.province}
      </p>
    </div>
  )
}

export function CategoryTag({ listing }) {
  const { t } = useI18n()
  return <Tag tone={CATEGORY_TONES[listing.category]}>{subcategoryName(listing.subcategory, t)}</Tag>
}

export function OwnerCell({ owner }) {
  if (!owner) return <span className="text-muted">—</span>
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Avatar src={owner.avatarUrl} size={28} />
      <p className="min-w-0 truncate text-ink">{owner.fullName}</p>
    </div>
  )
}

export function FlagBadges({ flags }) {
  const { t } = useI18n()

  if (flags.length === 0) return <span className="text-muted">{t('listings.noFlags')}</span>

  return (
    <div className="flex flex-wrap items-center gap-1">
      {flags.slice(0, FLAGS_SHOWN).map((flag) => (
        <Badge key={flag.type} tone={FLAG_TONES[flag.type]}>
          {flagText(flag, t)}
        </Badge>
      ))}
      {flags.length > FLAGS_SHOWN && <Badge>{t('listings.moreFlags', { count: flags.length - FLAGS_SHOWN })}</Badge>}
    </div>
  )
}

export function StatusBadge({ status }) {
  const { t } = useI18n()
  return (
    <Badge tone={STATUS_TONES[status]} dot>
      {t(`listings.status.${status}`)}
    </Badge>
  )
}

// "$450 / mo"
export function PriceCell({ listing }) {
  const { t } = useI18n()
  return (
    <span className="whitespace-nowrap text-ink">
      {formatMoney(listing.price)} / {t(`listings.unit.${listing.priceUnit}`)}
    </span>
  )
}
