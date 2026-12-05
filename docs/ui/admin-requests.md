# Admin page: requests and members

Addresses: `/admin/requests` and `/admin/members`. The admin only (R-MEM-001). Roadmap slices 3 and 20.

Both pages use the member top bar with an extra **Admin** link, which shows the number of pending requests in words: `Admin (2 requests)`. Emails appear only on these two pages.

## Requests, desktop (1440 by 900)

```text
+--------------------------------------------------------------------------------------------+
| [logo] Manga Library     My list   Forum   Admin (2 requests)                  Account     |
|                                                                                            |
| Admin                                                                                      |
| [Requests (2)]  [Members (5)]                                                              |
|                                                                                            |
| Pending requests                                                                           |
| Display name | Email             | Note                              | Sent on    | Actions  |
| Ana          | ana@example.com   | Friend of Sam, reads mostly seinen| 2026-12-05 | [Approve] [Refuse] |
| Kenji        | kenji@example.com | -                                 | 2026-12-04 | [Approve] [Refuse] |
|                                                                                            |
| Refused emails                                                                             |
| Email               | Refused on | Actions                                                 |
| spam@example.com    | 2026-12-01 | [Forget]                                                |
+--------------------------------------------------------------------------------------------+
```

## Requests, phone (375 by 812)

```text
+-----------------------------------+
| [logo] Manga Library      [Menu]  |
| Admin                             |
| [Requests (2)] [Members (5)]      |
| Pending requests                  |
| +-------------------------------+ |
| | Ana                           | |
| | Email: ana@example.com        | |
| | Note: Friend of Sam, reads    | |
| | mostly seinen                 | |
| | Sent on: 2026-12-05           | |
| | [Approve]          [Refuse]   | |
| +-------------------------------+ |
| Refused emails                    |
| spam@example.com  [Forget]        |
+-----------------------------------+
```

## Content

- Pending requests are oldest first. A missing note shows `-`, read as `No note`.
- **Approve** takes effect without confirmation, because it can be undone by removing the member. The row is removed and the status message `Ana is now a member.` is announced.
- **Refuse** opens a dialog: `Refuse Ana (ana@example.com)? Their display name and note are deleted. They cannot ask again unless you forget the refusal.` with **Keep pending** (focused first) and **Refuse**.
- **Forget** opens a dialog: `Forget the refusal of spam@example.com? They can ask to join again.` with **Keep refusal** (focused first) and **Forget**.
- With no pending request: `No requests are waiting.` With no refusals, the Refused emails section is not shown.
- The page does not update by itself. A new request appears when the page is reloaded, which is enough for a small group.
- Requests come only from people Cloudflare signed in. A reminder under the heading says: `People who ask to join also count toward Cloudflare's free user limit. Remove refused people in Cloudflare too.`

## Members

```text
| Members                                                                                    |
| Display name | Email             | Member since | Actions                                  |
| You (admin)  | owner@example.com | 2026-12-02   | -                                        |
| Sam          | sam@example.com   | 2026-12-03   | [Remove]                                 |
```

- The admin's row has no button (R-MEM-005).
- **Remove** opens a dialog: `Remove Sam (sam@example.com)? Their list, shared readings, comments and thumbs up are deleted. This cannot be undone.` with **Keep Sam** (focused first) and **Remove Sam**, which uses the error color, not the accent. Afterward, the status message `Sam was removed and their data deleted.` is announced.

## Keyboard

- The Requests and Members links are a tab list. Arrow keys move between them, and Tab moves into the page.
- In each row, Tab reaches **Approve**, then **Refuse**. After a row is removed, focus moves to the next row's **Approve**, or to the heading if none are left.
