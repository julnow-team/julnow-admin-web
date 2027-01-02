# Admin API contract (draft)

This file is the agreement between the web and the backend. Backend builds the endpoints from this file.
If a shape changes, change this file and the page in the same PR.

Example numbers come from the Figma Overview screen.

## Rules for every endpoint

- Called through the Gateway (`VITE_API_URL`), path starts with `/api/admin/...`
- Header `Authorization: Bearer <access token>`. The Gateway checks the JWT and the ADMIN role.
- JSON field names are camelCase. Dates are ISO text (`2026-12-01T08:30:00Z`). Money is a number in USD.
- Fixed values use the same text as the database CHECK (`ACTIVE`, `PENDING_REVIEW`).
- List endpoints take `page` (starts at 0), `size` and return `{ items, page, size, totalItems, totalPages }`.
- Errors return `{ "code": "MFA_INVALID", "detail": "message", "attemptsLeft": 3 }`.
  `code` is a short UPPER_SNAKE text, the web uses it to decide what to show. `detail` is a message for the person.
  `attemptsLeft` is only sent by the MFA endpoint and by `/api/auth/otp/verify`.
- Common error codes, used by every endpoint. Each page adds its own codes (Login and MFA, Users, Listings, Payment).

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | The body or a parameter is missing or wrong. |
| UNAUTHORIZED | 401 | No token, the token is not valid, or the account can no longer log in. |
| FORBIDDEN | 403 | Not allowed: the caller is not an admin, does not have the permission, or the action is blocked for this item. |
| NOT_FOUND | 404 | The path or the item does not exist. |
| METHOD_NOT_ALLOWED | 405 | Wrong HTTP method for this path. |
| UNSUPPORTED_MEDIA_TYPE | 415 | The body is not JSON, or not multipart for the photo upload. |
| INTERNAL_ERROR | 500 | Something failed on the server. `detail` has no technical data. |

- A photo link (`url` in `photos`, `coverUrl`, `avatarUrl`) is one of two kinds. It starts with `/` for an uploaded photo
  (`/api/listings/photos/<uuid>.jpg`, `/api/auth/photos/<uuid>.jpg`): the client puts its own Gateway URL in front.
  It starts with `http` for a demo photo: use it as it is.
- Stats endpoints take `range` = `7d`, `30d` or `90d` (default `30d`). The backend may support only `30d` at first.
  The response says which range was used, in `range`.
- The backend never sends sentences for the screen. It sends codes and numbers, the web writes the text with `t()` (English and Khmer).
- Two kinds of text, one rule for the team:
  - Fixed system values (statuses, price units, roles, error codes) are sent as codes only. Web and mobile translate them with `t()`.
  - Master data that admins manage (categories, subcategories, later amenities and similar lists) has a stable `code` and a
    translation table in the database, one row per language. The backend sends the name in the language of the request
    (see Categories). Filters, logic and URLs always use the `code` (or the id), never the name.

## Gateway routes

| Path | Service |
|---|---|
| `/api/admin/auth/**`, `/api/admin/users/**`, `/api/admin/me` | auth-service (8081) |
| `/api/admin/listings/**` | listing-service (8082) |
| `/api/auth/**` (mobile) | auth-service (8081) |
| `/api/categories`, `/api/listings/**` | listing-service (8082) |
| `/api/admin/bookings/**`, `/api/bookings/**` | booking-service (8083) |
| `/api/subscriptions/**` | auth-service (8081) |

The Gateway only routes and checks the JWT. It does not collect data from the services.
`/internal/**` is only for calls between services. It never gets a route in the Gateway (see Internal endpoints).

### Tokens at the Gateway

| Paths | Token |
|---|---|
| Public: `/api/admin/auth/login`, `/api/admin/auth/mfa`, `/api/admin/auth/mfa/resend`, `/api/auth/login`, `/api/auth/register`, `/api/auth/otp/verify`, `/api/auth/otp/resend`, `GET /api/categories`, `GET /api/listings`, `GET /api/listings/{id}` (numeric id only), `GET /api/listings/photos/{file}`, `GET /api/auth/photos/{file}` (UI2), `/actuator/health` | Not needed. A token sent here is ignored, so an old token can't block login. |
| Every other `/api/admin/**` | Needed. No token or a bad token: 401 `UNAUTHORIZED`. A valid token that is not ADMIN: 403 `FORBIDDEN`. |
| All other paths (mobile: `/api/auth/**`, the other `/api/listings/**` paths and methods, `/api/bookings/**`, ...) | Optional. No token: the request goes on and the service decides. A bad or expired token: 401 `UNAUTHORIZED`. |

- The public list is `PUBLIC_PATHS` and `PUBLIC_GET_PATHS` (GET only) in the Gateway `SecurityConfig`. New mobile auth endpoints that work without a
  token (forgot password) must be added there.
- An expired token gives `UNAUTHORIZED` for now. `TOKEN_EXPIRED` comes with refresh (P2).
- CORS preflight (OPTIONS) is never blocked. The `Retry-After` header is exposed to the web.

### X-User-* headers

Only the services read these headers. The web and the mobile app never send them.

| Header | Value | Sent when |
|---|---|---|
| `X-User-Id` | user id (`sub` in the token) | valid token |
| `X-User-Role` | `ADMIN`, `OWNER` or `TENANT` | valid token |
| `X-User-Admin-Role` | `roleCode`, for example `MODERATOR` | valid admin token |
| `X-User-Permissions` | permissions, comma separated: `OVERVIEW_VIEW,USERS_VIEW` | valid admin token |

- The Gateway removes every `X-User-*` header the client sends, on every path, then sets them from the token.
  No token means no `X-User-*` header.
- A service trusts these headers and does not check the JWT again. It needs both `X-User-Id` and `X-User-Role`,
  otherwise the request is anonymous.
- In production only the Gateway port is public. In dev a direct call to 8081-8083 can fake the headers, this is accepted.

## Status

Priority: P1 = needed for the demo, P2 = after P1, Later = no endpoint yet, the web hides the part.

| Endpoint | Web task | Priority | Mock | Backend |
|---|---|---|---|---|
| GET /api/admin/auth/stats | T50 | P1 | removed in T50 | done (W15) |
| GET /api/admin/listings/stats | T50 | P1 | removed in T50 | done (T31, W15) |
| GET /api/admin/bookings/stats | T50 | P1 | removed in T50 | done (W15) |
| MRR 12-month series | T50 | Later | removed in T50 | no endpoint |
| Recent activity | T50 | Later | removed in T50 | no endpoint |
| Export report | T50 | Later | none, the button is hidden | no endpoint |
| GET /api/admin/me | T21 | P1 | removed in T21 | done (T70) |
| GET /api/admin/nav-counts | T20 | Later | removed in T50 | no endpoint |
| POST /api/admin/auth/login | T21 | P1 | removed in T21 | done (T08) |
| POST /api/admin/auth/mfa | T21 | P1 | removed in T21 | done (T08) |
| POST /api/admin/auth/mfa/resend | T21 | P1 | removed in T21 | done (T08) |
| POST /api/admin/auth/refresh | T21 | P2 | not built | not started |
| POST /api/admin/auth/logout | T21 | P2 | not built | not started |
| GET /api/admin/users | T37 | P1 | removed in T37 | done (T74) |
| GET /api/admin/users/stats | T37 | P1 | removed in T37 | done (T74) |
| PATCH /api/admin/users/{id}/status | T37 | P1 | removed in T37 | done (T74) |
| GET /api/admin/listings | T38 | P1 | removed in T38 | done (T31) |
| GET /api/admin/listings/{id} | T38 | P1 | removed in T38 | done (T31) |
| POST /api/admin/listings/{id}/moderation | T38 | P1 | removed in T38 | done (T31) |
| GET /api/categories | T10 | P1 | none (mobile and web) | not started |
| GET /api/listings | T12 | P1 | none (mobile) | done (T12) |
| GET /api/listings/{id} | T13 | P1 | none (mobile) | done (T13) |
| PUT /api/listings/{id}/wishlist | mobile (W14) | P2 | none (mobile) | done (W13) |
| DELETE /api/listings/{id}/wishlist | mobile (W14) | P2 | none (mobile) | done (W13) |
| GET /api/listings/wishlist | mobile (W14) | P2 | none (mobile) | done (W13) |
| GET /api/listings/wishlist/ids | mobile (W14) | P2 | none (mobile) | done (W13) |
| GET /api/listings/mine | mobile (T29) | P2 | none (mobile) | done (T29) |
| GET /api/listings/mine/{id} | mobile (T29) | P2 | none (mobile) | done (T29) |
| POST /api/listings | mobile (T29) | P2 | none (mobile) | done (T29) |
| PUT /api/listings/{id} | mobile (T29) | P2 | none (mobile) | done (T29) |
| POST /api/listings/{id}/resubmit | mobile (T29) | P2 | none (mobile) | done (T29) |
| POST /api/listings/{id}/photos | mobile (W10) | P2 | none (mobile) | done (W8) |
| DELETE /api/listings/{id}/photos/{photoId} | mobile (W10) | P2 | none (mobile) | done (W8) |
| PUT /api/listings/{id}/photos/order | mobile (W10) | P2 | none (mobile) | done (W8) |
| GET /api/listings/photos/{uuid}.jpg | mobile and admin web | P2 | none | done (W8) |
| GET /internal/listings/{id} | booking-service (T27) | P1 | none | done (T27a) |
| POST /api/auth/register | mobile (T07) | P1 | none (not the admin web) | done (T07) |
| POST /api/auth/otp/verify | mobile (T09) | P1 | none (not the admin web) | done (T09) |
| POST /api/auth/otp/resend | mobile (T09) | P1 | none (not the admin web) | done (T09) |
| POST /api/auth/login | mobile (T07b) | P1 | none (not the admin web) | done (T07b) |
| POST /api/auth/upgrade-to-owner | mobile (T26) | P1 | none (not the admin web) | done (T26) |
| GET /api/auth/me | mobile (W12) | P2 | none (not the admin web) | done (W11) |
| PUT /api/auth/me | mobile (W12) | P2 | none (not the admin web) | done (W11) |
| DELETE /api/auth/me | mobile (W12) | P2 | none (not the admin web) | done (W11) |
| PUT, DELETE /api/auth/me/avatar | mobile (UI2) | P2 | none (not the admin web) | not started |
| PUT, DELETE /api/auth/me/cover | mobile (UI2) | P2 | none (not the admin web) | not started |
| GET /api/auth/photos/{uuid}.jpg | mobile and admin web | P2 | none | not started |
| POST /api/bookings | mobile | P1 | none (not the admin web) | done (T27) |
| GET /api/bookings/me | mobile | P1 | none (not the admin web) | done (W3) |
| GET /api/bookings/{id} | mobile | P1 | none (not the admin web) | done (W3) |
| GET /api/auth/me/payment-methods | mobile (S1) | P1 | none (not the admin web) | done (S0) |
| POST /api/auth/me/payment-methods | mobile (S1) | P1 | none (not the admin web) | done (S0) |
| PUT /api/auth/me/payment-methods/{id}/default | mobile (S1) | P1 | none (not the admin web) | done (S0) |
| DELETE /api/auth/me/payment-methods/{id} | mobile (S1) | P1 | none (not the admin web) | done (S0) |
| POST /api/subscriptions/checkout | mobile (S1) | P1 | none (not the admin web) | done (S0) |
| POST /api/subscriptions/invoices/{id}/pay | mobile (S1) | P1 | none (not the admin web) | done (S0) |
| GET /api/subscriptions/invoices | mobile (S1) | P1 | none (not the admin web) | done (S0) |
| GET /api/subscriptions/invoices/{id} | mobile (S1) | P1 | none (not the admin web) | done (S0) |
| GET /api/admin/auth/outbox | S3 | P1 | none | done (S0) |
| GET /api/subscriptions/plans | mobile (S1) | P1 | none (not the admin web) | done (S1) |
| GET /api/subscriptions/me | mobile (S1) | P1 | none (not the admin web) | done (S1, S2) |
| POST /api/subscriptions/cancel | mobile (S2) | P1 | none (not the admin web) | done (S2) |
| POST /api/subscriptions/resume | mobile (S2) | P1 | none (not the admin web) | done (S2) |
| POST /api/admin/auth/billing/run | Postman (S1) | P1 | none | done (S1) |
| GET /internal/owners/{id}/plan | listing-service (S1) | P1 | none | done (S1) |
| POST /internal/owners/{id}/listings/pause | auth-service (S1) | P1 | none | done (S1) |
| POST /internal/owners/{id}/listings/reinstate | auth-service (S1) | P1 | none | done (S1) |
| GET /api/admin/auth/subscriptions, /stats, /{id} | S3a | P1 | none | done (S3a) |
| GET /api/admin/auth/invoices, /stats, /{id} | S3a | P1 | none | done (S3a) |
| POST /api/admin/auth/subscriptions/{id}/retry-payment, extend-grace, change-plan, cancel, reactivate | S3b | P1 | none | not started |
| GET /api/admin/auth/plans | S3a | P1 | none | done (S3a) |
| PATCH /api/admin/auth/plans/{code} | S3b | P1 | none | not started |

### Mock removal

The web has no mock data any more. Each mock was deleted when its page changed to the real API.

- T21: login, mfa, resend and `/api/admin/me` use the real API. Their mocks are deleted.
- T38: the Listings page uses the real API. Its mock is deleted.
- T37: the Users list, stats and suspend use the real API. Their mocks are deleted.
- T50: the Overview uses the three stats endpoints. The last mocks and `VITE_USE_MOCK` are deleted.
- `nav-counts` and the Overview parts under "Later (no endpoint)" have no endpoint, the web hides them.

## Overview (T50)

The Overview page calls the three stats endpoints at the same time. Each section of the page uses its own
`useApi`, so if one service is down only its sections show an error. Each service counts only its own data.

| Endpoint | Service | Permission |
|---|---|---|
| GET /api/admin/auth/stats | auth-service | OVERVIEW_VIEW |
| GET /api/admin/listings/stats | listing-service | LISTINGS_VIEW |
| GET /api/admin/bookings/stats | booking-service | OVERVIEW_VIEW |

No token gets 401 `UNAUTHORIZED`. A caller who is not an ADMIN, or an admin without the permission, gets 403 `FORBIDDEN`.
An admin without LISTINGS_VIEW (FINANCE): the web does not call the listing stats and does not show their parts.

`range`: only 30 days for now. The parameter is ignored and the response always says `30d`. "Inside the `range`" means
the last 30 days.

The web puts some numbers together itself:

- Open risk cases = `listings.casesFromSystem`.
- Owner journey = signups and trial from auth, first listing from listings, first booking from bookings. Counts only,
  no percent: the steps are not the same group of people.
- Plan share in Subscription health = plan `count` divided by the sum of all plan counts. When the sum is 0 there is no share.
- Alert cards: new and flagged listings from `submissions`.

`change` is the percent against the period before. If the backend cannot work it out, it sends `null` and the web hides
the badge and "vs last month". Otherwise the web shows the real sign, `+` or `-`.

Subtitles on the page: Subscription health shows the month of `asOf`. Owner journey shows "Last 30 days", not a month.

**Not sent for now**, there is no real data for them. The web hides these parts:

| Part of the page | Why |
|---|---|
| Monthly revenue card and chart (`monthlyRevenue`) | nothing makes ACTIVE subscriptions or invoices yet |
| Renewals and revenue at risk (`renewalsNext7Days`, `revenueAtRisk`) | no payments yet |
| Late owners alert and row | `lateOwners` has real numbers since S2. The Users page shows it, this page not yet |
| Paid step of the owner journey (`convertedToPaid`) | no paid invoices |
| Cases from users (`casesFromUsers`) | nothing writes reports yet |
| Auto-published (`submissions.autoPublished`) | nothing is published by itself |
| Recent activity, Export, range selector, sidebar badges | no endpoint |

The owner dashboard is not part of this contract. It comes after the demo (W30).

### GET /api/admin/auth/stats?range=30d

```json
{
  "range": "30d",
  "asOf": "2026-09-30T09:00:00Z",
  "totalUsers": { "value": 12847, "change": 8.2 },
  "paidSubscriptions": { "value": 1818, "change": null, "onTrial": 94 },
  "subscriptionHealth": {
    "plans": [
      { "code": "PRO", "price": 29, "count": 1102 },
      { "code": "STARTER", "price": 15, "count": 716 },
      { "code": "TRIAL", "price": 0, "count": 94 }
    ],
    "lateOwners": 0,
    "trialsEndingNext7Days": 31
  },
  "ownerJourney": { "signups": 218, "startedTrial": 194 }
}
```

- `totalUsers`, `paidSubscriptions` and `lateOwners` have the same rules as `GET /api/admin/users/stats` (see Users).
  Here `lateOwners` is only the number.
- `plans` always has PRO, STARTER and TRIAL, also with `count` 0. PRO and STARTER count ACTIVE subscriptions, TRIAL counts
  TRIALING. `price` is `plans.price_monthly`. The web writes the plan names.
- `trialsEndingNext7Days` = TRIALING subscriptions with `current_period_end` after `asOf`, up to and including `asOf` + 7 days.
- `signups` = TENANT and OWNER users created inside the `range`.
- `startedTrial` = subscriptions with `started_at` inside the `range`. `started_at` is the start of the trial, a payment
  does not change it.
- Users with status DELETED and their subscriptions are not counted.
- `ownerJourney` counts inside the `range`. `totalUsers` and `subscriptionHealth` are the situation now (`asOf`).

### GET /api/admin/listings/stats?range=30d

```json
{
  "range": "30d",
  "activeListings": { "value": 3462, "change": null },
  "pausedListings": 142,
  "submissions": {
    "submitted": 24,
    "flagged": 7,
    "flags": [
      { "type": "DUPLICATE_PHOTOS", "count": 3 },
      { "type": "PRICE_TOO_HIGH", "count": 2 },
      { "type": "BANNED_PHONE", "count": 2 }
    ]
  },
  "casesFromSystem": 9,
  "publishedFirstListing": 161,
  "riskExceptions": [
    {
      "listingId": 48213,
      "code": "JN-48213",
      "title": "Riverside Studio - BKK1",
      "categoryCode": "RENTAL",
      "subcategoryCode": "ROOM",
      "level": "HIGH",
      "flags": [
        { "type": "DUPLICATE_PHOTOS" },
        { "type": "PRICE_TOO_HIGH", "percentAboveAverage": 43 }
      ]
    }
  ]
}
```

- `activeListings` counts status ACTIVE.
- `pausedListings` counts status PAUSED. It also counts listings paused for another reason (admin or report), because the
  database does not keep the reason.
- `submissions` is about today in Cambodia time (Asia/Phnom_Penh), it does not use `range`. `submitted` = listings
  created today (`created_at`). A listing that the owner sends again is not counted.
- `submissions.flagged` = the listings of `submitted` with an unresolved flag. `flags` counts the unresolved flags of these
  listings by `type`. A type with no flag is not in the list.
- `casesFromSystem` = `listing_flags` with `resolved = false`.
- `publishedFirstListing` = owners whose first APPROVE (`moderation_logs`) is inside the `range`.
- `riskExceptions`: at most 4 listings with unresolved flags, HIGH first, then newest by the `created_at` of the
  listing, then the highest id.
  Only system flags. "Reported by tenant" is not in the API for now (it would need auth data), it is for later.
- `level` = HIGH when the listing has 2 or more unresolved flags or has BANNED_PHONE, otherwise MEDIUM.
- `code` = `JN-` + listing id.
- Each flag is data, not a sentence. The web writes the sentence with `t()`, the same as Recent activity.
  Only `PRICE_TOO_HIGH` has an extra field, `percentAboveAverage` (a whole number). `DUPLICATE_PHOTOS` and `BANNED_PHONE` have only `type`.
  The backend works out the percent when it runs the price check, the raw `listing_flags.detail` text is not sent to the web.
  The Listings drawer gets more fields for each flag, see Listings (T38).

The Listings page reads more fields from this endpoint (`byStatus`, `flaggedPending`), see Listings (T38).

Needs LISTINGS_VIEW, without it 403 `FORBIDDEN`. The fields were built in two steps:

| Task | Fields |
|---|---|
| T31 | `range` (always `30d`), `activeListings` (`change` is `null`), `pausedListings`, `byStatus`, `flaggedPending` |
| W15 | `submissions`, `casesFromSystem`, `publishedFirstListing`, `riskExceptions` |

### GET /api/admin/bookings/stats?range=30d

```json
{ "range": "30d", "ownersWithFirstBooking": 87 }
```

`ownersWithFirstBooking` = owners whose first booking ever was created inside the `range`. Bookings of
every status count, also CANCELLED.

### Later (no endpoint)

No real endpoint and no new table for these, the Overview hides them all (see Overview). The shapes below are only
a first idea for later.

**MRR 12-month series** (chart "Monthly revenue"):
`{ "series": [{ "month": "2025-10", "value": 18200 }, ...] }` with 12 items, oldest first.

**Recent activity**: `{ "items": [{ "type": "BOOKING_CREATED", "at": "2026-09-30T08:58:00Z", ... }] }`

| `type` | Extra fields |
|---|---|
| BOOKING_CREATED | `actorName`, `listingTitle`, `bookingCode` |
| LISTING_AUTO_PUBLISHED | `listingTitle`. Not sent: nothing is published by itself. |
| PAYMENT_FAILED | `actorName`, `daysLeft` |
| PLAN_UPGRADED | `actorName`, `planCode` |
| SUBSCRIPTION_RENEWED | `actorName`, `planCode`, `amount` |
| LISTING_REPORTED | `listingTitle` |

The web shows "2 min ago" from `at`.

**Reported listing in Risk exceptions**: an item with `"level": "REPORTED"` and `"flags": []`
(a tenant reported the listing). The real endpoint never sends it, because it would need data from auth-service.

**Export report**: the button is hidden for now. Later it will download a file for the chosen `range`.

**nav-counts**: `GET /api/admin/nav-counts` (see below) has no endpoint yet.

## Current admin and sidebar counts

`GET /api/admin/me` returns the same `admin` object as the MFA response (see Login and MFA), so the web has one admin shape:
`{ "fullName", "username", "roleCode", "roleName", "avatarUrl", "permissions" }`.
Every admin has an `admin_role_code` (database CHECK).

- The admin is loaded fresh from the database, so the web shows a role or permission change at once. The backend
  checks still use the token (`X-User-*`) until it runs out (60 minutes).
- A suspended, expired or deleted account gets 401 `UNAUTHORIZED`, even with a valid token.
- The web calls it when the app opens with a saved session (see Session in the web).

`GET /api/admin/nav-counts` returns `{ "flaggedListings": 7, "openCases": 34 }`. Later: it needs data from
two services and there is no real endpoint yet. The sidebar shows no counts.

## Login and MFA (T21)

`POST /api/admin/auth/login` with `{ "login", "password" }` sends a 6 digit code by EMAIL
(`otp_codes.purpose = ADMIN_MFA`) and returns:

```json
{ "mfaToken": "…", "expiresIn": 300, "resendAfter": 60 }
```

`expiresIn` is how many seconds the `mfaToken` and the code live. `resendAfter` is how many seconds the admin must
wait before asking for a new code. The web shows both countdowns from these numbers.

`login` is the admin's username or email, in one field. The Login screen label is "Username or Email".

- A `login` with "@" is an email, without "@" it is a username. Usernames can't contain "@" (database CHECK).
- Username and email are not case-sensitive at login: `admin`, `Admin` and `ADMIN` are the same account.
  The password is case-sensitive.
- Only admins have a username: 3 to 50 characters, letters, digits, dot, dash and underscore. It is unique without
  looking at case, and it is shown as it was created.

`POST /api/admin/auth/mfa` with `{ "mfaToken", "code" }` returns:

```json
{
  "accessToken": "…",
  "admin": {
    "fullName": "Pon Somnang",
    "username": "admin",
    "roleCode": "SUPER_ADMIN",
    "roleName": "Super Admin",
    "avatarUrl": null,
    "permissions": ["OVERVIEW_VIEW", "USERS_VIEW", "USERS_MANAGE", "LISTINGS_VIEW", "LISTINGS_MODERATE",
                    "REPORTS_MANAGE", "PAYMENTS_VIEW", "PAYMENTS_MANAGE", "SETTINGS_MANAGE", "ADMINS_MANAGE"]
  }
}
```

- `roleCode` is `users.admin_role_code`, `roleName` is `admin_roles.name`, `permissions` come from `admin_role_permissions`.
- The web uses `permissions` only to hide menu items and buttons. The backend always checks the permission again.
- The access token lives 60 minutes. It carries the role and the permissions, so a role change works from the next login.

`POST /api/admin/auth/mfa/resend` with `{ "mfaToken" }` returns `{ "expiresIn": 300, "resendAfter": 60 }`.
It sends a **new code** and gives **a new 5 minutes**: the same `mfaToken` is valid for 5 more minutes, and the wrong
tries start from zero again.

Rules:

- The `mfaToken` and the code live 5 minutes (`expiresIn`, `otp_codes.expires_at`).
- A wrong code can be tried 5 times. After the 5th wrong try the code is dead. The admin asks for a new code with resend.
- Resend must be at least 60 seconds after the last code (`resendAfter`). If sooner: 429 with a `Retry-After` header
  (seconds).
- There is no password lockout for the MVP.
- The `mfaToken` stays in memory only. The access token is kept in the session, see Session in the web.
- Account checks run in this order. Only after a correct password does the answer say more than LOGIN_INVALID:
  1. Unknown login, wrong password, not an admin, or a DELETED account: 401 `LOGIN_INVALID`.
  2. SUSPENDED: 403 `ACCOUNT_SUSPENDED`.
  3. `users.account_expires_at` is in the past: 403 `ACCOUNT_EXPIRED`. Null means the account never expires.
     A SUPER_ADMIN can never have an expiry (database CHECK).
- `POST /api/admin/auth/mfa` runs the account checks again, in case the account changed after the password step.
  SUSPENDED gives 403 `ACCOUNT_SUSPENDED` and expired gives 403 `ACCOUNT_EXPIRED`, the same as login.
- At the mfa step, an account that was DELETED or is no longer an admin gives 401 `MFA_EXPIRED`. The web goes back
  to login, and login then answers `LOGIN_INVALID` by itself.

| `code` | Status | When |
|---|---|---|
| LOGIN_INVALID | 401 | Unknown username or email, wrong password, not an admin, or a deleted account. One message for all, so nobody can check which accounts exist. |
| ACCOUNT_SUSPENDED | 403 | Correct password (or code), but the account is suspended. |
| ACCOUNT_EXPIRED | 403 | Correct password (or code), but the account is past `account_expires_at`. |
| MFA_INVALID | 401 | Wrong code. `attemptsLeft` says how many tries remain. |
| MFA_LOCKED | 401 | 5 wrong tries, the code is dead. Ask for a new code. |
| MFA_EXPIRED | 401 | `mfaToken` or code is older than 5 minutes, or the account was deleted or is no longer an admin. Go back to login. |
| MFA_RESEND_TOO_SOON | 429 | Resend before 60 seconds. The `Retry-After` header has the seconds to wait. |
| TOKEN_EXPIRED | 401 | P2: the access token ran out, the web asks for a new one with refresh. Not used yet. |
| NETWORK | none | Not from the server. The web uses it when it cannot reach the Gateway. |

### Admin roles and permissions

Every admin has one role (`users.admin_role_code` -> `admin_roles`). The permissions of a role are in `admin_role_permissions`.

| Permission | Allows |
|---|---|
| OVERVIEW_VIEW | See the Overview page |
| USERS_VIEW | See the Users page |
| USERS_MANAGE | Suspend and reactivate users |
| LISTINGS_VIEW | See the Listings page |
| LISTINGS_MODERATE | Approve, reject and pause listings |
| REPORTS_MANAGE | Handle reports |
| PAYMENTS_VIEW | See payments and invoices |
| PAYMENTS_MANAGE | Fix payments by hand |
| SETTINGS_MANAGE | Change system settings |
| ADMINS_MANAGE | Create and edit admin accounts and roles |

Default roles (seeded by the database):

| `roleCode` | `roleName` | Permissions |
|---|---|---|
| SUPER_ADMIN | Super Admin | all. A system role, it can't be edited or deleted. |
| MODERATOR | Moderator | OVERVIEW_VIEW, USERS_VIEW, LISTINGS_VIEW, LISTINGS_MODERATE, REPORTS_MANAGE |
| SUPPORT | Support | OVERVIEW_VIEW, USERS_VIEW, USERS_MANAGE, LISTINGS_VIEW |
| FINANCE | Finance | OVERVIEW_VIEW, USERS_VIEW, PAYMENTS_VIEW, PAYMENTS_MANAGE |

A request without the needed permission gets 403 `FORBIDDEN`.

- The web hides menu items and buttons the admin can't use: Overview needs OVERVIEW_VIEW, Users needs USERS_VIEW
  (suspend and reactivate need USERS_MANAGE), Listings needs LISTINGS_VIEW (approve, reject and pause need
  LISTINGS_MODERATE). Other menus follow the same way when they are built.
- Opening a page by URL without the permission shows a "No permission" page. A 403 `FORBIDDEN` from the API shows a
  short message.

### Session in the web

- After MFA the web keeps `{ accessToken, admin }` in `sessionStorage`. F5 keeps the admin logged in, closing the tab
  logs out. Never in `localStorage`.
- When the app opens with a saved session, it calls `GET /api/admin/me` and uses that `admin`. 401 clears the session
  and goes to `/login`.
- A request that carries a token and gets 401 ends the session: the web clears it, goes to `/login` and shows
  "Session expired, please log in again". Errors from login, mfa and resend never end the session.
- The token lives 60 minutes and there is no refresh yet, so after 60 minutes the admin logs in again.
- Logout clears the session in the web. There is no logout endpoint yet.

### Refresh and logout (P2, not built yet)

Until this is built, the admin logs in again when the access token runs out (60 minutes).

- `POST /api/admin/auth/refresh` has no body. It reads the refresh token from an httpOnly, Secure, SameSite cookie
  (path `/api/admin/auth`) and returns `{ "accessToken", "admin" }`. It sets a new refresh token each time and revokes
  the old one (`refresh_tokens.revoked_at`). The web calls it when the app opens. If it gives 401 the web goes to `/login`.
- `POST /api/admin/auth/logout` revokes the refresh token, clears the cookie and returns 204.
- Both work from the cookie without an access token, so they must be added to `PUBLIC_PATHS` in the Gateway.
- Web side later: `credentials: 'include'` in `client.js`, try refresh once on a 401, and CORS on the Gateway with
  `allowCredentials` and the exact web origin.

## Mobile auth

Sign up, login and profile of tenants and owners, all in auth-service. The admin web does not call these endpoints.

### POST /api/auth/register (T07, the code by email T09)

Public. Makes a TENANT account:

```json
{ "fullName": "Sok Dara", "email": "dara@example.com", "phone": "012345678", "password": "…" }
```

Returns 201 and sends a 6 digit code to the email. There is no token yet, the email must be verified first:

```json
{ "id": 12, "fullName": "Sok Dara", "email": "dara@example.com", "phone": "+85512345678",
  "role": "TENANT", "emailVerified": false, "expiresIn": 300, "resendAfter": 60 }
```

| Field | Rule |
|---|---|
| `fullName` | required, 100 characters at most |
| `email` | required, a valid email, 150 characters at most. Saved in lower case, unique without looking at case. |
| `phone` | optional. A Cambodian number, `012345678` or `+85512345678`. Saved and returned as `+855...`, unique. No phone: leave it out or send `null`, an empty text is an error. |
| `password` | required, 8 characters or more, 72 bytes at most (a Khmer letter is 3 bytes) |

- `expiresIn` and `resendAfter` are seconds, the same as in Login and MFA.
- A new account is always TENANT. A `role` in the body is ignored.
- An account that was never verified is replaced (T07c). The new register changes the name, phone and password, keeps the
  `id`, and sends a new code. If the new register has no phone, the old phone is removed. So nobody can keep or prepare
  an account with someone else's email.
- A phone of another account that was never verified is free when the last code of that account has expired.
- A suspended account keeps its email and phone, so they stay taken, also when it was never verified.
- A deleted account gives its email and phone free at once (see Profile). A new register with them is a new user with a
  new `id`, without the old bookings.

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | A field is missing or wrong. |
| EMAIL_TAKEN | 409 | A verified, suspended or admin account has this email. Also sent when both email and phone are taken. |
| PHONE_TAKEN | 409 | Another account has this phone: verified, suspended or admin, or not verified with a code that is not expired. |
| OTP_RESEND_TOO_SOON | 429 | The email waits for a code that is less than 60 seconds old. Nothing changes. The `Retry-After` header has the seconds to wait. |

### POST /api/auth/otp/verify (T09)

Public. The right code and password verify the email and return the access token (60 minutes). There is no refresh token yet.

```json
{ "email": "dara@example.com", "code": "123456", "password": "…" }
```

`password` is the one from the register screen (T07c). The app keeps it in memory, or asks for it again. If someone else
registered the email after the user, the password is not the saved one and the account is not verified.

```json
{ "accessToken": "…" }
```

### POST /api/auth/otp/resend (T09)

Public. Body `{ "email": "dara@example.com" }`. Sends a new code and returns `{ "expiresIn": 300, "resendAfter": 60 }`.

- The code goes by email. SMS comes later.
- A code lives 5 minutes, works once and has 5 tries.
- Only the newest code works. After a resend the old code is `OTP_INVALID` and counts as a wrong try.
- Resend works 60 seconds after the last code. The new code has a new 5 minutes and 5 new tries.
- The email is trimmed and not case-sensitive, the same as at register.
- Resend also returns 200 but sends nothing when there is nothing to verify: no account, a deleted account, an admin
  account, or an email that is already verified (also when that account is suspended).

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | The email is not valid, the code is not 6 digits, or the password is missing or too long (verify). |
| OTP_INVALID | 401 | Wrong code. `attemptsLeft` says how many tries remain. |
| OTP_LOCKED | 401 | 5 wrong tries, the code is dead. Ask for a new code. |
| OTP_EXPIRED | 401 | There is no code to check: older than 5 minutes, already used, or there is nothing to verify (no account, deleted, admin, already verified). |
| PASSWORD_CHANGED | 401 | Verify only: the code is right, but the password is not the one of the last register. The code is used up. Register again. |
| OTP_RESEND_TOO_SOON | 429 | Resend before 60 seconds. The `Retry-After` header has the seconds to wait. |
| ACCOUNT_SUSPENDED | 403 | The account is suspended and its email is not verified yet. On verify only after the right code. |
| ACCOUNT_EXPIRED | 403 | The same as in login (T07b). |

### POST /api/auth/login (T07b)

Public. For tenants and owners, there is no MFA:

```json
{ "login": "dara@example.com", "password": "…" }
```

Returns the access token (60 minutes). There is no refresh token yet. `role` in the token is TENANT or OWNER.

```json
{ "accessToken": "…" }
```

- `login` with "@" is an email, not case-sensitive. Without "@" it is a phone, `012345678` or `+85512345678`.
- An admin account gets `LOGIN_INVALID` here, admins log in with `/api/admin/auth/login` and the MFA code.
- After `EMAIL_NOT_VERIFIED` the app opens the code screen and calls `otp/resend`, then `otp/verify` with the code and this
  password. Both need the email, so after a phone login the app asks for it.

The checks run in this order. Only a right password says more than `LOGIN_INVALID`:

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | `login` or `password` is missing or too long. |
| LOGIN_INVALID | 401 | Unknown login, wrong password, a deleted account or an admin. |
| ACCOUNT_SUSPENDED | 403 | The account is suspended. |
| ACCOUNT_EXPIRED | 403 | `account_expires_at` has passed. Tenants and owners have no expiry date today. |
| EMAIL_NOT_VERIFIED | 403 | The email is not verified yet. |

### POST /api/auth/upgrade-to-owner (T26)

Needs a token, no body. A TENANT becomes OWNER and the free trial starts:

```json
{
  "accessToken": "…",
  "user": { "id": 12, "fullName": "Sok Dara", "email": "dara@example.com", "phone": "+85512345678",
            "role": "OWNER", "emailVerified": true },
  "subscription": { "planCode": "TRIAL", "status": "TRIALING",
                    "startedAt": "2026-12-22T08:30:00Z", "endsAt": "2027-01-05T08:30:00Z" }
}
```

- The app replaces its token with the new one. The old token still says TENANT until it runs out.
- The trial is 14 days (`plans.trial_days`). `endsAt` is `current_period_end`, the same as in Users.
- One trial per user. A second call does not make it longer.
- The role and the status are read from the database, not from the token.

The checks run in this order:

| `code` | Status | When |
|---|---|---|
| UNAUTHORIZED | 401 | No token, or the account is deleted. |
| ACCOUNT_SUSPENDED | 403 | The account is suspended. |
| FORBIDDEN | 403 | An admin account. |
| ALREADY_OWNER | 409 | The user is an owner, or had a trial before. |
| EMAIL_NOT_VERIFIED | 403 | Verify the email first (`otp/resend`, then `otp/verify`). |

### Profile (W11)

The user's own account, for tenants and owners. All of them need a token. The user comes from the token, never from the
body. The role and the status are read from the database, not from the token.

| Endpoint | Request | Response |
|---|---|---|
| GET /api/auth/me | no body | 200 profile |
| PUT /api/auth/me | `{ fullName, phone, location, bio }` | 200 profile |
| DELETE /api/auth/me | `{ password }` | 204, no body |
| PUT /api/auth/me/avatar, PUT /api/auth/me/cover (UI2) | `multipart/form-data`, one file in the part `file` | 200 profile |
| DELETE /api/auth/me/avatar, DELETE /api/auth/me/cover (UI2) | no body | 200 profile |

The profile:

```json
{ "id": 12, "fullName": "Sok Dara", "email": "dara@example.com", "phone": "+85512345678", "role": "TENANT",
  "emailVerified": true, "avatarUrl": "/api/auth/photos/3f0c9a52-7d1e-4b8a-9c36-5e2f81d7a604.jpg", "coverUrl": null,
  "location": "Phnom Penh", "bio": null,
  "createdAt": "2026-12-01T08:30:00Z" }
```

`phone`, `avatarUrl`, `coverUrl`, `location` and `bio` can be `null`. `coverUrl` comes with UI2.

Errors of all of them. For PUT and DELETE /api/auth/me the body is checked first (`VALIDATION_FAILED`), then these in this order:

| `code` | Status | When |
|---|---|---|
| UNAUTHORIZED | 401 | No token (checked before the body), or the account is deleted. |
| FORBIDDEN | 403 | An admin account. Admins have `GET /api/admin/me`. |
| ACCOUNT_SUSPENDED | 403 | The account is suspended. |

Language, currency and dark mode are saved on the phone only. There is no settings endpoint.

#### PUT /api/auth/me

```json
{ "fullName": "Sok Dara", "phone": "012345678", "location": "Phnom Penh", "bio": "I like quiet places." }
```

Send all four fields. **A field that is missing or `null` is cleared**, so the app loads the profile first and sends
everything back.

| Field | Rule |
|---|---|
| `fullName` | required, 100 characters at most |
| `phone` | the same rules as in register. `null` removes it, an empty text is an error. |
| `location` | 150 characters at most. Empty is saved as `null`. |
| `bio` | 500 characters at most, line breaks are allowed. Empty is saved as `null`. |

- Spaces around a value are removed. Other control characters (also a tab) are an error.
- A new phone is not verified (`phone_verified` becomes false). Login works with the new phone at once.
- A phone of an account that was never verified is free when the last code of that account has expired, the same as in
  register.
- `email`, `role`, `avatarUrl`, `coverUrl` and other fields in the body are ignored. The email is read only, and the photos
  have their own endpoints.

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | A field is missing or wrong. |
| PHONE_TAKEN | 409 | Another account has this phone, the same rule as in register. |

#### Profile photo and cover (UI2)

`PUT` sets or replaces the photo, `DELETE` removes it. The answer is the whole profile with the new link.

- The same file rules as for listing photos: JPEG or PNG, at most 10 MB and 25 million pixels, checked by the content.
- The photo is saved again as a JPEG, turned upright and without GPS or other camera data. The long side is at most
  512 px for the profile photo and 1600 px for the cover. The API does not crop, the app shows the middle of the photo.
- Order of the checks: no token (401), then 415, no file and more than 10 MB, then the account (401, 403), then the
  content of the file.
- The account is checked again, with the user row locked, when the link is saved. If that fails, the new file is deleted.
  Removing a photo and deleting the account lock the same row.
- The old file is deleted after the new link is saved. `DELETE` without a photo is also 200.

Errors of `PUT`, next to the ones of every profile endpoint. `DELETE` has no other errors.

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | No file or a broken image. |
| PHOTO_TYPE_INVALID | 400 | The file is not a JPEG or PNG. |
| PHOTO_TOO_LARGE | 413 | More than 10 MB or 25 million pixels. |
| UNSUPPORTED_MEDIA_TYPE | 415 | The body of the upload is not `multipart/form-data`. |

`GET /api/auth/photos/{uuid}.jpg` is the photo itself, `image/jpeg`. It works like `GET /api/listings/photos/{uuid}.jpg`:
public, a token is ignored, kept for one day, and an unknown or wrong name gives 404 `PHOTO_NOT_FOUND`.

- As with listing photos, the random name is the only protection. The photo of a suspended user can still be opened.
- After a photo is replaced or removed, or the account is deleted, a phone or browser can show its own copy for up to one day.
- A file that could not be deleted is only written to the log. **Required before real launch:** a job that removes files
  without a link.

#### DELETE /api/auth/me

Deletes the account for good. The user types the password again:

```json
{ "password": "…" }
```

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | `password` is missing or over 100 characters. |
| PASSWORD_INVALID | 400 | Wrong password. Not 401, because the app logs out on a 401. |
| OWNER_DELETE_NOT_ALLOWED | 409 | The user is an owner. The app says "contact JulNow". Checked after the password. |

What happens, all in one transaction:

- The status becomes DELETED. The name, email, phone, profile photo, cover, location, bio and password are wiped, the `id` stays.
  The two photo files are deleted after the transaction.
- The email codes are deleted and all refresh tokens are revoked (`refresh_tokens.revoked_at`).
- One row in `audit_logs`: `DELETE_ACCOUNT`, with the user as `admin_id` and as target, no personal data in it.

After it:

- The email and phone are free at once. Login with them gives `LOGIN_INVALID`.
- **Old token:** the delete revokes all refresh tokens, and auth-service answers 401 at once. But an access token that was
  already issued still works in listing-service and booking-service until it runs out, at most 60 minutes. This is the
  same as for a suspended user. The app deletes its token after the 204.
- Bookings already made stay as they are, with the guest name, email and phone, because the owner needs them. The app says
  this before the delete. Reports by or about the user stay too.
- Owners can't delete yet: their listings would stay visible. An owner delete that also hides the listings is a later
  task, **required before real launch**.

## Users (T37)

The three endpoints are in auth-service. The list leaves out users with status DELETED.

| Endpoint | Permission |
|---|---|
| GET /api/admin/users | USERS_VIEW |
| GET /api/admin/users/stats | USERS_VIEW |
| PATCH /api/admin/users/{id}/status | USERS_MANAGE |

A caller who is not an ADMIN, or an admin without the permission, gets 403 `FORBIDDEN`.

### GET /api/admin/users?page=0&size=10&q=sok&role=OWNER&status=ACTIVE&trust=VERIFIED&plan=PRO&billing=PAST_DUE

```json
{
  "items": [
    {
      "id": 12,
      "fullName": "Sok Dara",
      "email": "dara@example.com",
      "phone": "+85512345678",
      "avatarUrl": null,
      "role": "OWNER",
      "status": "ACTIVE",
      "trust": "VERIFIED",
      "plan": { "code": "PRO", "name": "Pro", "status": "ACTIVE", "endsAt": "2026-12-31T00:00:00Z", "graceUntil": null },
      "billing": "PAID",
      "lastLoginAt": "2026-12-01T08:30:00Z",
      "createdAt": "2026-10-02T03:10:00Z"
    }
  ],
  "page": 0, "size": 10, "totalItems": 1, "totalPages": 1
}
```

Newest first (`created_at` descending).

| Filter | Values | Meaning |
|---|---|---|
| `q` | text | Part of `full_name` or `email` (not case sensitive) |
| `role` | TENANT, OWNER, ADMIN | `users.role` |
| `status` | ACTIVE, SUSPENDED | `users.status` |
| `trust` | VERIFIED, FLAGGED, UNVERIFIED | the `trust` rule below |
| `plan` | TRIAL, STARTER, PRO, NONE | `plan.code`. `NONE` = users without a subscription |
| `billing` | PAID, UNPAID, PAST_DUE, FAILED | the `billing` value below. Users with `billing: null` are never in the result |

`page` starts at 0, `size` is 1 to 50 (default 10) and `q` is at most 100 characters. An empty filter means no filter.
A wrong `page`, `size` or filter value (also `status=DELETED`), or a `q` that is too long, gives 400 `VALIDATION_FAILED`.

Fields:

- `avatarUrl`: `users.avatar_url` (a link to the photo), or `null` when the user has no photo. The web shows a user icon
  when it is `null` or the photo does not load.
- `status`: ACTIVE or SUSPENDED. This is only the account status. Trial, late and paused belong to `plan` and `billing`.
- `trust` is worked out by the backend, it is not stored. `null` for ADMIN users.
  - FLAGGED: the user has a report with `target_type = 'USER'` and status OPEN, REVIEWING or ESCALATED
    (reports on a listing are not counted in the MVP, that is P2)
  - else VERIFIED: `users.email_verified` or `users.phone_verified` is true. Codes go by email only for now, SMS comes later.
  - else UNVERIFIED
- `plan` is the owner's subscription (one row per owner in `subscriptions`) joined to `plans`. `null` when the user has none
  (tenants and admins).
  - `code` is `subscriptions.plan_code`, `name` is `plans.name`, `status` is `subscriptions.status`
    (TRIALING, ACTIVE, PAST_DUE, CANCELLED, EXPIRED), `endsAt` is `current_period_end`, `graceUntil` is `grace_until`
    (only PAST_DUE has it, the web shows "2 days left" from it).
  - The web writes the plan name from `code` with `t()`. It shows `name` only when it has no text for that code
    (a plan added later in the `plans` table).
- `billing` comes from the latest invoice of that subscription. `null` when there is no invoice (a trial that did not pay yet,
  tenants, admins). The web shows "Not billed" when there is a plan and `billing` is `null`, and "-" when there is no plan.

| `billing` | When |
|---|---|
| PAID | latest invoice is PAID |
| UNPAID | latest invoice is PENDING and the subscription is not PAST_DUE |
| PAST_DUE | latest invoice is PENDING and the subscription is PAST_DUE |
| FAILED | latest invoice is FAILED |

  REFUNDED is not used in the MVP (no refund flow). If it ever happens the backend sends `null`.
- The Figma columns Usage ("4 / 10 listings") and the "Restricted" status are not in the API. They are dropped for the MVP.
  Usage needs listing-service, it can come later.

### GET /api/admin/users/stats

The four cards and the two alerts of the Users page. There is no `range`: "vs last month" is fixed.

```json
{
  "asOf": "2026-09-30T09:00:00Z",
  "totalUsers": { "value": 12847, "change": 8.2 },
  "tenants": { "value": 10215, "change": 7.9 },
  "owners": { "value": 2598, "change": 9.6 },
  "paidSubscriptions": { "value": 1818, "change": null, "onTrial": 94 },
  "lateOwners": { "value": 38, "graceDays": 3 },
  "suspendedUsers": 41
}
```

- `totalUsers`, `tenants`, `owners` count users with status not DELETED (`tenants` and `owners` by `role`, ADMIN is only in the total).
  `change` is the percent against 30 days ago, worked out from `created_at`. `null` if there was nobody 30 days ago.
- `paidSubscriptions.value` counts ACTIVE subscriptions. `onTrial` counts TRIALING. `change` is always `null` for now
  (the subscription row does not keep history), then the web hides the badge.
- `lateOwners.value` counts PAST_DUE subscriptions. `graceDays` is the number of days to pay before listings pause
  (see Payment below). The alert reads "38 owners with late payment. 3 days to pay before listings pause."
  It links to the list with `billing=PAST_DUE`.
- Subscriptions of DELETED users are not counted in `paidSubscriptions` and `lateOwners`.
- `suspendedUsers` counts `users.status = 'SUSPENDED'`.
- These are the same numbers and rules as `GET /api/admin/auth/stats` (`totalUsers`, `paidSubscriptions`, `lateOwners`).

### PATCH /api/admin/users/{id}/status

`{ "status": "SUSPENDED", "reason": "..." }` returns the updated user (same shape as one item of the list).
An admin can only set `ACTIVE` or `SUSPENDED`. Backend writes one row in `audit_logs` (with the `reason`).

The checks run in this order:

| Case | Answer |
|---|---|
| No login | 401 `UNAUTHORIZED` |
| The caller is not an ADMIN | 403 `FORBIDDEN` |
| No body, or the id is too big for the database | 400 `VALIDATION_FAILED` |
| The admin does not have USERS_MANAGE | 403 `FORBIDDEN` |
| The caller is no longer an active admin (the token is older than the change) | 401 `UNAUTHORIZED` |
| `status` is not ACTIVE or SUSPENDED | 400 `STATUS_INVALID` |
| `status` is SUSPENDED and `reason` is empty (only spaces count as empty) | 400 `REASON_REQUIRED` (the reason is optional for ACTIVE) |
| `reason` is longer than 500 characters | 400 `VALIDATION_FAILED` |
| The user does not exist (or is DELETED) | 404 `USER_NOT_FOUND` |
| The user is an ADMIN | 403 `FORBIDDEN` (admins are not suspended from this screen) |

When the user already has this status, the answer is 200 with the user and nothing is saved (no second `audit_logs` row).

Backend rules when a user is suspended:

- The user cannot log in (after a correct password the login answers 403 `ACCOUNT_SUSPENDED`) and all their refresh tokens are revoked
  (`refresh_tokens.revoked_at`) in the same transaction. An access token that is already out works until it expires
  (60 minutes at most), so the user can still make a booking in that time.
- Listings of a suspended owner are hidden from tenants. P2, **required before real launch**.
- Telling the user about the suspension (notification or email). P2.

Reactivating (ACTIVE) only lets the user log in again. The refresh tokens stay revoked, the user logs in again.

## Listings (T38)

Four endpoints for the Listings page and the review drawer, all in **listing-service** (8082):
`GET /api/admin/listings`, `GET /api/admin/listings/{id}`, `POST /api/admin/listings/{id}/moderation` and
`GET /api/admin/listings/stats` for the cards and tabs (see below).

| Endpoint | Permission |
|---|---|
| GET /api/admin/listings | LISTINGS_VIEW |
| GET /api/admin/listings/{id} | LISTINGS_VIEW |
| GET /api/admin/listings/stats | LISTINGS_VIEW |
| POST /api/admin/listings/{id}/moderation | LISTINGS_MODERATE |

A caller who is not an ADMIN, or an admin without the permission, gets 403 `FORBIDDEN`.

Some data is in other services. listing-service asks for it, it never reads their databases:

| Data | Service | Used for |
|---|---|---|
| Owner name, avatar, trust, member since | auth-service (batch by owner ids) | `owner` in the list and the drawer, admin name in `history` |
| Owner plan and listing limit | auth-service | the `PLAN_REQUIRED` and `LISTING_LIMIT` checks of APPROVE (S1) |
| Owner notification | booking-service (`notifications`) | after each moderation action |

If auth-service does not answer, the listing still comes back and `owner` is `null`. The web shows "-".

**Not built yet, comes in T31b.** Until then:

- `owner` is always `null` and `adminName` in `history` is always `null`.
- The `OWNER_SUSPENDED` check does not run, so this code is not sent.

The owner notification is not built either, it is a later task.

### GET /api/admin/listings?page=0&size=10&q=&status=&category=&flagged=&sort=newest

```json
{
  "items": [
    {
      "id": 31,
      "code": "JN-31",
      "title": "Studio near AEON Mall",
      "category": "RENTAL",
      "subcategory": "ROOM",
      "owner": { "id": 12, "fullName": "Sok Dara", "avatarUrl": null },
      "price": 250,
      "priceUnit": "MONTH",
      "province": "Phnom Penh",
      "status": "PENDING_REVIEW",
      "flags": [
        { "type": "DUPLICATE_PHOTOS" },
        { "type": "PRICE_TOO_HIGH", "percentAboveAverage": 41 }
      ],
      "createdAt": "2026-12-01T08:30:00Z",
      "updatedAt": "2026-12-01T09:10:00Z"
    }
  ],
  "page": 0, "size": 10, "totalItems": 1, "totalPages": 1
}
```

| Filter | Values | Meaning |
|---|---|---|
| `q` | text | Part of `title` (not case sensitive), or the listing id (`31` or `JN-31`). The owner name is not searched: it is not in `julnow_listing`. |
| `status` | PENDING_REVIEW, ACTIVE, CHANGES_REQUESTED, REJECTED, PAUSED | `listings.status` |
| `category` | RENTAL, STAY, TRAVEL | from `subcategories.category_id` |
| `flagged` | `true`, `false` | `true` = at least one unresolved flag, `false` = none |
| `sort` | `newest` (default), `oldest` | by `updated_at`. A listing that the owner sends again moves up. |

`page` starts at 0, `size` is 1 to 50 (default 10) and `q` is at most 100 characters. An empty filter means no filter.
A wrong `status`, `flagged`, `sort`, `page` or `size`, or a `q` that is too long, gives 400 `VALIDATION_FAILED`.
An unknown `category` gives an empty list.

Fields:

- `code` is `JN-` + `id`, the same as in the Overview.
- `category` is RENTAL, STAY or TRAVEL. `subcategory` is `subcategories.code`: RENTAL has ROOM, CONDO, APARTMENT, STAY has HOTEL, RESORT, VILLA, TRAVEL has MOTO, CAR, BIKE.
  The web writes the name with `t()` and shows the code when it has no text for it.
- `price` is a number in USD. The database has no currency column, so USD is assumed. `priceUnit` is HOUR, DAY, NIGHT or MONTH.
- `flags` are only the **unresolved** `listing_flags`. `type` is DUPLICATE_PHOTOS, PRICE_TOO_HIGH or BANNED_PHONE.
  Only `PRICE_TOO_HIGH` has `percentAboveAverage` (a whole number), the same as in `riskExceptions`.
  An empty list means "no flags". The web does not say "Passed", because a flag that an admin already resolved is not in the list.
- `owner` is `null` when auth-service does not answer (always `null` until T31b).

### GET /api/admin/listings/stats (fields for the Listings page)

This is the same endpoint as in the Overview. The Listings page reads these extra fields. They do not use `range`:

```json
{
  "byStatus": { "PENDING_REVIEW": 30, "ACTIVE": 3462, "CHANGES_REQUESTED": 23, "REJECTED": 148, "PAUSED": 142 },
  "flaggedPending": 7
}
```

- `byStatus` counts every listing by status. The "All" tab is the sum of the five numbers.
- `flaggedPending` counts listings with status PENDING_REVIEW and at least one unresolved flag.
- `activeListings` (`value`, `change`) and `pausedListings` are already in the Overview shape. `change` can be `null`
  (the database does not keep the status history), then the web hides the badge.
- The four cards: Active (`activeListings`), Needs review (`byStatus.PENDING_REVIEW`, "N with flags" from `flaggedPending`),
  Paused (`pausedListings`) and Changes requested (`byStatus.CHANGES_REQUESTED`).
- The two alerts: "N listings with flags are waiting for review" (`flaggedPending`, links to `status=PENDING_REVIEW&flagged=true`)
  and "N listings are waiting for the owner to fix them" (`byStatus.CHANGES_REQUESTED`, links to `status=CHANGES_REQUESTED`).
- The Figma Drafts card, tab and "Remind" button are dropped: a draft lives in the mobile app, not in the database.

### GET /api/admin/listings/{id}

The drawer. The list does not carry this data.

```json
{
  "id": 31,
  "code": "JN-31",
  "title": "Studio near AEON Mall",
  "description": "Quiet room, 5 minutes to AEON Mall ...",
  "category": "RENTAL",
  "subcategory": "ROOM",
  "status": "PENDING_REVIEW",
  "price": 250,
  "priceUnit": "MONTH",
  "province": "Phnom Penh",
  "area": "BKK1",
  "address": "Street 57, BKK1",
  "maxGuests": null,
  "contact": { "name": "Sok Dara", "phone": "+855 12 345 678" },
  "property": {
    "bedrooms": 1, "bathrooms": 1, "sizeM2": 28, "floor": "3rd", "facing": "East",
    "furnished": "FULL", "buildingAgeYears": 5, "petFriendly": false, "bedType": "1 Queen Bed"
  },
  "vehicle": null,
  "amenities": [],
  "photos": [
    { "id": 901, "url": "https://.../1.jpg", "sortOrder": 0, "duplicate": true },
    { "id": 902, "url": "https://.../2.jpg", "sortOrder": 1, "duplicate": false }
  ],
  "owner": { "id": 12, "fullName": "Sok Dara", "avatarUrl": null, "trust": "VERIFIED", "memberSince": "2025-03-04T00:00:00Z", "activeListings": 4 },
  "level": "HIGH",
  "flags": [
    { "type": "DUPLICATE_PHOTOS", "matchedListingId": 41008, "matchedPhotos": 4 },
    { "type": "PRICE_TOO_HIGH", "percentAboveAverage": 43, "areaAveragePrice": 315 },
    { "type": "BANNED_PHONE" }
  ],
  "history": [
    { "action": "REQUEST_CHANGES", "reason": "Please add real photos.", "adminName": "Pon Somnang", "createdAt": "2026-12-01T10:00:00Z" }
  ],
  "createdAt": "2026-12-01T08:30:00Z",
  "updatedAt": "2026-12-01T09:10:00Z"
}
```

- `property` is for RENTAL and STAY (`property_details`), `vehicle` is for TRAVEL (`vehicle_details`). The other one is `null`.
  Fields that the owner left empty are `null`.
  The fields are the same as in the public detail (`GET /api/listings/{id}`): `property` has `bedrooms`, `bathrooms`,
  `sizeM2`, `floor`, `facing`, `furnished`, `buildingAgeYears`, `petFriendly`, `bedType`, and `vehicle` has `make`,
  `model`, `year`, `spec`. Both are `null` when the listing has no details saved.
- `amenities` is an empty list for now. There is no amenities table yet.
- `photos` are sorted by `sortOrder` (0 is the cover, at most 10). `duplicate` is `true` when the `content_hash` of the photo is the
  same as a photo of **another** listing.
- `owner.trust` has the same rule as the Users page (FLAGGED, VERIFIED, UNVERIFIED). `memberSince` is `users.created_at`.
  `activeListings` counts the owner's listings with status ACTIVE.
- `level` is HIGH or MEDIUM with the same rule as the Overview (HIGH = 2 or more unresolved flags, or BANNED_PHONE), and `null` with no flags.
- `flags` are the unresolved flags, with the data the web needs to write the sentence with `t()`:

| `type` | Extra fields |
|---|---|
| DUPLICATE_PHOTOS | `matchedListingId` (the other listing), `matchedPhotos` (how many photos match) |
| PRICE_TOO_HIGH | `percentAboveAverage`, `areaAveragePrice` (USD) |
| BANNED_PHONE | none. The web only says the phone is on the banned list. It does not show who else used it. |

  The backend keeps these fields as JSON text in `listing_flags.detail` (no new column) and sends them as fields.
  The raw `detail` text is not sent. The percent and the average come from the price check. How far above the average is a flag
  is a backend setting, not decided in this file.
- `history` is the `moderation_logs` of the listing, newest first. `adminName` comes from auth-service (`null` if it does not answer).
  `reason` is `null` for APPROVE. A pause for BILLING is not in the history, no admin did it.
- `pauseReason` (S1) is ADMIN or BILLING when the status is PAUSED, else `null`.
- 404 `LISTING_NOT_FOUND` when the listing does not exist. An id that is too big for the database gives 400 `VALIDATION_FAILED`.

### POST /api/admin/listings/{id}/moderation

`{ "action": "APPROVE" }` or `{ "action": "REQUEST_CHANGES" | "REJECT" | "PAUSE", "reason": "..." }`.
Returns the updated listing in the shape of `GET /api/admin/listings/{id}`.

Which action is allowed for which status:

| From | Action | To | Reason |
|---|---|---|---|
| PENDING_REVIEW | APPROVE | ACTIVE | no |
| PENDING_REVIEW | REQUEST_CHANGES | CHANGES_REQUESTED | required |
| PENDING_REVIEW | REJECT | REJECTED | required |
| ACTIVE | PAUSE | PAUSED | required |
| ACTIVE | REJECT | REJECTED | required |
| CHANGES_REQUESTED | REJECT | REJECTED | required (the owner never fixes it) |
| PAUSED | APPROVE | ACTIVE | no. The web calls it "Reactivate". |
| REJECTED | none | REJECTED | final, every action answers 409. The owner creates a new listing. |

| Case | Answer |
|---|---|
| No body | 400 `VALIDATION_FAILED` |
| `action` is not one of the four | 400 `ACTION_INVALID` |
| `reason` is empty (only spaces count as empty) for REQUEST_CHANGES, REJECT or PAUSE | 400 `REASON_REQUIRED` |
| `reason` is longer than 500 characters | 400 `REASON_TOO_LONG` |
| The user is not an ADMIN, or does not have LISTINGS_MODERATE | 403 `FORBIDDEN` |
| The listing does not exist | 404 `LISTING_NOT_FOUND` |
| The action is not allowed for the current status (also when another admin already handled it) | 409 `STATUS_INVALID` |
| APPROVE and the owner has no running plan (`listingLimit` is 0) | 403 `PLAN_REQUIRED` (S1) |
| APPROVE and the owner already has as many ACTIVE listings as the plan allows | 409 `LISTING_LIMIT` (S1) |
| APPROVE (publish or reactivate) and the owner is SUSPENDED | 409 `OWNER_SUSPENDED` (T31b) |
| APPROVE and auth-service is down or answers wrong | 503 `AUTH_SERVICE_UNAVAILABLE` (S1). Nothing changes, try again later. |

On the 409 `STATUS_INVALID` the web reloads the row and says the listing was already reviewed.
APPROVE is the only way a listing becomes ACTIVE (publish and reactivate), so this is the final check of the plan. The owner
gets the same check earlier, when a listing is sent for review (see Owner listings). The status is checked first, then the plan. The other actions don't need auth-service. Two admins who approve two listings of one owner at
the same time can't pass the limit.
Listings that are already ACTIVE stay ACTIVE when they are over the limit, only the next APPROVE is refused.

Backend rules, one transaction in listing-service:

1. Check the status and the reason as in the tables above.
2. Change `listings.status` and `updated_at`. PAUSE sets `pause_reason` = ADMIN, APPROVE clears it.
3. Set `resolved = true` on **all** unresolved `listing_flags` of the listing. The admin handled them, so the case is closed and the
   Overview "open cases" number goes down. The checks are not built yet, so a listing that the owner sends again gets no new flags.
4. Write one row in `moderation_logs`: `listing_id`, `admin_id` (from `X-User-Id`), `action`, `reason` (`null` for APPROVE).

After the commit the backend writes the owner's notification in booking-service (see the next section).
If that call fails, the moderation stays. The backend logs the error and tries again later.
The notification is a later task, not in T31.

How listings get their first status (the mobile app calls listing-service, not this file):

- A new listing is always PENDING_REVIEW. It is never published by itself, an admin approves it (see Owner listings).
- The owner edits a CHANGES_REQUESTED listing and sends it again: it becomes PENDING_REVIEW.
- The system checks that make flags are not built yet. So a PENDING_REVIEW listing can have no flags.

### ERD gaps for this page

| Gap | Decision |
|---|---|
| No draft status | Drafts live in the mobile app. Not shown in the admin. |
| Why a listing is PAUSED | `listings.pause_reason` (S1): ADMIN or BILLING. The drawer history shows the text when an admin paused it. |
| No internal note for admins (`moderation_logs.reason` is shown to the owner) | Not in the MVP. Later: a `note` column in `moderation_logs` with a new Flyway file. |
| `subcategories.code` seed: the ERD notes and the data dictionary only name ROOM, HOTEL and MOTO | The 9 codes come from the project proposal (table 1.1), listed in the field notes above. Please use them in the seed. The web shows the code when it has no text for it. |
| No currency column | USD is assumed. |
| `listing_flags.detail` is free text (VARCHAR 255) | It holds JSON text with the fields above. No column change. |
| No similarity percent for duplicate photos | Dropped. The web shows how many photos match and a link to the other listing. |
| No bookings, disputes or risk score for the owner in the drawer | Dropped for the MVP (three services, and no formula for the score). |

## Listing review: what the owner sees (for the mobile app)

Short rules for the owner app. The admin side is in the section above.

**Status of a listing** (My listings). The app writes the final texts. Suggested: In review, Live, Changes needed, Rejected, Paused.

| Status | What the owner can do |
|---|---|
| PENDING_REVIEW | Wait. No editing while the listing is in review. |
| ACTIVE | Edit as before, the status stays ACTIVE. The same for its photos. (A new review after such an edit is **required before real launch**.) |
| CHANGES_REQUESTED | Edit, then press **Resubmit**. The status becomes PENDING_REVIEW. |
| REJECTED | Final. No editing and no resubmit. The owner creates a new listing. |
| PAUSED | No editing. The owner cannot reactivate it. |

Only CHANGES_REQUESTED can be sent again, any other status answers 409 (see Owner listings).

**Reason banner.** For CHANGES_REQUESTED, REJECTED and PAUSED the app shows a banner on the listing with the latest reason.
The owner listing response must include `moderation`: `{ "action", "reason", "createdAt" }`, the newest row of `moderation_logs` for that listing
(`null` when there is none). The reason is free text that the admin typed (Khmer or English). The app shows it as it is.
Show the banner only when the action matches the status: REQUEST_CHANGES with CHANGES_REQUESTED, REJECT with REJECTED, PAUSE with PAUSED.
A PAUSED listing with `pauseReason` = BILLING was paused by the system because the owner has no running plan. Then the app says to
check the plan, with no reason. It comes back by itself after the owner pays.

**Notifications.** The backend writes one row in `notifications` for the owner (`related_type` = `LISTING`, `related_id` = the listing id,
tap opens the listing). `type` tells the app what to write. The app writes the title from `type` in the owner's language.
`body` has only the admin's reason (empty when there is none). `title` is required in the table, so the backend fills it with an
English default and the app does not use it.

| `type` | When | `body` |
|---|---|---|
| LISTING_APPROVED | An admin approves a PENDING_REVIEW listing | empty |
| LISTING_CHANGES_REQUESTED | An admin asks for changes | the reason |
| LISTING_REJECTED | An admin rejects the listing | the reason |
| LISTING_PAUSED | An admin pauses a live listing | the reason |
| LISTING_REACTIVATED | An admin reactivates a paused listing | empty |

No email and no push message in the MVP. The owner sees the notification in the app.

## Owner listings (mobile)

My Properties, Add and Edit. All in listing-service.

- Needs login with role OWNER. TENANT and ADMIN get 403 `FORBIDDEN`, no login gets 401 `UNAUTHORIZED`.
- The owner is the logged in user. No endpoint takes an owner id.
- A listing of another owner and a listing that does not exist give the same 404 `LISTING_NOT_FOUND`.

| Endpoint | Answer |
|---|---|
| POST /api/listings | 201, the new listing. The status is always PENDING_REVIEW. |
| PUT /api/listings/{id} | 200, the saved listing. Only ACTIVE and CHANGES_REQUESTED, the status stays. |
| POST /api/listings/{id}/resubmit | 200, the listing as PENDING_REVIEW. No body. Only CHANGES_REQUESTED. |
| GET /api/listings/mine?status=&page=0&size=10 | 200, own listings in every status, newest first (`createdAt`). `size` is 1 to 50. |
| GET /api/listings/mine/{id} | 200, one own listing in any status. |

### Body of POST and PUT

```json
{
  "subcategory": "ROOM",
  "title": "Studio near AEON Mall",
  "description": "Quiet room, 5 minutes to AEON Mall ...",
  "price": 250,
  "priceUnit": "MONTH",
  "discountType": "PERCENT",
  "discountValue": 10,
  "feeType": "NONE",
  "feeValue": 0,
  "maxGuests": 2,
  "province": "Phnom Penh",
  "area": "BKK1",
  "address": "Street 57, BKK1",
  "latitude": 11.5499,
  "longitude": 104.9282,
  "availability": "AVAILABLE",
  "contact": { "name": "Sok Dara", "phone": "+855 12 345 678", "email": null, "telegram": null },
  "property": {
    "bedrooms": 1, "bathrooms": 1, "sizeM2": 28, "floor": "3rd", "facing": "East",
    "furnished": "FULL", "buildingAgeYears": 5, "petFriendly": false, "bedType": "1 Queen Bed"
  },
  "vehicle": null
}
```

| Field | Rule |
|---|---|
| `subcategory` | Required. An active code from `GET /api/categories`. On PUT it can change only inside the same category. |
| `title` | Required, at most 150 characters. |
| `description` | Required, at most 5000 characters. |
| `price` | Required, USD, 0 or more, at most 10 digits and 2 decimals. |
| `priceUnit` | HOUR, DAY, NIGHT or MONTH. Empty = the `defaultPriceUnit` of the subcategory. A price per HOUR can not be booked yet. |
| `discountType`, `discountValue` | NONE (default), PERCENT or AMOUNT. PERCENT is at most 100. With NONE the value is saved as 0. |
| `feeType`, `feeValue` | Same rules as the discount. |
| `maxGuests` | 1 to 32767, or empty. |
| `province` | Required, at most 50. |
| `area`, `address` | Optional, at most 100 and 255. |
| `latitude`, `longitude` | Both or none. -90 to 90 and -180 to 180. |
| `availability` | AVAILABLE or OCCUPIED. Empty = AVAILABLE on POST, no change on PUT. |
| `contact` | Optional. `name` at most 100, `phone` at most 60, `email` at most 150 (a valid address), `telegram` at most 150. |
| `property` | Optional, only for RENTAL and STAY. `bedrooms`, `bathrooms`, `buildingAgeYears`: 0 to 32767. `sizeM2`: more than 0, at most 6 digits and 2 decimals. `floor`, `facing`: at most 20. `furnished`: FULL, PARTLY or NONE. `petFriendly`: true or false. `bedType`: at most 50. |
| `vehicle` | Optional, only for TRAVEL. `make`, `model`: at most 50. `year`: 1900 to 2100. `spec`: at most 255. |

- A text with only spaces counts as empty.
- PUT replaces the whole listing: the app sends every field again. An optional field that is missing becomes empty.
- `property` on a TRAVEL listing, or `vehicle` on a RENTAL or STAY listing, gives 400.
- Other fields (`status`, `ownerId`, `ratingAvg`, `isFeatured`, `moderation`, ...) are ignored.
- Photos are not part of this body, they have their own endpoints (see Photos of an own listing).

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | A field is missing or wrong, or the query or path value is wrong. |
| LISTING_NOT_FOUND | 404 | The listing does not exist, or it is not yours. |
| STATUS_INVALID | 409 | Edit of a PENDING_REVIEW, REJECTED or PAUSED listing, or resubmit of a listing that is not CHANGES_REQUESTED. |
| PLAN_REQUIRED | 403 | POST or resubmit, and the owner has no running plan (S1). |
| LISTING_LIMIT | 409 | POST or resubmit, and the owner already has as many ACTIVE listings as the plan allows (S1). Listings in review don't count. |
| AUTH_SERVICE_UNAVAILABLE | 503 | POST or resubmit, and the plan can't be checked now (S1). Nothing is saved, try again later. |

Editing a listing (PUT) and its photos doesn't check the plan. The app shows a clear message for the first two codes and a way to the plans.

### Own listing

Answer of POST, PUT, resubmit and `GET /api/listings/mine/{id}`. It has the fields of the public detail, and also
`status`, `pauseReason`, `contact`, `moderation` and `updatedAt`. Each photo also has its `id`.

```json
{
  "id": 31,
  "title": "Studio near AEON Mall",
  "description": "Quiet room, 5 minutes to AEON Mall ...",
  "category": "RENTAL",
  "subcategory": "ROOM",
  "status": "CHANGES_REQUESTED",
  "pauseReason": null,
  "price": 250.00,
  "priceUnit": "MONTH",
  "discountType": "NONE",
  "discountValue": 0.00,
  "feeType": "NONE",
  "feeValue": 0.00,
  "maxGuests": 2,
  "province": "Phnom Penh",
  "area": "BKK1",
  "address": "Street 57, BKK1",
  "latitude": 11.549900,
  "longitude": 104.928200,
  "availability": "AVAILABLE",
  "ratingAvg": 0.0,
  "ratingCount": 0,
  "contact": { "name": "Sok Dara", "phone": "+855 12 345 678", "email": null, "telegram": null },
  "photos": [
    { "id": 12, "url": "/api/listings/photos/3f0c9a52-7d1e-4b8a-9c36-5e2f81d7a604.jpg", "sortOrder": 0 }
  ],
  "property": null,
  "vehicle": null,
  "moderation": { "action": "REQUEST_CHANGES", "reason": "Please add real photos.", "createdAt": "2026-12-01T10:00:00Z" },
  "createdAt": "2026-12-01T08:30:00Z",
  "updatedAt": "2026-12-01T10:00:00Z"
}
```

`moderation` is `null` when no admin has decided yet. See Listing review for the banner.
`pauseReason` (S1) is ADMIN or BILLING when the status is PAUSED, else `null`.

### Item of GET /api/listings/mine

The usual page shape. One item has the fields of the public list item, and also `status`, `pauseReason`, `moderation` and `updatedAt`.
A wrong `status`, `page` or `size` gives 400.

### Photos of an own listing

At most 10 photos. `sortOrder` 0 is the cover. Same login rules as the other owner endpoints: role OWNER, and a listing of
another owner gives 404.

| Endpoint | Body | Answer |
|---|---|---|
| POST /api/listings/{id}/photos | `multipart/form-data`, one file in the part `file` | 201, the photo list. The new photo is the last one. |
| DELETE /api/listings/{id}/photos/{photoId} | none | 200, the photo list. The photos after it move up one place. |
| PUT /api/listings/{id}/photos/order | `{ "photoIds": [12, 10, 11] }` | 200, the photo list in the new order. |

The photo list is always the whole list, sorted. It is empty when there is no photo left:

```json
[
  { "id": 12, "url": "/api/listings/photos/3f0c9a52-7d1e-4b8a-9c36-5e2f81d7a604.jpg", "sortOrder": 0 },
  { "id": 10, "url": "/api/listings/photos/b81d2e07-54fa-4c19-8e63-0a9d7c35f412.jpg", "sortOrder": 1 }
]
```

- Allowed when the listing is PENDING_REVIEW, CHANGES_REQUESTED or ACTIVE. The status does not change, on an ACTIVE
  listing guests see the new photos at once.
- JPEG or PNG, at most 10 MB and 25 million pixels. The API looks at the content of the file, not at its name or type.
- One photo per request. The app sends several photos one after the other.
- The photo is saved again as a JPEG, turned upright, at most 2048 px on the long side and without GPS or other camera data.
- `photoIds` has every photo id of the listing, each once. The first one becomes the cover.

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | No file, a broken image, or `photoIds` are not exactly the photos of the listing. |
| PHOTO_TYPE_INVALID | 400 | The file is not a JPEG or PNG. |
| LISTING_NOT_FOUND | 404 | The listing does not exist, or it is not yours. |
| PHOTO_NOT_FOUND | 404 | DELETE: the listing has no photo with this id. |
| STATUS_INVALID | 409 | The listing is REJECTED or PAUSED. |
| PHOTO_LIMIT | 409 | The listing already has 10 photos. |
| PHOTO_TOO_LARGE | 413 | More than 10 MB or 25 million pixels. |
| UNSUPPORTED_MEDIA_TYPE | 415 | The body of the upload is not `multipart/form-data`. |

### GET /api/listings/photos/{uuid}.jpg

The photo itself, `image/jpeg`. This is the `url` of an uploaded photo.

- Public, so an image widget or `<img>` can open it. It works for a listing in any status. The random name is the only protection.
- No token is needed. A token sent here is ignored by the Gateway, so an old one never gives 401.
- The answer can be kept for one day (`Cache-Control: public, max-age=86400`). A photo never changes, a new one gets a new name.
- An unknown or wrong name gives 404 `PHOTO_NOT_FOUND`.

## Categories (mobile and web)

The list of categories and their subcategories (the category cards in the app, the filter and the "new listing" form).
The data lives in listing-service (tables `categories`, `subcategories` and one translation table for each).

### GET /api/categories

- Public. The `Authorization` header is ignored. No token, an expired token or a bad token all give 200, never 401.
- Language comes from the `Accept-Language` header. Version 1 supports `en` and `km`. Any other language, or no header,
  gives `en`. (Chinese `zh` comes later.)
- Every category and subcategory has an English name. If a name is missing in the requested language, the backend
  sends the English one, so `name` is never empty.
- Only active rows (`is_active = true`), ordered by `sort_order`. Subcategories are ordered the same way inside their category.
- No paging: the list is small.

```json
[
  {
    "code": "RENTAL",
    "name": "ជួល",
    "imageUrl": null,
    "subcategories": [
      { "code": "ROOM", "name": "បន្ទប់", "defaultPriceUnit": "MONTH" },
      { "code": "CONDO", "name": "ខុនដូ", "defaultPriceUnit": "MONTH" },
      { "code": "APARTMENT", "name": "អាផាតមិន", "defaultPriceUnit": "MONTH" }
    ]
  }
]
```

| Field | Notes |
|---|---|
| `code` | Stable UPPER_SNAKE text. The app and the other endpoints (for example the `category` filter) use it. The list can grow, so the app must not depend on a fixed list. |
| `name` | Text for the screen in the requested language. Show it as it is, do not use it for logic. |
| `imageUrl` | Category image, or `null`. When it is `null` the app shows its own default image for the `code`. |
| `defaultPriceUnit` | `HOUR`, `DAY`, `NIGHT` or `MONTH`. The price unit the listing form starts with. The app translates it with `t()`. |

Seed at the start (names are a draft, the team checks the Khmer text before the merge):

| Category | Subcategories (`defaultPriceUnit`) |
|---|---|
| RENTAL | ROOM, CONDO, APARTMENT (MONTH) |
| STAY | HOTEL, RESORT, VILLA (NIGHT) |
| TRAVEL | MOTO, CAR, BIKE (DAY) |

The subcategory list can change and grow. A listing keeps the subcategory by id, so a new row needs no code change in the apps.
Admin screens to add or edit categories, subcategories, names and images come later (`GET /api/admin/categories` with all languages).

## Public listings (mobile)

What a guest sees: the listing list and the listing detail. Both are in listing-service.

- Public. The `Authorization` header is ignored. No token, an expired token or a bad token all give the same answer, never 401.
- Only listings with status `ACTIVE`. The status is not in the answer.
- `category` and `subcategory` are codes. The app takes the names from `GET /api/categories`.
- Because the token is ignored, these endpoints do not know the user. The wishlist (saved heart) is a separate endpoint that
  needs login (see Wishlist).

### GET /api/listings?category=RENTAL&subcategory=ROOM&q=studio&page=0&size=10

| Parameter | Default | Meaning |
|---|---|---|
| `category` | all | Category code. An unknown code gives an empty list. |
| `subcategory` | all | Subcategory code. An unknown code gives an empty list. |
| `q` | none | Part of the `title`, not case sensitive. At most 100 characters. |
| `page` | 0 | Starts at 0. |
| `size` | 10 | 1 to 50. |

Newest first (`createdAt`). There is no other sorting for now. A wrong `page`, `size` or `q` gives 400 `VALIDATION_FAILED`.

```json
{
  "items": [
    {
      "id": 31,
      "title": "Studio near AEON Mall",
      "category": "RENTAL",
      "subcategory": "ROOM",
      "price": 250.00,
      "priceUnit": "MONTH",
      "discountType": "NONE",
      "discountValue": 0.00,
      "province": "Phnom Penh",
      "area": "BKK1",
      "availability": "AVAILABLE",
      "coverUrl": "https://.../1.jpg",
      "ratingAvg": 4.5,
      "ratingCount": 12,
      "createdAt": "2026-12-01T08:30:00Z"
    }
  ],
  "page": 0, "size": 10, "totalItems": 1, "totalPages": 1
}
```

| Field | Notes |
|---|---|
| `price` | USD, before the discount. `priceUnit` is HOUR, DAY, NIGHT or MONTH. |
| `discountType` | NONE, PERCENT or AMOUNT. `discountValue` is a percent or USD. |
| `availability` | AVAILABLE or OCCUPIED. |
| `coverUrl` | The photo with `sortOrder` 0, or `null` when there is none. |
| `area` | Can be `null`. |
| `isFeatured` | **Not sent yet**, the backend part is a later task. `true` or `false` from `listings.is_featured`. The app reads a missing field as `false`. |

Home in the app shows "Featured properties" when at least one of the newest 50 listings has `isFeatured: true`, and "Newest properties" until then.

### GET /api/listings/{id}

The id is a number. A listing that does not exist and a listing that is not `ACTIVE` give the same 404 `LISTING_NOT_FOUND`.
An id that is too big for the database gives 400 `VALIDATION_FAILED`.

```json
{
  "id": 31,
  "title": "Studio near AEON Mall",
  "description": "Quiet room, 5 minutes to AEON Mall ...",
  "category": "RENTAL",
  "subcategory": "ROOM",
  "price": 250.00,
  "priceUnit": "MONTH",
  "discountType": "NONE",
  "discountValue": 0.00,
  "feeType": "PERCENT",
  "feeValue": 5.00,
  "maxGuests": 2,
  "province": "Phnom Penh",
  "area": "BKK1",
  "address": "Street 57, BKK1",
  "latitude": 11.549900,
  "longitude": 104.928200,
  "availability": "AVAILABLE",
  "ratingAvg": 4.5,
  "ratingCount": 12,
  "photos": [
    { "url": "https://.../1.jpg", "sortOrder": 0 }
  ],
  "property": {
    "bedrooms": 1, "bathrooms": 1, "sizeM2": 28.00, "floor": "3rd", "facing": "East",
    "furnished": "FULL", "buildingAgeYears": 5, "petFriendly": false, "bedType": "1 Queen Bed"
  },
  "vehicle": null,
  "createdAt": "2026-12-01T08:30:00Z"
}
```

- `property` is for RENTAL and STAY, `vehicle` (`make`, `model`, `year`, `spec`) is for TRAVEL. The other one is `null`.
  Fields that the owner left empty are `null`. Both are `null` when the listing has no details saved.
- `feeType` and `feeValue` are the taxes and fees set by the owner (NONE, PERCENT or AMOUNT), shown before Confirm & Pay.
- `photos` are sorted by `sortOrder` (0 is the cover, at most 10). The list is empty when there is no photo.
- The owner id and the contact of the listing (name, phone, email, Telegram) are never sent, because anyone can open this
  endpoint. The tenant sees the contact later, after a confirmed booking.
- Later: the owner name and photo. They are in auth-service, which has no endpoint for them yet.

## Wishlist (mobile)

The saved listings of the logged in user (the heart in the app). All in listing-service.

- Needs login. TENANT and OWNER can save, an owner can also save an own listing. ADMIN gets 403 `FORBIDDEN`,
  no login gets 401 `UNAUTHORIZED`.
- The user is the logged in user. No endpoint takes a user id.
- Only an `ACTIVE` listing can be saved.

| Endpoint | Answer |
|---|---|
| PUT /api/listings/{id}/wishlist | 204, no body. Saving a saved listing again is also 204, it stays saved once. |
| DELETE /api/listings/{id}/wishlist | 204, no body. Also 204 when the listing is not saved or the id does not exist. |
| GET /api/listings/wishlist?category=&page=0&size=10 | 200, the saved listings, last saved first. |
| GET /api/listings/wishlist/ids | 200, the ids of the saved listings. No paging. |

| Parameter | Default | Meaning |
|---|---|---|
| `category` | all | Category code, as on the public list. An unknown code gives an empty list. |
| `page` | 0 | Starts at 0. |
| `size` | 10 | 1 to 50. |

`GET /api/listings/wishlist` uses the usual page shape. One item is the same as an item of the public list
(`GET /api/listings`).

`GET /api/listings/wishlist/ids`:

```json
{ "listingIds": [31, 12] }
```

- A saved listing that is no longer `ACTIVE` stays saved, but the list and `ids` do not show it (`totalItems` does not
  count it). It comes back when it is `ACTIVE` again. DELETE still works for it.
- An `OCCUPIED` listing stays in the list, `availability` says it.

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | A query value is wrong, or `id` is too big. |
| LISTING_NOT_FOUND | 404 | PUT only: the listing does not exist or is not `ACTIVE`. |
| NOT_FOUND | 404 | `id` is not a number. |

### Heart in the app

The public endpoints do not know the user, so the list and detail do not say if a listing is saved.

- After login, and on app start with a session, the app calls `ids` once and keeps the ids. A card or the detail shows
  a full heart when its id is there.
- On tap the app changes the heart at once, then calls PUT or DELETE. On an error it changes the heart back.
- On logout the app clears the ids.
- A guest sees an empty heart, a tap opens the login.

## Internal endpoints (service to service)

Not for the web or the mobile app. The caller goes to the service directly, the Gateway has no route for `/internal/**`.

- Header `X-Internal-Secret`: a shared secret from the env variable `INTERNAL_API_SECRET`, at least 32 bytes, the same text in auth-service,
  listing-service and booking-service. listing-service and auth-service (S1) have the same default in their `dev` profile.
  booking-service has none, not even in `dev`. Without a secret a service does not start.
- No secret or a wrong one gives 403 `FORBIDDEN` (S1, it was 401). The `X-User-*` headers and a user token are not read here.

### GET /internal/listings/{id}

listing-service, for booking-service.

```json
{
  "id": 31,
  "title": "Studio near AEON Mall",
  "category": "RENTAL",
  "ownerId": 12,
  "status": "ACTIVE",
  "availability": "AVAILABLE",
  "price": 250.00,
  "priceUnit": "MONTH",
  "discountType": "NONE",
  "discountValue": 0.00,
  "feeType": "PERCENT",
  "feeValue": 5.00,
  "maxGuests": 2
}
```

- Only an ACTIVE listing gives 200, so `status` is always `ACTIVE` here.
- The money fields are the stored values in USD. listing-service does not calculate a total.
- `maxGuests` can be `null`.
- 404 `LISTING_NOT_FOUND` when the listing does not exist, 409 `LISTING_NOT_AVAILABLE` when it is not ACTIVE.

### GET /internal/owners/{id}/plan (S1)

auth-service, for listing-service. `id` is the user id of the owner.

```json
{ "ownerId": 12, "planCode": "STARTER", "status": "ACTIVE", "endsAt": "2027-02-04T08:30:00Z", "listingLimit": 5 }
```

- `listingLimit` is `plans.max_active_listings`: TRIAL 5, STARTER 5, PRO 10. It is given while the plan runs, else it is 0 (S2):

| `status` | The plan runs |
|---|---|
| TRIALING | until `endsAt` |
| ACTIVE | until `endsAt`. Without a cancel 3 days longer, so a renewal that waits for the job does not stop the owner. |
| PAST_DUE | until `grace_until`. A late owner keeps the limit of the plan in these 3 days. |
| CANCELLED, EXPIRED | never |

- The limit is 0 from the second `grace_until` is over, also when the billing job did not run yet.
- For PAST_DUE `endsAt` is the end of the last period, so it is in the past.
- A user without a subscription, or an unknown id, gives 200 with `planCode`, `status` and `endsAt` = `null` and `listingLimit` 0.

### POST /internal/owners/{id}/listings/pause and /reinstate (S1)

listing-service, for auth-service. No body. Both answer `{ "changed": 3 }`, the number of listings that changed.

| Endpoint | What it does |
|---|---|
| pause | Every ACTIVE listing of the owner becomes PAUSED with `pause_reason` = BILLING. Only when `status` is EXPIRED, else `changed` is 0. |
| reinstate | PAUSED listings with reason BILLING become ACTIVE again, the oldest first, until `listingLimit` is reached. The rest stays PAUSED. |

- listing-service asks `GET /internal/owners/{id}/plan` first. So a call that comes late or twice never does something wrong.
- **EXPIRED is the only status that pauses listings.** A late subscription is PAST_DUE and nothing is paused. When its 3 days are over the
  billing job makes it EXPIRED and then calls pause. There is no new status, so listing-service does not change in S2.
- A listing that an admin paused (reason ADMIN) never changes here.
- A pause does not touch bookings. Bookings that exist stay valid, only new ones are refused (`LISTING_NOT_AVAILABLE`).
- 503 `AUTH_SERVICE_UNAVAILABLE` when auth-service does not answer. Nothing changes.

## Bookings (mobile)

### POST /api/bookings

- Needs login. TENANT and OWNER can book, ADMIN gets 403. An owner can book the listing of another owner, not their own (403).
- Only `PAY_AT_PROPERTY` for now. The booking is `CONFIRMED` at once and `UNPAID`, the owner does not approve it.
- The app never sends a price. The backend reads the listing from listing-service (`GET /internal/listings/{id}`, see Internal endpoints) and copies the title, category, owner and
  price into the booking, so a later edit of the listing does not change it.

```json
{
  "listingId": 31,
  "startDate": "2027-01-10",
  "endDate": "2027-01-12",
  "adults": 2,
  "children": 0,
  "guestName": "Sok Dara",
  "guestEmail": "dara@example.com",
  "guestPhone": "+855 12 345 678",
  "paymentMethod": "PAY_AT_PROPERTY"
}
```

`children` (default 0), `guestEmail` and `guestPhone` are optional, an empty text is saved as `null`. The rest is required.

Answer 201:

```json
{
  "id": 5,
  "bookingCode": "KH-230805",
  "listingId": 31,
  "listingTitle": "Room near the river",
  "category": "STAY",
  "startDate": "2027-01-10",
  "endDate": "2027-01-12",
  "adults": 2,
  "children": 0,
  "guestName": "Sok Dara",
  "guestEmail": "dara@example.com",
  "guestPhone": "+855 12 345 678",
  "unitPrice": 50,
  "priceUnit": "NIGHT",
  "quantity": 2,
  "subtotal": 100,
  "discountAmount": 10,
  "taxesFees": 4.5,
  "total": 94.5,
  "paymentMethod": "PAY_AT_PROPERTY",
  "paymentStatus": "UNPAID",
  "status": "CONFIRMED",
  "createdAt": "2026-12-22T08:30:00Z"
}
```

`bookingCode` has no `#`, the app adds it.

**Dates**

- `startDate` is from today (Phnom Penh time) to 1 year from now. `endDate` is after `startDate`, at most 366 days (12 months with 29 Feb inside).
- `quantity`: NIGHT = nights, DAY = days, MONTH = whole months only (10 Jan to 10 Feb is 1). For a monthly listing the
  date picker in the app offers whole months only. A price per HOUR can not be booked yet.
- The end day is free for the next guest.

**Price**

- `subtotal` = `unitPrice` x `quantity`.
- `discountAmount`: PERCENT of the subtotal, or AMOUNT once per booking. Never more than the subtotal.
- `taxesFees`: PERCENT of subtotal - discount, or AMOUNT once per booking.
- `total` = `subtotal` - `discountAmount` + `taxesFees`. Every amount is rounded to 2 decimals, half up.

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | A field or the dates are wrong, or the total is over 9,999,999,999.99. |
| PAYMENT_METHOD_NOT_SUPPORTED | 400 | `paymentMethod` is `KHQR`. |
| PRICE_UNIT_NOT_SUPPORTED | 400 | The listing has a price per HOUR. |
| TOO_MANY_GUESTS | 400 | `adults` + `children` is more than `maxGuests` of the listing. |
| FORBIDDEN | 403 | An admin. |
| CANNOT_BOOK_OWN_LISTING | 403 | The user is the owner of the listing. |
| LISTING_NOT_FOUND | 404 | The listing does not exist. |
| LISTING_NOT_AVAILABLE | 409 | The listing is not ACTIVE. |
| LISTING_OCCUPIED | 409 | The listing is `OCCUPIED`. |
| DATES_NOT_AVAILABLE | 409 | Another booking has one of these dates. |
| LISTING_SERVICE_UNAVAILABLE | 502 | listing-service did not answer. The app can try again. |

### GET /api/bookings/me

- Needs login. TENANT and OWNER, ADMIN gets 403. Only the bookings the caller made (not bookings on the caller's listings).
- Newest first (`createdAt`, then `id`).
- Query: `page` (default 0, at least 0), `size` (default 10, 1 to 50), `status` (optional: `PENDING`, `CONFIRMED`, `CHECKED_IN`, `COMPLETED` or `CANCELLED`).

Answer 200: `{ "items": [ ... ], "page": 0, "size": 10, "totalItems": 1, "totalPages": 1 }`.
Each item has the same fields as the answer of POST /api/bookings. There is no cover photo or address.

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | `page`, `size` or `status` is wrong. |
| UNAUTHORIZED | 401 | No login. |
| FORBIDDEN | 403 | An admin. |

### GET /api/bookings/{id}

- Needs login. TENANT and OWNER, ADMIN gets 403. Only a booking the caller made.

Answer 200: the same fields as the answer of POST /api/bookings.

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | `id` is a number that is too large. |
| UNAUTHORIZED | 401 | No login. |
| FORBIDDEN | 403 | An admin. |
| BOOKING_NOT_FOUND | 404 | No booking with this id, or it is another user's booking. |
| NOT_FOUND | 404 | `id` is not a number. |

## Payment (owner subscriptions)

Owners pay for Starter and Pro with a **test card**. No bank and no real money: a mock payment gateway inside auth-service
answers like a real one. The app shows "Test mode" on every payment screen and never asks for a real card.
ABA PayWay is for after the demo. The `payway_*` and `qr_*` columns of `invoices` stay empty until then.

All of it is in **auth-service** (8081), database `julnow_auth`.

| Endpoint | Who |
|---|---|
| GET /api/auth/me/payment-methods | OWNER |
| POST /api/auth/me/payment-methods | OWNER |
| PUT /api/auth/me/payment-methods/{id}/default | OWNER, own card |
| DELETE /api/auth/me/payment-methods/{id} | OWNER, own card |
| POST /api/subscriptions/checkout | OWNER |
| POST /api/subscriptions/invoices/{id}/pay | OWNER, own invoice and own card |
| GET /api/subscriptions/invoices | OWNER, own invoices |
| GET /api/subscriptions/invoices/{id} | OWNER, own invoice |
| GET /api/admin/auth/outbox | ADMIN with PAYMENTS_VIEW |
| GET /api/subscriptions/plans (S1) | every logged in user |
| GET /api/subscriptions/me (S1) | OWNER |
| POST /api/subscriptions/cancel (S2) | OWNER |
| POST /api/subscriptions/resume (S2) | OWNER |
| POST /api/admin/auth/billing/run (S1) | ADMIN with PAYMENTS_MANAGE |

The owner is always the user of the token. The role and the status are read from the database, not from the token.
Errors of all the OWNER endpoints:

| `code` | Status | When |
|---|---|---|
| UNAUTHORIZED | 401 | No token, or the account is deleted. |
| ACCOUNT_SUSPENDED | 403 | The account is suspended. |
| FORBIDDEN | 403 | A tenant or an admin. |

A card or an invoice of another owner gives the same 404 as one that does not exist.

### Test cards

| Number | Brand | Result of a charge |
|---|---|---|
| 4242 4242 4242 4242 | VISA | success |
| 4000 0000 0000 0002 | VISA | `CARD_DECLINED` |
| 4000 0000 0000 9995 | VISA | `INSUFFICIENT_FUNDS` |

- Every other number gives 400 `TEST_CARD_ONLY`, so a real card can't be saved by mistake.
- The backend saves only the brand and the last 4 digits. The full number is never saved, logged or sent back, also not in
  an error message.
- The CVV is never sent. The app can show the field and check that it has 3 digits, then it drops the value.
- The expiry date is checked when the card is added and is not saved.

### Payment methods

`POST /api/auth/me/payment-methods`

```json
{ "cardNumber": "4242424242424242", "expMonth": 12, "expYear": 2028 }
```

returns 201 with the saved card:

```json
{ "id": 5, "brand": "VISA", "last4": "4242", "isDefault": true, "createdAt": "2026-12-24T08:30:00Z" }
```

- `cardNumber` is digits only, the app removes the spaces.
- An owner can save 5 cards at most.
- Adding a card does not charge it. The two failing cards can be saved too, they fail when they are charged.
- The first card is the default. A later card is not.
- `GET` returns `{ "items": [ … ] }`, the default card first, then the newest. No paging.
- `PUT …/{id}/default` has no body and returns the card. The old default is not the default any more.
- `DELETE …/{id}` returns 204. If it was the default, the newest card left becomes the default. Old payments keep their brand and last 4.

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | A field is missing or wrong. |
| TEST_CARD_ONLY | 400 | The number is not one of the test cards. |
| CARD_EXPIRED | 400 | The expiry month is over. |
| PAYMENT_METHOD_EXISTS | 409 | The owner already has this card. |
| PAYMENT_METHOD_LIMIT | 409 | The owner already has 5 cards. |
| PAYMENT_METHOD_NOT_FOUND | 404 | No such card for this owner. |

### POST /api/subscriptions/checkout

Creates the invoice. It does not charge anything.

```json
{ "planCode": "PRO" }
```

returns 200 with the invoice:

```json
{
  "id": 77,
  "planCode": "PRO",
  "amount": 29.00,
  "status": "PENDING",
  "periodStart": "2027-01-05",
  "periodEnd": "2027-02-04",
  "createdAt": "2026-12-24T08:30:00Z",
  "paidAt": null
}
```

- `amount` is `plans.price_monthly` at that moment. The client never sends an amount.
- An owner has at most one PENDING invoice. A second checkout uses the same one and gives it the new plan and amount.
- A subscription that is TRIALING, CANCELLED or EXPIRED can check out STARTER or PRO.
- A late one (PAST_DUE), or an ACTIVE one whose period is over but the job did not run yet, can check out the same plan or a higher one (S2).
  A lower plan is refused, because the listings above its limit are still online. After EXPIRED every plan is possible.
  Known limit: when the pause call did not arrive yet and the owner pays a lower plan at that moment, the extra listings stay online.
- An ACTIVE one whose period is still running can only renew the same plan, in the last 3 days. Changing the plan in the middle of a paid period comes with S3.

| `code` | Status | When |
|---|---|---|
| PLAN_INVALID | 400 | The plan is not STARTER or PRO. |
| ALREADY_SUBSCRIBED | 409 | The subscription is ACTIVE and this is not a renewal in the last 3 days. |
| PLAN_TOO_LOW | 409 | The plan is late and this one is lower (S2). |

### POST /api/subscriptions/invoices/{id}/pay

Charges a saved card for the full amount of the invoice.

```json
{ "paymentMethodId": 5 }
```

200 when the charge worked:

```json
{
  "invoice": {
    "id": 77, "planCode": "PRO", "amount": 29.00, "status": "PAID",
    "periodStart": "2027-01-05", "periodEnd": "2027-02-04",
    "createdAt": "2026-12-24T08:30:00Z", "paidAt": "2026-12-24T08:31:00Z"
  },
  "subscription": {
    "planCode": "PRO", "status": "ACTIVE",
    "startedAt": "2026-12-22T08:30:00Z", "endsAt": "2027-02-04T08:30:00Z"
  }
}
```

| `code` | Status | When |
|---|---|---|
| INVOICE_NOT_FOUND | 404 | No such invoice for this owner. |
| PAYMENT_METHOD_NOT_FOUND | 404 | No such card for this owner. |
| INVOICE_NOT_PAYABLE | 409 | The invoice is not PENDING, for example it is already paid. |
| CARD_DECLINED | 402 | The card was declined. |
| INSUFFICIENT_FUNDS | 402 | Not enough money on the card. |

- The amount is the one saved on the invoice. The body has no amount.
- Every charge that reaches the mock gateway is saved as a payment, also a failed one that answers 402.
- After a 402 the invoice stays PENDING and the subscription does not change. The owner can try again or use another card.
  A failed tap of the owner does not make a plan late and does not count as one of the 3 charges of the job.
- When it is paid, the subscription gets the plan of the invoice, status ACTIVE, 30 days, `grace_until` = null and
  `cancel_at_period_end` = false.
- The 30 days start at the old `current_period_end` when the trial or the paid period is still running, so no day is lost.
  Otherwise they start now. An owner who pays during the trial is ACTIVE at once, with `endsAt` = end of the trial + 30 days.
- When a late plan (PAST_DUE) is paid before `grace_until`, by the owner or by a retry of the job, the 30 days start on the first late day
  (`grace_until` - 3 days), because the listings stayed online (S2). After `grace_until` they start now.
- `periodStart` and `periodEnd` follow the same rule. They are worked out at checkout and again when the invoice is paid.
- The payment, the invoice, the subscription and the outbox row are saved together or not at all.
- After that (S1) the backend asks listing-service to reinstate the listings paused for BILLING. When listing-service does not
  answer, the payment stays and the answer is still 200. The billing job tries again.
- Two taps at the same time charge once: the second one gets `INVOICE_NOT_PAYABLE`. If the answer got lost, the app reads the invoice again.

### Invoices and their payments

`GET /api/subscriptions/invoices?page=0&size=10` returns `{ items, page, size, totalItems, totalPages }`, newest first.
An item is the invoice of checkout. `size` is 1 to 50.

`GET /api/subscriptions/invoices/{id}` returns the invoice with all its payments, newest first (404 `INVOICE_NOT_FOUND`):

```json
{
  "id": 77, "planCode": "PRO", "amount": 29.00, "status": "PAID",
  "periodStart": "2027-01-05", "periodEnd": "2027-02-04",
  "createdAt": "2026-12-24T08:30:00Z", "paidAt": "2026-12-24T08:31:00Z",
  "payments": [
    { "id": 102, "amount": 29.00, "status": "SUCCEEDED", "failureCode": null, "brand": "VISA", "last4": "4242", "reference": "MOCK-7f3a9c21d04e", "createdAt": "2026-12-24T08:31:00Z" },
    { "id": 101, "amount": 29.00, "status": "FAILED", "failureCode": "CARD_DECLINED", "brand": "VISA", "last4": "0002", "reference": "MOCK-1b88e2f05a6d", "createdAt": "2026-12-24T08:30:40Z" }
  ]
}
```

- Invoice `status`: PENDING, PAID, FAILED, REFUNDED. FAILED (S2) is an invoice that the billing job closed without
  a payment. It can't be paid any more (`INVOICE_NOT_PAYABLE`). The app reads `GET /api/subscriptions/me` again, and calls checkout
  only when the plan is not paid yet.
- Payment `status`: SUCCEEDED, FAILED. `failureCode`: CARD_DECLINED, INSUFFICIENT_FUNDS, or `null`.
- `invoices.attempt_count` is for the charges of the billing job (see Late payment), not for the taps of the owner.

### Outbox (simulated email)

There is no mail server. An email is a row in `outbox` and one log line with the id and the type (no address, no text).

`GET /api/admin/auth/outbox?page=0&size=10`, permission PAYMENTS_VIEW, newest first, `size` 1 to 50:

```json
{
  "items": [
    { "id": 9, "userId": 12, "toEmail": "dara@example.com", "type": "PAYMENT_FAILED",
      "subject": "Your JulNow payment failed", "body": "…", "createdAt": "2026-12-24T08:30:40Z" }
  ],
  "page": 0, "size": 10, "totalItems": 1, "totalPages": 1
}
```

- `type`: PAYMENT_SUCCEEDED, PAYMENT_FAILED, and from S2 PAYMENT_CARD_MISSING and PLAN_EXPIRED (see Late payment).
- One email for each payment. The text is English and has at most the plan, the amount, the brand, the last 4 and a date.
- An OTP code, a password or a reset link never goes into the outbox, because admins can read it.

### Plans and the own plan (S1)

The free trial starts with `POST /api/auth/upgrade-to-owner` (T26), without a card. That endpoint does not change. An owner who wants
STARTER or PRO starts the trial too, then adds a test card and pays (checkout, pay). The trial days are kept.

`GET /api/subscriptions/plans`, for the plan choice in the app, the cheapest first:

```json
{
  "items": [
    { "code": "TRIAL", "name": "Trial", "priceMonthly": 0.00, "listingLimit": 5, "trialDays": 14 },
    { "code": "STARTER", "name": "Starter", "priceMonthly": 15.00, "listingLimit": 5, "trialDays": 0 },
    { "code": "PRO", "name": "Pro", "priceMonthly": 29.00, "listingLimit": 10, "trialDays": 0 }
  ]
}
```

`GET /api/subscriptions/me`, for the plan card. The errors are the ones of all the OWNER endpoints:

```json
{
  "planCode": "TRIAL", "status": "TRIALING", "startedAt": "2026-12-22T08:30:00Z", "endsAt": "2027-01-05T08:30:00Z",
  "listingLimit": 5, "graceUntil": null, "cancelAtPeriodEnd": false
}
```

- `listingLimit` has the same rule as in `GET /internal/owners/{id}/plan`, so it is 0 when the plan is over.
- `graceUntil` (S2) is only set for PAST_DUE: the last moment to pay before the listings are paused.
- `cancelAtPeriodEnd` (S2) is true when the owner cancelled and the period still runs.
- S3b adds `nextPlanCode`: the plan from the next renewal, set by an admin. `null` = no change. The app shows it later.
- The app works out the days left from `endsAt`. The listings used are `totalItems` of `GET /api/listings/mine?status=ACTIVE&size=1`.

### Billing job (S1, S2)

auth-service runs it every hour. It looks at subscriptions that are TRIALING or ACTIVE and whose `current_period_end` is over,
and at every PAST_DUE one (see Late payment):

| Case | Trial is over (TRIALING) | Paid period is over (ACTIVE) |
|---|---|---|
| The owner cancelled | EXPIRED, no charge | EXPIRED, no charge |
| The owner is suspended or deleted | EXPIRED, no charge | EXPIRED, no charge |
| No default card | EXPIRED | PAST_DUE for 3 days |
| The charge works | ACTIVE, STARTER, 30 days from now | ACTIVE, same plan, 30 days from now |
| The charge fails | PAST_DUE for 3 days | PAST_DUE for 3 days |

- The first row that fits counts.
- EXPIRED always does the same: the open invoice becomes FAILED, `grace_until` = null, `cancel_at_period_end` = false, and the listings of the
  owner are paused (BILLING).
- The job charges the default card, the same way as pay, with `plans.price_monthly` of that moment. A paid plan is charged for the same plan,
  a trial always for STARTER. PRO after a trial is only paid by the owner.
- The job uses the open invoice when plan and amount are the same. If not, it closes that invoice (FAILED) and makes a new one.
  So an owner who has the payment screen open never pays another amount than the one on the screen. The new invoice keeps the
  `attempt_count` of the closed one while the plan is late.
- A trial that failed under the rules of S1 (still TRIALING, `attempt_count` 1) is charged again and then follows the rules of S2.

### Late payment (S2)

The first failed charge of the job, or a renewal without a card, sets PAST_DUE and `grace_until` = now + 3 days. There is always an open
invoice then, also without a card. `current_period_end` and `planCode` do not change, so after a trial `planCode` stays TRIAL until it is paid.

| Late day | What the job does | Limit |
|---|---|---|
| 0 | charge 1 failed, PAST_DUE | of the plan |
| 1 | charge 2 | of the plan |
| 2 | charge 3, the last one | of the plan |
| 3 (`grace_until` is over) | no charge. EXPIRED, listings paused (BILLING) | 0 |

- The third failed charge only stops the charges. The owner can still pay until day 3, and the listings are paused only then.
- `invoices.attempt_count` is the number of the last day that is done: 1, 2 or 3. The job charges on day `d` only when it is `d` or less,
  then it sets it to `d + 1`. It checks this on the open invoice
  before it closes or changes it. So there is never more than one charge for a day and never more than 3. A day when the job
  did not run is not charged later.
- A retry takes the default card of that moment. Without a card nothing is charged, but the day counts and the owner gets the email.
- A suspended or deleted owner is never charged. The plan ends at `grace_until`.
- A payment that works, by the job or by the owner, makes the plan ACTIVE. After EXPIRED the owner calls checkout and pay again,
  then the listings come back up to the limit (reinstate).
- Bookings do not change when the listings are paused.

Emails (outbox). A suspended or deleted owner gets none of them:

| `type` | When |
|---|---|
| PAYMENT_FAILED | Each failed charge. From the job it also says until which date the owner can pay. |
| PAYMENT_CARD_MISSING | A day of a late plan without a default card, also with the date. |
| PLAN_EXPIRED | The plan became EXPIRED, for any reason. It says that the listings are paused. |

### How the job runs

- Each owner is one transaction, with the locks in this order: user, subscription, invoice. Everything is read again under the locks, so two
  runs at the same time charge once. A problem with one owner does not stop the others.
- The calls to listing-service come after the commit. Each run sends reinstate for every ACTIVE owner first, then pause for
  every EXPIRED owner, so a call that failed is repaired by a later run. listing-service ignores what is already done.
- When listing-service does not answer (timeout or 503) 3 times in a row, the run stops calling it. The next run starts again.
- All times come from the server clock.

`POST /api/admin/auth/billing/run` runs the same job now, for the demo and tests. No body, permission PAYMENTS_MANAGE. The role, status and
permission of the admin are read from the database. It does not move the time: only plans that are really over change.

```json
{ "charged": 1, "failed": 0, "expired": 2, "listingCallsFailed": 0 }
```

- `charged`: charges that worked. `failed`: days that failed, a missing card too. `expired`: plans that became EXPIRED in this run.
- `listingCallsFailed`: calls that were sent and failed.

### Cancel at the end of the period (S2)

`POST /api/subscriptions/cancel` and `POST /api/subscriptions/resume`, no body. Both return 200 with the body of `GET /api/subscriptions/me`.

- `cancel` sets `cancel_at_period_end`. The plan and the limit stay until `endsAt`, then the job makes it EXPIRED without a charge.
  In the trial it means that the card is not charged when the trial ends.
- `resume` takes it back, as long as `endsAt` is not over. A payment takes it back too.
- Calling the same one twice changes nothing and gives 200.
- A late owner who wants to stop deletes the cards: without a card nothing is charged and the plan ends at `graceUntil`.
- The status CANCELLED is not used in the MVP.

| `code` | Status | When |
|---|---|---|
| SUBSCRIPTION_NOT_RUNNING | 409 | The plan is not TRIALING or ACTIVE, or `endsAt` is over. A late owner can't cancel. |

### Not in S2

- S3: the admin pages for subscriptions, payments and invoices, and changing the plan.
- P2: card and KHQR payment of a booking.

## Subscriptions and billing (S3a done, S3b not built yet)

The admin pages: Subscriptions, Subscription detail, Payment history, Invoice detail and Settings > Plans & pricing. All of it is
in **auth-service**. The paths are under `/api/admin/auth/`, like the outbox and `billing/run`, so the Gateway does not change.

Built in two parts. **S3a**: all GET endpoints and `cancelAtPeriodEnd` in the Users list, no migration. **S3b**: the actions, the plan
edit and the new columns. Until S3b `nextPlanCode` is always `null` and `late.extendedDays` is always 0.

| Endpoint | Permission |
|---|---|
| GET /api/admin/auth/subscriptions | PAYMENTS_VIEW |
| GET /api/admin/auth/subscriptions/stats | PAYMENTS_VIEW |
| GET /api/admin/auth/subscriptions/{id} | PAYMENTS_VIEW |
| GET /api/admin/auth/invoices | PAYMENTS_VIEW |
| GET /api/admin/auth/invoices/stats | PAYMENTS_VIEW |
| GET /api/admin/auth/invoices/{id} | PAYMENTS_VIEW |
| GET /api/admin/auth/plans | PAYMENTS_VIEW |
| POST /api/admin/auth/subscriptions/{id}/retry-payment | PAYMENTS_MANAGE |
| POST /api/admin/auth/subscriptions/{id}/extend-grace | PAYMENTS_MANAGE |
| POST /api/admin/auth/subscriptions/{id}/change-plan | PAYMENTS_MANAGE |
| POST /api/admin/auth/subscriptions/{id}/cancel | PAYMENTS_MANAGE |
| POST /api/admin/auth/subscriptions/{id}/reactivate | PAYMENTS_MANAGE |
| PATCH /api/admin/auth/plans/{code} | PAYMENTS_MANAGE |

- A caller who is not an ADMIN, or an admin without the permission, gets 403 `FORBIDDEN`.
- All of them, also the GET ones, read the status and permission of the admin from the database, the same as `billing/run`.
  A caller who is no longer an active admin gets 401 `UNAUTHORIZED`.
- No answer has a full card number or a token. A card is only `brand` and `last4`.
- Lists use the usual page shape, `size` 1 to 50 (default 10), `q` at most 100 characters. A wrong value gives 400 `VALIDATION_FAILED`.
- `%` and `_` in `q` are normal characters. The order is fixed, there is no sort parameter.
- Owners with status DELETED are left out, and their ids give 404.

### GET /api/admin/auth/subscriptions?page=0&size=10&q=&health=&status=&plan=&billing=

```json
{
  "items": [
    {
      "id": 4, "owner": { "id": 12, "fullName": "Sok Dara", "email": "dara@example.com", "status": "ACTIVE" },
      "planCode": "PRO", "status": "PAST_DUE", "billing": "PAST_DUE", "price": 29.00,
      "startedAt": "2026-10-02T03:10:00Z", "endsAt": "2026-12-26T08:30:00Z",
      "graceUntil": "2026-12-29T09:00:00Z", "cancelAtPeriodEnd": false,
      "defaultCard": { "brand": "VISA", "last4": "0002" }
    }
  ],
  "page": 0, "size": 10, "totalItems": 1, "totalPages": 1
}
```

Newest first (`startedAt`).

| Filter | Values | Meaning |
|---|---|---|
| `q` | text | Part of the owner's `full_name` or `email` (not case sensitive) |
| `health` | HEALTHY, NEEDS_ACTION | The tabs. HEALTHY = TRIALING and ACTIVE, NEEDS_ACTION = PAST_DUE and EXPIRED. |
| `status` | TRIALING, ACTIVE, PAST_DUE, EXPIRED | `subscriptions.status`. Nothing writes CANCELLED today. |
| `plan` | TRIAL, STARTER, PRO | `plan_code` |
| `billing` | PAID, UNPAID, PAST_DUE, FAILED | The same rule as in Users |

- `price` is `plans.price_monthly` of `planCode` now, not what was paid.
- `defaultCard` can be `null`.
- The Figma statuses "Cancelled" (`cancelAtPeriodEnd`), "Paused · unpaid" (EXPIRED) and "Suspended" (`owner.status`) come
  from these fields.

`GET /api/admin/auth/subscriptions/stats`:

```json
{
  "asOf": "2026-12-27T09:00:00Z",
  "all": 1960, "healthy": 1912, "needsAction": 48,
  "active": 1818, "onTrial": 94,
  "late": { "count": 38, "amountAtRisk": 850.00 },
  "renewalsNext7Days": 41,
  "collectedLast30Days": 24310.00
}
```

`amountAtRisk` is the sum of the open invoices of PAST_DUE subscriptions. `renewalsNext7Days` = ACTIVE, not cancelled, `endsAt`
in the next 7 days. `collectedLast30Days` is the sum of the invoices paid in the last 30 days.

### GET /api/admin/auth/subscriptions/{id}

The fields of a list item (`owner` also has `phone`, `memberSince` and `trust`, the same rules as in Users), and:

```json
{
  "nextPlanCode": null,
  "late": { "daysCharged": 2, "lastFailureCode": "CARD_DECLINED", "extendedDays": 0 },
  "openInvoice": { "id": 77, "planCode": "PRO", "amount": 29.00, "status": "PENDING",
                   "periodStart": "2026-12-26", "periodEnd": "2027-01-25", "createdAt": "2026-12-26T09:00:00Z", "paidAt": null },
  "lastPaymentId": 101,
  "allowedActions": ["RETRY_PAYMENT", "EXTEND_GRACE"],
  "events": [
    { "type": "PAYMENT_FAILED", "at": "2026-12-27T09:00:00Z", "amount": 29.00, "failureCode": "CARD_DECLINED", "invoiceId": 77 },
    { "type": "EXTEND_GRACE", "at": "2026-12-27T08:00:00Z", "adminName": "Pon Somnang", "reason": "Owner is waiting for a new card" }
  ]
}
```

- `openInvoice` can be `null`. `late` is `null` when the status is not PAST_DUE. `daysCharged` is `invoices.attempt_count`.
- `allowedActions` follows the table below, so the web does not repeat the rules.
- There is no event table. `events` (the newest 50, newest first) is built from `payments` (PAYMENT_SUCCEEDED, PAYMENT_FAILED),
  `invoices` (INVOICE_CREATED) and `audit_logs` (the admin actions, with `adminName` and `reason`). An owner's own cancel or
  resume, a missing card and the end of a plan are not in it.
- 404 `SUBSCRIPTION_NOT_FOUND`.

### GET /api/admin/auth/invoices?page=0&size=10&q=&status=&plan=&from=&to=

Payment history. **One row is one invoice**, not one charge, newest first. The charges are in the invoice detail.
`q` is part of the owner's name or email, or the invoice id. `status` is PENDING, PAID or FAILED. `from` and `to` are
dates of `createdAt` (`2026-12-01`), both inside, Phnom Penh time.

```json
{
  "items": [
    { "id": 77, "owner": { "id": 12, "fullName": "Sok Dara" }, "subscriptionId": 4, "planCode": "PRO", "amount": 29.00,
      "status": "PENDING", "attemptCount": 2, "createdAt": "2026-12-26T09:00:00Z", "paidAt": null,
      "lastPayment": { "status": "FAILED", "failureCode": "CARD_DECLINED", "brand": "VISA", "last4": "0002" } }
  ],
  "page": 0, "size": 10, "totalItems": 1, "totalPages": 1
}
```

- `attemptCount` is the late days the billing job has done (0 to 3), not the number of charges.
- `lastPayment` is `null` when the invoice was never charged.

`GET /api/admin/auth/invoices/stats?from=&to=` returns
`{ "collected": 24310.00, "paidCount": 1204, "pendingCount": 38, "failedCount": 12 }` for the same dates.

### GET /api/admin/auth/invoices/{id}

The same shape as `GET /api/subscriptions/invoices/{id}` (with `payments`), and also `subscriptionId`, `attemptCount` and
`owner` (`id`, `fullName`, `email`). 404 `INVOICE_NOT_FOUND`. It is read only, a retry is done on the subscription.

### Admin actions

Body of all five: `{ "reason": "..." }`, and the extra fields below. All answer 200 with the body of
`GET /api/admin/auth/subscriptions/{id}`. The web always asks in a confirm dialog with the reason, and says that the owner
gets this text by email.

| Action | Extra fields | What it does |
|---|---|---|
| retry-payment | `lastPaymentId` | Charges the owner's default card for the open invoice now. |
| extend-grace | `days` (1 to 3) | Moves `grace_until` later by `days`. |
| change-plan | `planCode` (STARTER or PRO) | The plan from the **next renewal**. Nothing is charged now and the running plan and limit do not change. |
| cancel | none | Sets `cancel_at_period_end`, the same as the owner's cancel. The owner can resume it in the app. |
| reactivate | `lastPaymentId` | Makes a new invoice for the same plan (STARTER after a trial) and charges the default card. Only a charge that works makes the plan ACTIVE, with 30 days from now. |

`lastPaymentId` is the one of the detail answer. It must be sent, and is `null` when there is no payment yet.

| Status | retry-payment | extend-grace | change-plan | cancel | reactivate |
|---|---|---|---|---|---|
| TRIALING, period running | no | no | TRIALING | TRIALING, ends at `endsAt` | no |
| ACTIVE, period running | no | no | ACTIVE | ACTIVE, ends at `endsAt` | no |
| PAST_DUE, before `grace_until` | ACTIVE, or PAST_DUE when the charge fails | PAST_DUE | no | no | no |
| EXPIRED after a late payment | no | no | no | no | ACTIVE, or EXPIRED when the charge fails |
| EXPIRED, any other reason | no | no | no | no | no |

- When the period or `grace_until` is over and the billing job did not run yet, no action is allowed.
- change-plan is not allowed when `cancelAtPeriodEnd` is true.
- There is no action that gives a plan without a payment.
- An owner who cancelled is never charged by reactivate. `cancel_at_period_end` goes back to false on EXPIRED, so it can't be used
  for this. The rule: the newest invoice that is not PENDING is FAILED with `attempt_count` 1 or more. Only the billing job sets
  `attempt_count`, and never for a cancelled plan. Else 409 `STATUS_INVALID`.

The checks run in this order:

| `code` | Status | When |
|---|---|---|
| UNAUTHORIZED | 401 | No login, or the caller is no longer an active admin. |
| FORBIDDEN | 403 | Not an admin, or no PAYMENTS_MANAGE. |
| VALIDATION_FAILED | 400 | No body, a field is missing or wrong (`days`), or `reason` is longer than 500 characters. |
| REASON_REQUIRED | 400 | `reason` is empty (only spaces count as empty). |
| PLAN_INVALID | 400 | change-plan: not STARTER or PRO. |
| SUBSCRIPTION_NOT_FOUND | 404 | No such subscription. |
| OWNER_SUSPENDED | 409 | The owner is suspended. A suspended owner is never charged and gets no email, so no action. |
| SUBSCRIPTION_NOT_RUNNING | 409 | cancel: the plan is not TRIALING or ACTIVE, or `endsAt` is over. |
| GRACE_ALREADY_EXTENDED | 409 | extend-grace: this late period was extended before. |
| STATUS_INVALID | 409 | Another action is not allowed now, or another admin or the owner was faster. The web reloads. |
| RETRY_LIMIT | 409 | retry-payment: admins already did 2 for this subscription in the last 24 hours. |
| PAYMENT_METHOD_NOT_FOUND | 404 | retry-payment, reactivate: the owner has no default card. Nothing is saved. |
| CARD_DECLINED | 402 | The charge failed. The payment, the audit row and the emails stay saved. |
| INSUFFICIENT_FUNDS | 402 | The same. |

#### Give more time

At most 3 days, and only once in a late period.

Today the first late day is `grace_until` - 3 days, and the late day number and the start of the paid period both use it.
So moving `grace_until` alone would also move the charge days and give free days. A new column
`subscriptions.grace_extended_days` (0 to 3, default 0, new Flyway file) keeps the added days:

- first late day = `grace_until` - (3 + `grace_extended_days`).
- A value above 0 means the time was already given (`GRACE_ALREADY_EXTENDED`).
- It goes back to 0 on a new late period, on a payment and on expiry.
- The job makes no automatic charge on the extra days (`attempt_count` stays 0 to 3). Days 0 to 2 that are left are charged
  as before. On the extra days only the owner or an admin retry can pay.
- The owner keeps the limit and the listings until the new `grace_until`, then the plan is EXPIRED as usual.
- A payment before the new `grace_until` gets 30 days from the first late day, so there are no free days.
  After it, a payment gets 30 days from now.

#### Retry payment

- One charge with the default card. It does not count as a job day, `attempt_count` stays.
- At most 2 for a subscription in 24 hours, by all admins together. Counted from the RETRY_PAYMENT rows in `audit_logs` under the
  locks, a declined one counts too.
- When the price or plan changed, the open invoice is closed and a new one made, the same as the job does. The new one keeps
  `attempt_count`, else the job charges the same day again.
- A declined charge answers 402, and the payment row, the emails and the audit row are still saved.
- A charge that works follows the pay rules: ACTIVE, 30 days from the first late day, listings reinstated.

#### Change plan

The planned change is kept in a new column `subscriptions.next_plan_code` (new Flyway file):

- The billing job and checkout use it for the next payment. Any payment clears it. Choosing the current plan clears it too.
- `GET /api/subscriptions/me` gets `nextPlanCode`. The app shows it later.

#### Double click and two admins

- Each action locks user, subscription, invoice, the same order as a payment, and checks everything again under the locks.
- retry-payment and reactivate: when the newest payment of the subscription is not `lastPaymentId`, the answer is
  409 `STATUS_INVALID`. So a second tap never charges again.
- extend-grace: the second one gets `GRACE_ALREADY_EXTENDED`.
- change-plan and cancel: when nothing changes, the answer is 200 and nothing is saved (no second audit row or email).

#### Audit and email

The change, the audit row and the outbox row are saved in one transaction. Only the call to listing-service (reinstate)
runs after the commit.

- `audit_logs`: `admin_id` = the admin, `target_type` = SUBSCRIPTION, `target_id` = the subscription id.
- `detail` is JSON text (written with Jackson, never put together by hand): `reason`, and before and after of `status`,
  `planCode`, `nextPlanCode`, `endsAt`, `graceUntil`, `cancelAtPeriodEnd`. Money actions add `invoiceId`, `paymentId`, `amount` and `failureCode`. No card data.
- The email goes to the owner, is in English and has the reason. A money action also sends the usual payment email.
- New outbox types need no migration.

| Action | `audit_logs.action` | outbox `type` |
|---|---|---|
| retry-payment | RETRY_PAYMENT | ADMIN_PAYMENT_RETRY |
| extend-grace | EXTEND_GRACE | ADMIN_GRACE_EXTENDED |
| change-plan | CHANGE_PLAN | ADMIN_PLAN_CHANGED |
| cancel | CANCEL_SUBSCRIPTION | ADMIN_PLAN_CANCELLED |
| reactivate | REACTIVATE_SUBSCRIPTION | ADMIN_PLAN_REACTIVATED |
| edit plan | EDIT_PLAN | PLAN_PRICE_CHANGED (price change only) |

### Plans

`GET /api/admin/auth/plans` returns `{ "items": [ … ] }`, the cheapest first: the fields of `GET /api/subscriptions/plans` and
`subscribers` (TRIALING, ACTIVE and PAST_DUE subscriptions of the plan).

`PATCH /api/admin/auth/plans/{code}` changes only the monthly price and the listing limit, and returns the updated plan:

```json
{ "priceMonthly": 17.00, "listingLimit": 5, "currentPriceMonthly": 15.00, "currentListingLimit": 5, "reason": "New price for 2027" }
```

| Field | Rule |
|---|---|
| `priceMonthly` | STARTER and PRO: more than 0, at most 1000, 2 decimals. TRIAL: 0. |
| `listingLimit` | 1 to 100. STARTER can't be above PRO. |
| `currentPriceMonthly`, `currentListingLimit` | The values the admin saw. |
| `reason` | Required, at most 500 characters. |

| `code` | Status | When |
|---|---|---|
| VALIDATION_FAILED | 400 | A field is missing or wrong. |
| REASON_REQUIRED | 400 | `reason` is empty. |
| PLAN_NOT_FOUND | 404 | No plan with this code. |
| PLAN_CHANGED | 409 | Another admin changed the price or the limit first. The web reloads. |

What happens to current subscribers:

- A paid period keeps its price. The next renewal charges the new price.
- The job closes an open invoice with the old amount and makes a new one, so a late owner is charged the new price at the
  next charge. Until then the owner can still pay the old invoice with the old amount.
- A new `listingLimit` works at once. Listings that are already ACTIVE stay, also above a lower limit.
- A price change sends one email to every subscriber of the plan (for STARTER also the trial owners), with the reason.
- `plans` has only `code` as key, and `audit_logs.target_type` has no PLAN. So a new Flyway file adds `plans.id` (for
  `target_id`) and the target type PLAN.

### Change of GET /api/admin/users

`plan` also gets `cancelAtPeriodEnd` (boolean). When it is true the Users page shows "Ends" and the date, not "Renews".

### In Figma, not in S3

Refunds and disputes, PDF, resend receipt, CSV, tax, fee, discount, ABA PayWay, trust score, proration, plan
draft, publish, add, archive and delete. Also the "Trials turned paid" and "Cancelled this month" cards and the KPI trends.

### Decisions (27 Dec)

- No yearly PRO plan. A period is always 30 days.
- Suspend stays on the Users page only.
- The database check of the admin is for the S3 endpoints now, the older admin endpoints get it later.
- A plan change starts at the next renewal. A lower plan leaves the listings above its limit online.
- The Usage column of Figma is dropped, the active count is in listing-service.
- An admin can't undo a cancel, only the owner can (resume).
- `trial_days` can't be edited.
- A late owner pays the new price at the next charge, as in S2. The email is enough, a new price does not wait 30 days.
- The five action dialogs use the existing dialog components, all with a reason field. They are added to Figma later.
