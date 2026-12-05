# Sign-up confirmation and waiting states

Address: `/sign-up`, after a request exists. Only the person who sent it. Roadmap slice 2.

Every state uses the login card, with an icon next to the heading. None of them shows list or forum data.

## Request sent, or opened again while pending

```text
+-----------------------------------+
|        [clock icon]               |
|     Your request was sent         |
|                                   |
| An admin will review it. There is |
| no email: sign in again later to  |
| see whether you were approved.    |
|                                   |
| Display name: Ana                 |
| Sent on: 2026-12-05               |
| Note: Friend of Sam, reads mostly |
| seinen.                           |
|                                   |
| [Cancel my request]               |
+-----------------------------------+
  <- Back to the login page
```

- Right after **Send request**, focus moves to the heading, and the status message `Your request was sent.` is announced.
- **Cancel my request** opens a dialog: `Cancel your request? Your display name and note are deleted.` with **Keep my request** (focused first) and **Cancel request**. After cancelling, the page returns to the empty sign-up form, with the notice `Your request was cancelled and deleted.`
- If the person opens `/list`, `/forum` or `/account` while pending, the server refuses it and the page sends them here.

## Refused

```text
+-----------------------------------+
|        [x icon]                   |
|  Your request was not approved    |
|                                   |
| You cannot send another request   |
| with ana@example.com.             |
+-----------------------------------+
  <- Back to the login page
```

- No reason is given, and nothing about the request is kept except the email (R-MEM-004).
- There is no button. If the admin forgets the refusal, the next visit shows the empty sign-up form.

## Approved

An approved member who opens `/sign-up` is sent to `/list`. The first time their list opens, it shows the notice `Welcome, Ana. Your request was approved.` above the empty list.

## Errors

- If the request cannot be saved, the form stays with what was typed and shows `Error: Your request was not sent. Try again.`
- If the sign-in has expired, the page shows the expired-sign-in state card from `management.md` with **Sign in again**.
