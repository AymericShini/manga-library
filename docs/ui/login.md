# Login page

Address: `/login`. Anyone. Slice 1; **Try the demo** comes in slice 25.

## Desktop and phone

```text
+-----------------------------------+
|            [logo]                 |
|         Manga Library             |
| Track what you read. Share what   |
| you choose.                       |
|                                   |
| [Sign in ->]                      |
| For members.                      |
|                                   |
| ------------ or ------------      |
|                                   |
| [Ask to join]                     |
| New here? An admin reviews every  |
| request.                          |
+-----------------------------------+
```

The content is centered in a card about 26rem wide, with a faint accent glow behind it. **Sign in** is the one filled button. **Ask to join** is an outlined button. Both fill the card's width.

## Content

- **Sign in** opens `/sign-in`. Until sign-in is built, that page says `Sign-in opens soon.` and links to `/sign-up` and back to `/login`.
- **Ask to join** opens `/sign-up` (`sign-up-typed-email.md` in slice 1, `sign-up.md` from slice 2).
- **Try the demo** opens `/demo`. It is added in slice 25, below **Ask to join**.
- The page contains no list data, and asks search engines not to index it.

## Keyboard

- **Sign in** is the first item reached with Tab, then **Ask to join**.
