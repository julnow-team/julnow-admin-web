import { ApiError } from '../client'
import { wait } from './wait'
import avatar1 from '../../assets/avatars/user-1.svg'
import avatar2 from '../../assets/avatars/user-2.svg'
import avatar3 from '../../assets/avatars/user-3.svg'
import building from '../../assets/listings/building.svg'
import room from '../../assets/listings/room.svg'
import vehicle from '../../assets/listings/vehicle.svg'
import villa from '../../assets/listings/villa.svg'

// Same shapes as docs/api-contract.md (Listings). The list, the filters, the stats and the moderation rules work like the server.
// The data is in a variable, so an action changes the list and the stats.
// The numbers are about these 30 listings, so they are not the same as the Overview mock.

const HOUR = 60 * 60 * 1000
const ADMIN_NAME = 'Pon Somnang'

const CATEGORIES = {
  ROOM: 'RENTAL', CONDO: 'RENTAL', APARTMENT: 'RENTAL',
  HOTEL: 'STAY', RESORT: 'STAY', VILLA: 'STAY',
  MOTO: 'TRAVEL', CAR: 'TRAVEL', BIKE: 'TRAVEL',
}

// Owners (the same people as the Users mock). planStatus and suspended are what auth-service would tell us.
const OWNERS = {
  4: { fullName: 'Sokha Chan', trust: 'VERIFIED', avatarUrl: avatar2, planStatus: 'ACTIVE' },
  5: { fullName: 'Chenda Lim', trust: 'VERIFIED', avatarUrl: null, planStatus: 'ACTIVE' },
  6: { fullName: 'Srey Neang Phal', trust: 'UNVERIFIED', avatarUrl: null, planStatus: 'TRIALING' },
  7: { fullName: 'Visal Heng', trust: 'VERIFIED', avatarUrl: null, planStatus: 'PAST_DUE' },
  8: { fullName: 'Bopha Sok', trust: 'VERIFIED', avatarUrl: null, planStatus: 'EXPIRED' },
  9: { fullName: 'Sovann Pich', trust: 'VERIFIED', avatarUrl: avatar3, planStatus: 'ACTIVE' },
  10: { fullName: 'Kosal Tep Chhaiyaroth Panharith', trust: 'VERIFIED', avatarUrl: null, planStatus: 'ACTIVE' },
  11: { fullName: 'Mony Ouk', trust: 'VERIFIED', avatarUrl: avatar1, planStatus: 'TRIALING' },
  12: { fullName: 'Rattanak Vong', trust: 'FLAGGED', avatarUrl: null, planStatus: 'PAST_DUE' },
  14: { fullName: 'Piseth Nhem', trust: 'UNVERIFIED', avatarUrl: null, planStatus: 'EXPIRED' },
  15: { fullName: 'Thida Roeun', trust: 'FLAGGED', avatarUrl: null, planStatus: 'ACTIVE', suspended: true },
}

// Owners join 15 days apart from 5 Jan 2025, like the users in the Users mock
const memberSince = (ownerId) => new Date(Date.UTC(2025, 0, 5) + ownerId * 15 * 24 * HOUR).toISOString()

// n photos with a cover first. `duplicates` are the positions that match another listing.
function photos(listingId, kind, count, duplicates = []) {
  const images = { room, building, villa, vehicle }
  return Array.from({ length: count }, (_, index) => ({
    id: listingId * 100 + index,
    url: images[kind],
    sortOrder: index,
    duplicate: duplicates.includes(index),
  }))
}

const ago = (hours) => new Date(Date.now() - hours * HOUR).toISOString()

// One mock listing. `hours` is how long ago it was updated. `extra` replaces any field.
function listing(id, title, subcategory, ownerId, price, priceUnit, province, status, hours, extra = {}) {
  const category = CATEGORIES[subcategory]
  const owner = OWNERS[ownerId]
  const vehicles = category === 'TRAVEL'

  return {
    id,
    title,
    description: `${title}. Clean, safe and easy to reach. Contact the owner for a visit.`,
    category,
    subcategory,
    status,
    price,
    priceUnit,
    province,
    area: 'BKK1',
    address: 'Street 57, Phnom Penh',
    maxGuests: category === 'STAY' ? 4 : null,
    contact: { name: owner.fullName, phone: `+855 12 ${String(ownerId).padStart(3, '0')} 456` },
    property: vehicles ? null : { bedrooms: 1, bathrooms: 1, sizeM2: 32, furnished: 'FULL' },
    vehicle: vehicles ? { make: 'Honda', model: 'Click 125i', year: 2023 } : null,
    amenities: vehicles ? ['Helmet', 'Insurance'] : ['Wifi', 'AC', 'Parking'],
    photos: photos(id, vehicles ? 'vehicle' : subcategory === 'VILLA' ? 'villa' : subcategory === 'ROOM' ? 'room' : 'building', 4),
    ownerId,
    flags: [],
    history: [],
    createdAt: ago(hours + 48),
    updatedAt: ago(hours),
    ...extra,
  }
}

// A moderation row, `hours` ago
const log = (action, reason, hours) => ({ action, reason, adminName: ADMIN_NAME, createdAt: ago(hours) })

const dup = (matchedListingId, matchedPhotos) => ({ type: 'DUPLICATE_PHOTOS', resolved: false, matchedListingId, matchedPhotos })
const price = (percentAboveAverage, areaAveragePrice) => ({ type: 'PRICE_TOO_HIGH', resolved: false, percentAboveAverage, areaAveragePrice })
const phone = () => ({ type: 'BANNED_PHONE', resolved: false })

const listings = [
  // Pending review with flags
  listing(48213, 'Riverside Studio – BKK1', 'ROOM', 4, 450, 'MONTH', 'Phnom Penh', 'PENDING_REVIEW', 0.2, {
    flags: [dup(48101, 4), price(43, 315), phone()],
    photos: photos(48213, 'room', 6, [1, 2, 3, 4]),
  }),
  listing(48210, 'Honda PCX 160 (2024)', 'MOTO', 11, 12, 'DAY', 'Phnom Penh', 'PENDING_REVIEW', 0.6, {
    area: 'Toul Kork',
    flags: [phone()],
    vehicle: { make: 'Honda', model: 'PCX 160', year: 2024 },
    photos: photos(48210, 'vehicle', 5),
  }),
  listing(48201, 'Wooden Villa near Pub Street', 'VILLA', 9, 38, 'NIGHT', 'Siem Reap', 'PENDING_REVIEW', 1, {
    area: 'Pub Street',
    flags: [price(32, 29)],
  }),
  listing(48198, 'Toyota Prius 2012', 'CAR', 12, 45, 'DAY', 'Phnom Penh', 'PENDING_REVIEW', 2.5, {
    area: 'Sen Sok',
    flags: [dup(48120, 3)],
    vehicle: { make: 'Toyota', model: 'Prius', year: 2012 },
    photos: photos(48198, 'vehicle', 5, [0, 1, 2]),
  }),
  listing(
    48195,
    'Spacious Fully Furnished Three Bedroom Apartment with Rooftop Pool and Skyline View near Independence Monument and Riverside Promenade',
    'APARTMENT', 10, 1250, 'MONTH', 'Phnom Penh', 'PENDING_REVIEW', 5,
    { area: 'Daun Penh', flags: [dup(48140, 3), price(58, 790)], photos: photos(48195, 'building', 10, [0, 1, 2]) },
  ),
  // No photos, no area and no contact email on purpose
  listing(48190, 'Condo near Olympic Stadium', 'CONDO', 6, 890, 'MONTH', 'Phnom Penh', 'PENDING_REVIEW', 8, {
    area: null,
    address: null,
    flags: [price(61, 553)],
    photos: [],
    amenities: [],
  }),
  listing(48187, 'Giant ATX mountain bike', 'BIKE', 11, 6, 'DAY', 'Kampot', 'PENDING_REVIEW', 20, {
    area: 'Kampot',
    flags: [dup(48102, 2)],
    vehicle: { make: 'Giant', model: 'ATX', year: 2022 },
    photos: photos(48187, 'vehicle', 3, [0, 1]),
  }),
  listing(48185, 'Angkor Garden Resort', 'RESORT', 6, 95, 'NIGHT', 'Siem Reap', 'PENDING_REVIEW', 26, {
    area: 'Siem Reap',
    flags: [price(47, 65)],
    maxGuests: 6,
    photos: photos(48185, 'villa', 8),
  }),
  listing(48179, 'Studio near RUPP – Tuol Kork', 'ROOM', 9, 180, 'MONTH', 'Phnom Penh', 'PENDING_REVIEW', 30, {
    area: 'Tuol Kork',
    flags: [price(41, 128)],
  }),

  // Pending review without flags: the owner sent it again after a change request
  listing(48175, 'បន្ទប់ជួលជិតផ្សារអ៊ីអនម៉ល', 'ROOM', 5, 220, 'MONTH', 'Phnom Penh', 'PENDING_REVIEW', 72, {
    history: [log('REQUEST_CHANGES', 'Please add a photo of the bathroom.', 120)],
  }),
  listing(48172, 'Sunrise Boutique Hotel', 'HOTEL', 7, 70, 'NIGHT', 'Siem Reap', 'PENDING_REVIEW', 100, {
    area: 'Siem Reap',
    history: [log('REQUEST_CHANGES', 'Please add the hotel licence number in the description.', 160)],
  }),
  // The owner is suspended, so this cannot be approved
  listing(48168, 'Quiet Room in Boeung Keng Kang', 'ROOM', 15, 160, 'MONTH', 'Phnom Penh', 'PENDING_REVIEW', 150, {
    history: [log('REQUEST_CHANGES', 'The address is missing.', 200)],
  }),

  // Active
  listing(48101, 'BKK1 Studio Apt (Ground Floor)', 'ROOM', 5, 310, 'MONTH', 'Phnom Penh', 'ACTIVE', 200),
  listing(48102, 'Mountain Bike City Tour', 'BIKE', 9, 5, 'DAY', 'Phnom Penh', 'ACTIVE', 230, {
    vehicle: { make: 'Trek', model: 'Marlin 5', year: 2021 },
  }),
  listing(48120, 'Toyota Camry Rental', 'CAR', 5, 55, 'DAY', 'Phnom Penh', 'ACTIVE', 260, {
    vehicle: { make: 'Toyota', model: 'Camry', year: 2020 },
  }),
  listing(48130, 'Kampot River Bungalow', 'VILLA', 11, 35, 'NIGHT', 'Kampot', 'ACTIVE', 300, { area: 'Kampot' }),
  listing(48140, 'Modern 1 Bedroom Apartment', 'APARTMENT', 4, 350, 'MONTH', 'Phnom Penh', 'ACTIVE', 360),
  listing(48145, 'Honda Click 125i', 'MOTO', 4, 8, 'DAY', 'Phnom Penh', 'ACTIVE', 420),
  listing(48150, 'Condo Tonle Bassac View', 'CONDO', 10, 1100, 'MONTH', 'Phnom Penh', 'ACTIVE', 480, { area: 'Tonle Bassac' }),
  listing(48155, 'Riverside Inn', 'HOTEL', 9, 48, 'NIGHT', 'Phnom Penh', 'ACTIVE', 540, { maxGuests: 2 }),
  listing(48160, 'Beach Resort Kep', 'RESORT', 5, 120, 'NIGHT', 'Kep', 'ACTIVE', 600, { area: 'Kep' }),

  // Changes requested
  listing(48165, 'Cozy Room near Aeon 2', 'ROOM', 6, 200, 'MONTH', 'Phnom Penh', 'CHANGES_REQUESTED', 50, {
    history: [log('REQUEST_CHANGES', 'The photos are blurry. Please upload clear photos of the room.', 50)],
  }),
  listing(48166, 'Family Villa Kampot', 'VILLA', 7, 90, 'NIGHT', 'Kampot', 'CHANGES_REQUESTED', 90, {
    history: [log('REQUEST_CHANGES', 'Please write how many people can stay.', 90)],
  }),
  listing(48167, 'Scooter Honda Dio', 'MOTO', 11, 7, 'DAY', 'Phnom Penh', 'CHANGES_REQUESTED', 140, {
    history: [log('REQUEST_CHANGES', 'Add the year of the scooter.', 140)],
  }),

  // Rejected
  listing(48080, 'Cheap Room Phnom Penh', 'ROOM', 12, 40, 'MONTH', 'Phnom Penh', 'REJECTED', 400, {
    history: [log('REJECT', 'The photos are from another listing.', 400)],
  }),
  listing(48081, 'Luxury Car Rental', 'CAR', 14, 25, 'DAY', 'Phnom Penh', 'REJECTED', 500, {
    history: [log('REJECT', 'The phone number was used for scams.', 500)],
  }),
  listing(48082, 'Free Resort Stay', 'RESORT', 14, 1, 'NIGHT', 'Siem Reap', 'REJECTED', 700, {
    history: [log('REJECT', 'The offer is not real.', 700)],
  }),

  // Paused. 48060 was paused by the system (late payment, no log). Both 48060 and 48062 have an owner with an expired plan.
  listing(48060, 'Old Town Hotel', 'HOTEL', 8, 40, 'NIGHT', 'Siem Reap', 'PAUSED', 240),
  listing(48061, 'City Condo Toul Kork', 'CONDO', 9, 780, 'MONTH', 'Phnom Penh', 'PAUSED', 310, {
    history: [log('PAUSE', 'A tenant reported wrong photos. We are checking.', 310)],
  }),
  listing(48062, 'Moto Rental BKK', 'MOTO', 14, 9, 'DAY', 'Phnom Penh', 'PAUSED', 380, {
    history: [log('PAUSE', 'The owner asked to pause it.', 380)],
  }),
]

const unresolved = (item) => item.flags.filter((flag) => !flag.resolved)

// What the list shows for a flag: the type, and the percent for PRICE_TOO_HIGH
function listFlag(flag) {
  return flag.type === 'PRICE_TOO_HIGH' ? { type: flag.type, percentAboveAverage: flag.percentAboveAverage } : { type: flag.type }
}

function owner(item) {
  const { fullName, avatarUrl } = OWNERS[item.ownerId]
  return { id: item.ownerId, fullName, avatarUrl }
}

function toListItem(item) {
  return {
    id: item.id,
    code: `JN-${item.id}`,
    title: item.title,
    category: item.category,
    subcategory: item.subcategory,
    owner: owner(item),
    price: item.price,
    priceUnit: item.priceUnit,
    province: item.province,
    status: item.status,
    flags: unresolved(item).map(listFlag),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }
}

// The drawer gets every field of a flag except `resolved` (it only gets unresolved ones)
function detailFlag(flag) {
  const copy = { ...flag }
  delete copy.resolved
  return copy
}

// HIGH: 2 or more unresolved flags, or BANNED_PHONE
function levelOf(flags) {
  if (flags.length === 0) return null
  return flags.length >= 2 || flags.some((flag) => flag.type === 'BANNED_PHONE') ? 'HIGH' : 'MEDIUM'
}

function toDetail(item) {
  const flags = unresolved(item)
  const { trust } = OWNERS[item.ownerId]

  return {
    id: item.id,
    code: `JN-${item.id}`,
    title: item.title,
    description: item.description,
    category: item.category,
    subcategory: item.subcategory,
    status: item.status,
    price: item.price,
    priceUnit: item.priceUnit,
    province: item.province,
    area: item.area,
    address: item.address,
    maxGuests: item.maxGuests,
    contact: item.contact,
    property: item.property,
    vehicle: item.vehicle,
    amenities: item.amenities,
    photos: item.photos,
    owner: {
      ...owner(item),
      trust,
      memberSince: memberSince(item.ownerId),
      activeListings: listings.filter((other) => other.ownerId === item.ownerId && other.status === 'ACTIVE').length,
    },
    level: levelOf(flags),
    flags: flags.map(detailFlag),
    history: [...item.history].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }
}

export async function getListingsMock({ page = 0, size = 10, q = '', status, category, flagged, sort = 'newest' } = {}) {
  await wait()

  // The text matches the title, or the id ("48213" or "JN-48213")
  const text = q.trim().toLowerCase()
  const idText = text.replace(/^jn-/, '')
  const matches = listings
    .filter((item) => !text || item.title.toLowerCase().includes(text) || String(item.id) === idText)
    .filter((item) => !status || item.status === status)
    .filter((item) => !category || item.category === category)
    .filter((item) => !flagged || (flagged === 'true') === (unresolved(item).length > 0))
    .sort((a, b) => (sort === 'oldest' ? a.updatedAt.localeCompare(b.updatedAt) : b.updatedAt.localeCompare(a.updatedAt)))

  return {
    items: matches.slice(page * size, (page + 1) * size).map(toListItem),
    page,
    size,
    totalItems: matches.length,
    totalPages: Math.ceil(matches.length / size),
  }
}

// Only the fields the Listings page reads. The real endpoint also sends the Overview fields.
export async function getListingStatsMock() {
  await wait()

  const byStatus = { PENDING_REVIEW: 0, ACTIVE: 0, CHANGES_REQUESTED: 0, REJECTED: 0, PAUSED: 0 }
  listings.forEach((item) => (byStatus[item.status] += 1))

  return {
    range: '30d',
    activeListings: { value: byStatus.ACTIVE, change: 12.5 },
    pausedListings: byStatus.PAUSED,
    byStatus,
    flaggedPending: listings.filter((item) => item.status === 'PENDING_REVIEW' && unresolved(item).length > 0).length,
  }
}

function find(id) {
  const item = listings.find((other) => other.id === id)
  if (!item) throw new ApiError({ status: 404, code: 'LISTING_NOT_FOUND', detail: 'Listing not found.' })
  return item
}

export async function getListingMock(id) {
  await wait()
  return structuredClone(toDetail(find(id)))
}

// What each action does, by the current status (see the table in docs/api-contract.md)
const TRANSITIONS = {
  PENDING_REVIEW: { APPROVE: 'ACTIVE', REQUEST_CHANGES: 'CHANGES_REQUESTED', REJECT: 'REJECTED' },
  ACTIVE: { PAUSE: 'PAUSED', REJECT: 'REJECTED' },
  CHANGES_REQUESTED: { REJECT: 'REJECTED' },
  PAUSED: { APPROVE: 'ACTIVE' },
  REJECTED: {},
}

export async function moderateListingMock(id, { action, reason }) {
  await wait()

  const item = find(id)
  const text = reason?.trim() ?? ''

  if (!['APPROVE', 'REQUEST_CHANGES', 'REJECT', 'PAUSE'].includes(action)) {
    throw new ApiError({ status: 400, code: 'ACTION_INVALID', detail: 'Unknown action.' })
  }
  if (action !== 'APPROVE' && !text) {
    throw new ApiError({ status: 400, code: 'REASON_REQUIRED', detail: 'A reason is required.' })
  }
  if (text.length > 500) {
    throw new ApiError({ status: 400, code: 'REASON_TOO_LONG', detail: 'The reason is longer than 500 characters.' })
  }

  const next = TRANSITIONS[item.status][action]
  if (!next) throw new ApiError({ status: 409, code: 'STATUS_INVALID', detail: 'This action is not allowed for the current status.' })

  if (action === 'APPROVE') {
    const { suspended, planStatus } = OWNERS[item.ownerId]
    if (suspended) throw new ApiError({ status: 409, code: 'OWNER_SUSPENDED', detail: 'The owner is suspended.' })
    if (item.status === 'PAUSED' && planStatus === 'EXPIRED') {
      throw new ApiError({ status: 409, code: 'OWNER_PLAN_EXPIRED', detail: 'The owner plan has expired.' })
    }
  }

  item.status = next
  item.updatedAt = new Date().toISOString()
  item.flags.forEach((flag) => (flag.resolved = true))
  item.history.push({ action, reason: action === 'APPROVE' ? null : text, adminName: ADMIN_NAME, createdAt: item.updatedAt })

  return structuredClone(toDetail(item))
}
