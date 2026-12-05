# Sign-up page

Address: `/sign-up`. Anyone with an email Cloudflare Access has checked (`docs/decisions/0005-members-and-approval.md`). Roadmap slice 2.

The page shows one of four states, chosen by the server from the signed-in email's own record. It never shows anything about other people.

## Desktop and phone: no record yet

```text
+-----------------------------------+
|            [logo]                 |
|      Ask to join Manga Library    |
| Members keep their own manga list |
| and share readings with each      |
| other. An admin reviews every     |
| request.                          |
|                                   |
| Signed in as ana@example.com      |
|                                   |
| Display name                      |
| [_____________________________]   |
| Other members see this name, not  |
| your email. 1 to 40 characters.   |
|                                   |
| Note for the admin (optional)     |
| [_____________________________]   |
| [_____________________________]   |
| 0 of 280 characters               |
|                                   |
| What we store: your email, your   |
| display name and this note. If    |
| you are approved, also your list  |
| and what you post. Delete it any  |
| time from your account page.      |
| [Read the privacy notice]         |
|                                   |
| [Send request ->]                 |
+-----------------------------------+
  <- Back to the login page
```

The card is the same as the login card: about 26rem wide, centered, with the faint accent glow. **Send request** is the one filled button and fills the card's width.

## Content

- **Signed in as** shows the email from the token, so the person knows which address the admin will see. It is the only place an email appears outside the admin page.
- **Display name** is required. Errors appear under the field, start with `Error:` and keep what was typed:
  - `Error: Enter a display name.`
  - `Error: Use 40 characters or fewer.`
  - `Error: This name is taken. Choose another.` (R-MEM-002)
- **Note for the admin** is optional, up to 280 characters, plain text. The counter updates as the person types and is announced only when they stop typing.
- **Read the privacy notice** opens the notice on the same page in a dialog. Its text is written and reviewed by the owner before the first person other than the owner is approved (`docs/00-brief.md`).
- After **Send request**, the page shows the confirmation (`sign-up-confirmation.md`).
- If the email already belongs to a member, the page sends them to `/list`.
- The page asks search engines not to index it.

## Login page changes

In the same slice, the login page (`login.md`):

- changes its tagline to `Track what you read. Share it with members.`;
- gets **Ask to join**, which opens `/sign-up`, under **Sign in**, with the hint `New here? An admin reviews every request.`;
- loses **Back to the public page**, because there is no public page.

## Keyboard

- Tab order: Display name, Note, Read the privacy notice, Send request, Back to the login page.
- Pressing Enter in Display name sends the request. Enter in Note adds a line.
