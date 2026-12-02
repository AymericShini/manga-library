# 0004. Protect owner access twice and keep the demo separate

Date: 2026-12-01
Status: accepted

## Context

Phase 1 has one owner and no user accounts. Anyone can open the public page, and only the owner can open or change the real list. A mistake in one setting must not expose private manga or let someone else change them.

The owner also wants anyone, such as a recruiter, to be able to try the app from the login page. They can look but not change anything, and see only made-up manga.

The app is not online yet. The Cloudflare settings are made and tested in E1, before the real list is added.

## Decision

Until phase 3, Cloudflare Access protects the real management pages, and the server checks every owner request again. The demo needs no sign-in. It uses a separate, read-only database of made-up manga.

### Addresses

| Address | Who can use it |
| --- | --- |
| `/` and `/api/public/*` | Anyone, read-only, with only what the owner shares |
| `/login` | Anyone. It contains no list data. |
| `/demo`, `/demo/*` and `/api/demo/*` | Anyone, read-only, with made-up data only |
| `/manage`, `/manage/*` and `/api/manage/*` | Owner only |
| Built scripts, styles and icons | Anyone. They contain no list data. |
| `/health` | Anyone. It only says whether the app is working. |

Any other address returns "not found". `/login` has **Sign in**, which opens `/manage` through Cloudflare Access. Slice 21 adds **Try the demo**, which opens `/demo`.

### Owner access

- **Cloudflare Access:** protects `/manage`, `/manage/*` and `/api/manage/*`. In phase 1, its policy allows only the owner. The owner manages it by hand in Cloudflare. The deployment plan chooses how they prove who they are.
- **Server:** for every owner request, including the page itself, the server checks the token in the `Cf-Access-Jwt-Assertion` header. It checks the signature, issuer, audience, expiry and owner email. It does not use the `CF_Authorization` cookie instead.
- **If a check fails or cannot be completed:** the server refuses the request. This includes when it needs the signing keys but cannot get them.
- **Signing keys:** Cloudflare changes them every six weeks by default, and old keys work for seven more days. The server gets the current keys from Cloudflare and uses the token's key ID to choose the right one. No key is built into the app.
- **Other people:** being allowed by Cloudflare is not enough. In phase 1, the server accepts only the owner's email on real owner addresses. Access for other people waits for phase 3.
- **Changes:** requests that change data must also come from the app's own origin, checked on the server, and use JSON. Cross-origin access is off.
- **Settings:** the app does not start if a required access setting is missing. The owner's email has no default in production and is never in the repository, Docker image or logs. Tokens are never logged.
- **Development:** production has no way to turn off the access check. Local development can use a made-up owner, but only when the app accepts connections from that computer alone. Tests use tokens signed with test keys, and the same checking code as production.

### Demo

- Anyone can open `/demo` as **Demo user**, without a password, session or user account. It behaves the same when the owner is signed in, and never uses the owner's token.
- It uses the app's real pages, API code, rules and SQLite storage. Its data is in a separate SQLite file made from made-up manga when the app is built. Nothing comes from the owner's list.
- Demo routes receive only a read-only storage object for the demo database, and SQLite opens that file as read-only. They never receive the real database, its location or a way to write.
- Every request to `/api/demo/*` that could change data is refused, whatever method or body it uses.
- The page always shows **Demo user: view only** and has no controls for changing data.
- The demo list is private. Its preview shows what visitors would see, and its links go to `https://example.com/`. Search engines are asked not to index `/login` or `/demo`.

## Options considered

**Owner access**

- **Cloudflare Access and a server check (chosen):** one mistake in Cloudflare's path settings does not expose the owner pages by itself.
- **Only Cloudflare Access:** less code, but one mistake in its settings could expose the owner pages.
- **Keep everything on a private network:** protects the owner pages, but visitors could not open the public page.
- **Build login now:** passwords, sessions and account recovery are phase 3 work. They would add risk when there is only one user.

**Demo**

- **Read-only demo in the same app, with its own database (chosen):** recruiters see the real app, and there is still only one app to update and protect. Tests must prove that the two databases stay separate.
- **Show the real list:** would expose private data.
- **Use a shared password:** protects nothing when anyone may enter, and adds a login to maintain.
- **Run a separate copy of the app:** keeps the data further apart, but is a second app to update and protect. A separate read-only database is enough for made-up data.

## Consequences

- **Easier:** the app stores no passwords and needs no login system in phase 1. Anyone can try the demo without seeing the owner's data.
- **Harder:** owner access depends on Cloudflare. If the server needs Cloudflare's signing keys and cannot get them, the owner cannot use the management page until it can. Public pages and the demo do not need those keys. The demo adds public routes that must be tested and kept separate.

**Tests before each part is merged:**

- **Every owner address:** refuse a request when the token is missing, expired or changed, or is for another app or person. Also refuse it when the issuer is wrong, the signing keys are unavailable, or only the cookie is sent. A new owner route without the access check must fail a test.
- **Key changes:** accept a valid token signed with a new test key after a key change, and refuse a token signed with an unknown key.
- **Changes:** refuse requests from another origin or without JSON.
- **Settings:** check that the app does not start without its required settings. Check that production cannot use the development owner, and that development cannot use it when other computers can connect.
- **Demo:** use a different made-up name in each database to show that demo responses come only from the demo database, even with a valid owner token. Send every kind of change request directly to the demo API, and check that all are refused and neither database changes. Check that SQLite also refuses a direct write through the demo connection. A new demo route that can write must fail a test.

**Check in E1, before real data is added:**

- **Protected paths:** check that the Access rules cover exactly the three owner addresses above, and leave the others open. Cloudflare says a rule for `example.com/alpha/*` does not cover `example.com/alpha`, so `/manage/*` alone would leave `/manage` open in Cloudflare. A rule for a path also covers the paths below it, unless they have their own rule. A more specific rule replaces it, so check for those too. Check the Access setup before connecting the app to the internet. If the rules cannot work this way, stop before deploying and write a new decision.
- **Token settings:** check that the issuer and audience settings match every Access application used for the owner addresses. If there is more than one audience, allow only those exact values.
- **Live access:** test every address signed out, as the owner, and with another email. To test the server's own check, temporarily allow that other email in Cloudflare and make sure the server still refuses it. Then remove that email and check that Cloudflare refuses it too. Without going through Cloudflare, check that the server refuses owner requests that have no valid token.

**Revisit:** before phase 3, if anyone other than the owner needs access to the real list, or if Cloudflare changes how its paths or tokens work.

## Sources

Official Cloudflare pages, read on 2026-12-01:

- [Application paths](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/app-paths/): which paths a rule covers
- [Validate JWTs](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/): the token header, signing keys and checks
- [Publish a self-hosted application](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/): setup order, and why the server also checks tokens
- [Access policies](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/): how rules allow or refuse people
