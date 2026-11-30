# Team guide: how to build a screen

Read this before you start a task. The Overview page is the example to copy
(`src/pages/overview/OverviewPage.jsx`, `src/api/overview.js`, `src/api/mock/overview.js`).

## The idea

A page never knows where data comes from. It calls a function in `src/api/`.
Today that function returns mock data. When the backend is ready, it calls the Gateway.
The page does not change.

```
page  ->  useApi(getUsers, filters)  ->  src/api/users.js  ->  mock  or  Gateway
```

## Steps for a new screen (example: Users, T37)

1. **Contract.** Find the endpoint in `docs/api-contract.md`. If it is missing or wrong, fix the file first.
2. **Mock.** Create `src/api/mock/users.js`. Return the same shape as the contract.
   Filter, search and paginate inside the mock the same way the server will. Use `wait()` for the delay.
   Keep the data in a variable so actions (suspend, approve) change it.
3. **API file.** Create `src/api/users.js`. Copy `src/api/overview.js`:
   `if (USE_MOCK) return getUsersMock(params)` then `return apiClient.get('/api/admin/users?...')`.
4. **Text.** Add every key to `src/locales/en.js` and `km.js`.
5. **Page.** Create `src/pages/users/UsersPage.jsx`. Use `useApi(getUsers, { page, q, status })`.
   While there is no data show `<PageStatus error={error} onRetry={reload} />`.
   Build the layout from the Figma node in `CLAUDE.md`.
6. **Route.** Replace the `PlaceholderPage` in `src/App.jsx`, inside its `RequirePermission`. Hide buttons the admin
   can't use with `can('USERS_MANAGE')` from `useAuth()`.
7. **Contract status.** Mark the endpoint "done" in the status table of `docs/api-contract.md`.
8. **Check.** `npm run lint` and `npm run build` must pass. Test the page in light and dark mode, English and Khmer.

## Rules

- Mock data only in `src/api/mock/`. Never in a page or component.
- Colours only with token classes (`bg-surface`, `text-ink`). No hex colours.
- Shared parts (Button, Card, Badge, Input) are in `src/components/`. Use them, do not copy them.
  A new part used by two screens goes to `src/components/`. A part used by one screen stays in its page folder.
- Comments: only short and simple, where the code is not obvious.
- Keep a page small. If it grows past about 150 lines, move a part into its own component.

## Login

The login always uses the real API, also when `VITE_USE_MOCK=true`. Start Postgres, auth-service (8081) and the
Gateway (8090) first, then `npm run dev`. Start auth-service with `.\gradlew.bat bootRun`, it sets the `dev` profile.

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

## When the backend is ready

1. Set `VITE_USE_MOCK=false` in `.env.local`, start the Gateway and open the page.
2. If the real response is different, the backend fixes it to match `docs/api-contract.md`
   (or both sides agree and change the file, the mock and the page together).
3. When the endpoint works, delete its mock and its `USE_MOCK` line in the same PR, and change the Mock column in
   `docs/api-contract.md`. `VITE_USE_MOCK` goes away when the last mock is gone.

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
