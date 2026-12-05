# Sign-up page

Address: `/sign-up`. Anyone. Slice 1. Rules: R-MEM-001 to R-MEM-004 (`docs/decisions/0005-sign-up-requests.md`).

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

- Each field has a visible label. Errors appear under their field, start with `Error:`, and keep what was typed. The first field with an error gets focus.
  - `Error: Enter a valid email, such as name@example.com.`
  - `Error: Enter a display name of up to 40 characters.`
  - `Error: Use 280 characters or fewer in the note.`
- The counter under the note says how many characters are used. It is not announced on every key press.
- While the request is being sent, **Send request** says `Sending…` and cannot be selected again.
- If the request cannot be sent, a notice says `Error: Your request could not be sent. Check your connection, then try again.` and the form keeps what was typed.
- A repeated request with the same email shows the same `Request sent` page. The page never says whether an email has asked before.
- The page asks search engines not to index it.
