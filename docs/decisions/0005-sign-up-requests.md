# 0005. Save sign-up requests in a membership context

Date: 2026-12-05
Status: accepted

## Context

The owner wants the app to become members-only later. People who want to join ask at `/sign-up`, and an admin reviews each request. The first step is only the login page and the sign-up page: the request must really be saved, because pages never use fake endpoints. Accounts, sign-in for members, the admin page and the forum come later.

There is no way yet to confirm who someone is. Owner access is not built, and Cloudflare Access is not set up.

## Decision

A new bounded context, `membership`, holds sign-up requests. Its code lives in `src/membership/{domain,application,infrastructure,interface}` with the same layer rules as `list`.

- `SignUpRequest` is its only aggregate. It holds an email, a display name, an optional note, the time it was sent and its status, which is always `Pending` for now. `Email`, `DisplayName` and `RequestNote` are value objects. The rules are R-MEM-001 to R-MEM-004.
- The person types their email. Nothing confirms it yet. The admin must not trust it until members can sign in.
- `POST /api/sign-up` is open to anyone. It is in its own `sign-up` route group. Before the body is read, it checks that there is exactly one `Origin` header equal to `PUBLIC_ORIGIN` and that the body is JSON. The body may be at most 4 KB.
- A new request and a repeated one get the same answer, so the page never tells anyone whether an email has already asked.
- The table lives in the same SQLite database as the list and uses the same database changes, backups and undo.
- `/sign-in` shows that sign-in opens soon, until owner access is built. `/login`, `/sign-up` and `/sign-in` serve the page and ask search engines not to index it.

## Options considered

- **Type the email (chosen):** works without sign-in. Anyone can send requests with someone else's email, and spam is possible until requests are limited.
- **Let Cloudflare Access confirm the email:** only real addresses could ask, but it needs the owner access check first, which the owner moved to a later pull request.
- **Put requests in the `list` context:** less code, but requests have nothing to do with manga, and later member features would grow inside the wrong context.

## Consequences

- The app stores emails of people other than the owner. Before it goes online, a privacy notice and a way to delete a request are needed, and the number of requests must be limited.
- The admin page that lists requests, and approving or refusing them, are later slices. Until then, requests are only in the database.
- When members can sign in, the request can be linked to the confirmed email, and this decision is revisited.
