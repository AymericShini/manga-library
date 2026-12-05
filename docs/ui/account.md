# Account page

Address: `/account`. Approved members only. Roadmap slice 20.

```text
+------------------------------------------------------------+
| [logo] Manga Library     My list   Forum          Account  |
|                                                            |
| Account                                                    |
| Display name: Sam                                          |
| Email: sam@example.com                                     |
| Member since: 2026-12-03                                   |
|                                                            |
| Delete my account                                          |
| Deletes your list, shared readings, comments and thumbs    |
| up. This cannot be undone.                                 |
| [Delete my account]                                        |
|                                                            |
| [Sign out]                                                 |
+------------------------------------------------------------+
```

- The email shown is the member's own, from their sign-in.
- **Delete my account** opens a dialog: `Delete your account and all your data? This cannot be undone.` It has a field labeled `Type your display name to confirm` and the buttons **Keep my account** (focused first) and **Delete my account**, which stays disabled until the field matches. Afterward, the member sees `Your account and data were deleted.` on the login card. Their next sign-in shows the empty sign-up form.
- The admin sees `You are the admin. Your account cannot be deleted.` in place of the button (R-MEM-005).
- **Sign out** goes to Cloudflare Access's sign-out address, then to `/login`.
