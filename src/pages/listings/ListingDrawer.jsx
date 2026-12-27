import Avatar from '../../components/Avatar'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Drawer from '../../components/Drawer'
import PageStatus from '../../components/PageStatus'
import Tag from '../../components/Tag'
import { formatDate, formatMoney } from '../../lib/format'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import TrustBadge from '../../components/TrustBadge'
import { actionName, actionsFor, actionVariant } from './listingActions'
import { StatusBadge } from './ListingCells'
import { subcategoryName } from './listingText'
import ListingPhotos from './ListingPhotos'

const CATEGORY_TONES = { RENTAL: 'rental', STAY: 'stay', TRAVEL: 'travel' }

function Section({ title, children }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2 text-sm text-ink">{title}</h3>
      {children}
    </section>
  )
}

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 text-sm">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right break-words text-ink">{children}</dd>
    </div>
  )
}

const dash = <span className="text-muted">—</span>

// "1 bed · 1 bath · 32 m² · Furnished", or "Honda PCX 160 · 2024". Empty fields are left out.
function factsText(listing, t) {
  const { property, vehicle } = listing
  const parts = []

  if (property) {
    if (property.bedrooms != null) parts.push(t('listings.facts.bedrooms', { count: property.bedrooms }))
    if (property.bathrooms != null) parts.push(t('listings.facts.bathrooms', { count: property.bathrooms }))
    if (property.sizeM2 != null) parts.push(t('listings.facts.size', { count: property.sizeM2 }))
    if (property.furnished) parts.push(t(`listings.furnished.${property.furnished}`))
  }
  if (vehicle) {
    const name = [vehicle.make, vehicle.model].filter(Boolean).join(' ')
    if (name) parts.push(name)
    if (vehicle.year != null) parts.push(vehicle.year)
  }
  return parts.join(' · ')
}

// The failed checks, with the data of each one. A duplicate has a link to the other listing.
function Checks({ listing, onOpen }) {
  const { t } = useI18n()
  const high = listing.level === 'HIGH'

  function describe(flag) {
    if (flag.type === 'DUPLICATE_PHOTOS') {
      return t('listings.flagText.DUPLICATE_PHOTOS', {
        matched: flag.matchedPhotos,
        total: listing.photos.length,
        code: `JN-${flag.matchedListingId}`,
      })
    }
    if (flag.type === 'PRICE_TOO_HIGH') {
      const average = `${formatMoney(flag.areaAveragePrice)} / ${t(`listings.unit.${listing.priceUnit}`)}`
      return t('listings.flagText.PRICE_TOO_HIGH', { percent: flag.percentAboveAverage, average })
    }
    return t(`listings.flagText.${flag.type}`)
  }

  return (
    <div className={`mb-6 rounded-lg p-4 ${high ? 'bg-danger-subtle' : 'bg-warning-subtle'}`}>
      <div className="flex flex-wrap items-center gap-2 text-sm text-ink">
        {t('listings.drawer.checks', { count: listing.flags.length })}
        <Badge tone={high ? 'danger' : 'warning'}>{t(`listings.level.${listing.level}`)}</Badge>
      </div>
      <ul className="mt-3 flex flex-col gap-2 text-sm text-ink">
        {listing.flags.map((flag) => (
          <li key={flag.type} className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="min-w-0 break-words">{describe(flag)}</span>
            {flag.type === 'DUPLICATE_PHOTOS' && (
              <Button variant="link" size="sm" onClick={() => onOpen(flag.matchedListingId)}>
                {t('listings.viewMatch')}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Owner({ owner }) {
  const { t } = useI18n()
  if (!owner) return dash

  return (
    <div className="flex items-center gap-3">
      <Avatar src={owner.avatarUrl} size={40} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink">
          <span className="break-words">{owner.fullName}</span>
          <TrustBadge trust={owner.trust} />
        </div>
        <p className="text-caption text-muted">
          {t('listings.owner.since', { date: formatDate(owner.memberSince), count: owner.activeListings })}
        </p>
      </div>
      <Button variant="link" size="sm" to={`/users?q=${encodeURIComponent(owner.fullName)}`}>
        {t('listings.owner.view')}
      </Button>
    </div>
  )
}

function History({ history }) {
  const { t } = useI18n()
  if (history.length === 0) return <p className="text-sm text-muted">{t('listings.history.empty')}</p>

  return (
    <ul className="flex flex-col gap-3">
      {history.map((entry) => (
        <li key={entry.createdAt + entry.action} className="text-sm">
          <p className="text-ink">{t(`listings.action.${entry.action}`)}</p>
          <p className="text-caption text-muted">
            {entry.adminName ?? '—'} · {formatDate(entry.createdAt)}
          </p>
          {entry.reason && <p className="mt-1 break-words text-ink-soft">{entry.reason}</p>}
        </li>
      ))}
    </ul>
  )
}

// Everything an admin needs to decide on one listing. detail is the result of useApi for GET /listings/{id}.
// id is null while the drawer is closed.
export default function ListingDrawer({ id, detail, onClose, onOpen, onAction }) {
  const { t } = useI18n()
  const { can } = useAuth()
  // While another listing loads, detail.data still holds the one before it
  const listing = detail.data?.id === id ? detail.data : null
  const actions = listing ? actionsFor(listing.status) : []

  // Without LISTINGS_MODERATE the drawer is read only
  const footer = listing && can('LISTINGS_MODERATE') && (
    <div className="flex flex-col gap-3">
      <p className="text-caption text-muted">{t(actions.length ? 'listings.drawer.footnote' : 'listings.drawer.final')}</p>
      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {actions.map((action) => (
            <Button key={action} variant={actionVariant(action)} onClick={() => onAction(listing, action)}>
              {t(`listings.do.${actionName(listing.status, action)}`)}
            </Button>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <Drawer
      open={id !== null}
      onClose={onClose}
      title={listing ? listing.title : `JN-${id}`}
      subtitle={listing && `${listing.code} · ${listing.province}`}
      badge={listing && <StatusBadge status={listing.status} />}
      footer={footer}
    >
      {!listing &&
        (detail.error?.code === 'LISTING_NOT_FOUND' ? (
          <p className="text-sm text-danger">{t('listings.error.notFound')}</p>
        ) : (
          <PageStatus error={detail.error} onRetry={detail.reload} />
        ))}

      {listing && (
        <>
          {listing.flags.length > 0 && <Checks listing={listing} onOpen={onOpen} />}

          <ListingPhotos key={listing.id} photos={listing.photos} />

          <Section title={t('listings.section.details')}>
            <dl className="divide-y divide-line border-y border-line">
              <Row label={t('listings.col.category')}>
                <Tag tone={CATEGORY_TONES[listing.category]}>{subcategoryName(listing.subcategory, t)}</Tag>
              </Row>
              <Row label={t('listings.col.price')}>
                {formatMoney(listing.price)} / {t(`listings.unit.${listing.priceUnit}`)}
              </Row>
              <Row label={t('listings.detail.location')}>
                {[listing.area, listing.province].filter(Boolean).join(', ')}
                {listing.address && <p className="text-caption text-muted">{listing.address}</p>}
              </Row>
              <Row label={t('listings.detail.facts')}>{factsText(listing, t) || dash}</Row>
              {listing.maxGuests != null && <Row label={t('listings.detail.guests')}>{listing.maxGuests}</Row>}
              <Row label={t('listings.detail.contact')}>
                {listing.contact?.name ?? dash}
                {listing.contact?.phone && <p className="text-caption text-muted">{listing.contact.phone}</p>}
              </Row>
              <Row label={t('listings.detail.amenities')}>
                {listing.amenities.length > 0 ? (
                  <span className="flex flex-wrap justify-end gap-1">
                    {listing.amenities.map((name) => (
                      <Tag key={name}>{name}</Tag>
                    ))}
                  </span>
                ) : (
                  dash
                )}
              </Row>
            </dl>
            <p className="mt-3 text-sm break-words whitespace-pre-line text-ink-soft">{listing.description}</p>
          </Section>

          <Section title={t('listings.section.owner')}>
            <Owner owner={listing.owner} />
          </Section>

          <Section title={t('listings.section.history')}>
            <History history={listing.history} />
          </Section>
        </>
      )}
    </Drawer>
  )
}
