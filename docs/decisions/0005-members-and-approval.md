# 0005. Members approved by an admin, with Cloudflare Access for sign-in

Date: 2026-12-05
Status: proposed. When accepted, it replaces the single-owner parts of `0004-owner-access.md` (the public page, visitors and "only the owner's email") and the "one real list" part of `0003-one-list-aggregate.md`. The demo section of 0004, and its token, origin, caching and development rules, stay.

## Context

On 2026-12-05 the owner changed the product:

- Several members, each with their own list.
- New people ask to join at `/sign-up`. The request is saved, and an admin reviews it on an admin page in the app, not by email.
- Signed-out people see nothing. The public page at `/` and the visitor role go away.
- Members share readings on a forum. Other members comment, give a thumbs up, and copy a shared manga to their own list from chapter 1.

ADR 0004 lets only the owner's email reach owner addresses, behind Cloudflare Access. Slice 1 built that check on `feat/owner-access`, at `/sign-in`, `/list` and `/api/list`. ADR 0003 has one real `MangaList` in the database.

The owner chose to keep Cloudflare Access for sign-in for now (2026-12-05). Cloudflare Zero Trust's free plan allows 50 users.

## Decision

Cloudflare Access proves who a person is. The app decides what they may do. Every Access policy allows anyone who proves an email with a one-time code, and the server checks every request against its own membership records. The app has three bounded contexts: Membership, List and Forum, in one app and one SQLite database (`docs/context-map.md`).

### Addresses

| Address | Cloudflare Access | Who the server lets through |
| --- | --- | --- |
| `/` | No | Anyone. It redirects to `/login` and contains no data. |
| `/login` | No | Anyone. It contains no data. |
| `/demo`, `/demo/*`, `/api/demo/*` | No | Anyone, read-only, made-up data only (unchanged from 0004) |
| `/health`, built scripts, styles and icons | No | Anyone. They contain no data. |
| `/sign-up`, `/sign-up/*`, `/api/sign-up`, `/api/sign-up/*` | Yes, anyone with a proven email | Anyone with a valid token. The response depends only on that email's own request. |
| `/sign-in`, `/list`, `/forum`, `/account` and the matching `/api/*` paths, with the paths below them | Yes, anyone with a proven email | Approved members only |
| `/admin`, `/admin/*`, `/api/admin`, `/api/admin/*` | Yes, anyone with a proven email | The admin only |

Any other address returns "not found". `/sign-up` is the only address open to anyone who is not a member, apart from `/login` and the demo. It is still behind Access, so every request to join comes with an email Cloudflare has checked. Without that, anyone could ask to join with someone else's email.

### How a request is decided

- **Token:** exactly as in 0004: the `Cf-Access-Jwt-Assertion` header only, RS256, Cloudflare's keys, issuer, audience, expiry, not-before, a fixed clock allowance, and an email. The email is compared after removing outer spaces and ignoring letter case.
- **Membership:** the server looks the email up in Membership on every request. It keeps no session of its own, so approving, refusing or removing someone takes effect on their next request.
  - An approved member reaches member addresses as themselves. Their member id, never their email, is passed to List and Forum.
  - The admin is the member whose email equals the `ADMIN_EMAIL` setting. The admin is created as an approved member when the app starts, with no request, and cannot be removed or refused. `ADMIN_EMAIL` replaces the owner email setting from slice 1.
  - Anyone else on a member or admin address is refused, whatever Cloudflare allowed. The page offers `/sign-up`.
- **Route groups:** sign-up, member and admin routes are three separate groups, each refused by default, like the owner group in 0004. A route that is in no group, or in the wrong one, fails the route-list test. Paths are matched the same way for every spelling, as in 0004.
- **Order of checks:** token, then membership and role, then origin and content type for changes, then the body.
- **Changes, caching and settings:** as in 0004. Every response with personal or list data uses `Cache-Control: no-store`. The app does not start without `ADMIN_EMAIL` and its public address.

### Requests to join

- A person with a valid token and no record opens `/sign-up`. They give a display name (1 to 40 characters, unique among members and pending requests, ignoring letter case) and an optional note (up to 280 characters). The privacy notice is on the same page. Sending saves a **pending** request.
- A pending person sees only their own request and **Cancel my request**, which deletes it.
- The admin approves or refuses pending requests at `/admin/requests`.
  - Approving creates the member with the request's display name and deletes the request.
  - Refusing deletes the display name and note, and keeps only the email as **refused**. A refused person sees `Your request was not approved.` and cannot ask again. The admin can **Forget** a refusal, which deletes it, so the person can ask again.
- There are no email notifications.

### Removing members

- The admin can remove any member except themselves. A member can delete their own account, except the admin.
- Both delete the membership, the member's list, shared readings, comments and thumbs up, after a confirmation that names the member. Access stops at once: their next request is refused.
- Membership records the removal as a **member removed** event. List and Forum each delete that member's data. If either fails, the removal stays recorded and the deletion is retried when the app starts, until it succeeds. A removed member's id is never reused.
- **Deletion log:** the ids of removed members (random ids, no email or name) are kept for 30 days, longer than the 14 days of daily backups. After a backup is restored, and before the app accepts requests, it deletes again every member in the log. This keeps deleted data deleted after a restore. It replaces R-LIST-020 ("restoring makes the list private"), which has no meaning without a public list.

### Lists

- Each member has exactly one `MangaList`, keyed by their member id. `MangaList` stays the aggregate from 0003, with every rule that is about one list. It no longer has a visibility, and its manga no longer have one either.
- List routes only ever load the list of the member making the request. No route takes a member id from the request.
- These rules go away, because nothing in a list is public any more: R-LIST-010, R-LIST-011, R-LIST-012, R-LIST-013, R-LIST-014, R-LIST-015, R-LIST-019, R-LIST-020, R-LIST-022 and R-LIST-024. R-LIST-018, R-LIST-021 and R-LIST-026 lose their visibility parts. The slice that removes the public page also removes them from `docs/domain-rules.md` and their tests. R-LIST-014 is replaced by "a new list is empty".

### Forum

- A **shared reading** is a Forum aggregate. It holds a copy of the manga's name, manga status, my status and last read, taken when the member shares it or updates it, plus an optional comment of up to 500 characters. It never holds a link, unit, site or date.
- Sharing shows a preview of exactly what the card will contain. The member confirms it before it is posted, and the server refuses a share that differs from what was confirmed.
- A member has at most one shared reading for each manga in their list. **Update** takes a fresh copy from the list. Deleting the manga from the list does not delete the shared reading. The member deletes it on its own.
- A **comment** is plain text of 1 to 1,000 characters, shown as text and never as HTML or links. Its author can edit or delete it, and edited comments say `Edited`.
- A **thumbs up** is one per member for each shared reading, and can be taken back. A member cannot give one to their own shared reading.
- **Copy to my list** asks the member first, and asks for the link, because every manga needs one. It adds the name, unit Chapter, last read `1` and the copied manga status. My status, both dates and favorite take their defaults. It is refused if the name is already in their list (R-LIST-001).
- **Moderation:** members edit or delete their own shared readings and comments. The admin can delete any shared reading or comment, with a confirmation. There is no report button or filter in this version.
- Forum pages show display names, never emails.

### Proposed rules

These go into `docs/domain-rules.md` in the slice that builds each one:

| Id | Rule | Owner |
| --- | --- | --- |
| R-MEM-001 | Only an approved member reaches member addresses, and only the admin reaches admin addresses, whatever Cloudflare allowed. | Membership (route groups) |
| R-MEM-002 | A display name has outer whitespace removed, is 1 to 40 characters, and is unique among members and pending requests, ignoring letter case. | DisplayName |
| R-MEM-003 | An email has at most one record: pending, refused or member. | Membership |
| R-MEM-004 | Refusing a request keeps only its email. Forgetting a refusal deletes it. | MembershipRequest |
| R-MEM-005 | The admin is a member from the start and cannot be refused, removed or deleted. | Membership |
| R-MEM-006 | Removing a member or deleting an account deletes all of that member's data in every context. | Membership, List, Forum |
| R-MEM-007 | Restoring a backup deletes again every member in the deletion log before the app accepts requests. | Membership |
| R-FORUM-001 | A shared reading contains only name, manga status, my status, last read and an optional comment. | SharedReading |
| R-FORUM-002 | Sharing or updating is refused unless the member confirmed exactly what the card would contain. | SharedReading |
| R-FORUM-003 | A member has at most one shared reading for each manga in their list. | Forum |
| R-FORUM-004 | A member gives at most one thumbs up to a shared reading, and none to their own. | SharedReading |
| R-FORUM-005 | Only the author or the admin can delete a shared reading or comment, and only the author can edit it. | SharedReading, Comment |
| R-FORUM-006 | Copying adds the name with unit Chapter, last read 1 and the copied manga status, needs a valid link, and is refused if the name is already in the member's list. | MangaList (called by Forum) |

## Options considered

**Sign-in**

- **Cloudflare Access for everyone with a proven email, membership in the app (chosen):** keeps slice 1's token check, stores no passwords, and approving someone needs no Cloudflare change. People who only ask to join use free-plan users. Cloudflare alone protects nothing, so the server's membership check is now the main protection.
- **Cloudflare Access with each approved email in its policy:** two lists of members to keep in step by hand, and `/sign-up` would still need a policy for everyone.
- **The app's own sign-in with passwords or email links:** email sending, sessions and account recovery, the most new risk for one small group.
- **"Sign in with Google" built into the app:** no email sending, but sessions and a new dependency to maintain.

**What the forum card holds**

- **A copy taken when shared (chosen):** the forum never reads lists, and only the confirmed fields ever leave them. Progress on a card can fall behind until the member updates it.
- **Read live from the list:** always current, but the forum reads private lists on every view, and every list change must think about the forum.

**Removed members' forum content**

- **Delete everything (chosen by the owner, for the GDPR):** discussions can lose comments.
- **Keep comments under "Former member":** discussions stay whole, but the app keeps a removed person's text.

**Shape**

- **One app, one database, three contexts (chosen):** one thing to deploy and protect, with each context's own tables and contracts.
- **A separate forum service:** a second app to deploy and protect for one small group.

## Consequences

- **Easier:** approving or removing someone is one click in the app. The token check from slice 1 stays. Lists stay private by construction, because nothing in them is public.
- **Harder:**
  - The server check is now the only thing between a proven email and the data, so its tests are the most important ones in the app.
  - Members depend on Cloudflare for sign-in.
  - Three contexts need contracts and a deletion that crosses all of them.
  - The free-plan user limit can be reached by people who ask to join. The admin removes refused people's Cloudflare users by hand.
- **Follow-up tests, written in the change that builds each part:**
  - Each role (no token, a token with no record, pending, refused, member, admin) on every address group.
  - A member asking for another member's list, shared reading changes or comments in every way the API allows. None succeeds or reveals that the data exists.
  - Emails never appear in member or forum responses.
  - Exact responses for forum cards: only the fields in R-FORUM-001.
  - Removal deletes every row of the member in every context. A failed deletion is retried at start-up. A restored backup re-applies the deletion log.
  - Every rule above, with its id in the test name.
- **Check when the app goes online, before real data:** the 0004 checks, with "the owner" replaced by each role. The Access rules cover exactly the protected addresses above, and the bypassed ones stay open. Another email allowed by Cloudflare reaches only `/sign-up`.
- **Revisit:**
  - if the free-plan limit gets close;
  - if more than one admin is needed;
  - if the group grows enough to need reporting;
  - if Cloudflare changes how its paths or tokens work.

## Sources

- `docs/decisions/0004-owner-access.md` and its Cloudflare sources.
- [Cloudflare Zero Trust plans](https://www.cloudflare.com/plans/zero-trust-services/): the free plan's user limit. Check it again before going online.
