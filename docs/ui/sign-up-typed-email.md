# Sign-up page, typed email (slice 1)

Address: `/sign-up`. Anyone. Slice 1 only (`docs/decisions/0006-sign-up-before-sign-in.md`). Rules: R-MEM-002, R-MEM-003, R-MEM-008, R-MEM-009. Roadmap slice 2 replaces this page with `docs/ui/sign-up.md`.

## Desktop and phone: the form

```text
+-----------------------------------+
|            [logo]                 |
|        Ask to join                |
| Members keep their own manga list |
| and share readings with each      |
| other. An admin reviews every     |
| request.                          |
|                                   |
| Email                             |
| [_____________________________]   |
| Display name                      |
| [_____________________________]   |
| Other members see this name, not  |
| your email. Up to 40 characters.  |
| Note for the admin (optional)     |
| [_____________________________]   |
| 0 of 280 characters               |
|                                   |
| We keep your email, display name  |
| and note only to review your      |
| request.                          |
| [Send request ->]                 |
+-----------------------------------+
  <- Back to the login page
```

The card is the same as the login card. **Send request** is the one filled button and fills the card's width.

## Desktop and phone: sent

```text
+-----------------------------------+
|            [check]                |
|        Request sent               |
| Thank you. An admin will review   |
| your request. You do not need to  |
| send it again.                    |
|                                   |
| [Back to the login page]          |
+-----------------------------------+
```

## Content

- Each field has a visible label. Errors appear under their field, start with `Error:`, give the field a red border, and keep what was typed. The first field with an error gets focus.
- Email and display name are required. A required field that is left empty gets its error as soon as the person leaves it, even if they typed nothing, and the error is announced once. **Send request** with a required field empty sends nothing: every empty required field gets its error and the first one gets focus. An empty-field error goes away as soon as the field is filled. A format error from the server stays until the next send, because typing does not prove the new value is right.
  - `Error: Enter your email.`
  - `Error: Enter a display name.`
  - `Error: Enter a valid email, such as name@example.com.`
  - `Error: Enter a display name of up to 40 characters.`
  - `Error: Use 280 characters or fewer in the note.`
- The counter under the note says how many characters are used. It is not announced on every key press.
- While the request is being sent, **Send request** says `Sending…` and cannot be selected again.
- If the server cannot be reached, a notice says `Error: Your request could not be sent. Check your connection, then try again.` If the server answers with an error, the notice says `Error: Your request could not be saved. Try again in a few minutes.` Either way the form keeps what was typed.
- A repeated request with the same email shows the same `Request sent` page. The page never says whether an email has asked before.
- The page asks search engines not to index it.
