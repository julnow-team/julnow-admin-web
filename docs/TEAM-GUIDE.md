# Team guide: how to build a screen

Read this before you start a task. The Overview page is the example to copy
(`src/pages/overview/OverviewPage.jsx`, `src/api/overview.js`).

## The idea

A page never calls `fetch` itself. It calls a function in `src/api/`, and that function calls the Gateway.
`src/api/client.js` adds the address (`VITE_API_URL`) and the token, and turns a failed request into an `ApiError`.

```
page  ->  useApi(getUsers, filters)  ->  src/api/users.js  ->  client.js  ->  Gateway
```

## Steps for a new screen (example: Users, T37)

1. **Contract.** Find the endpoint in `docs/api-contract.md`. If it is missing or wrong, fix the file first.
2. **Backend.** Check the status table in that file. If the endpoint is not built yet, tell Sopheak. No fake data.
3. **API file.** Create `src/api/users.js`. Copy `src/api/overview.js`:
   `return apiClient.get('/api/admin/users?...')`. Actions use `apiClient.post` or `apiClient.patch`.
4. **Text.** Add every key to `src/locales/en.js` and `km.js`.
5. **Page.** Create `src/pages/users/UsersPage.jsx`. Use `useApi(getUsers, { page, q, status })`.
   While there is no data show `<PageStatus error={error} onRetry={reload} />`.
   Build the layout from the Figma node in `CLAUDE.md`.
6. **Route.** Replace the `PlaceholderPage` in `src/App.jsx`, inside its `RequirePermission`. Hide buttons the admin
   can't use with `can('USERS_MANAGE')` from `useAuth()`.
7. **Contract status.** If the status table of `docs/api-contract.md` is not true any more, update it.
8. **Check.** `npm run lint` and `npm run build` must pass. Test the page with the real Gateway, in light and dark mode,
   English and Khmer.

## Rules

- No made up data. A part with no endpoint is hidden.
- Colours only with token classes (`bg-surface`, `text-ink`). No hex colours.
- Shared parts (Button, Card, Badge, Input) are in `src/components/`. Use them, do not copy them.
  A new part used by two screens goes to `src/components/`. A part used by one screen stays in its page folder.
- Comments: only short and simple, where the code is not obvious.
- Keep a page small. If it grows past about 150 lines, move a part into its own component.

## Login

Copy `.env.example` to `.env.local` once. Start Postgres, auth-service (8081) and the Gateway (8090) first, then
`npm run dev`. Start auth-service with `.\gradlew.bat bootRun`, it sets the `dev` profile.
The Listings page also needs listing-service (8082). The Overview needs listing-service and booking-service (8083),
how to start them is in `docs/SETUP.md` (A4) of julnow-infra.

- Log in with your dev admin, by username or email. The password is case-sensitive, the username is not.
- The code is not emailed in dev. With the `dev` profile auth-service writes a new random code to its log:
  `OTP for <email>: <code>`.
- The session is kept in `sessionStorage` (`src/lib/session.js`). F5 keeps you logged in, closing the tab logs you out.
- The token lives 60 minutes. After that the next request sends you to the login with "Session expired".

Cases to try on the code screen:

| Do this | You get |
|---|---|
| Type a wrong code | "Tries left": 4, then 3, 2, 1 |
| A 5th wrong code | The code is dead (locked). Ask for a new code. |
| Ask for a new code at once | "Please wait N seconds" (you must wait 60 seconds) |
| Ask for a new code after 60 seconds | A new code and a new 5 minutes. The wrong tries start from zero. |
| Wait more than 5 minutes, then verify | Back to the login with "This code has expired" |
| Open `/users` before you log in | You go to the login, and after the code you come back to `/users`. |

Menus and buttons follow `admin.permissions` (see "Admin roles and permissions" in `docs/api-contract.md`).
A page opened by URL without the permission shows "No permission".

## When the answer is different

If the real response is not what `docs/api-contract.md` says, the backend fixes it to match the file
(or both sides agree and change the file and the page together).

## Git (one task = one branch = one PR)

```
git checkout main
git pull
git checkout -b feature/admin-users-page
# work, then:
git add <files>
git commit -m "[T37] Admin web: users page with search and suspend dialog"
git push -u origin feature/admin-users-page
```

Open the PR, ask Sopheak to review, squash merge. Never commit on main.
