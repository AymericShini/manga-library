# 0004. Protect owner access twice and keep the demo separate

Date: 2026-12-02
Status: accepted

## Context

Phase 1 has one owner and no user accounts. Anyone can open the public page, and only the owner can open or change the real list. A mistake in one setting must not expose private manga or let someone else change them.

The owner also wants anyone, such as a recruiter, to be able to try the app from the login page. They can look but not change anything, and see only made-up manga.

The app is not online yet. The Cloudflare settings are made and tested when it first goes online, before the real list is added.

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

Any other address returns "not found". `/login` has **Sign in**, which opens `/manage` through Cloudflare Access. **Try the demo**, which opens `/demo`, is added before the real list.

Public, demo and owner routes are separate route groups, with separate response types.

### Owner access

- **Cloudflare Access:** protects `/manage`, `/manage/*` and `/api/manage/*`. In phase 1, its policy allows only the owner. The owner manages it by hand in Cloudflare. The owner's sign-in method is chosen when Access is set up.
- **One owner group, refused by default:** every request whose path starts with `/manage` or `/api/manage` goes through the owner route group. This includes the `/manage` page, unknown paths below it, and errors. The page's scripts, styles and icons are the shared built files, which are public and contain no list data. The server matches paths the same way for every spelling. A request that reaches an owner path in another way, such as with different letter case, extra slashes, `..` or encoded characters, is refused or not found. It never reaches the page or the data.
- **Order of checks:** the access check runs when the request arrives, before the body is read. It checks the token, then the origin and content type for changes. Only then is the body read and checked.
- **Token:** the server reads the token only from the `Cf-Access-Jwt-Assertion` header. It refuses a request with no header, more than one, or only the `CF_Authorization` cookie. It accepts only RS256 signatures from Cloudflare's keys, and checks the issuer, audience, expiry and not-before time, with a small fixed allowance for clock differences. The token must have an email. After removing spaces at the start and end and ignoring letter case, the email must equal the owner's email.
- **Signing keys:** Cloudflare changes them every six weeks by default, and old keys work for seven more days. The server gets the current keys from Cloudflare, keeps them for a limited time, and uses the token's key ID to choose the right one. A token with an unknown key ID can make the server fetch the keys again only after a fixed waiting time, so outside requests cannot make it fetch keys on every request. No key is built into the app.
- **If a check fails or cannot be completed:** the server refuses the request. This includes when the token's key is not in the stored keys and the server cannot get it.
- **Other people:** being allowed by Cloudflare is not enough. In phase 1, the server accepts only the owner's email on real owner addresses. Access for other people waits for phase 3.
- **Changes:** every owner request that is not GET or HEAD must have an `Origin` header equal to the app's public address, and the `application/json` content type. Otherwise it is refused. A request without `Origin` is refused. Cross-origin access is off.
- **Caching:** owner responses, demo responses and public responses with list data use `Cache-Control: no-store`, and Cloudflare must not cache them.
- **Settings:** the app does not start if a required setting is missing, including the owner's email and the app's public address. The owner's email has no default in production and is never in the repository, Docker image or logs. Tokens are never logged.
- **Development:** a production build has no way to turn off the access check or use a made-up owner. Local development can use a made-up owner, but only in a development build that accepts connections from that computer alone. Even then, it refuses any request with a `Cf-Access-Jwt-Assertion`, `Cf-Connecting-IP`, `Forwarded` or `X-Forwarded-For` header, because a tunnel on the same computer would make internet requests look local. Tests use tokens signed with test keys, and the same checking code as production.

### Demo

- Anyone can open `/demo` as **Demo user**, without a password, session or user account. It behaves the same when the owner is signed in, and never uses the owner's token.
- It uses the app's real pages, API code, rules and SQLite storage. Its data is in a separate SQLite file made from made-up manga when the app is built. Nothing comes from the owner's list.
- Demo routes receive only a read-only storage type for the demo database. That type has no way to save, so code that tries to write through it does not compile. They never receive the real database, its location or a way to write.
- SQLite opens the demo file as read-only. The file is built without write-ahead logging, so it can be read from read-only storage in the container.
- `/api/demo/*` accepts only GET and HEAD. Any other method is refused before a route runs. Demo routes do not write anything.
- The page always shows **Demo user: view only** and has no controls for changing data.
- The demo list is private. Its preview shows what visitors would see, and its links go to `https://example.com/`. Search engines are asked not to index `/login` or `/demo`.
- The demo has no request limit in phase 1, because it is read-only, small and made up. Add one if the demo is abused.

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

**Follow-up tests, written in the change that builds each part:**

- **Every owner address:** refuse a request when the token is missing, expired, not yet valid or changed, or is for another app or person. Also refuse it when:
  - the issuer is wrong, the signing method is not RS256, or the email is missing or empty;
  - the token's key cannot be found or fetched, there are two token headers, or only the cookie is sent.
- **Owner email:** accept the owner's email with different letter case or spaces at the start or end. Refuse any other email.
- **Paths:** send `/manage`, `/manage/`, `/MANAGE`, `//manage`, `/manage/../manage`, `/%6Danage`, `/managefoo` and an unknown path below `/manage` and `/api/manage` without a valid token. None may return the page or data.
- **Order:** send a change with a bad token and a broken body. It must be refused for the token, without reading the body.
- **New routes:** a new owner route without the access check must fail a test.
- **Key changes:** accept a valid token signed with a new test key after a key change. Refuse a token signed with an unknown key. Check that many tokens with unknown keys do not make the server fetch keys more than once in the waiting time.
- **Changes:** refuse owner changes without `Origin`, from another origin, or without JSON.
- **Caching:** owner responses, demo responses and public responses with list data use `no-store`.
- **Settings:** check that the app does not start without its required settings. Check that production cannot use the development owner. Check that development cannot use it when other computers can connect, or when a request has one of the Cloudflare or forwarding headers above.
- **Demo:**
  - Use a different made-up name in each database to show that demo responses come only from the demo database, even with a valid owner token.
  - Send every method other than GET and HEAD to the demo API. Check that all are refused and neither database changes.
  - Check that SQLite also refuses a direct write through the demo connection, and that the demo file can be read from read-only storage.
  - A new demo route that can write must fail a test.

**Check when the app first goes online, before real data is added:**

- **Protected paths:** check that the Access rules cover exactly the three owner addresses above, and leave the others open. Cloudflare says a rule for `example.com/alpha/*` does not cover `example.com/alpha`, so `/manage/*` alone would leave `/manage` open in Cloudflare. A rule for a path also covers the paths below it, unless they have their own rule. A more specific rule replaces it, so check for those too. Check the Access setup before connecting the app to the internet. If the rules cannot work this way, stop before going online and write a new decision.
- **Token settings:** check that the issuer and audience settings match every Access application used for the owner addresses. If there is more than one audience, allow only those exact values.
- **Network:** check that only the tunnel can reach the app. Another device on the local network must not be able to connect to it directly.
- **Live access:**
  - Test every address signed out, as the owner, and with another email.
  - Check that the public page, login page and demo work signed out, and that the demo ignores the owner's token.
  - To test the server's own check, temporarily allow that other email in Cloudflare and make sure the server still refuses it. Then remove that email and check that Cloudflare refuses it too.
  - Without going through Cloudflare, check that the server refuses owner requests that have no valid token.
  - Check that owner responses, demo responses and public responses with list data are not cached.

**Revisit:** before phase 3, if anyone other than the owner needs access to the real list, or if Cloudflare changes how its paths or tokens work.

## Sources

Official Cloudflare pages, read on 2026-12-01 and 2026-12-02:

- [Application paths](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/app-paths/): which paths a rule covers
- [Validate JWTs](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/): the token header, signing keys and checks
- [Application token](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/application-token/): RS256 signatures and the email and not-before claims
- [Publish a self-hosted application](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/): setup order, and why the server also checks tokens
- [Access policies](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/): how rules allow or refuse people
