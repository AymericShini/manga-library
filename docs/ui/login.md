# Login page

Address: `/login`. Anyone. Slices 1 and 21.

## Desktop and phone

```text
+-----------------------------------+
| Manga Library                     |
|                                   |
| [Sign in]                         |
| For the owner. Opens the sign-in  |
| page to manage the list.          |
|                                   |
| [Try the demo]                    |
| Look around a made-up list. You   |
| cannot change anything.           |
|                                   |
| Back to the public page           |
+-----------------------------------+
```

On a computer, the same content is centered in a panel about 30rem wide.

## Content

- **Sign in** opens `/manage`. Cloudflare Access asks the owner to sign in first.
- **Try the demo** opens `/demo`. It is added in slice 21. Before then, the page has only **Sign in**.
- **Back to the public page** links to `/`.
- The page contains no list data, and asks search engines not to index it.

## Keyboard

- **Sign in** is the first item reached with Tab, then **Try the demo**, then the link back.
